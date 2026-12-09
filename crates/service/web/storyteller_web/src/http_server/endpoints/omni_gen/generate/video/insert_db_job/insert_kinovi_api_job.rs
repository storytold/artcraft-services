use mysql_queries::queries::generic_inference::api_providers::insert_polled_generation_job::{
  insert_polled_generation_job, InsertPolledGenerationJobArgs, PolledGenerationProvider,
};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::billing::wallets::recover_generation_charge::require_charge_for_job_registration;
use crate::http_server::common_responses::common_web_error::CommonWebError;

use super::shared_job_args::SharedJobArgs;

pub async fn insert_kinovi_api_job(
  task_id: &str,
  maybe_wallet_ledger_entry_token: Option<&WalletLedgerEntryToken>,
  shared: SharedJobArgs<'_, '_>,
) -> Result<InferenceJobToken, CommonWebError> {
  if let Some(ledger_entry_token) = maybe_wallet_ledger_entry_token {
    require_charge_for_job_registration(shared.apriori_job_token, ledger_entry_token, shared.transaction).await?;
  }
  insert_polled_generation_job(InsertPolledGenerationJobArgs {
    apriori_job_token: shared.apriori_job_token,
    uuid_idempotency_token: shared.idempotency_token,
    provider: PolledGenerationProvider::KinoviApi,
    external_job_id: task_id,
    maybe_model_type: shared.maybe_model_type,
    maybe_prompt_token: shared.maybe_prompt_token,
    maybe_wallet_ledger_entry_token,
    creator_user_token: shared.user_token,
    maybe_avt_token: shared.maybe_avt_token,
    creator_ip_address: shared.ip_address,
    maybe_platform_type: shared.maybe_platform_type,
    maybe_cost_estimates: shared.maybe_cost_estimates,
    maybe_debug_log_event_token: shared.maybe_debug_log_event_token,
    mysql_executor: &mut **shared.transaction,
  }).await.map_err(CommonWebError::from_error)
}
