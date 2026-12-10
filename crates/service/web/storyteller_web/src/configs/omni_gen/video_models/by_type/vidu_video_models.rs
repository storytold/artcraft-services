use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelDetails;
use artcraft_router::generate::generate_video::providers::catalog_video::build::VIDU_Q4_MAX_REFERENCE_IMAGES;
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::generation::model_creator::ModelCreator;

/// Vidu (Shengshu) video models.
pub fn vidu_video_models() -> Vec<OmniGenVideoModelDetails> {
  let mut models = Vec::new();

  models.push(OmniGenVideoModelDetails {
    model: CommonVideoModel::ViduQ4,
    model_creator: Some(ModelCreator::Vidu),
    full_name: Some("Vidu Q4".to_owned()),
    extra_info: Some("Animate a first frame or generate video from reference images.".to_owned()),
    text_to_video_supported: Some(false),
    text_prompt_supported: Some(true),
    text_prompt_max_length: Some(20_000),
    starting_keyframe_supported: Some(true),
    image_references_supported: Some(true),
    image_references_max: Some(u16::from(VIDU_Q4_MAX_REFERENCE_IMAGES)),
    video_references_max: Some(0),
    audio_references_max: Some(0),
    show_generate_with_sound_toggle: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::Square,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::WideSixteenByNine),
    resolution_options: Some(vec![
      CommonResolution::SevenTwentyP,
      CommonResolution::TenEightyP,
      CommonResolution::TwoK,
      CommonResolution::FourK,
    ]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    duration_seconds_min: Some(3),
    duration_seconds_max: Some(16),
    duration_seconds_default: Some(5),
    batch_size_options: Some(vec![1]),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenVideoModelDetails {
    model: CommonVideoModel::ViduQ3,
    model_creator: Some(ModelCreator::Vidu),
    full_name: Some("Vidu Q3".to_string()),
    text_prompt_supported: Some(true),
    starting_keyframe_supported: Some(true),
    ending_keyframe_supported: Some(true),
    image_references_supported: Some(true),
    image_references_max: Some(4),
    show_generate_with_sound_toggle: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::Square,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::WideSixteenByNine),
    resolution_options: Some(vec![
      CommonResolution::FourEightyP,
      CommonResolution::SevenTwentyP,
      CommonResolution::TenEightyP,
    ]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    duration_seconds_min: Some(1),
    duration_seconds_max: Some(16),
    duration_seconds_default: Some(5),
    ..Default::default()
  });

  models.push(OmniGenVideoModelDetails {
    model: CommonVideoModel::ViduQ3Turbo,
    model_creator: Some(ModelCreator::Vidu),
    full_name: Some("Vidu Q3 Turbo".to_string()),
    text_prompt_supported: Some(true),
    starting_keyframe_supported: Some(true),
    ending_keyframe_supported: Some(true),
    show_generate_with_sound_toggle: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::Square,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::WideSixteenByNine),
    resolution_options: Some(vec![
      CommonResolution::FourEightyP,
      CommonResolution::SevenTwentyP,
      CommonResolution::TenEightyP,
    ]),
    resolution_default: Some(CommonResolution::SevenTwentyP),
    duration_seconds_min: Some(1),
    duration_seconds_max: Some(16),
    duration_seconds_default: Some(5),
    ..Default::default()
  });

  models
}
