use laravel::inertia::{self, Page, props};
use laravel::time::Timestamp;
use serde::Serialize;

use crate::console::{SCHEDULES, ScheduledCommand};
use crate::models::workflow;

#[derive(Serialize)]
struct ScheduleView {
    name: &'static str,
    command: &'static str,
    description: &'static str,
    expression: &'static str,
    recurrence: &'static str,
    timezone: &'static str,
    next_run: Option<Timestamp>,
    active: bool,
}

pub async fn index() -> laravel::Result<Page> {
    let now = laravel::now().timestamp();
    let schedules: Vec<ScheduleView> = SCHEDULES.iter().map(|entry| entry_view(entry, now)).collect();
    let upcoming = workflow::upcoming_runs(20).await?;
    let upcoming_total = workflow::upcoming_count().await?;

    Ok(inertia::render(
        "Schedules/Index",
        props! {
            schedules,
            upcoming,
            upcoming_total,
        },
    ))
}

fn entry_view(entry: &ScheduledCommand, now: Timestamp) -> ScheduleView {
    ScheduleView {
        name: entry.name,
        command: entry.command,
        description: entry.description,
        expression: entry.frequency.expression(),
        recurrence: entry.frequency.label(),
        timezone: "UTC",
        next_run: entry.frequency.next_run(now),
        active: true,
    }
}
