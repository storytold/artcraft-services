use std::collections::HashMap;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use kinovi_web_client::kinovi_api::{Magi2Input, Magi2Request};
use tokens::tokens::media_files::MediaFileToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;

pub fn prepare_magi_2<'a>(
  request: &'a OmniGenVideoCostAndGenerateRequest,
  media_urls: Option<&'a HashMap<MediaFileToken, String>>,
) -> Result<Magi2Request<'a>, CommonWebError> {
  let prompt = request.prompt.as_deref().map(str::trim).filter(|prompt| !prompt.is_empty())
    .ok_or_else(|| CommonWebError::BadInputWithSimpleMessage("MAGI-2 requires a prompt".to_owned()))?;
  let resolve = |token: &MediaFileToken| {
    media_urls.and_then(|urls| urls.get(token)).map(String::as_str)
      .ok_or_else(|| CommonWebError::BadInputWithSimpleMessage("A MAGI-2 input is unavailable".to_owned()))
  };
  let resolve_list = |tokens: Option<&[MediaFileToken]>| {
    tokens.unwrap_or_default().iter().map(resolve).collect::<Result<Vec<_>, _>>()
  };
  let input = if let Some(start) = &request.start_frame_image_media_token {
    Magi2Input::Keyframes {
      first: resolve(start)?,
      last: request.end_frame_image_media_token.as_ref().map(resolve).transpose()?,
    }
  } else {
    let images = resolve_list(request.reference_image_media_tokens.as_deref())?;
    let videos = resolve_list(request.reference_video_media_tokens.as_deref())?;
    let audio = resolve_list(request.reference_audio_media_tokens.as_deref())?;
    if images.is_empty() && videos.is_empty() && audio.is_empty() {
      Magi2Input::Text
    } else {
      Magi2Input::References { images, videos, audio }
    }
  };

  let aspect_ratio = match request.aspect_ratio {
    Some(CommonAspectRatio::Square) => "1:1",
    Some(CommonAspectRatio::TallNineBySixteen) => "9:16",
    Some(CommonAspectRatio::WideFourByThree) => "4:3",
    Some(CommonAspectRatio::TallThreeByFour) => "3:4",
    Some(CommonAspectRatio::WideTwentyOneByNine) => "21:9",
    _ => "16:9",
  };
  Ok(Magi2Request {
    prompt,
    input,
    aspect_ratio,
    duration: request.duration_seconds.unwrap_or(5),
    generate_audio: request.generate_audio.unwrap_or(true),
  })
}
