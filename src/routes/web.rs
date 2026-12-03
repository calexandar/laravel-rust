use laravel::prelude::*;

use crate::http::handlers::{
    dashboard, demo, execution_cancellations, executions, failed_jobs, logs, polls, questions, schedules, search,
    settings, upvotes, votes, workers, workflows,
};

pub fn routes(route: &mut Router) {
    route.get("/", polls::index);
    route.post("/polls", polls::store);
    route.get("/p/{poll:slug}", polls::show);
    route.post("/p/{poll:slug}/votes", votes::store);
    route.post("/p/{poll:slug}/questions", questions::store);
    route.post("/p/{poll:slug}/questions/{question}/upvotes", upvotes::store);

    route.get("/dashboard", dashboard::index);
    route.post("/demo/start", demo::store);
    route.get("/workflows", workflows::index);
    route.get("/workflows/{workflow}", workflows::show);
    route.get("/executions", executions::index);
    route.get("/executions/{run}", executions::show);
    route.post("/executions/{run}/cancellations", execution_cancellations::store);
    route.get("/schedules", schedules::index);
    route.get("/workers", workers::index);
    route.get("/failed-jobs", failed_jobs::index);
    route.get("/logs", logs::index);
    route.get("/search", search::index);
    route.get("/settings", settings::index);

    route.fallback(async || laravel::abort(404));
}
