use std::path::PathBuf;

use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};
use laravel::db::sqlx::sqlite::{SqliteConnectOptions, SqliteJournalMode};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    let base = std::env::current_dir().unwrap_or_default();
    let filename = base.join("storage/app/database.sqlite");
    let filename = PathBuf::from(filename.to_string_lossy().replace('\\', "/"));

    let options = SqliteConnectOptions::new()
        .filename(filename)
        .create_if_missing(true)
        .foreign_keys(true)
        .journal_mode(SqliteJournalMode::Wal);

    database.add_connection("sqlite", ConnectionConfig::sqlite(options).max_connections(1));

    database
}
