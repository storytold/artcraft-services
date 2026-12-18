use sqlx::{Executor, MySql};
use tokens::tokens::password_reset::PasswordResetToken;
use tokens::tokens::users::UserToken;

pub struct CreatePasswordResetArgs<'a, E> {
  pub user_token: &'a UserToken,
  pub password_version: u32,
  pub ip_address: &'a str,
  pub secret_key: &'a str,
  pub mysql_executor: E,
}

pub async fn create_password_reset<'c, E>(args: CreatePasswordResetArgs<'_, E>) -> Result<bool, sqlx::Error>
where
  E: Executor<'c, Database = MySql>,
{
  let token = PasswordResetToken::generate();
  let result = sqlx::query!(
    r#"INSERT INTO user_password_resets
       (token, user_token, public_reset_token, current_password_version, ip_address_creation, expires_at)
       SELECT ?, token, ?, password_version, ?, NOW() + INTERVAL 3 HOUR
       FROM users
       WHERE token = ? AND password_version = ?
         AND NOT craft_identity_legacy_credentials_fenced AND NOT is_banned
         AND user_deleted_at IS NULL AND mod_deleted_at IS NULL
       FOR SHARE"#,
    token,
    args.secret_key,
    args.ip_address,
    args.user_token,
    args.password_version,
  )
  .execute(args.mysql_executor)
  .await?;
  Ok(result.rows_affected() == 1)
}
