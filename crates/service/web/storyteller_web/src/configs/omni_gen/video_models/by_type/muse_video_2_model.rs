use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::VideoTransformOperation;
use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelDetails;
use artcraft_router::generate::generate_video::providers::fal::muse_video_2::build::{DEFAULT_DURATION_SECONDS, MAX_DURATION_SECONDS, MAX_PROMPT_CHARACTERS, MAX_REFERENCE_AUDIO, MAX_REFERENCE_IMAGES, MIN_DURATION_SECONDS};
use enums::common::generation::{common_aspect_ratio::CommonAspectRatio, common_resolution::CommonResolution, common_video_model::CommonVideoModel};

pub fn muse_video_2_model() -> OmniGenVideoModelDetails {
  OmniGenVideoModelDetails {
    model: CommonVideoModel::MuseVideo2,
    full_name: Some("Muse Video 2".to_owned()),
    extra_info_short: Some("720p video with audio, reference media, editing, and continuation".to_owned()),
    text_to_video_supported: Some(true),
    text_prompt_supported: Some(true),
    text_prompt_max_length: Some(MAX_PROMPT_CHARACTERS),
    starting_keyframe_supported: Some(true),
    image_references_supported: Some(true),
    image_references_max: Some(MAX_REFERENCE_IMAGES),
    audio_references_supported: Some(true),
    audio_references_max: Some(MAX_REFERENCE_AUDIO),
    audio_references_max_total_duration_seconds: Some(MAX_REFERENCE_AUDIO * 30),
    video_transform_operations: Some(vec![VideoTransformOperation::Edit, VideoTransformOperation::Continue]),
    aspect_ratio_options: Some(vec![CommonAspectRatio::Auto, CommonAspectRatio::WideSixteenByNine, CommonAspectRatio::TallNineBySixteen, CommonAspectRatio::Square, CommonAspectRatio::WideFourByThree, CommonAspectRatio::TallThreeByFour, CommonAspectRatio::WideTwentyOneByNine]),
    aspect_ratio_default: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![CommonResolution::SevenTwentyP]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    batch_size_options: Some(vec![1]),
    batch_size_default: Some(1),
    duration_seconds_min: Some(MIN_DURATION_SECONDS),
    duration_seconds_max: Some(MAX_DURATION_SECONDS),
    duration_seconds_default: Some(DEFAULT_DURATION_SECONDS),
    ..Default::default()
  }
}
