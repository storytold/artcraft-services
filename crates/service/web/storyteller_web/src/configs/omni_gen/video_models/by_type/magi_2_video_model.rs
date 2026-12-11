use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelDetails;
use artcraft_router::generate::generate_video::providers::artcraft::magi_2::build::{
  DEFAULT_DURATION_SECONDS, MAX_DURATION_SECONDS, MAX_PROMPT_CHARS, MAX_REFERENCE_AUDIO,
  MAX_REFERENCE_DURATION_SECONDS, MAX_REFERENCE_IMAGES, MAX_REFERENCE_VIDEOS, MIN_DURATION_SECONDS,
};
use enums::common::generation::{
  common_aspect_ratio::CommonAspectRatio, common_resolution::CommonResolution, common_video_model::CommonVideoModel,
};

pub fn magi_2_video_model() -> OmniGenVideoModelDetails {
  OmniGenVideoModelDetails {
    model: CommonVideoModel::Magi2,
    full_name: Some("MAGI-2".to_owned()),
    extra_info: Some("Sand AI’s 1080p video model with synchronized audio, first and last frames, and mixed image, video, and audio references.".to_owned()),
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
    resolution_options: Some(vec![CommonResolution::TenEightyP]),
    resolution_default: Some(CommonResolution::TenEightyP),
    batch_size_options: Some(vec![1]),
    batch_size_default: Some(1),
    duration_seconds_min: Some(MIN_DURATION_SECONDS),
    duration_seconds_max: Some(MAX_DURATION_SECONDS),
    duration_seconds_default: Some(DEFAULT_DURATION_SECONDS),
    ..Default::default()
  }
}
