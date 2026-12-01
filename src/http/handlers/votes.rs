use laravel::prelude::*;

use crate::http::handlers::polls;
use crate::models::{Poll, PollOption};

#[laravel::input]
#[validate(anyone)]
pub struct CastVote {
    #[validate(required, exists(PollOption::id))]
    pub option_id: i64,
}

pub async fn store(poll: Poll, session: Session, Valid(input): Valid<CastVote>) -> laravel::Result<Redirect> {
    let option = PollOption::query()
        .filter(PollOption::id.eq(input.option_id))
        .filter(PollOption::poll_id.eq(poll.id))
        .first()
        .await?
        .or_abort(404)?;

    let key = format!("poll.{}.vote", poll.id);
    let previous = session.get::<i64>(&key);

    if previous == Some(option.id) {
        PollOption::query()
            .filter(PollOption::id.eq(option.id))
            .filter(PollOption::votes_count.gt(0))
            .decrement(PollOption::votes_count, 1)
            .await?;
        session.forget(&key);
    } else {
        if let Some(previous) = previous {
            PollOption::query()
                .filter(PollOption::id.eq(previous))
                .filter(PollOption::poll_id.eq(poll.id))
                .filter(PollOption::votes_count.gt(0))
                .decrement(PollOption::votes_count, 1)
                .await?;
        }

        PollOption::query()
            .filter(PollOption::id.eq(option.id))
            .increment(PollOption::votes_count, 1)
            .await?;
        session.put(&key, option.id);
    }

    polls::announce(poll.id).await?;

    Ok(Redirect::back())
}
