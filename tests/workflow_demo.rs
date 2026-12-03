use app::workflows::demo::DemoWorkflow;
use laravel::testing::prelude::*;
use laravel::time::ToSpan;
use laravel::workflow;

#[laravel::test]
async fn demo_workflow_runs_steps_sleeps_and_completes(app: Application) -> laravel::Result<()> {
    let run = app
        .workflow(DemoWorkflow {
            name: "test".to_string(),
        })
        .await;

    run.assert_step_ran("greet")
        .assert_step_ran("simulate work")
        .assert_sleeping();

    app.travel(10.seconds());
    run.advance().await.assert_completed_with("Hello from test");

    Ok(())
}

#[laravel::test]
async fn demo_route_starts_the_workflow(app: Application) {
    let workflows = workflow::fake();

    app.post("/demo/start").await.assert_redirect();

    workflows.assert_started::<DemoWorkflow>();
}
