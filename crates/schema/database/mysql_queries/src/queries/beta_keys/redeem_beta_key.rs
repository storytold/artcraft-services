use sqlx::{MySql, Transaction};

use errors::AnyhowResult;
use tokens::tokens::users::UserToken;

/// Claim an unredeemed beta key for a user. Returns `false` (and changes nothing) when the key had
/// already been redeemed, including by a concurrent request that committed first.
pub async fn redeem_beta_key<'a, 'b>(
  key_value: &'a str,
  redeemer_user_token: &'a UserToken,
  //mysql_executor: E
  transaction: &'a mut Transaction<'b, MySql>,
)
  -> AnyhowResult<bool>
  //where E: 'e + Executor<'c, Database = MySql>
{
  let result = sqlx::query!(
        r#"
UPDATE beta_keys
SET
  maybe_redeemer_user_token = ?,
  maybe_redeemed_at = CURRENT_TIMESTAMP
WHERE
  key_value = ?
  AND maybe_redeemer_user_token IS NULL
  AND maybe_redeemed_at IS NULL
LIMIT 1
        "#,
       redeemer_user_token.as_str(),
       key_value
      )
      .execute(&mut **transaction)
      .await?;

  Ok(result.rows_affected() > 0)
}
