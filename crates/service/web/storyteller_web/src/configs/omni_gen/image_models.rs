use artcraft_api_defs::omni_gen::models::omni_gen_image_models::{OmniGenImageModelDetails, OmniGenImageModelProviderDetails, OmniGenImageModelsResponse, OmniGenImageProviderModelDetails};
use artcraft_router::generate::generate_image::providers::fal::flux_3p1_image::MAX_REFERENCE_IMAGES as FLUX_MAX_REFERENCE_IMAGES;
use artcraft_router::generate::generate_image::providers::fal::nano_banana_2p1_and_3::MAX_REFERENCE_IMAGES;
use artcraft_router::generate::generate_image::providers::fal::muse_image_2::{
  MAX_BATCH_COUNT as MUSE_MAX_BATCH_COUNT, MAX_REFERENCE_IMAGES as MUSE_MAX_REFERENCE_IMAGES,
};
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_image_model::CommonImageModel;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::model_creator::ModelCreator;
use enums::common::generation_provider::GenerationProvider;
use once_cell::sync::Lazy;
use enums::common::generation::common_quality::CommonQuality;

const STANDARD_IMAGE_ASPECT_RATIOS: [CommonAspectRatio; 11] = [
  CommonAspectRatio::Auto,
  CommonAspectRatio::WideTwentyOneByNine,
  CommonAspectRatio::WideSixteenByNine,
  CommonAspectRatio::WideThreeByTwo,
  CommonAspectRatio::WideFourByThree,
  CommonAspectRatio::WideFiveByFour,
  CommonAspectRatio::Square,
  CommonAspectRatio::TallFourByFive,
  CommonAspectRatio::TallThreeByFour,
  CommonAspectRatio::TallTwoByThree,
  CommonAspectRatio::TallNineBySixteen,
];

pub const OMNI_GEN_IMAGE_MODELS_AND_PROVIDERS: Lazy<OmniGenImageModelsResponse> = Lazy::new(|| {
  let models = build_omni_gen_image_models();
  let providers = build_omni_gen_image_model_providers();
  OmniGenImageModelsResponse {
    success: true,
    models,
    providers,
  }
});

fn build_omni_gen_image_models() -> Vec<OmniGenImageModelDetails> {
  let mut models = Vec::new();

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Flux1Dev,
    model_creator: Some(ModelCreator::BlackForestLabs),
    full_name: Some("FLUX.1 [dev]".to_string()),
    text_prompt_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(4),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Flux1Schnell,
    model_creator: Some(ModelCreator::BlackForestLabs),
    full_name: Some("FLUX.1 [schnell]".to_string()),
    text_prompt_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(4),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Flux3p1Image,
    model_creator: Some(ModelCreator::BlackForestLabs),
    full_name: Some("FLUX 3.1 Image".to_owned()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(u16::from(FLUX_MAX_REFERENCE_IMAGES)),
    image_edit_supported: Some(true),
    aspect_ratio_options: Some(STANDARD_IMAGE_ASPECT_RATIOS.to_vec()),
    aspect_ratio_default: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![CommonResolution::OneK, CommonResolution::TwoK, CommonResolution::FourK]),
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(1),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::FluxPro11,
    model_creator: Some(ModelCreator::BlackForestLabs),
    full_name: Some("FLUX 1.1 [pro]".to_string()),
    text_prompt_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::FluxPro11Ultra,
    model_creator: Some(ModelCreator::BlackForestLabs),
    full_name: Some("FLUX 1.1 [pro] ultra".to_string()),
    text_prompt_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Square,
      CommonAspectRatio::WideTwentyOneByNine,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::TallNineByTwentyOne,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Midjourney7,
    model_creator: Some(ModelCreator::Midjourney),
    full_name: Some("Midjourney v7".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(1),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallFourByFive,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideFiveByFour,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideTwentyOneByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    //aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(2), // TODO: Fix batch sizes
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Midjourney7Niji,
    model_creator: Some(ModelCreator::Midjourney),
    full_name: Some("Midjourney v7 Niji (Anime)".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(1),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallFourByFive,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideFiveByFour,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideTwentyOneByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    //aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(2), // TODO: Fix batch sizes
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Midjourney8,
    model_creator: Some(ModelCreator::Midjourney),
    full_name: Some("Midjourney v8".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(1),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallFourByFive,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideFiveByFour,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideTwentyOneByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    //aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(2), // TODO: Fix batch sizes
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::NanoBanana, // NB: currently Gemini25Flash in our system
    model_creator: Some(ModelCreator::ArtCraft),
    full_name: Some("Nano Banana".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::WideTwentyOneByNine,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideFiveByFour,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallFourByFive,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(4),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::NanoBanana2,
    model_creator: Some(ModelCreator::ArtCraft),
    full_name: Some("Nano Banana 2".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(STANDARD_IMAGE_ASPECT_RATIOS.to_vec()),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![
      CommonResolution::HalfK,
      CommonResolution::OneK,
      CommonResolution::TwoK,
      CommonResolution::FourK,
    ]),
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(4),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::MuseImage2,
    full_name: Some("Muse Image 2".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_edit_supported: Some(true),
    image_refs_max: Some(MUSE_MAX_REFERENCE_IMAGES),
    aspect_ratio_options: Some(STANDARD_IMAGE_ASPECT_RATIOS.to_vec()),
    aspect_ratio_default: Some(CommonAspectRatio::Auto),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(MUSE_MAX_BATCH_COUNT),
    batch_size_default: Some(1),
    ..Default::default()
  });

  for (model, name) in [
    (CommonImageModel::NanoBanana2p1, "Nano Banana 2.1"),
    (CommonImageModel::NanoBanana3, "Nano Banana 3"),
  ] {
    models.push(OmniGenImageModelDetails {
      model,
      model_creator: Some(ModelCreator::Google),
      full_name: Some(name.to_owned()),
      text_prompt_supported: Some(true),
      image_refs_supported: Some(true),
      image_edit_supported: Some(true),
      image_refs_max: Some(MAX_REFERENCE_IMAGES as u16),
      aspect_ratio_options: Some(STANDARD_IMAGE_ASPECT_RATIOS.to_vec()),
      aspect_ratio_default: Some(CommonAspectRatio::Square),
      aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
      resolution_options: Some(vec![
        CommonResolution::OneK,
        CommonResolution::TwoK,
        CommonResolution::FourK,
      ]),
      resolution_default: Some(CommonResolution::OneK),
      batch_size_min: Some(1),
      batch_size_max: Some(1),
      batch_size_default: Some(1),
      ..Default::default()
    });
  }

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::NanoBananaPro,
    model_creator: Some(ModelCreator::ArtCraft),
    full_name: Some("Nano Banana Pro".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(STANDARD_IMAGE_ASPECT_RATIOS.to_vec()),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
      CommonResolution::FourK,
    ]),
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(4),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::GptImage1,
    model_creator: Some(ModelCreator::OpenAi),
    full_name: Some("GPT Image 1".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Square,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::TallTwoByThree,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    quality_options: Some(vec![
      CommonQuality::High,
      CommonQuality::Medium,
      CommonQuality::Low,
    ]),
    default_quality: Some(CommonQuality::High),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });
  
  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::GptImage1p5,
    model_creator: Some(ModelCreator::OpenAi),
    full_name: Some("GPT Image 1.5".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Square,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::TallTwoByThree,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    quality_options: Some(vec![
      CommonQuality::High,
      CommonQuality::Medium,
      CommonQuality::Low,
    ]),
    default_quality: Some(CommonQuality::High),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::GptImage2,
    model_creator: Some(ModelCreator::OpenAi),
    full_name: Some("GPT Image 2".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    quality_options: Some(vec![
      CommonQuality::High,
      CommonQuality::Medium,
      CommonQuality::Low,
    ]),
    default_quality: Some(CommonQuality::High),
    // NOTE: Gpt-Image-2 does not have "resolution" natively. We're emulating this.
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
      CommonResolution::ThreeK,
      CommonResolution::FourK,
    ]),
    // NOTE: Gpt-Image-2 does not have "resolution" natively. We're emulating this.
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::GptImage2p5Flare,
    model_creator: Some(ModelCreator::OpenAi),
    full_name: Some("GPT Image 2.5 Flare".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    quality_options: Some(vec![
      CommonQuality::Auto,
      CommonQuality::Max,
      CommonQuality::XHigh,
      CommonQuality::High,
      CommonQuality::Medium,
      CommonQuality::Low,
    ]),
    default_quality: Some(CommonQuality::High),
    // NOTE: GPT Image 2.5 does not have "resolution" natively. We're emulating this.
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
      CommonResolution::ThreeK,
      CommonResolution::FourK,
    ]),
    // NOTE: GPT Image 2.5 does not have "resolution" natively. We're emulating this.
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::GptImage2p5Sunburst,
    model_creator: Some(ModelCreator::OpenAi),
    full_name: Some("GPT Image 2.5 Sunburst".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    quality_options: Some(vec![
      CommonQuality::Auto,
      CommonQuality::Max,
      CommonQuality::XHigh,
      CommonQuality::High,
      CommonQuality::Medium,
      CommonQuality::Low,
    ]),
    default_quality: Some(CommonQuality::High),
    // NOTE: GPT Image 2.5 does not have "resolution" natively. We're emulating this.
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
      CommonResolution::ThreeK,
      CommonResolution::FourK,
    ]),
    // NOTE: GPT Image 2.5 does not have "resolution" natively. We're emulating this.
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  let image_ratios = vec![
    CommonAspectRatio::Square,
    CommonAspectRatio::WideFourByThree,
    CommonAspectRatio::TallThreeByFour,
    CommonAspectRatio::WideSixteenByNine,
    CommonAspectRatio::TallNineBySixteen,
  ];
  for (model, name) in [
    (CommonImageModel::GptImage2p6Flare, "GPT Image 2.6 Flare"),
    (CommonImageModel::GptImage2p6Sunburst, "GPT Image 2.6 Sunburst"),
  ] {
    models.push(OmniGenImageModelDetails {
      model,
      model_creator: Some(ModelCreator::OpenAi),
      full_name: Some(name.to_string()),
      text_prompt_supported: Some(true),
      text_prompt_max_length: Some(32_000),
      image_refs_supported: Some(true),
      image_edit_supported: Some(true),
      image_refs_max: Some(16),
      aspect_ratio_options: Some(image_ratios.clone()),
      aspect_ratio_default: Some(CommonAspectRatio::Square),
      quality_options: Some(vec![
        CommonQuality::Low, CommonQuality::Medium, CommonQuality::High,
        CommonQuality::XHigh, CommonQuality::Max,
      ]),
      default_quality: Some(CommonQuality::High),
      batch_size_min: Some(1),
      batch_size_max: Some(4),
      batch_size_default: Some(1),
      ..Default::default()
    });
  }

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream5p5,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 5.5".to_string()),
    text_prompt_supported: Some(true),
    text_prompt_max_length: Some(32_000),
    image_refs_supported: Some(true),
    image_edit_supported: Some(true),
    image_refs_max: Some(10),
    aspect_ratio_options: Some(image_ratios),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    resolution_options: Some(vec![CommonResolution::OneK, CommonResolution::TwoK, CommonResolution::FourK]),
    resolution_default: Some(CommonResolution::OneK),
    batch_size_min: Some(1),
    batch_size_max: Some(6),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream4,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 4".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::Auto2k,
      CommonAspectRatio::Auto4k,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream4p5,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 4.5".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto2k,
      CommonAspectRatio::Auto4k,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto2k),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream5Lite,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 5 Lite".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto2k,
      CommonAspectRatio::Auto3k,
      CommonAspectRatio::Square,
      CommonAspectRatio::SquareHd,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto3k),
    batch_size_min: Some(1),
    batch_size_max: Some(4),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream5p0Pro,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 5.0 Pro".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(14),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::WideTwentyOneByNine,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
    ]),
    resolution_default: Some(CommonResolution::TwoK),
    batch_size_min: Some(1),
    batch_size_max: Some(8),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models.push(OmniGenImageModelDetails {
    model: CommonImageModel::Seedream5p0ProUltra,
    model_creator: Some(ModelCreator::Bytedance),
    full_name: Some("Seedream 5.0 Pro Ultra".to_string()),
    text_prompt_supported: Some(true),
    image_refs_supported: Some(true),
    image_refs_max: Some(14),
    aspect_ratio_options: Some(vec![
      CommonAspectRatio::Auto,
      CommonAspectRatio::WideTwentyOneByNine,
      CommonAspectRatio::WideSixteenByNine,
      CommonAspectRatio::WideThreeByTwo,
      CommonAspectRatio::WideFourByThree,
      CommonAspectRatio::Square,
      CommonAspectRatio::TallThreeByFour,
      CommonAspectRatio::TallTwoByThree,
      CommonAspectRatio::TallNineBySixteen,
    ]),
    aspect_ratio_default: Some(CommonAspectRatio::Square),
    aspect_ratio_default_when_editing: Some(CommonAspectRatio::Auto),
    resolution_options: Some(vec![
      CommonResolution::OneK,
      CommonResolution::TwoK,
    ]),
    resolution_default: Some(CommonResolution::TwoK),
    batch_size_min: Some(1),
    batch_size_max: Some(8),
    batch_size_default: Some(1),
    ..Default::default()
  });

  models
}

fn build_omni_gen_image_model_providers() -> Vec<OmniGenImageModelProviderDetails> {
  let mut providers = Vec::new();

  providers.push(OmniGenImageModelProviderDetails {
    provider: GenerationProvider::Artcraft,
    models: vec![
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Flux1Dev,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Flux1Schnell,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Flux3p1Image,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::FluxPro11,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::FluxPro11Ultra,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage1p5,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage2,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage2p5Flare,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage2p5Sunburst,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream4,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage2p6Flare,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::GptImage2p6Sunburst,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream5p5,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream4p5,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream5Lite,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream5p0Pro,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::Seedream5p0ProUltra,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::NanoBanana,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::NanoBanana2,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::MuseImage2,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::NanoBanana2p1,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::NanoBanana3,
        overrides: None,
      },
      OmniGenImageProviderModelDetails {
        model: CommonImageModel::NanoBananaPro,
        overrides: None,
      },
    ],
  });

  providers
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn gpt_image_2p5_models_are_listed_with_quality_and_resolution_options() {
    let models = build_omni_gen_image_models();
    for (model, full_name) in [
      (CommonImageModel::GptImage2p5Flare, "GPT Image 2.5 Flare"),
      (CommonImageModel::GptImage2p5Sunburst, "GPT Image 2.5 Sunburst"),
    ] {
      let details = models.iter().find(|m| m.model == model).unwrap_or_else(|| panic!("{model:?} missing"));
      assert_eq!(details.full_name.as_deref(), Some(full_name));
      assert_eq!(details.model_creator, Some(ModelCreator::OpenAi));
      assert_eq!(details.text_prompt_supported, Some(true));
      assert_eq!(details.image_refs_supported, Some(true));
      assert_eq!(details.default_quality, Some(CommonQuality::High));
      assert_eq!(
        details.quality_options.as_deref(),
        Some(&[
          CommonQuality::Auto,
          CommonQuality::Max,
          CommonQuality::XHigh,
          CommonQuality::High,
          CommonQuality::Medium,
          CommonQuality::Low,
        ][..]),
      );
      assert_eq!(details.resolution_default, Some(CommonResolution::OneK));
      assert_eq!(details.resolution_options.as_ref().map(|r| r.len()), Some(4));
      assert_eq!(details.aspect_ratio_default_when_editing, Some(CommonAspectRatio::Auto));
      assert_eq!(details.batch_size_max, Some(4));
    }
  }

  #[test]
  fn gpt_image_2p5_models_are_served_by_the_artcraft_provider() {
    let providers = build_omni_gen_image_model_providers();
    let artcraft = providers.iter()
      .find(|p| p.provider == GenerationProvider::Artcraft)
      .expect("artcraft provider");
    for model in [CommonImageModel::GptImage2p5Flare, CommonImageModel::GptImage2p5Sunburst] {
      assert!(artcraft.models.iter().any(|m| m.model == model), "{model:?} missing from artcraft provider");
    }
  }
}
