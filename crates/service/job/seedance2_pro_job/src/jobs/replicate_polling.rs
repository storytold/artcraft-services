use std::time::Duration;

use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_job_type::InferenceJobType;
use kinovi_web_client::requests::poll_orders::failure_reason::FailureReason;
use kinovi_web_client::requests::poll_orders::poll_orders::{MediaResult, OrderMediaType, OrderStatus, TaskStatus};
use log::warn;
use mysql_queries::queries::generic_inference::api_providers::kinovi_web::list_pending_kinovi_web_video_jobs::list_pending_kinovi_web_video_jobs;
use rand::seq::SliceRandom;
use replicate_client::{PredictionResult, ReplicateClient};

use crate::job_dependencies::JobDependencies;
use crate::order_reconciler::OrderSource;
use crate::with_deadline::{DATABASE_DEADLINE, with_deadline};

const HEARTBEAT_NAME: &str = "replicate_polling";
const MAX_TASKS_PER_TICK: usize = 8;
const POLL_INTERVAL: Duration = Duration::from_secs(5);

pub async fn poll_replicate(deps: JobDependencies, client: ReplicateClient) {
  while !deps.application_shutdown.get() {
    deps.heartbeats.beat(HEARTBEAT_NAME);
    if let Err(err) = poll_pending_predictions(&deps, &client).await {
      warn!("Unable to list pending Replicate predictions: {err}");
      let _ = deps.job_stats.increment_failure_count();
    }
    tokio::select! {
      _ = deps.shutdown_notify.notified() => {}
      _ = tokio::time::sleep(POLL_INTERVAL) => {}
    }
  }
}

async fn poll_pending_predictions(deps: &JobDependencies, client: &ReplicateClient) -> anyhow::Result<()> {
  let mut jobs = with_deadline(
    "Replicate pending jobs query",
    DATABASE_DEADLINE,
    list_pending_kinovi_web_video_jobs(
      &deps.mysql_pool,
      InferenceJobExternalThirdParty::Replicate,
      InferenceJobType::ReplicateQueue,
    ),
  ).await?;
  jobs.shuffle(&mut rand::rng());
  for job in jobs.into_iter().filter(|job| !deps.order_reconciler.contains(&job.order_id)).take(MAX_TASKS_PER_TICK) {
    if deps.application_shutdown.get() {
      break;
    }
    deps.heartbeats.beat(HEARTBEAT_NAME);
    match client.poll_prediction(&job.order_id).await {
      Ok(result) => {
        if let Some(order) = terminal_image_order(&job.order_id, result) {
          deps.order_reconciler.push_order(job.order_id.clone(), order, job, OrderSource::Replicate);
        }
      }
      Err(err) => {
        warn!("Unable to poll Replicate job {}: {err}", job.job_token.as_str());
        let _ = deps.job_stats.increment_failure_count();
      }
    }
  }
  Ok(())
}

fn terminal_image_order(id: &str, prediction: PredictionResult) -> Option<OrderStatus> {
  let (task_status, result_url, fail_reason) = match prediction {
    PredictionResult::Pending => return None,
    PredictionResult::Succeeded(url) => (TaskStatus::Completed, Some(url.to_string()), None),
    PredictionResult::Failed => (TaskStatus::Failed, None, Some(FailureReason::from_reason("Replicate image generation failed"))),
    PredictionResult::InvalidOutput => (
      TaskStatus::Failed, None, Some(FailureReason::from_reason("Replicate image generation returned no supported image")),
    ),
  };
  let results = result_url.iter().map(|url| MediaResult {
    url: url.clone(), maybe_width: None, maybe_height: None,
  }).collect();
  Some(OrderStatus {
    order_id: id.to_owned(),
    task_status,
    result_url,
    results,
    fail_reason,
    created_at: String::new(),
    created_at_utc: None,
    media_type: Some(OrderMediaType::Image),
    total_credits: None,
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn only_terminal_predictions_enter_order_reconciliation() {
    assert!(terminal_image_order("abcd1234", PredictionResult::Pending).is_none());

    let url = "https://replicate.delivery/pbxt/image.png";
    let success = terminal_image_order("abcd1234", PredictionResult::Succeeded(url.parse().unwrap())).unwrap();
    assert_eq!(success.order_id, "abcd1234");
    assert_eq!(success.task_status, TaskStatus::Completed);
    assert_eq!(success.media_type, Some(OrderMediaType::Image));
    assert_eq!(success.result_url.as_deref(), Some(url));
    assert_eq!(success.results[0].url, url);

    for result in [PredictionResult::Failed, PredictionResult::InvalidOutput] {
      let failed = terminal_image_order("abcd1234", result).unwrap();
      assert_eq!(failed.task_status, TaskStatus::Failed);
      assert!(failed.results.is_empty());
      assert!(failed.fail_reason.is_some());
    }
  }
}
