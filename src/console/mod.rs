mod inspire;

use laravel::schedule::{self, Schedule};
use laravel::time::Timestamp;
use serde::Serialize;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Frequency {
    EveryFiveMinutes,
    Hourly,
    Daily,
}

impl Frequency {
    pub const fn expression(self) -> &'static str {
        match self {
            Self::EveryFiveMinutes => "*/5 * * * *",
            Self::Hourly => "0 * * * *",
            Self::Daily => "0 0 * * *",
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Self::EveryFiveMinutes => "Every 5 minutes",
            Self::Hourly => "Hourly",
            Self::Daily => "Daily",
        }
    }

    pub fn next_run(self, now: Timestamp) -> Option<Timestamp> {
        let bucket = match self {
            Self::EveryFiveMinutes => 5 * 60 * 1_000,
            Self::Hourly => 60 * 60 * 1_000,
            Self::Daily => 24 * 60 * 60 * 1_000,
        };

        Timestamp::from_millisecond(((now.as_millisecond() / bucket) + 1) * bucket).ok()
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct ScheduledCommand {
    pub name: &'static str,
    pub command: &'static str,
    pub description: &'static str,
    pub frequency: Frequency,
}

pub const SCHEDULES: &[ScheduledCommand] = &[
    ScheduledCommand {
        name: "Workflow recovery",
        command: "workflow:recover",
        description: "Requeues workflow runs whose wake-up job went missing.",
        frequency: Frequency::EveryFiveMinutes,
    },
    ScheduledCommand {
        name: "Workflow pruning",
        command: "workflow:prune",
        description: "Removes workflow runs that finished more than 24 hours ago.",
        frequency: Frequency::Daily,
    },
    ScheduledCommand {
        name: "Inspiration",
        command: "inspire",
        description: "Displays an inspiring quote from the framework.",
        frequency: Frequency::Hourly,
    },
];

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    for entry in SCHEDULES {
        let task = schedule.command(entry.command);

        match entry.frequency {
            Frequency::EveryFiveMinutes => task.every_five_minutes(),
            Frequency::Hourly => task.hourly(),
            Frequency::Daily => task.daily(),
        };
    }
}
