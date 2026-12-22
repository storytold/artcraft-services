use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelDetails;
use artcraft_router::generate::generate_video::providers::seedance_2p6::{
  DEFAULT_DURATION_SECONDS, FLASH_MAX_REFERENCE_AUDIO, FLASH_MAX_REFERENCE_IMAGES,
  FLASH_MAX_REFERENCE_VIDEOS, MAX_DURATION_SECONDS, MAX_PROMPT_CHARS, MAX_REFERENCE_AUDIO,
  MAX_REFERENCE_IMAGES, MAX_REFERENCE_DURATION_SECONDS, MAX_REFERENCE_VIDEOS, MIN_DURATION_SECONDS,
};
use enums::common::generation::{
  common_aspect_ratio::CommonAspectRatio, common_bitrate::CommonBitrate,
  common_resolution::CommonResolution, common_video_model::CommonVideoModel,
  common_video_output_format::CommonVideoOutputFormat,
};

pub fn seedance_2p6_video_model() -> OmniGenVideoModelDetails {
  OmniGenVideoModelDetails {
    model: CommonVideoModel::Seedance2p6,
    full_name: Some("Seedance 2.6".to_owned()),
    extra_info: Some("Generate up to 4K video with optional sound, first and last frames, or mixed image, video, and audio references.".to_owned()),
    text_to_video_supported: Some(true),
    text_prompt_supported: Some(true),
    text_prompt_max_length: Some(MAX_PROMPT_CHARS),
    starting_keyframe_supported: Some(true),
    ending_keyframe_supported: Some(true),
    image_references_supported: Some(true),
    image_references_max: Some(MAX_REFERENCE_IMAGES),
    video_references_supported: Some(true),
    video_references_max: Some(MAX_REFERENCE_VIDEOS),
    video_references_max_total_duration_seconds: Some(MAX_REFERENCE_DURATION_SECONDS),
    audio_references_supported: Some(true),
    audio_references_max: Some(MAX_REFERENCE_AUDIO),
    audio_references_max_total_duration_seconds: Some(MAX_REFERENCE_DURATION_SECONDS),
    show_generate_with_sound_toggle: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::Square,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::WideTwentyOneByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::WideSixteenByNine),
    resolution_options: Some(vec![CommonResolution::SevenTwentyP, CommonResolution::TenEightyP, CommonResolution::FourK]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    bitrate_options: Some(vec![CommonBitrate::Normal, CommonBitrate::High]),
    bitrate_default: Some(CommonBitrate::Normal),
    output_format_options: Some(vec![CommonVideoOutputFormat::Mp4, CommonVideoOutputFormat::Mov]),
    output_format_default: Some(CommonVideoOutputFormat::Mp4),
    batch_size_options: Some(vec![1]),
    batch_size_default: Some(1),
    duration_seconds_min: Some(MIN_DURATION_SECONDS),
    duration_seconds_max: Some(MAX_DURATION_SECONDS),
    duration_seconds_default: Some(DEFAULT_DURATION_SECONDS),
    ..Default::default()
  }
}

pub fn seedance_2p6_flash_video_model() -> OmniGenVideoModelDetails {
  OmniGenVideoModelDetails {
    model: CommonVideoModel::Seedance2p6Flash,
    full_name: Some("Seedance 2.6 Flash".to_owned()),
    extra_info: Some("Generate up to 1080p video at lower cost with optional sound, first and last frames, or mixed references.".to_owned()),
    image_references_max: Some(FLASH_MAX_REFERENCE_IMAGES),
    video_references_max: Some(FLASH_MAX_REFERENCE_VIDEOS),
    audio_references_max: Some(FLASH_MAX_REFERENCE_AUDIO),
    resolution_options: Some(vec![CommonResolution::SevenTwentyP, CommonResolution::TenEightyP]),
    ..seedance_2p6_video_model()
  }
}
