use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::workflow::{self, WorkflowRunSummary};
use crate::support::queues;
use crate::support::time_range::TimeRange;

#[laravel::query]
#[derive(Serialize)]
pub struct DashboardFilters {
    #[default]
    range: TimeRange,
}

#[derive(Serialize)]
struct Metrics {
    total: i64,
    total_change: Option<f64>,
    success_rate: f64,
    success_change: Option<f64>,
    failed: i64,
    failed_change: Option<f64>,
    running: i64,
}

#[derive(Serialize)]
struct ChartBucket {
    start: i64,
    total: i64,
    success: i64,
    failed: i64,
}

#[derive(Serialize)]
struct ExecutionChart {
    buckets: Vec<ChartBucket>,
    total: i64,
    success: i64,
    failed: i64,
    has_data: bool,
}

#[derive(Serialize)]
struct FailedExecution {
    run: WorkflowRunSummary,
    failed_step: Option<String>,
}

#[derive(Serialize)]
struct FeaturedExecution {
    run: WorkflowRunSummary,
    steps: Vec<workflow::WorkflowStep>,
}

#[derive(Serialize)]
struct Health {
    healthy: bool,
    checked_at: Timestamp,
}

pub async fn index(Query(filters): Query<DashboardFilters>) -> laravel::Result<Page> {
    let range = filters.range;
    let now = laravel::now().timestamp();
    let start = range.start(now);

    let runs = workflow::runs_since(start).await?;
    let previous = workflow::runs_between(range.previous_start(now), start).await?;
    let metrics = metrics(&runs, &previous);
    let chart = chart(range, start, &runs);

    let mut top_workflows = workflow::workflow_stats_from_runs(&runs);
    top_workflows.truncate(5);

    let recent_executions = workflow::recent_runs(6).await?;
    let featured_execution = match recent_executions.first() {
        Some(run) => Some(FeaturedExecution {
            steps: workflow::steps_for(&run.id).await?,
            run: run.clone(),
        }),
        None => None,
    };
    let failed_runs = workflow::failed_runs(4).await?;
    let failed_executions = failed_views(failed_runs).await?;

    let queues = queues::summaries().await?;
    let upcoming = workflow::upcoming_runs(3).await?;
    let upcoming_total = workflow::upcoming_count().await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            filters => DashboardFilterView { range: range.label() },
            metrics,
            chart,
            top_workflows,
            recent_executions,
            featured_execution,
            failed_executions,
            queues,
            upcoming,
            upcoming_total,
            health => Health { healthy: true, checked_at: now },
        },
    ))
}

#[derive(Serialize)]
struct DashboardFilterView {
    range: &'static str,
}

fn metrics(current: &[WorkflowRunSummary], previous: &[WorkflowRunSummary]) -> Metrics {
    let total = current.len() as i64;
    let completed = current.iter().filter(|run| run.status == "completed").count() as i64;
    let failed = current.iter().filter(|run| run.is_failed()).count() as i64;
    let ended = current
        .iter()
        .filter(|run| matches!(run.status.as_str(), "completed" | "failed" | "cancelled"))
        .count() as i64;
    let running = current.iter().filter(|run| run.is_active()).count() as i64;
    let success_rate = percentage(completed, ended);

    let previous_total = previous.len() as i64;
    let previous_completed = previous.iter().filter(|run| run.status == "completed").count() as i64;
    let previous_failed = previous.iter().filter(|run| run.is_failed()).count() as i64;
    let previous_ended = previous
        .iter()
        .filter(|run| matches!(run.status.as_str(), "completed" | "failed" | "cancelled"))
        .count() as i64;
    let previous_success_rate = percentage(previous_completed, previous_ended);

    Metrics {
        total,
        total_change: percent_change(total, previous_total),
        success_rate,
        success_change: if previous_ended > 0 {
            Some(success_rate - previous_success_rate)
        } else {
            None
        },
        failed,
        failed_change: percent_change(failed, previous_failed),
        running,
    }
}

fn chart(range: TimeRange, start: Timestamp, runs: &[WorkflowRunSummary]) -> ExecutionChart {
    let start_ms = start.as_millisecond();
    let bucket_ms = range.bucket_ms();
    let mut buckets = vec![0_i64; range.bucket_count()];
    let mut successes = vec![0_i64; range.bucket_count()];
    let mut failures = vec![0_i64; range.bucket_count()];

    for run in runs {
        let offset = run.created_at.as_millisecond() - start_ms;
        let index = (offset / bucket_ms).clamp(0, buckets.len() as i64 - 1) as usize;

        buckets[index] += 1;
        match run.status.as_str() {
            "completed" => successes[index] += 1,
            "failed" => failures[index] += 1,
            _ => {}
        }
    }

    let total = buckets.iter().sum();
    let success = successes.iter().sum();
    let failed = failures.iter().sum();

    let buckets = buckets
        .into_iter()
        .enumerate()
        .map(|(index, total)| ChartBucket {
            start: start_ms + bucket_ms * index as i64,
            total,
            success: successes[index],
            failed: failures[index],
        })
        .collect();

    ExecutionChart {
        buckets,
        total,
        success,
        failed,
        has_data: total > 0,
    }
}

async fn failed_views(runs: Vec<WorkflowRunSummary>) -> laravel::Result<Vec<FailedExecution>> {
    let ids: Vec<String> = runs.iter().map(|run| run.id.clone()).collect();
    let steps = workflow::failed_steps_for(&ids).await?;
    let names = workflow::failed_step_names(&steps);

    Ok(runs
        .into_iter()
        .map(|run| FailedExecution {
            failed_step: names.get(&run.id).cloned(),
            run,
        })
        .collect())
}

pub fn percentage(part: i64, whole: i64) -> f64 {
    if whole == 0 {
        0.0
    } else {
        (part as f64 / whole as f64) * 100.0
    }
}

fn percent_change(current: i64, previous: i64) -> Option<f64> {
    if previous == 0 {
        None
    } else {
        Some(((current - previous) as f64 / previous as f64) * 100.0)
    }
}
