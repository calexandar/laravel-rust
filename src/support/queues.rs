use std::collections::BTreeMap;

use laravel::db::{self, col};
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct QueueSummary {
    pub queue: String,
    pub pending: i64,
    pub reserved: i64,
    pub failed: i64,
    pub active_runs: i64,
    pub load: QueueLoad,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum QueueLoad {
    Idle,
    Active,
    Backlogged,
}

impl QueueLoad {
    fn from_counts(pending: i64, reserved: i64, active_runs: i64) -> Self {
        if pending > 25 {
            Self::Backlogged
        } else if pending > 0 || reserved > 0 || active_runs > 0 {
            Self::Active
        } else {
            Self::Idle
        }
    }
}

#[derive(Default)]
struct Counts {
    pending: i64,
    reserved: i64,
    failed: i64,
    active_runs: i64,
}

pub async fn summaries() -> laravel::Result<Vec<QueueSummary>> {
    let pending: Vec<(String, i64)> = db::table("jobs")
        .select(("queue", col("*").count().alias("count")))
        .group_by(["queue"])
        .get()
        .await?;

    let reserved: Vec<(String, i64)> = db::table("jobs")
        .filter(col("reserved_at").is_not_null())
        .select(("queue", col("*").count().alias("count")))
        .group_by(["queue"])
        .get()
        .await?;

    let failed: Vec<(String, i64)> = db::table("failed_jobs")
        .select(("queue", col("*").count().alias("count")))
        .group_by(["queue"])
        .get()
        .await?;

    let active_runs: Vec<(String, i64)> = db::table("workflow_runs")
        .filter(col("status").is_in(["pending", "running", "waiting"]))
        .select(("queue", col("*").count().alias("count")))
        .group_by(["queue"])
        .get()
        .await?;

    let mut queues: BTreeMap<String, Counts> = BTreeMap::new();

    for (queue, count) in pending {
        queues.entry(queue).or_default().pending = count;
    }
    for (queue, count) in reserved {
        queues.entry(queue).or_default().reserved = count;
    }
    for (queue, count) in failed {
        queues.entry(queue).or_default().failed = count;
    }
    for (queue, count) in active_runs {
        queues.entry(queue).or_default().active_runs = count;
    }

    Ok(queues
        .into_iter()
        .map(|(queue, counts)| QueueSummary {
            queue,
            pending: counts.pending,
            reserved: counts.reserved,
            failed: counts.failed,
            active_runs: counts.active_runs,
            load: QueueLoad::from_counts(counts.pending, counts.reserved, counts.active_runs),
        })
        .collect())
}
