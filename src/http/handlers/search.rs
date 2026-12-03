use laravel::db::{self, col};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::workflow::{self, RUN_SUMMARY_COLUMNS, WorkflowRunSummary, WorkflowStat};
use crate::support::queues::{self, QueueSummary};

#[laravel::query]
#[derive(Serialize)]
pub struct SearchFilters {
    #[default]
    q: String,
}

#[derive(Serialize)]
struct SearchResults {
    query: String,
    workflows: Vec<WorkflowStat>,
    executions: Vec<WorkflowRunSummary>,
    logs: Vec<SearchLog>,
    queues: Vec<QueueSummary>,
}

#[derive(db::FromRow)]
struct SearchLogRow {
    run_id: String,
    workflow: String,
    name: String,
    status: String,
    error: Option<String>,
    started_at: Timestamp,
    finished_at: Option<Timestamp>,
}

#[derive(Serialize)]
struct SearchLog {
    run_id: String,
    workflow: String,
    message: String,
    timestamp: Timestamp,
}

pub async fn index(Query(filters): Query<SearchFilters>) -> laravel::Result<Page> {
    let query = filters.q.trim().to_owned();

    let results = if query.is_empty() {
        SearchResults {
            query,
            workflows: Vec::new(),
            executions: Vec::new(),
            logs: Vec::new(),
            queues: Vec::new(),
        }
    } else {
        search(&query).await?
    };

    Ok(inertia::render("Search", props! { results }))
}

async fn search(query: &str) -> laravel::Result<SearchResults> {
    let workflows: Vec<WorkflowStat> = workflow::workflow_stats()
        .await?
        .into_iter()
        .filter(|workflow| workflow.workflow.to_lowercase().contains(&query.to_lowercase()))
        .take(8)
        .collect();

    let executions: Vec<WorkflowRunSummary> = db::table("workflow_runs")
        .filter(col("id").contains(query) | col("workflow").contains(query))
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .limit(8)
        .get()
        .await?;

    let logs: Vec<SearchLogRow> = db::table("workflow_steps as s")
        .join("workflow_runs as r", col("r.id").eq(col("s.run_id")))
        .filter(
            col("s.name").contains(query)
                | col("s.error").contains(query)
                | col("r.workflow").contains(query)
                | col("s.run_id").contains(query),
        )
        .select([
            "s.run_id as run_id",
            "r.workflow as workflow",
            "s.name as name",
            "s.status as status",
            "s.error as error",
            "s.started_at as started_at",
            "s.finished_at as finished_at",
        ])
        .order_by(col("s.started_at").desc())
        .limit(8)
        .get()
        .await?;

    let queues = queues::summaries()
        .await?
        .into_iter()
        .filter(|queue| queue.queue.to_lowercase().contains(&query.to_lowercase()))
        .collect();

    Ok(SearchResults {
        query: query.to_owned(),
        workflows,
        executions,
        logs: logs.into_iter().map(search_log).collect(),
        queues,
    })
}

fn search_log(row: SearchLogRow) -> SearchLog {
    let message = match &row.error {
        Some(error) => format!("Step \"{}\" failed: {error}", row.name),
        None => format!("Step \"{}\" {}", row.name, row.status),
    };

    SearchLog {
        run_id: row.run_id,
        workflow: row.workflow,
        message,
        timestamp: row.finished_at.unwrap_or(row.started_at),
    }
}
