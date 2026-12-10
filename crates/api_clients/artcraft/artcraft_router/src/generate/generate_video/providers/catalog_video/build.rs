use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use serde_json::json;

use crate::api::audio_list_ref::AudioListRef;
use crate::api::character_list_ref::CharacterListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_provider::RouterProvider;
use crate::api::router_resolution::RouterResolution;
use crate::api::router_video_model::RouterVideoModel;
use crate::api::video_list_ref::VideoListRef;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::artcraft::resolve::{resolve_image_list_ref, resolve_image_ref};
use crate::generate::generate_video::providers::fal::kling_1_6_pro::build::optional_url;
use crate::generate::generate_video::video_generation_draft::VideoGenerationDraftRequest;
use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

use super::draft::CatalogVideoDraft;
use super::request::{CatalogVideoRequest, Submission};

pub const VIDU_Q4_MAX_REFERENCE_IMAGES: u8 = 15;
pub const FLASH_MAX_REFERENCE_IMAGES: u8 = 10;
const RETAIL_PERCENT: u64 = 115;

#[derive(Clone, Copy, Debug)]
pub(crate) struct Settings {
  pub model: CommonVideoModel,
  pub resolution: CommonResolution,
  pub resolution_wire: &'static str,
  pub aspect_ratio: CommonAspectRatio,
  pub aspect_ratio_wire: &'static str,
  pub duration: u16,
  pub audio: bool,
  pub mode: InputMode,
  pub supplier_hundredths: u64,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum InputMode {
  Text,
  Keyframes,
  References,
}

pub fn build_catalog_video(
  builder: GenerateVideoRequestBuilder,
) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Settings::from_builder(&builder)?;
  let provider = builder.provider;
  let submission = match provider {
    RouterProvider::Artcraft => {
      let idempotency_token = builder.get_or_generate_idempotency_token();
      Submission::Artcraft(OmniGenVideoCostAndGenerateRequest {
        idempotency_token: Some(idempotency_token),
        model: Some(settings.model),
        prompt: builder.prompt,
        negative_prompt: None,
        start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
        end_frame_image_media_token: resolve_image_ref(builder.end_frame)?,
        reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?,
        reference_video_media_tokens: None,
        reference_audio_media_tokens: None,
        reference_character_tokens: None,
        resolution: Some(settings.resolution),
        aspect_ratio: Some(settings.aspect_ratio),
        bitrate: None,
        maybe_output_format: None,
        quality: None,
        duration_seconds: Some(settings.duration),
        video_batch_count: Some(1),
        generate_audio: Some(settings.audio),
        estimate_only: None,
      })
    },
    RouterProvider::KinoviWeb if settings.model != CommonVideoModel::HappyWanPrime => {
      let draft = CatalogVideoDraft::new(builder, settings)?;
      return Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::CatalogVideo(draft)));
    },
    RouterProvider::Fal if settings.model == CommonVideoModel::HappyWanPrime => {
      let prompt = builder
        .prompt
        .filter(|prompt| !prompt.trim().is_empty())
        .ok_or_else(|| invalid("HappyWan Prime requires a prompt"))?;
      let mut payload = json!({
        "prompt": prompt,
        "duration": settings.duration,
        "resolution": settings.resolution_wire,
        "aspect_ratio": settings.aspect_ratio_wire,
        "audio": settings.audio,
      });
      let endpoint = if let Some(start) = optional_url(builder.start_frame)? {
        payload["start_image_url"] = json!(start);
        if let Some(end) = optional_url(builder.end_frame)? {
          payload["end_image_url"] = json!(end);
        }
        "alibaba/happy-wan/prime/image-to-video"
      } else {
        "alibaba/happy-wan/prime/text-to-video"
      };
      Submission::Fal { endpoint, payload }
    },
    _ => return Err(ArtcraftRouterError::UnsupportedModel(format!("{:?} on {provider:?}", builder.model))),
  };
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::CatalogVideo(CatalogVideoRequest {
    settings,
    submission,
  })))
}

impl Settings {
  fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    use CommonVideoModel as Model;
    use RouterVideoModel as RouterModel;
    let (model, min, max, prompt_limit, reference_limit) = match builder.model {
      RouterModel::ViduQ4 => (Model::ViduQ4, 3, 16, 20_000, VIDU_Q4_MAX_REFERENCE_IMAGES),
      RouterModel::Seedance2p5Flash => (Model::Seedance2p5Flash, 4, 30, 30_000, FLASH_MAX_REFERENCE_IMAGES),
      RouterModel::HappyWanPrime => (Model::HappyWanPrime, 2, 45, 25_000, 0),
      model => return Err(ArtcraftRouterError::UnsupportedModel(format!("{model:?}"))),
    };
    if builder.video_batch_count.unwrap_or(1) != 1 {
      return Err(invalid("This model supports one video per request"));
    }
    if builder.end_frame.is_some() && (builder.start_frame.is_none() || model == Model::ViduQ4) {
      return Err(invalid("An ending frame requires a model that supports it and a starting frame"));
    }
    let reference_count = match &builder.reference_images {
      Some(ImageListRef::Urls(urls)) => urls.len(),
      Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
      None => 0,
    };
    if reference_count > usize::from(reference_limit) || (reference_count > 0 && builder.start_frame.is_some()) {
      return Err(invalid("Choose supported reference images or keyframes for this model"));
    }
    validate_reference_types(builder)?;
    if builder.prompt.as_ref().is_some_and(|prompt| prompt.chars().take(prompt_limit + 1).count() > prompt_limit) {
      return Err(invalid("Prompt exceeds the model's character limit"));
    }
    let duration = builder.duration_seconds.unwrap_or(5);
    if !(min..=max).contains(&duration) {
      return Err(ArtcraftRouterError::InvalidInput(format!("Duration must be between {min} and {max} seconds")));
    }
    let mode = if reference_count > 0 {
      InputMode::References
    } else if builder.start_frame.is_some() {
      InputMode::Keyframes
    } else {
      InputMode::Text
    };
    let (resolution, resolution_wire, rate) = resolution_and_rate(model, builder.resolution)?;
    let (aspect_ratio, aspect_ratio_wire) = aspect_ratio(model, builder.aspect_ratio)?;
    Ok(Self {
      model,
      resolution,
      resolution_wire,
      aspect_ratio,
      aspect_ratio_wire,
      duration,
      audio: builder.generate_audio.unwrap_or(true),
      mode,
      supplier_hundredths: rate * u64::from(duration),
    })
  }

  pub(crate) fn cost_cents(self, provider: RouterProvider) -> u64 {
    if matches!(provider, RouterProvider::Artcraft) {
      (self.supplier_hundredths * RETAIL_PERCENT).div_ceil(10_000)
    } else {
      self.supplier_hundredths.div_ceil(100)
    }
  }
}

fn resolution_and_rate(
  model: CommonVideoModel,
  resolution: Option<RouterResolution>,
) -> Result<(CommonResolution, &'static str, u64), ArtcraftRouterError> {
  use CommonVideoModel as M;
  use RouterResolution as R;
  use CommonResolution as C;
  match (model, resolution.unwrap_or(R::SevenTwentyP)) {
    (M::ViduQ4, R::SevenTwentyP) => Ok((C::SevenTwentyP, "720p", 900)),
    (M::ViduQ4, R::TenEightyP) => Ok((C::TenEightyP, "1080p", 1137)),
    (M::ViduQ4, R::TwoK) => Ok((C::TwoK, "2K", 1800)),
    (M::ViduQ4, R::FourK) => Ok((C::FourK, "4K", 3695)),
    (M::Seedance2p5Flash, R::FourEightyP) => Ok((C::FourEightyP, "480p", 805)),
    (M::Seedance2p5Flash, R::SevenTwentyP) => Ok((C::SevenTwentyP, "720p", 1808)),
    (M::HappyWanPrime, R::FourEightyP) => Ok((C::FourEightyP, "480p", 680)),
    (M::HappyWanPrime, R::SevenTwentyP) => Ok((C::SevenTwentyP, "720p", 1400)),
    (M::HappyWanPrime, R::TenEightyP) => Ok((C::TenEightyP, "1080p", 2800)),
    _ => Err(invalid("Unsupported resolution for this model")),
  }
}

fn aspect_ratio(
  model: CommonVideoModel,
  ratio: Option<RouterAspectRatio>,
) -> Result<(CommonAspectRatio, &'static str), ArtcraftRouterError> {
  use CommonAspectRatio as C;
  use RouterAspectRatio::*;
  match ratio {
    None | Some(Auto | Wide | WideSixteenByNine) => Ok((C::WideSixteenByNine, "16:9")),
    Some(Tall | TallNineBySixteen) => Ok((C::TallNineBySixteen, "9:16")),
    Some(Square | SquareHd) => Ok((C::Square, "1:1")),
    Some(WideFourByThree) => Ok((C::WideFourByThree, "4:3")),
    Some(TallThreeByFour) => Ok((C::TallThreeByFour, "3:4")),
    Some(WideTwentyOneByNine) if model != CommonVideoModel::ViduQ4 => Ok((C::WideTwentyOneByNine, "21:9")),
    _ => Err(invalid("Unsupported aspect ratio for this model")),
  }
}

fn validate_reference_types(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  let video = match &builder.reference_videos {
    Some(VideoListRef::Urls(urls)) => !urls.is_empty(),
    Some(VideoListRef::MediaFileTokens(tokens)) => !tokens.is_empty(),
    None => false,
  };
  let audio = match &builder.reference_audio {
    Some(AudioListRef::Urls(urls)) => !urls.is_empty(),
    Some(AudioListRef::MediaFileTokens(tokens)) => !tokens.is_empty(),
    None => false,
  };
  let characters = matches!(&builder.reference_character_tokens,
    Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty());
  if video || audio || characters {
    return Err(invalid("This integration does not accept video, audio, or character references"));
  }
  Ok(())
}

pub(super) fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn price_uses_the_same_resolution_and_duration_for_supplier_and_retail() {
    use RouterProvider::{Fal, KinoviWeb};
    use RouterResolution::*;
    use RouterVideoModel::{HappyWanPrime, Seedance2p5Flash, ViduQ4};

    for (model, provider, resolution, supplier, retail) in [
      (ViduQ4, KinoviWeb, SevenTwentyP, 45, 52),
      (ViduQ4, KinoviWeb, TenEightyP, 57, 66),
      (ViduQ4, KinoviWeb, TwoK, 90, 104),
      (ViduQ4, KinoviWeb, FourK, 185, 213),
      (Seedance2p5Flash, KinoviWeb, FourEightyP, 41, 47),
      (Seedance2p5Flash, KinoviWeb, SevenTwentyP, 91, 104),
      (HappyWanPrime, Fal, FourEightyP, 34, 40),
      (HappyWanPrime, Fal, SevenTwentyP, 70, 81),
      (HappyWanPrime, Fal, TenEightyP, 140, 161),
    ] {
      let builder = GenerateVideoRequestBuilder {
        model,
        provider: RouterProvider::Artcraft,
        resolution: Some(resolution),
        ..Default::default()
      };
      let settings = Settings::from_builder(&builder).unwrap();
      assert_eq!(settings.cost_cents(provider), supplier);
      assert_eq!(builder.build2().unwrap().estimate_cost().unwrap().cost_in_credits, Some(retail));
    }
  }

  #[test]
  fn happy_wan_prime_sends_ordered_keyframes_to_fal() {
    use crate::api::image_ref::ImageRef;

    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::Fal,
      model: RouterVideoModel::HappyWanPrime,
      prompt: Some("Animate from first to last frame".into()),
      start_frame: Some(ImageRef::Url("https://example.com/first.png".into())),
      end_frame: Some(ImageRef::Url("https://example.com/last.png".into())),
      duration_seconds: Some(45),
      generate_audio: Some(false),
      ..Default::default()
    };
    let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::CatalogVideo(request)) = builder.build2().unwrap() else {
      panic!("expected a video submission");
    };
    let Submission::Fal { endpoint, payload } = request.submission else { panic!("expected fal"); };
    assert_eq!(endpoint, "alibaba/happy-wan/prime/image-to-video");
    assert_eq!(payload["duration"], 45);
    assert_eq!(payload["start_image_url"], "https://example.com/first.png");
    assert_eq!(payload["end_image_url"], "https://example.com/last.png");
    assert_eq!(payload["audio"], false);
  }

  #[test]
  fn incompatible_flash_options_are_rejected_before_billing() {
    let flash = GenerateVideoRequestBuilder {
      model: RouterVideoModel::Seedance2p5Flash,
      provider: RouterProvider::Artcraft,
      ..Default::default()
    };
    for invalid_request in [
      GenerateVideoRequestBuilder { resolution: Some(RouterResolution::TenEightyP), ..flash.clone() },
      GenerateVideoRequestBuilder { duration_seconds: Some(31), ..flash.clone() },
      GenerateVideoRequestBuilder { video_batch_count: Some(2), ..flash.clone() },
      GenerateVideoRequestBuilder { reference_videos: Some(VideoListRef::Urls(vec!["https://example.com/video.mp4".into()])), ..flash },
    ] {
      assert!(matches!(invalid_request.build2(), Err(ArtcraftRouterError::InvalidInput(_))));
    }
  }

}
