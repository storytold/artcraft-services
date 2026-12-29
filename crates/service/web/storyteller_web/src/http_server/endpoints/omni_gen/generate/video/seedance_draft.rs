use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{
  OmniGenVideoCostAndGenerateRequest, SeedanceDraftOperation,
};
use artcraft_router::generate::generate_video::providers::kinovi::seedance_2p5::finish_draft::FinishSeedanceDraft;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use kinovi_web_client::generate::video::generate_seedance_2p5::SeedanceDraftFinalResolution;
use mysql_queries::queries::generic_inference::web::get_seedance_draft::get_seedance_draft;
use sqlx::MySqlConnection;
use tokens::tokens::media_files::MediaFileToken;
use tokens::tokens::users::UserToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;

pub enum SeedanceDraftInput<'a> {
  Preview,
  Finish {
    media_token: &'a MediaFileToken,
    resolution: SeedanceDraftFinalResolution,
  },
}

pub fn validate_seedance_draft(
  request: &OmniGenVideoCostAndGenerateRequest,
) -> Result<Option<SeedanceDraftInput<'_>>, CommonWebError> {
  let Some(operation) = &request.seedance_draft else { return Ok(None); };
  if request.model != Some(CommonVideoModel::Seedance2p5) {
    return Err(invalid("Draft mode is available on Seedance 2.5"));
  }
  if request.video_batch_count.unwrap_or(1) != 1 {
    return Err(invalid("Seedance 2.5 Draft renders one video per request"));
  }

  match operation {
    SeedanceDraftOperation::Preview => {
      if !matches!(request.resolution, None | Some(CommonResolution::FourEightyP)) {
        return Err(invalid("Seedance 2.5 drafts use 480p"));
      }
      if request.duration_seconds.is_some_and(|seconds| !(4..=30).contains(&seconds)) {
        return Err(invalid("Seedance 2.5 drafts must be 4 to 30 seconds"));
      }
      Ok(Some(SeedanceDraftInput::Preview))
    }
    SeedanceDraftOperation::Finish { media_token } => {
      let resolution = match request.resolution {
        None | Some(CommonResolution::TenEightyP) => SeedanceDraftFinalResolution::TenEightyP,
        Some(CommonResolution::FourK) => SeedanceDraftFinalResolution::FourK,
        _ => return Err(invalid("Seedance 2.5 drafts can be finished at 1080p or 4K")),
      };

      if request.prompt.is_some() || request.negative_prompt.is_some()
        || request.start_frame_image_media_token.is_some() || request.end_frame_image_media_token.is_some()
        || request.reference_image_media_tokens.is_some() || request.reference_video_media_tokens.is_some()
        || request.reference_audio_media_tokens.is_some() || request.reference_character_tokens.is_some()
        || request.duration_seconds.is_some() || request.aspect_ratio.is_some() || request.generate_audio.is_some()
        || request.bitrate.is_some() || request.maybe_output_format.is_some() || request.quality.is_some()
      {
        return Err(invalid("Finishing a Seedance draft uses its original prompt, media and settings"));
      }
      Ok(Some(SeedanceDraftInput::Finish { media_token, resolution }))
    }
  }
}

pub async fn prepare_seedance_draft_finish(
  media_token: &MediaFileToken,
  resolution: SeedanceDraftFinalResolution,
  owner: &UserToken,
  connection: &mut MySqlConnection,
) -> Result<FinishSeedanceDraft, CommonWebError> {
  let draft = get_seedance_draft(media_token, owner, connection).await?
    .ok_or(CommonWebError::NotFound)?;
  Ok(FinishSeedanceDraft {
    task_id: draft.task_id,
    resolution,
    duration_seconds: draft.duration_seconds,
    reference_video_seconds: draft.reference_video_seconds,
  })
}

fn invalid(message: &str) -> CommonWebError {
  CommonWebError::BadInputWithSimpleMessage(message.to_owned())
}
