use laravel::inertia;
use laravel::prelude::*;

use crate::workflows::demo::DemoWorkflow;

pub async fn store() -> laravel::Result<Redirect> {
    let run_id = DemoWorkflow {
        name: "the dashboard".to_string(),
    }
    .start()
    .await?;

    inertia::flash(
        "toast",
        "Demo workflow started. Watch it advance on the execution page.",
    )?;

    Ok(Redirect::to(format!("/executions/{run_id}")))
}
