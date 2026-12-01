use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("polls", |table| {
            table.id();
            table.string("title");
            table.string("slug").unique();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
