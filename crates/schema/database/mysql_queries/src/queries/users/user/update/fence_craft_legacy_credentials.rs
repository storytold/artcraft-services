use sqlx::{Executor, MySql};
use tokens::tokens::google_sign_in_accounts::GoogleSignInAccountToken;
use tokens::tokens::users::UserToken;

pub struct FenceCraftLegacyCredentialsArgs<'a, E> {
  pub user_token: &'a UserToken,
  pub credential_version: u32,
  pub google_link_id: Option<&'a GoogleSignInAccountToken>,
  pub mysql_executor: E,
}

/// Freeze native credential writes only while the proven version and account still match.
/// SQLx uses CLIENT_FOUND_ROWS, so retrying a successful fence also matches one row.
pub async fn fence_craft_legacy_credentials<'c, E>(
  args: FenceCraftLegacyCredentialsArgs<'_, E>,
) -> Result<bool, sqlx::Error>
where
  E: Executor<'c, Database = MySql>,
{
  let google_link_id = args.google_link_id.map(|link| link.as_str());
  let result = sqlx::query!(
    r#"UPDATE users u
       LEFT JOIN google_sign_in_accounts g ON g.token = ? AND g.maybe_user_token = u.token
       SET u.craft_identity_legacy_credentials_fenced = TRUE
       WHERE u.token = ? AND NOT u.is_banned AND NOT u.is_temporary
         AND u.user_deleted_at IS NULL AND u.mod_deleted_at IS NULL
         AND ((? IS NULL AND u.password_version = ?) OR (? IS NOT NULL AND g.version = ?))"#,
    google_link_id,
    args.user_token.as_str(),
    google_link_id,
    args.credential_version,
    google_link_id,
    args.credential_version,
  )
  .execute(args.mysql_executor)
  .await?;
  Ok(result.rows_affected() == 1)
}
