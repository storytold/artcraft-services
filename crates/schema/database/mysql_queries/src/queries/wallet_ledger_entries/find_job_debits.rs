use sqlx::{Executor, MySql};

use enums::by_table::wallet_ledger_entries::wallet_ledger_entry_type::WalletLedgerEntryType;
use enums::common::payments_namespace::PaymentsNamespace;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

pub struct FindJobDebitsArgs<'a, T> {
  pub job_token: &'a InferenceJobToken,
  pub user_token: &'a UserToken,
  pub mysql_executor: T,
}

/// Find the original debit on jobs registered before the job row stored its ledger token.
pub async fn find_job_debits<'c, T>(args: FindJobDebitsArgs<'_, T>) -> Result<Vec<WalletLedgerEntryToken>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  let ids = sqlx::query!(
    r#"
SELECT ledger.token AS `token: WalletLedgerEntryToken`
FROM wallets
JOIN wallet_ledger_entries AS ledger ON ledger.wallet_token = wallets.token
WHERE wallets.wallet_namespace = ?
  AND wallets.owner_user_token = ?
  AND ledger.maybe_entity_ref = ?
  AND ledger.entry_type IN (?, ?, ?)
  AND ledger.credits_delta < 0
LIMIT 2
    "#,
    PaymentsNamespace::Artcraft.to_str(),
    args.user_token.as_str(),
    args.job_token.as_str(),
    WalletLedgerEntryType::DeductBanked.to_str(),
    WalletLedgerEntryType::DeductMonthly.to_str(),
    WalletLedgerEntryType::DeductMixed.to_str(),
  )
  .fetch_all(args.mysql_executor)
  .await?;

  Ok(ids.into_iter().map(|row| row.token).collect())
}
