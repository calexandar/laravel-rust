use laravel::inertia::{self, Page, props};

use crate::support::queues;

pub async fn index() -> laravel::Result<Page> {
    let queues = queues::summaries().await?;
    let pending: i64 = queues.iter().map(|queue| queue.pending).sum();
    let reserved: i64 = queues.iter().map(|queue| queue.reserved).sum();
    let failed: i64 = queues.iter().map(|queue| queue.failed).sum();
    let active_runs: i64 = queues.iter().map(|queue| queue.active_runs).sum();

    Ok(inertia::render(
        "Workers/Index",
        props! {
            queues,
            totals => QueueTotals { pending, reserved, failed, active_runs },
        },
    ))
}

#[derive(serde::Serialize)]
struct QueueTotals {
    pending: i64,
    reserved: i64,
    failed: i64,
    active_runs: i64,
}
