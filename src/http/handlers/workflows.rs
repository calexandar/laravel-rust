use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::workflow;

#[laravel::query]
#[derive(Serialize)]
pub struct WorkflowFilters {
    #[default]
    search: String,
}

pub async fn index(Query(filters): Query<WorkflowFilters>) -> laravel::Result<Page> {
    let search = filters.search.trim().to_lowercase();
    let stats = workflow::workflow_stats().await?;
    let stats: Vec<_> = stats
        .into_iter()
        .filter(|stat| search.is_empty() || stat.workflow.to_lowercase().contains(&search))
        .collect();

    Ok(inertia::render(
        "Workflows/Index",
        props! {
            workflows => stats,
            search => filters.search,
        },
    ))
}

pub async fn show(Params(workflow_name): Params<String>) -> laravel::Result<Page> {
    let stats = workflow::workflow_stats().await?;
    let stat = stats
        .into_iter()
        .find(|stat| stat.workflow == workflow_name)
        .or_abort(404)?;
    let recent = workflow::runs_for_workflow(&workflow_name, 12).await?;

    Ok(inertia::render(
        "Workflows/Show",
        props! {
            workflow => stat,
            executions => recent,
        },
    ))
}
