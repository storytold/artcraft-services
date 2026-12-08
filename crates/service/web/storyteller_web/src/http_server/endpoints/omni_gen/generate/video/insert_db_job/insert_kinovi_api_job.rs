use enums::by_table::generic_inference_jobs::inference_category::InferenceCategory;
use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_job_product_category::InferenceJobProductCategory;
use enums::by_table::generic_inference_jobs::inference_job_type::InferenceJobType;
use enums::common::job_status_plus::JobStatusPlus;
use enums::common::visibility::Visibility;
use mysql_queries::queries::generic_inference::api_providers::common::insert_generic_inference_job_for_provider::{
  insert_generic_inference_job_for_provider, InsertGenericInferenceJobForProviderArgs,
};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;

use super::shared_job_args::SharedJobArgs;

pub async fn insert_kinovi_api_job(
  task_id: &str,
  maybe_wallet_ledger_entry_token: Option<&WalletLedgerEntryToken>,
  shared: SharedJobArgs<'_, '_>,
) -> Result<InferenceJobToken, CommonWebError> {
  insert_generic_inference_job_for_provider(InsertGenericInferenceJobForProviderArgs {
    apriori_job_token: shared.apriori_job_token,
    uuid_idempotency_token: shared.idempotency_token,
    job_type: InferenceJobType::KinoviApiQueue,
    external_third_party: InferenceJobExternalThirdParty::KinoviApi,
    external_third_party_id: task_id,
    product_category: InferenceJobProductCategory::KinoviApiVideo,
    inference_category: InferenceCategory::VideoGeneration,
    maybe_model_type: shared.maybe_model_type,
    maybe_prompt_token: shared.maybe_prompt_token,
    maybe_wallet_ledger_entry_token,
    maybe_inference_args: None,
    maybe_creator_user_token: Some(shared.user_token),
    maybe_avt_token: shared.maybe_avt_token,
    creator_ip_address: shared.ip_address,
    creator_set_visibility: Visibility::Public,
    maybe_platform_type: shared.maybe_platform_type,
    maybe_cost_estimates: shared.maybe_cost_estimates,
    maybe_debug_log_event_token: shared.maybe_debug_log_event_token,
    maybe_frontend_failure_category: None,
    maybe_failure_reason: None,
    status: JobStatusPlus::Pending,
    mysql_executor: &mut **shared.transaction,
    phantom: Default::default(),
  }).await.map_err(CommonWebError::from_error)?;
  Ok(shared.apriori_job_token.clone())
}
