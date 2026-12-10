use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::HappyWanOperation;
use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelDetails;
use artcraft_router::generate::generate_video::providers::happy_wan_1p0::{
  DEFAULT_DURATION_SECONDS, MAX_DURATION_SECONDS, MAX_PROMPT_CHARS, MAX_REFERENCE_AUDIO,
  MAX_HAPPY_WAN_BATCH, MAX_REFERENCE_CHARACTERS, MAX_REFERENCE_DURATION_SECONDS, MAX_REFERENCE_IMAGES, MAX_REFERENCE_VIDEOS, MIN_DURATION_SECONDS,
};
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;
use enums::common::generation::model_creator::ModelCreator;

pub fn enable_happy_wan_v4_capabilities(model: &mut OmniGenVideoModelDetails) {
  model.api_video_batch_size_max = Some(MAX_HAPPY_WAN_BATCH);
  model.happy_wan_operations = Some(vec![HappyWanOperation::Edit, HappyWanOperation::Extend]);
  if let Some(ratios) = &mut model.aspect_ratio_options {
    ratios.extend([
      CommonAspectRatio::Auto,
      CommonAspectRatio::WideTwentyOneByNine,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
    ]);
  }
  model.output_format_options = Some(vec![CommonVideoOutputFormat::Mp4, CommonVideoOutputFormat::Mov]);
  model.output_format_default = Some(CommonVideoOutputFormat::Mp4);
  model.extra_info = Some("Generate up to 45 seconds from text, keyframes, or image, video and audio references.".to_owned());
  model.character_references_supported = Some(true);
  model.character_references_max = Some(MAX_REFERENCE_CHARACTERS);
  model.image_references_supported = Some(true);
  model.image_references_max = Some(MAX_REFERENCE_IMAGES);
  model.video_references_supported = Some(true);
  model.video_references_max = Some(MAX_REFERENCE_VIDEOS);
  model.video_references_max_total_duration_seconds = Some(MAX_REFERENCE_DURATION_SECONDS);
  model.audio_references_supported = Some(true);
  model.audio_references_max = Some(MAX_REFERENCE_AUDIO);
  model.audio_references_max_total_duration_seconds = Some(MAX_REFERENCE_DURATION_SECONDS);
}

pub fn happy_wan_prime_video_model() -> OmniGenVideoModelDetails {
  let mut model = happy_wan_video_model();
  model.model = CommonVideoModel::HappyWanPrime;
  model.full_name = Some("HappyWan Prime".to_owned());
  enable_happy_wan_v4_capabilities(&mut model);
  model.output_format_options = None;
  model.output_format_default = None;
  model
}

pub fn happy_wan_video_model() -> OmniGenVideoModelDetails {
  OmniGenVideoModelDetails {
    model: CommonVideoModel::HappyWan1p0,
    full_name: Some("HappyWan 1.0 (Wan 4.0)".to_owned()),
    model_creator: Some(ModelCreator::Alibaba),
    extra_info: Some("Generate up to 45 seconds from text or first and last frames.".to_owned()),
    text_to_video_supported: Some(true),
    text_prompt_supported: Some(true),
    text_prompt_max_length: Some(MAX_PROMPT_CHARS as u16),
    starting_keyframe_supported: Some(true),
    ending_keyframe_supported: Some(true),
    show_generate_with_sound_toggle: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::Square,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::WideSixteenByNine),
    resolution_options: Some(vec![
      CommonResolution::FourEightyP,
      CommonResolution::SevenTwentyP,
      CommonResolution::TenEightyP,
    ]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    batch_size_options: Some(vec![1]),
    batch_size_default: Some(1),
    duration_seconds_min: Some(MIN_DURATION_SECONDS),
    duration_seconds_max: Some(MAX_DURATION_SECONDS),
    duration_seconds_default: Some(DEFAULT_DURATION_SECONDS),
    ..Default::default()
  }
}
