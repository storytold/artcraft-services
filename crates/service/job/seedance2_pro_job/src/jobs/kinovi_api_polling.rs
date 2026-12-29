use std::time::Duration;

use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_job_type::InferenceJobType;
use kinovi_web_client::happy_wan_api::HappyWanApiClient;
use log::warn;
use mysql_queries::queries::generic_inference::api_providers::kinovi_web::list_pending_kinovi_web_video_jobs::list_pending_kinovi_web_video_jobs;
use rand::seq::SliceRandom;

use crate::job_dependencies::JobDependencies;
use crate::order_reconciler::OrderSource;
use crate::with_deadline::{DATABASE_DEADLINE, with_deadline};

const HEARTBEAT_NAME: &str = "kinovi_api_polling";
const MAX_TASKS_PER_TICK: usize = 8;
const POLL_INTERVAL: Duration = Duration::from_secs(5);

pub async fn poll_kinovi_api(deps: JobDependencies, client: HappyWanApiClient) {
  while !deps.application_shutdown.get() {
    deps.heartbeats.beat(HEARTBEAT_NAME);
    if let Err(err) = poll_pending_tasks(&deps, &client).await {
      warn!("Unable to list pending Kinovi API jobs: {err}");
      let _ = deps.job_stats.increment_failure_count();
    }
    tokio::select! {
      _ = deps.shutdown_notify.notified() => {}
      _ = tokio::time::sleep(POLL_INTERVAL) => {}
    }
  }
}

async fn poll_pending_tasks(deps: &JobDependencies, client: &HappyWanApiClient) -> anyhow::Result<()> {
  let mut jobs = with_deadline(
    "Kinovi API pending jobs query",
    DATABASE_DEADLINE,
    list_pending_kinovi_web_video_jobs(
      &deps.mysql_pool,
      InferenceJobExternalThirdParty::KinoviApi,
      InferenceJobType::KinoviApiQueue,
    ),
  ).await?;

  jobs.shuffle(&mut rand::rng());
  for job in jobs.into_iter().filter(|job| !deps.order_reconciler.contains(&job.order_id)).take(MAX_TASKS_PER_TICK) {
    if deps.application_shutdown.get() {
      break;
    }
    deps.heartbeats.beat(HEARTBEAT_NAME);
    match client.poll_task(&job.order_id).await {
      Ok(Some(order)) => {
        deps.order_reconciler.push_order(job.order_id.clone(), order, job, OrderSource::Api);
      }
      Ok(None) => {}
      Err(err) => {
        // Transient or unrecognized states must not settle or refund a job.
        warn!("Unable to poll Kinovi API job {}: {err}", job.job_token.as_str());
        let _ = deps.job_stats.increment_failure_count();
      }
    }
  }
  Ok(())
}
