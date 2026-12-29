use log::error;
use mysql_queries::queries::wallets::generation_charge_recovery::delete_generation_charge_recovery::{
  delete_generation_charge_recovery, DeleteGenerationChargeRecoveryArgs,
};
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::GenerationChargeRecovery;
use mysql_queries::queries::wallets::refund::refund_unregistered_generation_charge::refund_unregistered_generation_charge;
use sqlx::{MySql, MySqlPool, Transaction};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;

pub async fn require_charge_for_job_registration(
  job_token: &InferenceJobToken,
  ledger_entry_token: &WalletLedgerEntryToken,
  transaction: &mut Transaction<'_, MySql>,
) -> Result<(), CommonWebError> {
  let claimed = delete_generation_charge_recovery(DeleteGenerationChargeRecoveryArgs {
    job_token,
    ledger_entry_token,
    mysql_executor: &mut **transaction,
  }).await.map_err(CommonWebError::from_error)?;
  if !claimed {
    return Err(CommonWebError::from_anyhow_error(anyhow::anyhow!(
      "Generation charge expired before job {} could be registered", job_token.as_str(),
    )));
  }
  Ok(())
}

pub async fn refund_failed_generation_submission(pool: &MySqlPool, charge: GenerationChargeRecovery) {
  if let Err(err) = refund_now(pool, &charge).await {
    error!("Refund for unregistered job {} will be retried by the worker: {err:?}", charge.job_token.as_str());
  }
}

async fn refund_now(pool: &MySqlPool, charge: &GenerationChargeRecovery) -> anyhow::Result<()> {
  let mut transaction = pool.begin().await?;
  refund_unregistered_generation_charge(charge, &mut transaction).await?;
  transaction.commit().await?;
  Ok(())
}
