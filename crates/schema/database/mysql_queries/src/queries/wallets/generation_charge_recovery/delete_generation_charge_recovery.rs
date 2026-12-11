use sqlx::{Executor, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

pub struct DeleteGenerationChargeRecoveryArgs<'a, T> {
  pub job_token: &'a InferenceJobToken,
  pub ledger_entry_token: &'a WalletLedgerEntryToken,
  pub mysql_executor: T,
}

pub async fn delete_generation_charge_recovery<'c, T>(
  args: DeleteGenerationChargeRecoveryArgs<'_, T>,
) -> Result<bool, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  let result = sqlx::query!(
    "DELETE FROM generation_charge_recovery WHERE job_token = ? AND ledger_entry_token = ?",
    args.job_token.as_str(),
    args.ledger_entry_token.as_str(),
  ).execute(args.mysql_executor).await?;
  Ok(result.rows_affected() == 1)
}
