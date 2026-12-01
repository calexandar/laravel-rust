use laravel::prelude::*;

use crate::http::handlers::{polls, questions, upvotes, votes};

pub fn routes(route: &mut Router) {
    route.get("/", polls::index);
    route.post("/polls", polls::store);
    route.get("/p/{poll:slug}", polls::show);
    route.post("/p/{poll:slug}/votes", votes::store);
    route.post("/p/{poll:slug}/questions", questions::store);
    route.post("/p/{poll:slug}/questions/{question}/upvotes", upvotes::store);

    route.fallback(async || laravel::abort(404));
}
