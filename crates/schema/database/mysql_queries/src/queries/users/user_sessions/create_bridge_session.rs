use enums::by_table::user_sessions::user_web_session_creation_type::UserWebSessionCreationType;
use chrono::{DateTime, Utc};
use sqlx::{Executor, MySql};
use tokens::tokens::user_sessions::UserSessionToken;

pub const CRAFT_DESKTOP_SESSION_PREFIX: &str = "craftid_";

pub struct CreateBridgeSessionArgs<'a, T> {
  pub user_token: &'a str,
  pub ip_address: &'a str,
  pub maybe_craft_session: Option<(&'a [u8], DateTime<Utc>)>,
  pub mysql_executor: T,
}

/// Returns the inserted session ID, or None if the user cannot sign in.
/// Must share the transaction holding the challenge lock. A failed/expired
/// redemption rolls back this INSERT; no session is minted when merely approving.
pub async fn create_bridge_session<'c, T>(args: CreateBridgeSessionArgs<'_, T>) -> Result<Option<i64>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  let token = UserSessionToken::generate();
  let (session_token, maybe_digest, maybe_expires_at) = match args.maybe_craft_session {
    Some((digest, expires_at)) => (
      token.as_str().replacen(UserSessionToken::token_prefix(), CRAFT_DESKTOP_SESSION_PREFIX, 1),
      Some(digest),
      Some(expires_at),
    ),
    None => (token.as_str().to_owned(), None, None),
  };
  // FOR UPDATE orders session creation against password resets.
  let inserted = sqlx::query!(
    r#"
INSERT INTO user_sessions (token, user_token, ip_address_creation, maybe_creation_type, maybe_craft_session_digest, expires_at)
SELECT ?, token, ?, ?, ?, COALESCE(?, NOW() + INTERVAL 1 YEAR) FROM users
WHERE token = ? AND is_banned = FALSE AND user_deleted_at IS NULL AND mod_deleted_at IS NULL
  AND (? IS NULL OR is_temporary = FALSE)
FOR UPDATE
"#,
    session_token,
    args.ip_address,
    UserWebSessionCreationType::DeviceApproval.to_str(),
    maybe_digest,
    maybe_expires_at,
    args.user_token,
    maybe_digest,
  )
    .execute(args.mysql_executor)
    .await?;
  if inserted.rows_affected() != 1 {
    return Ok(None);
  }
  Ok(Some(inserted.last_insert_id() as i64))
}
