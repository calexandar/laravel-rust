use laravel::db::{self, values};
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

fn minutes_ago(minutes: i64) -> Timestamp {
    let now = laravel::now().timestamp().as_millisecond();
    Timestamp::from_millisecond(now - minutes * 60_000).expect("valid timestamp")
}

fn minutes_from_now(minutes: i64) -> Timestamp {
    let now = laravel::now().timestamp().as_millisecond();
    Timestamp::from_millisecond(now + minutes * 60_000).expect("valid timestamp")
}

#[allow(clippy::too_many_arguments)]
async fn insert_run(
    id: &str,
    workflow: &str,
    status: &str,
    created_at: Timestamp,
    finished_at: Option<Timestamp>,
    output: Option<&str>,
    error: Option<&str>,
    wake_at: Option<Timestamp>,
) -> laravel::Result<()> {
    db::table("workflow_runs")
        .insert(values! {
            id: id,
            workflow: workflow,
            input: r#"{"order_id":42}"#,
            context: "{}",
            connection: "database",
            queue: "default",
            status: status,
            output: output,
            error: error,
            wake_at: wake_at,
            created_at: created_at,
            finished_at: finished_at,
            purge_data: false,
        })
        .await?;

    Ok(())
}

#[allow(clippy::too_many_arguments)]
async fn insert_step(
    run_id: &str,
    kind: &str,
    name: &str,
    status: &str,
    tries: i32,
    output: Option<&str>,
    error: Option<&str>,
    started_at: Timestamp,
    finished_at: Option<Timestamp>,
) -> laravel::Result<()> {
    db::table("workflow_steps")
        .insert(values! {
            run_id: run_id,
            kind: kind,
            name: name,
            status: status,
            tries: tries,
            output: output,
            error: error,
            wake_at: Option::<Timestamp>::None,
            started_at: started_at,
            finished_at: finished_at,
        })
        .await?;

    Ok(())
}

async fn seed_runs() -> laravel::Result<()> {
    insert_run(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a01",
        "SyncUsers",
        "completed",
        minutes_ago(180),
        Some(minutes_ago(170)),
        Some(r#"{"synced":10}"#),
        None,
        None,
    )
    .await?;

    insert_run(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02",
        "ChargeCards",
        "failed",
        minutes_ago(90),
        Some(minutes_ago(85)),
        None,
        Some("card declined"),
        None,
    )
    .await?;

    insert_step(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02",
        "step",
        "charge card",
        "failed",
        3,
        None,
        Some("card declined"),
        minutes_ago(90),
        Some(minutes_ago(85)),
    )
    .await?;

    insert_run(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03",
        "SyncUsers",
        "running",
        minutes_ago(10),
        None,
        None,
        None,
        None,
    )
    .await?;

    insert_step(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03",
        "step",
        "fetch users",
        "completed",
        1,
        Some(r#"{"count":10}"#),
        None,
        minutes_ago(10),
        Some(minutes_ago(8)),
    )
    .await?;

    Ok(())
}

#[laravel::test]
async fn dashboard_surfaces_real_metrics_and_the_latest_execution(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/dashboard?range=24h")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .equals("filters.range", json!("24h"))
        .equals("metrics.total", json!(3))
        .equals("metrics.failed", json!(1))
        .equals("metrics.running", json!(1))
        .equals("metrics.success_rate", json!(50.0))
        .equals("chart.total", json!(3))
        .equals("chart.has_data", json!(true))
        .equals("top_workflows.0.workflow", json!("SyncUsers"))
        .equals(
            "featured_execution.run.id",
            json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03"),
        )
        .equals("featured_execution.steps.0.name", json!("fetch users"))
        .equals(
            "failed_executions.0.run.id",
            json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02"),
        )
        .equals("failed_executions.0.failed_step", json!("charge card"));

    Ok(())
}

#[laravel::test]
async fn dashboard_range_excludes_runs_outside_the_window(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/dashboard?range=1h")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("metrics.total", json!(1))
        .equals("metrics.failed", json!(0))
        .equals("chart.total", json!(1));

    Ok(())
}

#[laravel::test]
async fn executions_can_be_filtered_by_status_workflow_and_search(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/executions?status=failed&workflow=ChargeCards")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Executions/Index")
        .equals("executions.total", json!(1))
        .equals("executions.data.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02"))
        .equals("filters.status", json!("failed"))
        .equals("filters.workflow", json!("ChargeCards"));

    app.get("/executions?search=0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a01")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("executions.total", json!(1))
        .equals("executions.data.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a01"));

    Ok(())
}

#[laravel::test]
async fn execution_inspector_exposes_steps_payloads_and_cancellation_state(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/executions/0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Executions/Show")
        .equals("execution.workflow", json!("SyncUsers"))
        .equals("execution.status", json!("running"))
        .equals("execution.input.order_id", json!(42))
        .equals("execution.can_cancel", json!(true))
        .equals("execution.steps.0.name", json!("fetch users"))
        .equals("execution.steps.0.output.count", json!(10))
        .equals("execution.duration_ms", json!(null));

    app.get("/executions/0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a01")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("execution.status", json!("completed"))
        .equals("execution.output.synced", json!(10))
        .equals("execution.can_cancel", json!(false));

    app.get("/executions/does-not-exist").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn workflow_pages_aggregate_execution_history(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/workflows")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Workflows/Index")
        .equals("workflows.0.workflow", json!("SyncUsers"))
        .equals("workflows.0.total", json!(2))
        .equals("workflows.0.active", json!(1));

    app.get("/workflows/SyncUsers")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Workflows/Show")
        .equals("workflow.workflow", json!("SyncUsers"))
        .equals("executions.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03"));

    app.get("/workflows/Unknown").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn failed_jobs_list_only_failures_with_their_failed_step(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/failed-jobs")
        .await
        .assert_ok()
        .assert_inertia()
        .component("FailedJobs/Index")
        .equals("failed.total", json!(1))
        .equals("failed.data.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02"))
        .equals(
            "failed_steps.0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02",
            json!("charge card"),
        );

    Ok(())
}

#[laravel::test]
async fn logs_are_derived_from_steps_and_can_be_filtered(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/logs?workflow=ChargeCards&level=error")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Logs/Index")
        .equals("logs.0.workflow", json!("ChargeCards"))
        .equals("logs.0.level", json!("error"))
        .equals("logs.0.run_id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02"));

    Ok(())
}

#[laravel::test]
async fn schedules_list_registered_commands_and_real_upcoming_wakeups(app: Application) -> laravel::Result<()> {
    insert_run(
        "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a04",
        "NightlyReport",
        "waiting",
        minutes_ago(5),
        None,
        None,
        None,
        Some(minutes_from_now(30)),
    )
    .await?;

    app.get("/schedules")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Schedules/Index")
        .equals("schedules.0.command", json!("workflow:recover"))
        .equals("schedules.0.active", json!(true))
        .equals("upcoming_total", json!(1))
        .equals("upcoming.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a04"));

    Ok(())
}

#[laravel::test]
async fn workers_report_queue_depth_from_the_jobs_tables(app: Application) -> laravel::Result<()> {
    db::table("jobs")
        .insert(values! {
            queue: "default",
            payload: "{}",
            attempts: 0_i64,
            reserved_at: Option::<Timestamp>::None,
            available_at: laravel::now().timestamp(),
            created_at: laravel::now().timestamp(),
        })
        .await?;

    db::table("failed_jobs")
        .insert(values! {
            job_id: "failed-1",
            connection: "database",
            queue: "default",
            payload: "{}",
            error: "boom",
            failed_at: laravel::now().timestamp(),
        })
        .await?;

    app.get("/workers")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Workers/Index")
        .equals("totals.pending", json!(1))
        .equals("totals.failed", json!(1))
        .equals("queues.0.queue", json!("default"));

    Ok(())
}

#[laravel::test]
async fn search_finds_workflows_executions_and_events(app: Application) -> laravel::Result<()> {
    seed_runs().await?;

    app.get("/search?q=ChargeCards")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Search")
        .equals("results.query", json!("ChargeCards"))
        .equals("results.workflows.0.workflow", json!("ChargeCards"))
        .equals("results.executions.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02"));

    app.get("/search?q=0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("results.executions.0.id", json!("0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a03"));

    Ok(())
}

#[laravel::test]
async fn settings_expose_read_only_runtime_configuration(app: Application) -> laravel::Result<()> {
    app.get("/settings")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Settings/Index")
        .equals("settings.workflow_store", json!("memory"))
        .equals("settings.queue_connection", json!("sync"));

    Ok(())
}

#[laravel::test]
async fn cancellation_endpoint_redirects_back_without_affecting_finished_runs(app: Application) -> laravel::Result<()> {
    seed_runs().await?;
    let run = "0198c3a0-7d6e-7c41-9a55-2f1f6f2f7a02";
    let page = format!("/executions/{run}");

    app.post(format!("/executions/{run}/cancellations"))
        .from(&page)
        .await
        .assert_redirect_back();

    app.assert_database_has("workflow_runs", json!({ "id": run, "status": "failed" }))
        .await;

    Ok(())
}
