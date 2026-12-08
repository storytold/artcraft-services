use sqlx::{Executor, MySql};

use enums::by_table::generic_inference_jobs::inference_category::InferenceCategory;
use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_job_product_category::InferenceJobProductCategory;
use enums::by_table::generic_inference_jobs::inference_job_type::InferenceJobType;
use enums::common::generation::common_model_type::CommonModelType;
use enums::common::job_status_plus::JobStatusPlus;
use enums::common::platform_type::PlatformType;
use enums::common::visibility::Visibility;
use tokens::tokens::anonymous_visitor_tracking::AnonymousVisitorTrackingToken;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::non_unique::debug_logs_event_token::DebugLogEventToken;
use tokens::tokens::prompts::PromptToken;
use tokens::tokens::users::UserToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::errors::database_query_error::DatabaseQueryError;
use crate::queries::generic_inference::api_providers::common::insert_generic_inference_job_for_provider::{
  insert_generic_inference_job_for_provider, InsertGenericInferenceJobForProviderArgs,
};
use crate::queries::generic_inference::common::job_cost_estimates::JobCostEstimates;

pub struct InsertGenericInferenceJobForReplicateArgs<'a, T> {
  pub apriori_job_token: &'a InferenceJobToken,
  pub uuid_idempotency_token: &'a str,
  pub prediction_id: &'a str,
  pub maybe_model_type: Option<CommonModelType>,
  pub maybe_prompt_token: Option<&'a PromptToken>,
  pub maybe_wallet_ledger_entry_token: Option<&'a WalletLedgerEntryToken>,
  pub creator_user_token: &'a UserToken,
  pub maybe_avt_token: Option<&'a AnonymousVisitorTrackingToken>,
  pub creator_ip_address: &'a str,
  pub maybe_platform_type: Option<PlatformType>,
  pub maybe_cost_estimates: Option<JobCostEstimates>,
  pub maybe_debug_log_event_token: Option<&'a DebugLogEventToken>,
  pub mysql_executor: T,
}

pub async fn insert_generic_inference_job_for_replicate<'c, T>(
  args: InsertGenericInferenceJobForReplicateArgs<'_, T>,
) -> Result<InferenceJobToken, DatabaseQueryError>
where
  T: Executor<'c, Database = MySql> + 'c,
{
  insert_generic_inference_job_for_provider(InsertGenericInferenceJobForProviderArgs {
    apriori_job_token: args.apriori_job_token,
    uuid_idempotency_token: args.uuid_idempotency_token,
    job_type: InferenceJobType::ReplicateQueue,
    external_third_party: InferenceJobExternalThirdParty::Replicate,
    external_third_party_id: args.prediction_id,
    product_category: InferenceJobProductCategory::ReplicateImage,
    inference_category: InferenceCategory::ImageGeneration,
    maybe_model_type: args.maybe_model_type,
    maybe_prompt_token: args.maybe_prompt_token,
    maybe_wallet_ledger_entry_token: args.maybe_wallet_ledger_entry_token,
    maybe_inference_args: None,
    maybe_creator_user_token: Some(args.creator_user_token),
    maybe_avt_token: args.maybe_avt_token,
    creator_ip_address: args.creator_ip_address,
    creator_set_visibility: Visibility::Public,
    maybe_platform_type: args.maybe_platform_type,
    maybe_cost_estimates: args.maybe_cost_estimates,
    maybe_debug_log_event_token: args.maybe_debug_log_event_token,
    maybe_frontend_failure_category: None,
    maybe_failure_reason: None,
    status: JobStatusPlus::Pending,
    mysql_executor: args.mysql_executor,
    phantom: Default::default(),
  }).await?;
  Ok(args.apriori_job_token.clone())
}
