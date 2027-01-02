use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::by_table::media_files::media_file_type::MediaFileType;
use tokens::tokens::media_files::MediaFileToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::MediaFilesAsCdnUrlListAndMap;

const MIB: u64 = 1024 * 1024;

/// Check the resolved media before probing clips or reserving credits. Older
/// uploads have generic Image, Video or Audio types instead of a specific codec.
pub(super) fn validate_pixverse_media(
  request: &OmniGenVideoCostAndGenerateRequest,
  media: &MediaFilesAsCdnUrlListAndMap,
) -> Result<(), CommonWebError> {
  let check = |token: &MediaFileToken, allowed: &[MediaFileType], limit: u64, label: &str| {
    let item = media.metadata_by_token.get(token).ok_or_else(|| {
      CommonWebError::BadInputWithSimpleMessage(format!("Missing PixVerse {label}"))
    })?;
    if !allowed.contains(&item.media_type) {
      return Err(CommonWebError::BadInputWithSimpleMessage(format!("Unsupported PixVerse {label} format")));
    }
    if !item.maybe_file_size_bytes.is_some_and(|size| size > 0 && size <= limit * MIB) {
      return Err(CommonWebError::BadInputWithSimpleMessage(
        format!("Each PixVerse {label} needs a verifiable file size of at most {limit} MiB"),
      ));
    }
    Ok(())
  };
  for token in request.start_frame_image_media_token.iter().chain(request.reference_image_media_tokens.iter().flatten()) {
    check(token, &[MediaFileType::Image, MediaFileType::Jpg, MediaFileType::Png, MediaFileType::Webp], 20, "image")?;
  }
  for token in request.reference_video_media_tokens.iter().flatten() {
    check(token, &[MediaFileType::Video, MediaFileType::Mp4, MediaFileType::Mov], 50, "video")?;
  }
  for token in request.reference_audio_media_tokens.iter().flatten() {
    check(token, &[MediaFileType::Audio, MediaFileType::Mp3, MediaFileType::M4a, MediaFileType::Wav], 15, "audio")?;
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::ReferenceMediaMetadata;

  #[test]
  fn pixverse_checks_sizes_and_media_types_before_billing() {
    let frame = MediaFileToken::generate();
    let video = MediaFileToken::generate();
    let audio = MediaFileToken::generate();
    let mut request: OmniGenVideoCostAndGenerateRequest = serde_json::from_value(serde_json::json!({
      "model": "pixverse_v7",
      "reference_image_media_tokens": [frame],
      "reference_video_media_tokens": [video],
      "reference_audio_media_tokens": [audio],
    })).unwrap();
    let file = |media_type, mib| ReferenceMediaMetadata {
      media_type, maybe_duration_millis: None, maybe_file_size_bytes: Some(mib * MIB),
    };
    let mut media = MediaFilesAsCdnUrlListAndMap {
      metadata_by_token: [
        (frame.clone(), file(MediaFileType::Png, 20)),
        (video.clone(), file(MediaFileType::Mp4, 50)),
        (audio.clone(), file(MediaFileType::Wav, 15)),
      ].into(),
      ordered_url_list: vec![],
      token_to_url_map: Default::default(),
    };
    validate_pixverse_media(&request, &media).unwrap();
    for token in [&frame, &video, &audio] {
      let size = media.metadata_by_token[token].maybe_file_size_bytes;
      for bad in [None, Some(0), size.map(|bytes| bytes + 1)] {
        media.metadata_by_token.get_mut(token).unwrap().maybe_file_size_bytes = bad;
        assert!(validate_pixverse_media(&request, &media).is_err());
      }
      media.metadata_by_token.get_mut(token).unwrap().maybe_file_size_bytes = size;
    }
    request.reference_image_media_tokens = None;
    request.reference_video_media_tokens = None;
    request.reference_audio_media_tokens = None;
    request.start_frame_image_media_token = Some(audio);
    assert!(validate_pixverse_media(&request, &media).is_err());
    request.start_frame_image_media_token = Some(frame);
    validate_pixverse_media(&request, &media).unwrap();
  }
}
