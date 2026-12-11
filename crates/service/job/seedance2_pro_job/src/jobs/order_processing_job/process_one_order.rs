use log::warn;

use errors::AnyhowResult;
use kinovi_web_client::requests::poll_orders::failure_reason::FailureReason;
use kinovi_web_client::requests::poll_orders::poll_orders::{OrderMediaType, OrderStatus, TaskStatus};

use crate::job_dependencies::JobDependencies;
use crate::jobs::order_processing_job::process_successful_audio_job::process_successful_audio_job;
use crate::jobs::order_processing_job::process_failed_job::process_failed_job;
use crate::jobs::order_processing_job::process_successful_image_job::{process_successful_image_job, InvalidReplicateImage};
use crate::jobs::order_processing_job::process_successful_video_job::process_successful_video_job;
use crate::order_reconciler::{OrderDetails, OrderSource};

/// Reconcile a single finished order into our system, dispatching on its
/// terminal status and media type.
pub async fn process_one_order(
  deps: &JobDependencies,
  details: &OrderDetails,
) -> AnyhowResult<()> {
  let job = &details.database_record;
  let order = &details.kinovi_record;
  let download_client = match details.source {
    OrderSource::Web => &deps.download_client,
    OrderSource::Api | OrderSource::Replicate => &deps.api_download_client,
  };

  match &order.task_status {
    TaskStatus::Completed => {
      // Dispatch on media type: Midjourney image orders return ~4 PNGs and need
      // different download/insert handling than the video path. `None` (older
      // response shapes that pre-date the `mediaType` field) and `Some(Video)`
      // both fall to the video handler for back-compat.
      match &order.media_type {
        Some(OrderMediaType::Audio) => process_successful_audio_job(deps, job, order).await,
        Some(OrderMediaType::Image) => {
          let result = process_successful_image_job(deps, job, order, details.source).await;
          if let Some(invalid) = result.as_ref().err().and_then(|err| err.downcast_ref::<InvalidReplicateImage>()) {
            let failed = OrderStatus {
              task_status: TaskStatus::Failed,
              fail_reason: Some(FailureReason::from_reason(&invalid.to_string())),
              ..order.clone()
            };
            process_failed_job(deps, job, &failed).await;
            return Ok(());
          }
          result
        }
        Some(OrderMediaType::Video) | None => process_successful_video_job(deps, job, order, download_client).await,
        Some(OrderMediaType::Unknown(other)) => {
          warn!(
            "Order {} has unrecognised media_type {:?}; treating as video.",
            order.order_id, other,
          );
          process_successful_video_job(deps, job, order, download_client).await
        }
      }
    }
    TaskStatus::Failed => {
      process_failed_job(deps, job, order).await;
      Ok(())
    }
    // The poller only stages terminal orders, so these shouldn't occur — but be
    // defensive rather than mis-process a non-final order.
    TaskStatus::Pending | TaskStatus::Processing => {
      warn!(
        "Staged order {} is unexpectedly still in progress ({:?}); skipping.",
        order.order_id, order.task_status,
      );
      Ok(())
    }
    TaskStatus::Unknown(status) => {
      warn!(
        "Staged order {} has unknown status {:?}; skipping.",
        order.order_id, status,
      );
      Ok(())
    }
  }
}
