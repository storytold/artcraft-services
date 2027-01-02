use std::marker::PhantomData;

use sqlx::{Executor, MySql};

pub struct MarkImpersonationTokenAsRedeemedArgs<'a, 'c: 'a, E>
  where E: 'a + Executor<'c, Database = MySql>
{
  pub user_impersonation_token: &'a str,
  pub ip_address_redemption: &'a str,

  pub mysql_executor: E,
  pub phantom: PhantomData<&'c E>,
}

/// Consume a single-use impersonation token. Returns `false` (and changes nothing) when the token
/// had already been redeemed, including by a concurrent request that committed first.
pub async fn mark_impersonation_token_as_redeemed<'a, 'c, E>(
  args: MarkImpersonationTokenAsRedeemedArgs<'a, 'c, E>,
) -> Result<bool, sqlx::Error>
  where E: 'a + Executor<'c, Database = MySql>
{
  let result = sqlx::query!(
    r#"
UPDATE user_impersonation_requests
SET
  is_redeemed = TRUE,
  ip_address_redemption = ?
WHERE user_impersonation_token = ?
  AND is_redeemed = FALSE
    "#,
    args.ip_address_redemption,
    args.user_impersonation_token,
  )
    .execute(args.mysql_executor)
    .await?;

  Ok(result.rows_affected() > 0)
}
