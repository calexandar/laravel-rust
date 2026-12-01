use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Poll, PollOption, Question};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let poll = create!(Poll {
        title: "What should we build next?",
        slug: "what-should-we-build-next",
    })
    .await?;

    for label in ["Dark mode", "Mobile app", "Public API"] {
        create!(PollOption {
            poll_id: poll.id,
            label,
        })
        .await?;
    }

    for body in [
        "Can we get real-time notifications?",
        "Please add keyboard shortcuts.",
    ] {
        create!(Question {
            poll_id: poll.id,
            body,
        })
        .await?;
    }

    Ok(())
}
