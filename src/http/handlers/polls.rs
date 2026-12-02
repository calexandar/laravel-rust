use laravel::inertia::{self, LiveChannel, LiveListener, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Poll, PollOption, Question};

#[derive(Serialize)]
struct PollSummary {
    title: String,
    slug: String,
    total_votes: i32,
    questions: u64,
}

#[derive(Serialize)]
struct OptionView {
    id: i64,
    label: String,
    votes: i32,
    percentage: f64,
}

#[derive(Serialize)]
struct QuestionView {
    id: i64,
    body: String,
    upvotes: i32,
    upvoted: bool,
}

#[derive(Serialize)]
struct PollView {
    id: i64,
    title: String,
    slug: String,
    is_active: bool,
    total_votes: i32,
    options: Vec<OptionView>,
    questions: Vec<QuestionView>,
    voted_option_id: Option<i64>,
}

#[laravel::input]
#[validate(anyone)]
pub struct StorePoll {
    #[validate(required, max_length(200))]
    pub title: String,
    #[validate(required, max_length(120))]
    pub option_1: String,
    #[validate(required, max_length(120))]
    pub option_2: String,
    #[validate(max_length(120))]
    pub option_3: Option<String>,
    #[validate(max_length(120))]
    pub option_4: Option<String>,
    #[validate(max_length(120))]
    pub option_5: Option<String>,
}

pub async fn index() -> laravel::Result<Page> {
    let polls = Poll::query().order_by(Poll::id.desc()).limit(12).get().await?;

    let mut summaries = Vec::with_capacity(polls.len());

    for poll in polls {
        let options = PollOption::query()
            .filter(PollOption::poll_id.eq(poll.id))
            .get()
            .await?;
        let total_votes = options.iter().map(|option| option.votes_count).sum();
        let questions = Question::query().filter(Question::poll_id.eq(poll.id)).count().await?;

        summaries.push(PollSummary {
            title: poll.title,
            slug: poll.slug,
            total_votes,
            questions,
        });
    }

    Ok(inertia::render("Home", props! { polls => summaries }))
}

pub async fn store(Valid(input): Valid<StorePoll>) -> laravel::Result<Redirect> {
    let title = input.title.trim().to_string();
    let slug = unique_slug(&title).await?;
    let poll = create!(Poll { title, slug }).await?;

    for label in [
        Some(input.option_1),
        Some(input.option_2),
        input.option_3,
        input.option_4,
        input.option_5,
    ] {
        let Some(label) = label else { continue };
        let label = label.trim().to_string();

        if label.is_empty() {
            continue;
        }

        create!(PollOption {
            poll_id: poll.id,
            label,
        })
        .await?;
    }

    announce(poll.id).await?;

    Ok(Redirect::to(format!("/p/{}", poll.slug)))
}

pub async fn show(poll: Poll, session: Session) -> laravel::Result<Page> {
    let options = PollOption::query()
        .filter(PollOption::poll_id.eq(poll.id))
        .order_by(PollOption::id.asc())
        .get()
        .await?;

    let questions = Question::query()
        .filter(Question::poll_id.eq(poll.id))
        .order_by(Question::upvotes_count.desc())
        .order_by(Question::id.asc())
        .get()
        .await?;

    let view = poll_view(&poll, &options, &questions, &session);
    let channel = LiveChannel::public(format!("poll.{}", poll.id));

    Ok(inertia::render(
        "PollShow",
        props! {
            poll => inertia::live(view, [LiveListener::new(channel, ["PollUpdated"])]),
        },
    ))
}

fn poll_view(poll: &Poll, options: &[PollOption], questions: &[Question], session: &Session) -> PollView {
    let total_votes: i32 = options.iter().map(|option| option.votes_count).sum();

    let options = options
        .iter()
        .map(|option| OptionView {
            id: option.id,
            label: option.label.clone(),
            votes: option.votes_count,
            percentage: if total_votes > 0 {
                (f64::from(option.votes_count) / f64::from(total_votes)) * 100.0
            } else {
                0.0
            },
        })
        .collect();

    let questions = questions
        .iter()
        .map(|question| QuestionView {
            id: question.id,
            body: question.body.clone(),
            upvotes: question.upvotes_count,
            upvoted: session
                .get::<bool>(&format!("question.{}.upvoted", question.id))
                .unwrap_or(false),
        })
        .collect();

    PollView {
        id: poll.id,
        title: poll.title.clone(),
        slug: poll.slug.clone(),
        is_active: poll.is_active,
        total_votes,
        options,
        questions,
        voted_option_id: session.get::<i64>(&format!("poll.{}.vote", poll.id)),
    }
}

async fn unique_slug(title: &str) -> laravel::Result<String> {
    let base = title.slug();
    let base = if base.is_empty() { "poll".to_string() } else { base };
    let mut slug = base.clone();
    let mut suffix = 2;

    while Poll::query().filter(Poll::slug.eq(slug.clone())).exists().await? {
        slug = format!("{base}-{suffix}");
        suffix += 1;
    }

    Ok(slug)
}

pub(crate) async fn announce(poll_id: i64) -> laravel::Result<()> {
    laravel::broadcast::public(format!("poll.{poll_id}"))
        .send("PollUpdated", serde_json::json!({}))
        .to_others()
        .await
}
