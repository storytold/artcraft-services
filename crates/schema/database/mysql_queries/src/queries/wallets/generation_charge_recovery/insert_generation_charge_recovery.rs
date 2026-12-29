use sqlx::{Executor, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

pub struct InsertGenerationChargeRecoveryArgs<'a, T> {
  pub job_token: &'a InferenceJobToken,
  pub ledger_entry_token: &'a WalletLedgerEntryToken,
  pub mysql_executor: T,
}

pub async fn insert_generation_charge_recovery<'c, T>(
  args: InsertGenerationChargeRecoveryArgs<'_, T>,
) -> Result<(), sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query!(
    "INSERT INTO generation_charge_recovery (job_token, ledger_entry_token, recover_after) VALUES (?, ?, UTC_TIMESTAMP(6) + INTERVAL 5 MINUTE)",
    args.job_token.as_str(),
    args.ledger_entry_token.as_str(),
  ).execute(args.mysql_executor).await?;
  Ok(())
}
