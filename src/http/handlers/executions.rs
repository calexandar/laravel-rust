use laravel::db::{self, col};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::workflow::RunId;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::models::workflow::{self, RUN_SUMMARY_COLUMNS, WorkflowRunSummary, WorkflowStep};
use crate::support::time_range::TimeRange;

const STATUSES: [&str; 6] = ["pending", "running", "waiting", "completed", "failed", "cancelled"];

#[derive(Debug, Clone, Copy, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExecutionSort {
    Newest,
    Oldest,
    Workflow,
}

#[laravel::query]
#[derive(Serialize)]
pub struct ExecutionFilters {
    #[default]
    search: String,
    status: Option<String>,
    workflow: Option<String>,
    range: Option<TimeRange>,
    sort: Option<ExecutionSort>,
}

#[derive(Serialize)]
struct FilterView {
    search: String,
    status: Option<String>,
    workflow: Option<String>,
    range: Option<String>,
    sort: &'static str,
}

#[derive(Serialize)]
struct ExecutionStep {
    kind: String,
    name: String,
    status: String,
    tries: i32,
    error: Option<String>,
    output: Value,
    wake_at: Option<Timestamp>,
    started_at: Timestamp,
    finished_at: Option<Timestamp>,
    duration_ms: Option<i64>,
    timed_out: bool,
}

#[derive(Serialize)]
struct ExecutionAttribute {
    name: String,
    value: String,
}

#[derive(Serialize)]
struct ExecutionView {
    id: String,
    workflow: String,
    status: String,
    input: Value,
    output: Value,
    error: Option<String>,
    connection: String,
    queue: String,
    wake_at: Option<Timestamp>,
    started_at: Timestamp,
    finished_at: Option<Timestamp>,
    duration_ms: Option<i64>,
    retries: i32,
    can_cancel: bool,
    waiting_for: Vec<String>,
    attributes: Vec<ExecutionAttribute>,
    steps: Vec<ExecutionStep>,
}

pub async fn index(Query(filters): Query<ExecutionFilters>) -> laravel::Result<Page> {
    let search = filters.search.trim().to_owned();
    let status = filters
        .status
        .as_deref()
        .filter(|status| STATUSES.contains(status))
        .map(str::to_owned);
    let workflow_filter = filters.workflow.as_deref().filter(|workflow| !workflow.is_empty());
    let sort = filters.sort.unwrap_or(ExecutionSort::Newest);

    let mut query = db::table("workflow_runs");

    if !search.is_empty() {
        query = query.filter(col("id").contains(&search) | col("workflow").contains(&search));
    }
    if let Some(status) = &status {
        query = query.filter(col("status").eq(status.as_str()));
    }
    if let Some(workflow) = workflow_filter {
        query = query.filter(col("workflow").eq(workflow));
    }
    if let Some(range) = filters.range {
        query = query.filter(col("created_at").ge(range.start(laravel::now().timestamp())));
    }

    query = match sort {
        ExecutionSort::Newest => query.order_by(col("created_at").desc()).order_by(col("id").desc()),
        ExecutionSort::Oldest => query.order_by(col("created_at").asc()).order_by(col("id").asc()),
        ExecutionSort::Workflow => query
            .order_by(col("workflow").asc())
            .order_by(col("created_at").desc())
            .order_by(col("id").desc()),
    };

    let executions = query
        .select(RUN_SUMMARY_COLUMNS)
        .paginate::<WorkflowRunSummary>(20)
        .await?
        .appends(&filters);

    let workflows: Vec<String> = db::table("workflow_runs")
        .select(["workflow"])
        .distinct()
        .order_by("workflow")
        .pluck("workflow")
        .await?;

    Ok(inertia::render(
        "Executions/Index",
        props! {
            executions,
            workflows,
            statuses => STATUSES,
            filters => FilterView {
                search,
                status,
                workflow: workflow_filter.map(str::to_owned),
                range: filters.range.map(|range| range.label().to_owned()),
                sort: match sort {
                    ExecutionSort::Newest => "newest",
                    ExecutionSort::Oldest => "oldest",
                    ExecutionSort::Workflow => "workflow",
                },
            },
        },
    ))
}

pub async fn show(Params(run_id): Params<RunId>) -> laravel::Result<Page> {
    let id = run_id.to_string();
    let run = workflow::find_run(&id).await?.or_abort(404)?;
    let steps = workflow::steps_for(&id).await?;
    let attributes = workflow::attributes_for(&id).await?;

    let retries = steps.iter().map(|step| (step.tries - 1).max(0)).sum();
    let waiting_for = steps
        .iter()
        .filter(|step| step.status == "pending" && matches!(step.kind.as_str(), "wait" | "inbox"))
        .map(|step| step.name.clone())
        .collect();
    let can_cancel = matches!(run.status.as_str(), "pending" | "running" | "waiting");

    let view = ExecutionView {
        duration_ms: duration_ms(run.created_at, run.finished_at),
        id: run.id,
        workflow: run.workflow,
        status: run.status,
        input: json_value(Some(&run.input)),
        output: json_value(run.output.as_deref()),
        error: run.error,
        connection: run.connection,
        queue: run.queue,
        wake_at: run.wake_at,
        started_at: run.created_at,
        finished_at: run.finished_at,
        retries,
        can_cancel,
        waiting_for,
        attributes: attributes
            .into_iter()
            .map(|attribute| ExecutionAttribute {
                name: attribute.name,
                value: attribute.value,
            })
            .collect(),
        steps: steps.into_iter().map(step_view).collect(),
    };

    Ok(inertia::render("Executions/Show", props! { execution => view }))
}

fn step_view(step: WorkflowStep) -> ExecutionStep {
    let timed_out =
        matches!(step.kind.as_str(), "wait" | "inbox") && step.status == "completed" && step.output.is_none();

    ExecutionStep {
        duration_ms: duration_ms(step.started_at, step.finished_at),
        kind: step.kind,
        name: step.name,
        status: step.status,
        tries: step.tries,
        error: step.error,
        output: json_value(step.output.as_deref()),
        wake_at: step.wake_at,
        started_at: step.started_at,
        finished_at: step.finished_at,
        timed_out,
    }
}

pub fn duration_ms(start: Timestamp, end: Option<Timestamp>) -> Option<i64> {
    end.map(|end| (end.as_millisecond() - start.as_millisecond()).max(0))
}

pub fn json_value(raw: Option<&str>) -> Value {
    match raw {
        Some(raw) => serde_json::from_str(raw).unwrap_or_else(|_| Value::String(raw.to_owned())),
        None => Value::Null,
    }
}
