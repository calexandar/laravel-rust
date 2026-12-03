use laravel::inertia::{self, Page, props};
use serde::Serialize;

#[derive(Serialize)]
struct SettingsView {
    app_name: String,
    environment: String,
    app_url: String,
    debug: bool,
    laravel_version: &'static str,
    database_connection: String,
    queue_connection: String,
    workflow_store: String,
}

pub async fn index() -> Page {
    let config = laravel::config();

    inertia::render(
        "Settings/Index",
        props! {
            settings => SettingsView {
                app_name: config.app.name.clone(),
                environment: config.app.env.as_str().to_owned(),
                app_url: config.app.url.clone(),
                debug: config.app.debug,
                laravel_version: laravel::VERSION,
                database_connection: config.database.default.clone(),
                queue_connection: config.queue.default.clone(),
                workflow_store: config.workflow.default.clone(),
            },
        },
    )
}
