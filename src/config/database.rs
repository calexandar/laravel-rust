use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "sqlite",
            ConnectionConfig::new("sqlite://storage/app/database.sqlite?mode=rwc")
                .initialize("PRAGMA foreign_keys = ON;")
                .initialize("PRAGMA journal_mode = WAL;")
                .max_connections(1),
        )
        .apply_env(env);

    database
}
