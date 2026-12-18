use enums::by_table::user_login_challenges::user_login_challenge_failure_type::UserLoginChallengeFailureType;
use enums::by_table::user_login_challenges::user_login_challenge_status::UserLoginChallengeStatus;
use sqlx::{Executor, MySql};

use super::login_challenge::LoginChallenge;

pub struct LockByApprovalArgs<'a, T> {
  pub approval_hash: &'a [u8],
  pub mysql_executor: T,
}

/// Use the caller's transaction to retain the row lock for subsequent decisions.
/// The approval token cannot be used in device lookups.
pub async fn lock_by_approval<'c, T>(args: LockByApprovalArgs<'_, T>) -> Result<Option<LoginChallenge>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_as!(
    LoginChallenge,
    r#"
SELECT id, confirmation_code, status AS `status: UserLoginChallengeStatus`, maybe_deciding_user_token, maybe_redeemed_user_session_id,
  maybe_craft_session_digest AS `maybe_craft_session_digest: Vec<u8>`,
  maybe_failure_type AS `maybe_failure_type: UserLoginChallengeFailureType`, ip_address_creation, expires_at
FROM user_login_challenges WHERE approval_token_sha256 = ? FOR UPDATE
"#,
    args.approval_hash
  )
    .fetch_optional(args.mysql_executor)
    .await
}
