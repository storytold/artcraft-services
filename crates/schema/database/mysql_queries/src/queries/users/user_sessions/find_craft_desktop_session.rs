use sqlx::{Executor, MySql};

pub struct FindCraftDesktopSessionArgs<'a, T> {
  pub session_token: &'a str,
  pub mysql_executor: T,
}

pub struct CraftDesktopSession {
  pub user_token: String,
  pub craft_session_digest: Vec<u8>,
}

pub async fn find_craft_desktop_session<'c, T>(args: FindCraftDesktopSessionArgs<'_, T>) -> Result<Option<CraftDesktopSession>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_as!(
    CraftDesktopSession,
    r#"
SELECT s.user_token, s.maybe_craft_session_digest AS `craft_session_digest!: Vec<u8>`
FROM user_sessions s JOIN users u ON u.token = s.user_token
WHERE s.token = ? AND s.maybe_craft_session_digest IS NOT NULL
  AND s.deleted_at IS NULL AND s.expires_at > NOW() AND s.maybe_impersonation_user_token IS NULL
  AND u.is_banned = FALSE AND u.user_deleted_at IS NULL AND u.mod_deleted_at IS NULL AND u.is_temporary = FALSE
"#,
    args.session_token,
  )
  .fetch_optional(args.mysql_executor)
  .await
}
