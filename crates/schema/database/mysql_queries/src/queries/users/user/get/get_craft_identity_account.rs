use sqlx::{Executor, MySql};
use tokens::tokens::users::UserToken;

pub struct GetCraftIdentityAccountArgs<'a, T> {
  pub user_token: &'a UserToken,
  pub mysql_executor: T,
}

pub struct CraftIdentityAccount {
  pub username: String,
  pub password_version: u32,
}

/// Read the current eligible ArtCraft account from the writer.
pub async fn get_craft_identity_account<'c, T>(args: GetCraftIdentityAccountArgs<'_, T>) -> Result<Option<CraftIdentityAccount>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_as!(
    CraftIdentityAccount,
    r#"SELECT username, password_version FROM users
WHERE token = ? AND is_banned = FALSE AND is_temporary = FALSE
  AND user_deleted_at IS NULL AND mod_deleted_at IS NULL"#,
    args.user_token.as_str(),
  )
  .fetch_optional(args.mysql_executor)
  .await
}
