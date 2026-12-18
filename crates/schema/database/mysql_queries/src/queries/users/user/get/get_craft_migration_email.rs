use sqlx::{Executor, MySql};
use tokens::tokens::users::UserToken;

pub struct GetCraftMigrationEmailArgs<'a, T> {
  pub user_token: &'a UserToken,
  pub mysql_executor: T,
}

/// Only address verification still attached to the current email is eligible.
pub async fn get_craft_migration_email<'c, T>(args: GetCraftMigrationEmailArgs<'_, T>) -> Result<Option<String>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_scalar!(
    r#"SELECT email_address FROM users
WHERE token = ? AND is_banned = FALSE AND is_temporary = FALSE AND email_is_synthetic = FALSE
  AND (email_confirmed = TRUE OR email_confirmed_by_google = TRUE)
  AND user_deleted_at IS NULL AND mod_deleted_at IS NULL"#,
    args.user_token.as_str(),
  )
  .fetch_optional(args.mysql_executor)
  .await
}
