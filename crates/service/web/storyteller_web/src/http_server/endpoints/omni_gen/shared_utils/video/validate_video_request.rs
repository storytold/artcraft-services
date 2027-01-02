use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::shared_utils::video::validate_kinovi_batch_count::validate_kinovi_batch_count;
use crate::http_server::endpoints::omni_gen::shared_utils::video::validate_seedance_2p0_limits::validate_seedance_2p0_limits;
use crate::http_server::endpoints::omni_gen::shared_utils::video::validate_when_image_required::validate_when_image_required;
use crate::util::lookup::reference_token_limits::check_reference_token_counts;
use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;

/// Validate requests before they incur user costs or send API requests
pub fn validate_video_request(
  request: &OmniGenVideoCostAndGenerateRequest,
) -> Result<(), CommonWebError> {
  check_reference_token_counts(
    request.reference_image_media_tokens.as_ref().map_or(0, |tokens| tokens.len()),
    request.reference_video_media_tokens.as_ref().map_or(0, |tokens| tokens.len()),
    request.reference_audio_media_tokens.as_ref().map_or(0, |tokens| tokens.len()),
  )?;
  validate_kinovi_batch_count(request.model, request.video_batch_count)?;
  validate_when_image_required(request)?;
  validate_seedance_2p0_limits(request)?;
  Ok(())
}
