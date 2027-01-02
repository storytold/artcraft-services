use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::shared_utils::video::validate_kinovi_batch_count::validate_kinovi_batch_count;
use crate::http_server::endpoints::omni_api::shared_utils::video::validate_seedance_2p0_limits::validate_seedance_2p0_limits;
use crate::http_server::endpoints::omni_api::shared_utils::video::validate_when_image_required::validate_when_image_required;
use crate::util::lookup::reference_token_limits::check_reference_token_counts;
use artcraft_api_defs::omni_api::generate_requests::omni_api_video_generate_request::OmniApiVideoGenerateRequest;

/// Validate requests before they incur user costs or send API requests
pub fn validate_video_request(
  request: &OmniApiVideoGenerateRequest,
) -> Result<(), CommonWebError> {
  // NB: References arrive as media tokens or as URLs; count both, because the URLs are
  // downloaded before the shared generation code applies any per-model limit.
  check_reference_token_counts(
    count(&request.reference_image_media_tokens) + count(&request.reference_image_urls),
    count(&request.reference_video_media_tokens) + count(&request.reference_video_urls),
    count(&request.reference_audio_media_tokens) + count(&request.reference_audio_urls),
  )?;
  validate_kinovi_batch_count(request.model, request.video_batch_count)?;
  validate_when_image_required(request)?;
  validate_seedance_2p0_limits(request)?;
  Ok(())
}

fn count<T>(maybe_items: &Option<Vec<T>>) -> usize {
  maybe_items.as_ref().map_or(0, |items| items.len())
}

#[cfg(test)]
mod tests {
  use serde_json::json;

  use crate::util::lookup::reference_token_limits::{MAX_REFERENCE_IMAGE_TOKENS, MAX_REFERENCE_VIDEO_TOKENS};

  use super::*;

  #[test]
  fn reference_urls_and_tokens_past_the_ceiling_are_rejected() {
    let urls = |count: usize| vec!["https://example.com/a.png"; count];
    let tokens = |count: usize| vec!["m_token"; count];

    assert!(validate(json!({ "reference_image_urls": urls(MAX_REFERENCE_IMAGE_TOKENS) })).is_ok());
    assert!(validate(json!({ "reference_image_urls": urls(MAX_REFERENCE_IMAGE_TOKENS + 1) })).is_err());
    assert!(validate(json!({ "reference_video_urls": urls(MAX_REFERENCE_VIDEO_TOKENS + 1) })).is_err());
    assert!(validate(json!({ "reference_audio_media_tokens": tokens(17) })).is_err());
  }

  fn validate(mut body: serde_json::Value) -> Result<(), CommonWebError> {
    body["model"] = json!("happy_wan_1p0");
    body["prompt"] = json!("Fog moving across a lake");
    let request: OmniApiVideoGenerateRequest = serde_json::from_value(body).unwrap();
    validate_video_request(&request)
  }
}
