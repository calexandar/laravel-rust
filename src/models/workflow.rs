use std::collections::{BTreeMap, HashMap};

use laravel::db::{self, col};
use laravel::time::Timestamp;
use serde::Serialize;

pub const RUN_SUMMARY_COLUMNS: [&str; 9] = [
    "id",
    "workflow",
    "status",
    "error",
    "connection",
    "queue",
    "wake_at",
    "created_at",
    "finished_at",
];

const RUN_DETAIL_COLUMNS: [&str; 11] = [
    "id",
    "workflow",
    "status",
    "input",
    "output",
    "error",
    "connection",
    "queue",
    "wake_at",
    "created_at",
    "finished_at",
];

#[derive(Debug, Clone, Serialize, db::FromRow)]
pub struct WorkflowRunSummary {
    pub id: String,
    pub workflow: String,
    pub status: String,
    pub error: Option<String>,
    pub connection: String,
    pub queue: String,
    pub wake_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub finished_at: Option<Timestamp>,
}

impl WorkflowRunSummary {
    pub fn is_active(&self) -> bool {
        matches!(self.status.as_str(), "pending" | "running" | "waiting")
    }

    pub fn is_failed(&self) -> bool {
        self.status == "failed"
    }
}

#[derive(Debug, Clone, Serialize, db::FromRow)]
pub struct WorkflowRunDetail {
    pub id: String,
    pub workflow: String,
    pub status: String,
    pub input: String,
    pub output: Option<String>,
    pub error: Option<String>,
    pub connection: String,
    pub queue: String,
    pub wake_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub finished_at: Option<Timestamp>,
}

#[derive(Debug, Clone, Serialize, db::FromRow)]
pub struct WorkflowStep {
    pub id: i64,
    pub run_id: String,
    pub kind: String,
    pub name: String,
    pub status: String,
    pub tries: i32,
    pub output: Option<String>,
    pub error: Option<String>,
    pub wake_at: Option<Timestamp>,
    pub started_at: Timestamp,
    pub finished_at: Option<Timestamp>,
}

#[derive(Debug, Clone, Serialize, db::FromRow)]
pub struct WorkflowAttribute {
    pub name: String,
    pub value: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct WorkflowStat {
    pub workflow: String,
    pub total: i64,
    pub completed: i64,
    pub failed: i64,
    pub cancelled: i64,
    pub active: i64,
    pub success_rate: f64,
    pub last_run_at: Option<Timestamp>,
}

#[derive(Default)]
struct StatCounts {
    total: i64,
    completed: i64,
    failed: i64,
    cancelled: i64,
    active: i64,
    last_run_at: Option<Timestamp>,
}

pub async fn runs_since(start: Timestamp) -> laravel::Result<Vec<WorkflowRunSummary>> {
    db::table("workflow_runs")
        .filter(col("created_at").ge(start))
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .order_by(col("id").desc())
        .get()
        .await
}

pub async fn runs_between(start: Timestamp, end: Timestamp) -> laravel::Result<Vec<WorkflowRunSummary>> {
    db::table("workflow_runs")
        .filter(col("created_at").ge(start) & col("created_at").lt(end))
        .select(RUN_SUMMARY_COLUMNS)
        .get()
        .await
}

pub async fn recent_runs(limit: u64) -> laravel::Result<Vec<WorkflowRunSummary>> {
    db::table("workflow_runs")
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .order_by(col("id").desc())
        .limit(limit)
        .get()
        .await
}

pub async fn failed_runs(limit: u64) -> laravel::Result<Vec<WorkflowRunSummary>> {
    db::table("workflow_runs")
        .filter(col("status").eq("failed"))
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .order_by(col("id").desc())
        .limit(limit)
        .get()
        .await
}

pub async fn find_run(id: &str) -> laravel::Result<Option<WorkflowRunDetail>> {
    db::table("workflow_runs")
        .filter(col("id").eq(id))
        .select(RUN_DETAIL_COLUMNS)
        .first()
        .await
}

pub async fn steps_for(run_id: &str) -> laravel::Result<Vec<WorkflowStep>> {
    db::table("workflow_steps")
        .filter(col("run_id").eq(run_id))
        .order_by(col("started_at").asc())
        .order_by(col("id").asc())
        .get()
        .await
}

pub async fn attributes_for(run_id: &str) -> laravel::Result<Vec<WorkflowAttribute>> {
    db::table("workflow_attributes")
        .filter(col("run_id").eq(run_id))
        .order_by(col("name").asc())
        .get()
        .await
}

pub async fn failed_steps_for(run_ids: &[String]) -> laravel::Result<Vec<WorkflowStep>> {
    if run_ids.is_empty() {
        return Ok(Vec::new());
    }

    db::table("workflow_steps")
        .filter(col("run_id").is_in(run_ids) & col("status").eq("failed"))
        .order_by(col("started_at").desc())
        .get()
        .await
}

pub fn failed_step_names(steps: &[WorkflowStep]) -> HashMap<String, String> {
    let mut names = HashMap::new();

    for step in steps {
        names.entry(step.run_id.clone()).or_insert_with(|| step.name.clone());
    }

    names
}

pub async fn workflow_stats() -> laravel::Result<Vec<WorkflowStat>> {
    let rows: Vec<(String, String, Timestamp)> = db::table("workflow_runs")
        .select(["workflow", "status", "created_at"])
        .get()
        .await?;

    Ok(aggregate(rows.iter().map(|(workflow, status, created_at)| {
        (workflow.as_str(), status.as_str(), *created_at)
    })))
}

pub async fn workflow_stats_since(start: Timestamp) -> laravel::Result<Vec<WorkflowStat>> {
    let rows: Vec<(String, String, Timestamp)> = db::table("workflow_runs")
        .filter(col("created_at").ge(start))
        .select(["workflow", "status", "created_at"])
        .get()
        .await?;

    Ok(aggregate(rows.iter().map(|(workflow, status, created_at)| {
        (workflow.as_str(), status.as_str(), *created_at)
    })))
}

pub fn workflow_stats_from_runs(runs: &[WorkflowRunSummary]) -> Vec<WorkflowStat> {
    aggregate(
        runs.iter()
            .map(|run| (run.workflow.as_str(), run.status.as_str(), run.created_at)),
    )
}

pub async fn runs_for_workflow(workflow: &str, limit: u64) -> laravel::Result<Vec<WorkflowRunSummary>> {
    db::table("workflow_runs")
        .filter(col("workflow").eq(workflow))
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("created_at").desc())
        .order_by(col("id").desc())
        .limit(limit)
        .get()
        .await
}

pub async fn upcoming_runs(limit: u64) -> laravel::Result<Vec<WorkflowRunSummary>> {
    let now = laravel::now().timestamp();

    db::table("workflow_runs")
        .filter(
            col("wake_at").is_not_null()
                & col("wake_at").ge(now)
                & col("status").is_in(["pending", "running", "waiting"]),
        )
        .select(RUN_SUMMARY_COLUMNS)
        .order_by(col("wake_at").asc())
        .limit(limit)
        .get()
        .await
}

pub async fn upcoming_count() -> laravel::Result<u64> {
    let now = laravel::now().timestamp();

    db::table("workflow_runs")
        .filter(
            col("wake_at").is_not_null()
                & col("wake_at").ge(now)
                & col("status").is_in(["pending", "running", "waiting"]),
        )
        .count()
        .await
}

fn aggregate<'a>(rows: impl Iterator<Item = (&'a str, &'a str, Timestamp)>) -> Vec<WorkflowStat> {
    let mut counts: BTreeMap<String, StatCounts> = BTreeMap::new();

    for (workflow, status, created_at) in rows {
        let entry = counts.entry(workflow.to_owned()).or_default();
        entry.total += 1;
        entry.last_run_at = Some(match entry.last_run_at {
            Some(previous) if previous > created_at => previous,
            _ => created_at,
        });

        match status {
            "completed" => entry.completed += 1,
            "failed" => entry.failed += 1,
            "cancelled" => entry.cancelled += 1,
            "pending" | "running" | "waiting" => entry.active += 1,
            _ => {}
        }
    }

    let mut stats: Vec<WorkflowStat> = counts
        .into_iter()
        .map(|(workflow, counts)| {
            let ended = counts.completed + counts.failed + counts.cancelled;
            let success_rate = if ended > 0 {
                (counts.completed as f64 / ended as f64) * 100.0
            } else {
                0.0
            };

            WorkflowStat {
                workflow,
                total: counts.total,
                completed: counts.completed,
                failed: counts.failed,
                cancelled: counts.cancelled,
                active: counts.active,
                success_rate,
                last_run_at: counts.last_run_at,
            }
        })
        .collect();

    stats.sort_by(|a, b| b.total.cmp(&a.total).then_with(|| a.workflow.cmp(&b.workflow)));

    stats
}
