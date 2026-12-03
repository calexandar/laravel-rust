use laravel::inertia;
use laravel::prelude::*;
use laravel::workflow::{self, RunId};

pub async fn store(Params(run_id): Params<RunId>) -> laravel::Result<Redirect> {
    let cancelled = workflow::cancel(run_id)
        .reason("Cancelled from the Laravel Rust dashboard")
        .await?;

    if cancelled {
        inertia::flash("toast", "Cancellation requested for this execution.")?;
    } else {
        inertia::flash("toast", "This execution has already finished.")?;
    }

    Ok(Redirect::back())
}
