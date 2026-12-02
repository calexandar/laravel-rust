use app::models::{Poll, PollOption, Question};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn poll_with_options(slug: &str, labels: &[&str]) -> (Poll, Vec<PollOption>) {
    let poll = create!(Poll {
        title: "Test poll".to_string(),
        slug: slug.to_string(),
    })
    .await
    .expect("the poll should be created");

    let mut options = Vec::new();
    for label in labels {
        options.push(
            create!(PollOption {
                poll_id: poll.id,
                label: label.to_string(),
            })
            .await
            .expect("the option should be created"),
        );
    }

    (poll, options)
}

#[laravel::test]
async fn home_lists_polls_with_totals(app: Application) -> laravel::Result<()> {
    let (poll, options) = poll_with_options("demo", &["A", "B"]).await;

    PollOption::query()
        .filter(PollOption::id.eq(options[0].id))
        .increment(PollOption::votes_count, 3)
        .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("polls.0.title", json!("Test poll"))
        .equals("polls.0.slug", json!(poll.slug))
        .equals("polls.0.total_votes", json!(3));

    Ok(())
}

#[laravel::test]
async fn creating_a_poll_stores_its_options_and_redirects(app: Application) -> laravel::Result<()> {
    app.post("/polls")
        .json(json!({
            "title": "What should we build next?",
            "option_1": "A CLI",
            "option_2": "A website",
            "option_3": "",
            "option_4": null,
        }))
        .await
        .assert_redirect_to("/p/what-should-we-build-next");

    app.assert_database_count("polls", 1).await;
    app.assert_database_count("options", 2).await;
    app.assert_database_has("polls", json!({ "slug": "what-should-we-build-next" }))
        .await;
    app.assert_database_has("options", json!({ "label": "A CLI" })).await;
    app.assert_database_has("options", json!({ "label": "A website" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn duplicate_titles_get_a_unique_slug(app: Application) -> laravel::Result<()> {
    app.post("/polls")
        .json(json!({ "title": "Same title", "option_1": "Yes", "option_2": "No" }))
        .await
        .assert_redirect_to("/p/same-title");

    app.post("/polls")
        .json(json!({ "title": "Same title", "option_1": "Yes", "option_2": "No" }))
        .await
        .assert_redirect_to("/p/same-title-2");

    app.assert_database_count("polls", 2).await;

    Ok(())
}

#[laravel::test]
async fn creating_a_poll_requires_a_title_and_two_options(app: Application) -> laravel::Result<()> {
    app.post("/polls")
        .from("/")
        .json(json!({ "title": "", "option_1": "Only one" }))
        .await
        .assert_unprocessable()
        .assert_json_path("errors.title", json!(["The title field is required."]))
        .assert_json_path("errors.option_2", json!(["The option 2 field is required."]));

    app.assert_database_count("polls", 0).await;

    Ok(())
}

#[laravel::test]
async fn voting_toggles_and_switches_between_options(app: Application) -> laravel::Result<()> {
    let (poll, options) = poll_with_options("vote", &["A", "B"]).await;
    let vote_url = format!("/p/{}/votes", poll.slug);
    let page = format!("/p/{}", poll.slug);

    let first = app
        .post(&vote_url)
        .from(&page)
        .json(json!({ "option_id": options[0].id }))
        .await;
    first.assert_redirect_back();
    app.assert_database_has("options", json!({ "id": options[0].id, "votes_count": 1 }))
        .await;

    app.post(&vote_url)
        .from(&page)
        .with_cookies_from(&first)
        .json(json!({ "option_id": options[0].id }))
        .await
        .assert_redirect_back();
    app.assert_database_has("options", json!({ "id": options[0].id, "votes_count": 0 }))
        .await;

    let switched = app
        .post(&vote_url)
        .from(&page)
        .json(json!({ "option_id": options[0].id }))
        .await;
    switched.assert_redirect_back();

    app.post(&vote_url)
        .from(&page)
        .with_cookies_from(&switched)
        .json(json!({ "option_id": options[1].id }))
        .await
        .assert_redirect_back();

    app.assert_database_has("options", json!({ "id": options[0].id, "votes_count": 0 }))
        .await;
    app.assert_database_has("options", json!({ "id": options[1].id, "votes_count": 1 }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_poll_rejects_an_option_from_another_poll(app: Application) -> laravel::Result<()> {
    let (first, _) = poll_with_options("first", &["A", "B"]).await;
    let (_, other_options) = poll_with_options("second", &["C", "D"]).await;

    app.post(format!("/p/{}/votes", first.slug))
        .json(json!({ "option_id": other_options[0].id }))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn questions_are_stored_and_sorted_by_upvotes(app: Application) -> laravel::Result<()> {
    let (poll, _) = poll_with_options("qa", &["A", "B"]).await;

    let page = format!("/p/{}", poll.slug);

    app.post(format!("/p/{}/questions", poll.slug))
        .from(&page)
        .json(json!({ "body": "First question" }))
        .await
        .assert_redirect_back();

    let second = app
        .post(format!("/p/{}/questions", poll.slug))
        .from(&page)
        .json(json!({ "body": "Second question" }))
        .await;
    second.assert_redirect_back();

    app.assert_database_count("questions", 2).await;
    app.assert_database_has("questions", json!({ "body": "Second question" }))
        .await;

    let question = Question::query()
        .filter(Question::body.eq("Second question"))
        .first()
        .await?
        .expect("the question should exist");

    app.post(format!("/p/{}/questions/{}/upvotes", poll.slug, question.id))
        .from(&page)
        .await
        .assert_redirect_back();

    app.get(format!("/p/{}", poll.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("PollShow")
        .equals("poll.questions.0.body", json!("Second question"))
        .equals("poll.questions.0.upvotes", json!(1));

    Ok(())
}

#[laravel::test]
async fn upvoting_toggles_and_is_scoped_to_the_poll(app: Application) -> laravel::Result<()> {
    let (poll, _) = poll_with_options("upvote", &["A", "B"]).await;
    let (other, _) = poll_with_options("other", &["C", "D"]).await;

    let question = create!(Question {
        poll_id: poll.id,
        body: "Worth upvoting?".to_string(),
    })
    .await?;

    let upvote_url = format!("/p/{}/questions/{}/upvotes", poll.slug, question.id);
    let page = format!("/p/{}", poll.slug);

    let first = app.post(&upvote_url).from(&page).await;
    first.assert_redirect_back();
    app.assert_database_has("questions", json!({ "id": question.id, "upvotes_count": 1 }))
        .await;

    app.post(&upvote_url)
        .from(&page)
        .with_cookies_from(&first)
        .await
        .assert_redirect_back();
    app.assert_database_has("questions", json!({ "id": question.id, "upvotes_count": 0 }))
        .await;

    app.post(format!("/p/{}/questions/{}/upvotes", other.slug, question.id))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn showing_a_poll_includes_options_and_the_session_vote(app: Application) -> laravel::Result<()> {
    let (poll, options) = poll_with_options("show", &["A", "B"]).await;

    let vote = app
        .post(format!("/p/{}/votes", poll.slug))
        .from(&format!("/p/{}", poll.slug))
        .json(json!({ "option_id": options[0].id }))
        .await;
    vote.assert_redirect_back();

    app.get(format!("/p/{}", poll.slug))
        .with_cookies_from(&vote)
        .await
        .assert_ok()
        .assert_inertia()
        .component("PollShow")
        .equals("poll.title", json!("Test poll"))
        .equals("poll.total_votes", json!(1))
        .equals("poll.voted_option_id", json!(options[0].id))
        .equals("poll.options.0.votes", json!(1))
        .equals("poll.options.0.percentage", json!(100.0))
        .equals("poll.options.1.votes", json!(0));

    Ok(())
}
