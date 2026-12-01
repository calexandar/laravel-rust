use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::polls;
use crate::models::{Poll, Question};

#[laravel::input]
#[validate(anyone)]
pub struct AskQuestion {
    #[validate(required, max_length(200))]
    pub body: String,
}

pub async fn store(poll: Poll, Valid(input): Valid<AskQuestion>) -> laravel::Result<Redirect> {
    create!(Question {
        poll_id: poll.id,
        body: input.body.trim().to_string(),
    })
    .await?;

    polls::announce(poll.id).await?;

    Ok(Redirect::back())
}
