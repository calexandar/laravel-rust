use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

#[model(route_key = "slug")]
pub struct Poll {
    pub id: i64,
    pub title: String,
    pub slug: String,
    #[default]
    pub is_active: bool,
    #[has_many]
    pub options: HasMany<PollOption>,
    #[has_many]
    pub questions: HasMany<Question>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model(table = "options")]
pub struct PollOption {
    pub id: i64,
    pub poll_id: i64,
    pub label: String,
    #[default]
    pub votes_count: i32,
    #[belongs_to]
    pub poll: BelongsTo<Poll>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct Question {
    pub id: i64,
    pub poll_id: i64,
    pub body: String,
    #[default]
    pub upvotes_count: i32,
    #[belongs_to]
    pub poll: BelongsTo<Poll>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
