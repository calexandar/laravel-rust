use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("options", |table| {
            table.id();
            table.big_integer("poll_id").constrained().cascade_on_delete();
            table.string("label");
            table.integer("votes_count").default(0);
            table.timestamps();
        })
        .await
}
