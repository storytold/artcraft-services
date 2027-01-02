use std::collections::HashSet;

use enums::by_table::media_files::media_file_class::MediaFileClass;
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::{AudioData, WebhookSuccessData};
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::FalJobDetails;
use mysql_queries::queries::media_files::create::insert_builder::media_file_insert_builder::MediaFileInsertBuilder;
use sqlx::MySql;
use sqlx::pool::PoolConnection;
use tokens::tokens::batch_generations::BatchGenerationToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::state::server_state::ServerState;
use super::handle_successful_fal_webhook::{cleanup_unpublished_uploads, settle_prepared_fal_media};
use super::process_audio_payload::prepare_media_file;

pub(super) async fn process_seed_audio_15_payload(
  payload: &WebhookSuccessData,
  job: &FalJobDetails,
  server_state: &ServerState,
  connection: &mut PoolConnection<MySql>,
) -> Result<(), CommonWebError> {
  if !crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::is_in_flight(job.status) {
    return Ok(());
  }

  let contents = payload.extracted_contents.as_ref()
    .ok_or_else(|| CommonWebError::server_error_with_message("missing Seed Audio payload"))?;
  let mut files = Vec::new();

  let preparation: Result<(), CommonWebError> = async {
    if let Some(stems) = contents.stems.as_ref() {
      for stem in stems {
        let title = match stem.kind.as_str() {
          "speaker" => "Vocals",
          "sfx" => "Sound effects",
          "bgm" => "Background music",
          _ => "Audio stem",
        };
        let description: String = stem.description.trim().chars().take(96).collect();
        let label = if description.is_empty() || description.eq_ignore_ascii_case(title) {
          title.to_string()
        } else {
          format!("{} · {}", title, description)
        };
        files.push(prepare_audio(&stem.audio, job, server_state).await?.maybe_title(Some(&label)));
      }
    } else {
      let audio = contents.audio.as_ref()
        .ok_or_else(|| CommonWebError::server_error_with_message("missing Seed Audio track"))?;
      let audio = prepare_audio(audio, job, server_state).await?;

      if let Some(video) = contents.video.as_ref() {
        // The audio track is the primary result so it stays in Create Audio.
        files.push(audio.maybe_title(Some("Translated audio")));
        files.push(prepare_media_file(
          video.url.as_deref(),
          video.content_type.as_deref(),
          video.duration,
          MediaFileClass::Video,
          job,
          server_state,
        ).await?
          .maybe_title(Some("Translated video"))
          .maybe_frame_width(video.width)
          .maybe_frame_height(video.height));
      } else {
        files.push(audio);
      }
    }

    Ok(())
  }.await;
  if let Err(err) = preparation {
    cleanup_unpublished_uploads(server_state, &files, None).await;
    return Err(err);
  }
  let batch_token = (files.len() > 1).then(BatchGenerationToken::generate);
  let files = files.into_iter().map(|file| file.maybe_batch_generation_token(batch_token.as_ref())).collect::<Vec<_>>();
  settle_prepared_fal_media(
    server_state, connection, &job.job_token, &files, batch_token.as_ref(), &HashSet::new(),
  ).await?;
  Ok(())
}

async fn prepare_audio(
  audio: &AudioData,
  job: &FalJobDetails,
  server_state: &ServerState,
) -> Result<MediaFileInsertBuilder, CommonWebError> {
  prepare_media_file(
    audio.url.as_deref(),
    audio.content_type.as_deref(),
    audio.duration,
    MediaFileClass::Audio,
    job,
    server_state,
  ).await
}
