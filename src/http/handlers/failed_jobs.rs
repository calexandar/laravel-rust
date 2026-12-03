use laravel::db::{self, col};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::workflow::{self, RUN_SUMMARY_COLUMNS, WorkflowRunSummary};
use crate::support::time_range::TimeRange;

#[laravel::query]
#[derive(Serialize)]
pub struct FailedJobFilters {
    #[default]
    search: String,
    range: Option<TimeRange>,
}

pub async fn index(Query(filters): Query<FailedJobFilters>) -> laravel::Result<Page> {
    let search = filters.search.trim().to_owned();
    let mut query = db::table("workflow_runs").filter(col("status").eq("failed"));

    if !search.is_empty() {
        query = query.filter(col("id").contains(&search) | col("workflow").contains(&search));
    }
    if let Some(range) = filters.range {
        query = query.filter(col("created_at").ge(range.start(laravel::now().timestamp())));
    }

    let failed = query
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .order_by(col("id").desc())
        .paginate::<WorkflowRunSummary>(20)
        .await?
        .appends(&filters);

    let ids: Vec<String> = failed.items().iter().map(|run| run.id.clone()).collect();
    let steps = workflow::failed_steps_for(&ids).await?;
    let failed_steps = workflow::failed_step_names(&steps);

    Ok(inertia::render(
        "FailedJobs/Index",
        props! {
            failed,
            failed_steps,
            search => filters.search,
            range => filters.range.map(|range| range.label()),
        },
    ))
}
