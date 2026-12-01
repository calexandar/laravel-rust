use laravel::prelude::*;

use crate::http::handlers::polls;
use crate::models::{Poll, Question};

pub async fn store(poll: Poll, question: Question, session: Session) -> laravel::Result<Redirect> {
    if question.poll_id != poll.id {
        return Err(laravel::abort(404));
    }

    let key = format!("question.{}.upvoted", question.id);

    if session.get::<bool>(&key).unwrap_or(false) {
        Question::query()
            .filter(Question::id.eq(question.id))
            .filter(Question::upvotes_count.gt(0))
            .decrement(Question::upvotes_count, 1)
            .await?;
        session.forget(&key);
    } else {
        Question::query()
            .filter(Question::id.eq(question.id))
            .increment(Question::upvotes_count, 1)
            .await?;
        session.put(&key, true);
    }

    polls::announce(poll.id).await?;

    Ok(Redirect::back())
}
