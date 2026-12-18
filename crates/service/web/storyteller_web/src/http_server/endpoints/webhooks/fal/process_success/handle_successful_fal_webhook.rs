use actix_web::web::Json;
use enums::by_table::debug_logs::debug_log_level::DebugLogLevel;
use enums::by_table::debug_logs::debug_log_type::DebugLogType;
use enums::by_table::generic_inference_jobs::inference_model_type::InferenceModelType;
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::{PreprocessedImageData, ThumbnailData, WebhookSuccessData};
use http_server_common::response::response_success_helpers::SimpleGenericJsonSuccess;
use log::{info, warn};
use mysql_queries::queries::debug_logs::insert_debug_log::{insert_debug_log, InsertDebugLogArgs};
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::{get_inference_job_by_fal_id_from_connection, FalJobDetails};
use mysql_queries::queries::generic_inference::api_providers::fal::mark_fal_generic_inference_job_successfully_done::{mark_fal_generic_inference_job_successfully_done, MarkJobArgs};
use mysql_queries::queries::generic_inference::job::select_inference_job_status_for_update::select_inference_job_status_for_update;
use mysql_queries::queries::media_files::create::insert_builder::media_file_insert_builder::MediaFileInsertBuilder;
use pager::client::pager::Pager;
use sqlx::Acquire;
use sqlx::pool::PoolConnection;
use sqlx::MySql;
use tokens::tokens::batch_generations::BatchGenerationToken;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::media_files::MediaFileToken;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::shared_utils::sora_latency_metrics::maybe_record_sora_fal_job_completion;
use crate::state::server_state::ServerState;
use crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::is_in_flight;

use super::attach_prompt_imageref_cover::try_to_attach_prompt_imageref_cover;
use super::process_audio_payload::prepare_audio_payload;
use super::process_image_payload::prepare_image_payload;
use super::process_images_payload::prepare_images_payload;
use super::process_model_glb_payload::{prepare_model_glb_payload, try_to_attach_thumbnail};
use super::process_model_mesh_payload::{prepare_model_mesh_payload, prepare_model_obj_payload, try_to_attach_preprocessed_image};
use super::process_result_files_payload::prepare_result_files_payload;
use super::process_video_payload::{prepare_video_payload, schedule_video_thumbnail};
use super::process_seed_audio_15_payload::process_seed_audio_15_payload;

enum MeshCover<'a> {
  Thumbnail(&'a ThumbnailData),
  PreprocessedImage(&'a PreprocessedImageData),
  PromptReference,
}

pub async fn handle_successful_fal_webhook(
  server_state: &ServerState,
  mysql_connection: &mut PoolConnection<MySql>,
  request_id: &str,
  success_data: &WebhookSuccessData,
  raw_body: &str,
  pager: &Pager,
) -> Result<Json<SimpleGenericJsonSuccess>, CommonWebError> {

  let db_result = get_inference_job_by_fal_id_from_connection(
    request_id,
    mysql_connection,
  ).await;

  let job = match db_result {
    Ok(Some(record)) => record,
    Ok(None) => {
      warn!("Could not find job record by fal request_id: {}", request_id);
      return Err(CommonWebError::NotFound)
    },
    Err(err) => {
      warn!("Error querying job record for request_id {}: {:?}", request_id, err);
      return Err(CommonWebError::from_anyhow_error(err));
    }
  };

  if !is_in_flight(job.status) {
    return Ok(SimpleGenericJsonSuccess::wrapped(true));
  }

  info!("Fal webhook job record for request_id {}: {:?}", request_id, job);

  // Insert debug log for the webhook payload.
  if let Some(debug_log_event_token) = &job.maybe_debug_log_event_token {
    if let Err(err) = insert_debug_log(InsertDebugLogArgs {
      apriori_debug_log_event_token: Some(debug_log_event_token),
      maybe_creator_user_token: job.maybe_creator_user_token.as_ref(),
      debug_log_type: DebugLogType::FalWebhook,
      maybe_log_level: Some(DebugLogLevel::Info),
      maybe_ip_address: None,
      maybe_url: None,
      message: raw_body,
      mysql_executor: &mut **mysql_connection,
      phantom: Default::default(),
    }).await {
      warn!("Failed to insert Fal webhook debug log: {:?}", err);
    }
  }

  if job.maybe_model_type == Some(InferenceModelType::SeedAudio1p5) {
    process_seed_audio_15_payload(success_data, &job, server_state, mysql_connection).await?;
    return Ok(SimpleGenericJsonSuccess::wrapped(true));
  }

  // Complete network I/O before locking the job. The prepared media is not
  // visible to the user until the settlement transaction inserts its rows.
  let mut media_files = Vec::new();
  let mut maybe_batch_token = None;
  let mut maybe_video_thumbnail = None;
  let mut maybe_mesh_cover = None;

  if let Some(ref extracted) = success_data.extracted_contents {
    if let Some(ref image_data) = extracted.image {
      media_files.push(prepare_image_payload(image_data, &job, server_state).await?);
    }

    if let Some(ref images_data) = extracted.images {
      let (files, batch_token) = prepare_images_payload(images_data, &job, server_state, pager).await?;
      media_files.extend(files);
      maybe_batch_token = batch_token;
    }

    if let Some(ref video_data) = extracted.video {
      let (media, path) = prepare_video_payload(video_data, &job, server_state).await?;
      maybe_video_thumbnail = Some((media_files.len(), path));
      media_files.push(media);
    }

    if let Some(ref audio_data) = extracted.audio {
      media_files.push(prepare_audio_payload(audio_data, &job, server_state).await?);
    }

    // GLBs take priority when the same generation also returns a mesh archive.
    let maybe_primary_glb = extracted.model_glb.as_ref()
        .or_else(|| extracted.model_urls.as_ref().and_then(|urls| urls.glb.as_ref()));

    if let Some(model_glb_data) = maybe_primary_glb {
      let maybe_cover_image = extracted.thumbnail.as_ref().or(extracted.rendered_image.as_ref());
      let cover = maybe_cover_image.map(MeshCover::Thumbnail).unwrap_or(MeshCover::PromptReference);
      maybe_mesh_cover = Some((media_files.len(), cover));
      let (files, batch_token) = prepare_model_glb_payload(
        model_glb_data,
        extracted.model_glb_pbr.as_ref(),
        extracted.model_urls.as_ref(),
        &job,
        server_state,
        pager,
      ).await?;
      media_files.extend(files);
      maybe_batch_token = maybe_batch_token.or(batch_token);
    } else if let Some(ref model_mesh_data) = extracted.model_mesh {
      // TripoSplat also returns its PLY and its segmented cover through this branch.
      let cover = extracted.preprocessed_image.as_ref()
        .map(MeshCover::PreprocessedImage)
        .unwrap_or(MeshCover::PromptReference);
      maybe_mesh_cover = Some((media_files.len(), cover));
      media_files.push(prepare_model_mesh_payload(model_mesh_data, &job, server_state).await?);
    } else if let Some(ref model_obj_data) = extracted.model_obj {
      maybe_mesh_cover = Some((media_files.len(), MeshCover::PromptReference));
      media_files.push(prepare_model_obj_payload(model_obj_data, &job, server_state).await?);
    } else if let Some(ref result_files) = extracted.result_files {
      let (files, batch_token) = prepare_result_files_payload(result_files, &job, server_state, pager).await?;
      media_files.extend(files);
      maybe_batch_token = maybe_batch_token.or(batch_token);
    }
  }

  if media_files.is_empty() {
    warn!("No media found in payload for request_id {} / job {:?}", request_id, job.job_token);
  } else {
    let Some(media_tokens) = finish_fal_job_success(
      mysql_connection, &job.job_token, &media_files, maybe_batch_token.as_ref(),
    ).await? else {
      return Ok(SimpleGenericJsonSuccess::wrapped(true));
    };
    info!("Published {:?} for fal request_id {}", media_tokens, request_id);
    if let Some((index, path)) = maybe_video_thumbnail {
      schedule_video_thumbnail(server_state, &path, &media_tokens[index]).await;
    }
    if let Some((index, cover)) = maybe_mesh_cover {
      attach_mesh_cover(cover, &media_tokens[index], &job, server_state).await;
    }
  }

  // Issue #1069 investigation: Sora wall-clock by plan (no behavior change).
  maybe_record_sora_fal_job_completion(
    &server_state.metrics,
    &job.job_token,
    job.maybe_creator_user_token.as_ref(),
    job.created_at,
    "success",
    mysql_connection,
  ).await;

  Ok(SimpleGenericJsonSuccess::wrapped(true))
}

/// Publish the result only while the job is eligible for terminal settlement.
pub(crate) async fn finish_fal_job_success(
  mysql_connection: &mut PoolConnection<MySql>,
  job_token: &InferenceJobToken,
  media_files: &[MediaFileInsertBuilder],
  maybe_batch_token: Option<&BatchGenerationToken>,
) -> Result<Option<Vec<MediaFileToken>>, CommonWebError> {
  // The failure path holds the same job lock while applying the refund.
  let mut transaction = mysql_connection.begin().await?;
  let status = select_inference_job_status_for_update(&mut *transaction, job_token).await?;
  if !status.is_some_and(is_in_flight) {
    // Release the lock before returning to a caller that still holds the connection.
    transaction.rollback().await?;
    return Ok(None);
  }

  let mut media_tokens = Vec::with_capacity(media_files.len());
  for media in media_files {
    let token = media.insert_acquire(&mut transaction).await.map_err(CommonWebError::from_error)?;
    media_tokens.push(token);
  }
  let Some(media_file_token) = media_tokens.first() else {
    transaction.rollback().await?;
    return Ok(None);
  };
  mark_fal_generic_inference_job_successfully_done(MarkJobArgs {
    job_token,
    media_file_token,
    maybe_batch_token,
    mysql_executor: &mut *transaction,
    phantom: Default::default(),
  }).await.map_err(CommonWebError::from_anyhow_error)?;
  transaction.commit().await?;
  Ok(Some(media_tokens))
}

async fn attach_mesh_cover(
  cover: MeshCover<'_>,
  media_token: &MediaFileToken,
  job: &FalJobDetails,
  server_state: &ServerState,
) {
  let result = match cover {
    MeshCover::Thumbnail(thumbnail) => try_to_attach_thumbnail(thumbnail, job, server_state, media_token).await,
    MeshCover::PreprocessedImage(image) => try_to_attach_preprocessed_image(image, job, server_state, media_token).await,
    MeshCover::PromptReference => {
      try_to_attach_prompt_imageref_cover(job, server_state, media_token).await;
      return;
    }
  };
  if let Err(err) = result {
    warn!("Could not attach cover image to media file {}: {:?}", media_token, err);
  }
}
