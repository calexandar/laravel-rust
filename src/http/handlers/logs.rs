use laravel::db::{self, col};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::support::time_range::TimeRange;

#[laravel::query]
#[derive(Serialize)]
pub struct LogFilters {
    #[default]
    search: String,
    level: Option<String>,
    workflow: Option<String>,
    run: Option<String>,
    range: Option<TimeRange>,
}

#[derive(Debug, db::FromRow)]
struct LogRow {
    run_id: String,
    workflow: String,
    kind: String,
    name: String,
    status: String,
    error: Option<String>,
    started_at: Timestamp,
    finished_at: Option<Timestamp>,
}

#[derive(Serialize)]
struct LogEntry {
    level: &'static str,
    message: String,
    run_id: String,
    workflow: String,
    kind: String,
    step: String,
    timestamp: Timestamp,
    error: Option<String>,
}

pub async fn index(Query(filters): Query<LogFilters>) -> laravel::Result<Page> {
    let search = filters.search.trim().to_owned();
    let level = filters
        .level
        .as_deref()
        .filter(|level| matches!(*level, "info" | "warn" | "error"));
    let workflow_filter = filters.workflow.as_deref().filter(|workflow| !workflow.is_empty());
    let run_filter = filters.run.as_deref().filter(|run| !run.is_empty());

    let mut query = db::table("workflow_steps as s").join("workflow_runs as r", col("r.id").eq(col("s.run_id")));

    if !search.is_empty() {
        query = query.filter(
            col("s.name").contains(&search)
                | col("s.error").contains(&search)
                | col("r.workflow").contains(&search)
                | col("s.run_id").contains(&search),
        );
    }
    if let Some(workflow) = workflow_filter {
        query = query.filter(col("r.workflow").eq(workflow));
    }
    if let Some(run) = run_filter {
        query = query.filter(col("s.run_id").eq(run));
    }
    if let Some(range) = filters.range {
        query = query.filter(col("s.started_at").ge(range.start(laravel::now().timestamp())));
    }
    if let Some(level) = level {
        query = match level {
            "error" => query.filter(col("s.status").eq("failed") | col("s.error").is_not_null()),
            "warn" => query.filter(col("s.status").eq("pending") & col("s.error").is_null()),
            _ => query.filter(
                col("s.status").is_in(["completed", "running", "waiting", "cancelled"]) & col("s.error").is_null(),
            ),
        };
    }

    let rows: Vec<LogRow> = query
        .select([
            "s.run_id as run_id",
            "r.workflow as workflow",
            "s.kind as kind",
            "s.name as name",
            "s.status as status",
            "s.error as error",
            "s.started_at as started_at",
            "s.finished_at as finished_at",
        ])
        .order_by(col("s.started_at").desc())
        .limit(200)
        .get()
        .await?;

    let entries: Vec<LogEntry> = rows.into_iter().map(log_entry).collect();

    let workflows: Vec<String> = db::table("workflow_runs")
        .select(["workflow"])
        .distinct()
        .order_by("workflow")
        .pluck("workflow")
        .await?;

    Ok(inertia::render(
        "Logs/Index",
        props! {
            logs => entries,
            workflows,
            levels => ["info", "warn", "error"],
            filters => LogFilterView {
                search,
                level: level.map(str::to_owned),
                workflow: workflow_filter.map(str::to_owned),
                run: run_filter.map(str::to_owned),
                range: filters.range.map(|range| range.label().to_owned()),
            },
        },
    ))
}

#[derive(Serialize)]
struct LogFilterView {
    search: String,
    level: Option<String>,
    workflow: Option<String>,
    run: Option<String>,
    range: Option<String>,
}

fn log_entry(row: LogRow) -> LogEntry {
    let level = if row.status == "failed" || row.error.is_some() {
        "error"
    } else if row.status == "pending" {
        "warn"
    } else {
        "info"
    };

    let label = match row.kind.as_str() {
        "step" => "Step",
        "sleep" => "Sleep",
        "wait" => "Wait",
        "inbox" => "Inbox",
        other => other,
    };

    let message = if let Some(error) = &row.error {
        format!("{label} \"{}\" failed: {error}", row.name)
    } else if row.status == "completed" {
        format!("{label} \"{}\" completed", row.name)
    } else {
        format!("{label} \"{}\" is {}", row.name, row.status)
    };

    LogEntry {
        level,
        message,
        run_id: row.run_id,
        workflow: row.workflow,
        kind: row.kind,
        step: row.name,
        timestamp: row.finished_at.unwrap_or(row.started_at),
        error: row.error,
    }
}
