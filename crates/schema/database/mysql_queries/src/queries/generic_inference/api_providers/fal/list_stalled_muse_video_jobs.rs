use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_model_type::InferenceModelType;
use enums::common::job_status_plus::JobStatusPlus;
use sqlx::{Executor, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;

#[derive(Debug)]
pub struct StalledMuseVideoJob {
  pub id: i64,
  pub job_token: InferenceJobToken,
  pub request_id: String,
}

pub struct ListStalledMuseVideoJobsArgs<T> {
  pub after_id: i64,
  pub mysql_executor: T,
}

pub async fn list_stalled_muse_video_jobs<'c, T>(
  args: ListStalledMuseVideoJobsArgs<T>,
) -> Result<Vec<StalledMuseVideoJob>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  sqlx::query_as!(
    StalledMuseVideoJob,
    r#"
SELECT
  id,
  token as `job_token: InferenceJobToken`,
  maybe_external_third_party_id as `request_id!`
FROM generic_inference_jobs
WHERE maybe_external_third_party = ?
  AND maybe_model_type = ?
  AND status IN (?, ?, ?)
  AND maybe_external_third_party_id IS NOT NULL
  AND created_at BETWEEN NOW() - INTERVAL 1 DAY AND NOW() - INTERVAL 2 MINUTE
  AND id > ?
ORDER BY id
LIMIT 64
    "#,
    InferenceJobExternalThirdParty::Fal.to_str(),
    InferenceModelType::MuseVideo2.to_str(),
    JobStatusPlus::Pending.to_str(),
    JobStatusPlus::Started.to_str(),
    JobStatusPlus::AttemptFailed.to_str(),
    args.after_id,
  )
  .fetch_all(args.mysql_executor)
  .await
}
