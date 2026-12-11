use sqlx::{Executor, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

pub struct GenerationChargeRecovery {
  pub job_token: InferenceJobToken,
  pub ledger_entry_token: WalletLedgerEntryToken,
}

pub struct ListDueGenerationChargesArgs<T> {
  pub mysql_executor: T,
}

pub async fn list_due_generation_charges<'c, T>(
  args: ListDueGenerationChargesArgs<T>,
) -> Result<Vec<GenerationChargeRecovery>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_as!(
    GenerationChargeRecovery,
    r#"SELECT job_token AS `job_token: InferenceJobToken`, ledger_entry_token AS `ledger_entry_token: WalletLedgerEntryToken`
FROM generation_charge_recovery
WHERE recover_after <= UTC_TIMESTAMP(6)
ORDER BY recover_after, job_token
LIMIT 32"#,
  ).fetch_all(args.mysql_executor).await
}
