use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{HappyWanOperation, OmniGenVideoCostAndGenerateRequest};
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;

use crate::api::audio_list_ref::AudioListRef;
use crate::api::character_list_ref::CharacterListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_resolution::RouterResolution;
use crate::api::router_video_output_format::RouterVideoOutputFormat;
use crate::api::router_video_model::RouterVideoModel;
use super::happy_wan_prime::HappyWanPrimeRequest;
use crate::api::router_provider::RouterProvider;
use crate::api::video_list_ref::VideoListRef;
use crate::client::router_artcraft_client::RouterArtcraftClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::generate_video_response::GenerateVideoResponse;
use crate::generate::generate_video::providers::artcraft::request_common::send_artcraft_omni_video_request;
use crate::generate::generate_video::providers::artcraft::resolve::{
  resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref,
};
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::providers::kinovi::happy_wan_1p0::draft::KinoviHappyWan1p0Draft;
use crate::generate::generate_video::video_generation_draft::VideoGenerationDraftRequest;
use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

pub const MIN_DURATION_SECONDS: u16 = 2;
pub const MAX_DURATION_SECONDS: u16 = 45;
pub const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_REFERENCE_IMAGES: u16 = 50;
pub const MAX_REFERENCE_VIDEOS: u16 = 10;
pub const MAX_REFERENCE_AUDIO: u16 = 10;
pub const MAX_REFERENCE_DURATION_SECONDS: u16 = 45;
pub const MAX_PROMPT_CHARS: usize = 25_000;

// Kinovi standard per-second rates in hundredths of a US cent.
const SUPPLIER_RATES: [u64; 3] = [380, 760, 1520];
const RETAIL_MARKUP_PERCENT: u64 = 115;
// Public list rates. Temporary provider discounts do not change the retail quote.
const PRIME_OUTPUT_RATES: [u64; 3] = [680, 1400, 2800];
const PRIME_INPUT_RATES: [u64; 3] = [408, 840, 1680];

#[derive(Clone, Debug)]
pub struct HappyWan1p0Request {
  request: OmniGenVideoCostAndGenerateRequest,
  settings: HappyWanSettings,
}

#[derive(Clone, Copy, Debug)]
pub struct HappyWanTransform {
  pub operation: HappyWanOperation,
  pub source_duration_millis: Option<u64>,
}

#[derive(Clone, Debug)]
pub struct HappyWanSettings {
  pub duration_seconds: u16,
  pub generate_audio: bool,
  pub provider_aspect_ratio: &'static str,
  pub provider_resolution: &'static str,
  pub output_format: Option<CommonVideoOutputFormat>,
  pub operation: Option<HappyWanOperation>,
  aspect_ratio: CommonAspectRatio,
  resolution: CommonResolution,
  supplier_hundredths: u64,
}

pub fn build_happy_wan_1p0(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = HappyWanSettings::from_builder(&builder)?;
  let is_prime = matches!(builder.model, RouterVideoModel::HappyWanPrime);
  if matches!(builder.provider, RouterProvider::Fal) {
    return Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::FalHappyWanPrime(
      HappyWanPrimeRequest::new(builder, settings)?,
    )));
  }
  if matches!(builder.provider, RouterProvider::KinoviWeb) {
    let prompt = builder.prompt.unwrap_or_default();
    return Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviHappyWan1p0(
      KinoviHappyWan1p0Draft {
        prompt,
        settings,
        start_frame: builder.start_frame,
        end_frame: builder.end_frame,
        reference_images: builder.reference_images,
        reference_videos: builder.reference_videos,
        reference_audio: builder.reference_audio,
      },
    )));
  }
  let idempotency_token = builder.get_or_generate_idempotency_token();
  let request = OmniGenVideoCostAndGenerateRequest {
    seedance_draft: None,
    model: Some(if is_prime { CommonVideoModel::HappyWanPrime } else { CommonVideoModel::HappyWan1p0 }),
    idempotency_token: Some(idempotency_token),
    prompt: builder.prompt,
    start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
    end_frame_image_media_token: resolve_image_ref(builder.end_frame)?,
    aspect_ratio: Some(settings.aspect_ratio),
    resolution: Some(settings.resolution),
    duration_seconds: (settings.operation.is_none() || is_prime && settings.operation == Some(HappyWanOperation::Extend))
      .then_some(settings.duration_seconds),
    generate_audio: Some(settings.generate_audio),
    video_batch_count: Some(1),
    negative_prompt: None,
    reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?,
    reference_video_media_tokens: resolve_video_list_ref(builder.reference_videos)?,
    reference_audio_media_tokens: resolve_audio_list_ref(builder.reference_audio)?,
    reference_character_tokens: None,
    bitrate: None,
    maybe_output_format: settings.output_format,
    quality: None,
    happy_wan_operation: settings.operation,
    video_transform_operation: None,
    estimate_only: None,
  };
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftHappyWan1p0(
    HappyWan1p0Request { request, settings },
  )))
}

impl HappyWan1p0Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    let credits = self.settings.retail_credits();
    VideoGenerationCostEstimate {
      cost_in_credits: Some(credits),
      cost_in_usd_cents: Some(credits),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: matches!(self.request.model, Some(CommonVideoModel::HappyWan1p0)).then_some(true),
    }
  }

  pub async fn send(&self, client: &RouterArtcraftClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    send_artcraft_omni_video_request(&self.request, client).await
  }
}

impl HappyWanSettings {
  pub fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    if builder.video_batch_count.unwrap_or(1) != 1 {
      return Err(invalid("HappyWan supports one video per request"));
    }
    if !matches!(builder.model, RouterVideoModel::HappyWanPrime)
      && builder.end_frame.is_some() && builder.start_frame.is_none()
    {
      return Err(invalid("An ending frame requires a starting frame"));
    }
    let video_count = validate_reference_inputs(builder)?;
    let source_transform = builder.happy_wan_transform;
    let is_prime = matches!(builder.model, RouterVideoModel::HappyWanPrime);
    if is_prime && matches!(builder.maybe_output_format, Some(RouterVideoOutputFormat::Mov)) {
      return Err(invalid("HappyWan Prime supports MP4 output"));
    }
    let input_seconds = match builder.total_reference_video_input_seconds {
      Some(seconds) if seconds <= MAX_REFERENCE_DURATION_SECONDS => seconds,
      Some(_) => return Err(invalid("HappyWan reference videos must total at most 45 seconds")),
      None if video_count != 0 && source_transform.is_none() => return Err(invalid("HappyWan requires reference video duration")),
      None => 0,
    };
    if let Some(prompt) = &builder.prompt {
      if prompt.chars().take(MAX_PROMPT_CHARS + 1).count() > MAX_PROMPT_CHARS {
        return Err(invalid("HappyWan prompts must be 25,000 characters or fewer"));
      }
    }
    let duration_seconds = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
    if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration_seconds) {
      return Err(invalid("HappyWan duration must be 2 to 45 seconds"));
    }
    let (resolution, provider_resolution, tier) = match builder.resolution {
      Some(RouterResolution::FourEightyP) => (CommonResolution::FourEightyP, "480p", 0),
      Some(RouterResolution::SevenTwentyP) | None => (CommonResolution::SevenTwentyP, "720p", 1),
      Some(RouterResolution::TenEightyP) => (CommonResolution::TenEightyP, "1080p", 2),
      _ => return Err(invalid("HappyWan supports 480p, 720p and 1080p")),
    };
    let aspect_ratio = if source_transform.is_some() {
      Some(RouterAspectRatio::Auto)
    } else {
      builder.aspect_ratio
    };
    let (aspect_ratio, provider_aspect_ratio) = match aspect_ratio {
      Some(RouterAspectRatio::Auto) => (CommonAspectRatio::Auto, "adaptive"),
      None | Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) =>
        (CommonAspectRatio::WideSixteenByNine, "16:9"),
      Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) =>
        (CommonAspectRatio::TallNineBySixteen, "9:16"),
      Some(RouterAspectRatio::Square) => (CommonAspectRatio::Square, "1:1"),
      Some(RouterAspectRatio::WideTwentyOneByNine) => (CommonAspectRatio::WideTwentyOneByNine, "21:9"),
      Some(RouterAspectRatio::WideFourByThree) => (CommonAspectRatio::WideFourByThree, "4:3"),
      Some(RouterAspectRatio::TallThreeByFour) => (CommonAspectRatio::TallThreeByFour, "3:4"),
      _ => return Err(invalid("HappyWan supports adaptive, 21:9, 16:9, 4:3, 1:1, 3:4 and 9:16")),
    };
    let output_format = builder.maybe_output_format.map(|format| match format {
      RouterVideoOutputFormat::Mp4 => CommonVideoOutputFormat::Mp4,
      RouterVideoOutputFormat::Mov => CommonVideoOutputFormat::Mov,
    });
    let supplier_hundredths = if let Some(transform) = source_transform {
      let millis = transform.source_duration_millis
        .filter(|millis| (2_000..=45_000).contains(millis))
        .ok_or_else(|| invalid("HappyWan requires a measured source video of 2 to 45 seconds"))?;
      if is_prime {
        let input_millis = match builder.total_reference_video_input_millis {
          Some(total) if (millis..=45_000).contains(&total) => total,
          None if video_count == 1 => millis,
          _ => return Err(invalid("HappyWan Prime requires the measured duration of all input videos")),
        };
        let output_millis = if transform.operation == HappyWanOperation::Edit {
          millis
        } else {
          u64::from(duration_seconds) * 1_000
        };
        (output_millis * PRIME_OUTPUT_RATES[tier] + input_millis * PRIME_INPUT_RATES[tier]).div_ceil(1_000)
      } else {
        // Kinovi reserves one output second per source second for edit and extend.
        ((millis * 2 + 500) / 1_000) * SUPPLIER_RATES[tier]
      }
    } else if is_prime {
      let millis = builder.total_reference_video_input_millis.unwrap_or(u64::from(input_seconds) * 1_000);
      u64::from(duration_seconds) * PRIME_OUTPUT_RATES[tier] +
        (millis * PRIME_INPUT_RATES[tier]).div_ceil(1_000)
    } else {
      u64::from(duration_seconds + input_seconds) * SUPPLIER_RATES[tier]
    };
    Ok(Self {
      duration_seconds,
      generate_audio: builder.generate_audio.unwrap_or(true),
      provider_aspect_ratio,
      provider_resolution,
      aspect_ratio,
      resolution,
      output_format,
      operation: source_transform.map(|transform| transform.operation),
      supplier_hundredths,
    })
  }

  pub(crate) fn estimate_supplier_cost(&self) -> VideoGenerationCostEstimate {
    VideoGenerationCostEstimate {
      cost_in_credits: None,
      cost_in_usd_cents: Some(self.supplier_cost_cents()),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: Some(true),
    }
  }

  pub fn supplier_cost_cents(&self) -> u64 {
    self.supplier_hundredths.div_ceil(100)
  }

  pub fn retail_credits(&self) -> u64 {
    (self.supplier_hundredths * RETAIL_MARKUP_PERCENT).div_ceil(10_000)
  }
}

pub fn validate_reference_inputs(builder: &GenerateVideoRequestBuilder) -> Result<usize, ArtcraftRouterError> {
  let image_count = match &builder.reference_images {
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
    Some(ImageListRef::Urls(urls)) => urls.len(),
    None => 0,
  };
  let video_count = match &builder.reference_videos {
    Some(VideoListRef::MediaFileTokens(tokens)) => tokens.len(),
    Some(VideoListRef::Urls(urls)) => urls.len(),
    None => 0,
  };
  let audio_count = match &builder.reference_audio {
    Some(AudioListRef::MediaFileTokens(tokens)) => tokens.len(),
    Some(AudioListRef::Urls(urls)) => urls.len(),
    None => 0,
  };

  if matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty()) {
    return Err(invalid("HappyWan accepts image, video and audio references"));
  }
  if image_count > usize::from(MAX_REFERENCE_IMAGES)
    || video_count > usize::from(MAX_REFERENCE_VIDEOS)
    || audio_count > usize::from(MAX_REFERENCE_AUDIO)
  {
    return Err(invalid("HappyWan accepts up to 50 reference images, 10 videos and 10 audio files"));
  }
  if image_count + video_count + audio_count > 0 && (builder.start_frame.is_some() || builder.end_frame.is_some()) {
    return Err(invalid("HappyWan accepts keyframes or references in a request"));
  }
  let has_prompt = builder.prompt.as_deref().is_some_and(|prompt| !prompt.trim().is_empty());
  if let Some(transform) = builder.happy_wan_transform {
    let is_prime = matches!(builder.model, RouterVideoModel::HappyWanPrime);
    if video_count == 0 || (!is_prime && video_count > 1) {
      return Err(invalid("HappyWan edit and extend require one source video. Prime also accepts additional reference videos."));
    }
    if transform.operation == HappyWanOperation::Extend && image_count + audio_count > 0 {
      return Err(invalid("HappyWan extend accepts video inputs only"));
    }
    let fixed_duration = is_prime && transform.operation == HappyWanOperation::Extend;
    if !fixed_duration && builder.duration_seconds.is_some() {
      return Err(invalid("HappyWan edit and standard extend use the source video's duration"));
    }
    if builder.aspect_ratio.is_some_and(|ratio| !matches!(ratio, RouterAspectRatio::Auto)) {
      return Err(invalid("HappyWan edit and extend use the source video's aspect ratio"));
    }
    if matches!(builder.provider, RouterProvider::KinoviWeb) && !has_prompt {
      return Err(invalid("HappyWan edit and extend require a prompt"));
    }
  } else if matches!(builder.provider, RouterProvider::KinoviWeb)
    && !has_prompt && builder.start_frame.is_none() && image_count + video_count + audio_count == 0
  {
    return Err(invalid("HappyWan text-to-video requires a prompt"));
  }
  Ok(video_count)
}

/// Kinovi rounds the combined output and reference video duration to the nearest second.
pub fn reference_video_input_seconds(total_millis: u64) -> Result<u16, ArtcraftRouterError> {
  if total_millis > u64::from(MAX_REFERENCE_DURATION_SECONDS) * 1_000 {
    return Err(invalid("HappyWan reference videos must total at most 45 seconds"));
  }
  Ok(((total_millis + 500) / 1_000) as u16)
}

pub fn set_measured_reference_video_durations(
  builder: &mut GenerateVideoRequestBuilder,
  durations_millis: &[Option<u64>],
) -> Result<(), ArtcraftRouterError> {
  let total_millis = measured_reference_video_duration_millis(durations_millis)?;
  builder.total_reference_video_input_seconds = Some(reference_video_input_seconds(total_millis)?);
  builder.total_reference_video_input_millis = Some(total_millis);
  if let Some(transform) = &mut builder.happy_wan_transform {
    transform.source_duration_millis = durations_millis.first().copied().flatten();
  }
  Ok(())
}

fn measured_reference_video_duration_millis(durations_millis: &[Option<u64>]) -> Result<u64, ArtcraftRouterError> {
  let mut total_millis = 0u64;
  for duration in durations_millis {
    let millis = duration.ok_or_else(|| invalid("Could not measure a HappyWan reference video"))?;
    if millis < 2_000 {
      return Err(invalid("HappyWan reference videos must be at least 2 seconds each"));
    }
    total_millis = total_millis.saturating_add(millis);
  }
  Ok(total_millis)
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::image_ref::ImageRef;
  use tokens::tokens::media_files::MediaFileToken;

  #[test]
  fn fixed_duration_pricing_uses_one_retail_rounding_step() {
    for (resolution, supplier, retail) in [
      (RouterResolution::FourEightyP, 19, 22),
      (RouterResolution::SevenTwentyP, 38, 44),
      (RouterResolution::TenEightyP, 76, 88),
    ] {
      let settings = HappyWanSettings::from_builder(&GenerateVideoRequestBuilder {
        resolution: Some(resolution),
        ..Default::default()
      }).unwrap();
      assert_eq!(settings.supplier_cost_cents(), supplier);
      assert_eq!(settings.retail_credits(), retail);
    }
  }

  #[test]
  fn transform_requires_one_measured_source_and_inherits_its_framing() {
    let source = VideoListRef::Urls(vec!["https://example.com/source.mp4".to_owned()]);
    for operation in [HappyWanOperation::Edit, HappyWanOperation::Extend] {
      let builder = GenerateVideoRequestBuilder {
        reference_videos: Some(source.clone()),
        happy_wan_transform: Some(HappyWanTransform {
          operation,
          source_duration_millis: Some(8_300),
        }),
        ..Default::default()
      };
      let settings = HappyWanSettings::from_builder(&builder).unwrap();
      assert_eq!(settings.provider_aspect_ratio, "adaptive");
      assert_eq!(settings.retail_credits(), 149);
      assert!(HappyWanSettings::from_builder(&GenerateVideoRequestBuilder {
        duration_seconds: Some(5), ..builder.clone()
      }).is_err());
      assert!(HappyWanSettings::from_builder(&GenerateVideoRequestBuilder {
        reference_videos: None, ..builder
      }).is_err());
    }
  }

  #[test]
  fn rejects_edit_attachments_in_extend_mode() {
    let builder = GenerateVideoRequestBuilder {
      reference_videos: Some(VideoListRef::Urls(vec!["https://example.com/source.mp4".to_owned()])),
      reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/voice.wav".to_owned()])),
      happy_wan_transform: Some(HappyWanTransform {
        operation: HappyWanOperation::Extend, source_duration_millis: Some(3_000),
      }),
      ..Default::default()
    };
    assert!(HappyWanSettings::from_builder(&builder).is_err());
  }

  #[test]
  fn permits_promptless_media_and_the_provider_aspect_ratios() {
    for (ratio, expected) in [
      (RouterAspectRatio::Auto, "adaptive"),
      (RouterAspectRatio::WideTwentyOneByNine, "21:9"),
      (RouterAspectRatio::WideFourByThree, "4:3"),
      (RouterAspectRatio::TallThreeByFour, "3:4"),
    ] {
      let builder = GenerateVideoRequestBuilder {
        provider: RouterProvider::KinoviWeb,
        start_frame: Some(ImageRef::Url("https://example.com/start.png".to_owned())),
        aspect_ratio: Some(ratio),
        ..Default::default()
      };
      assert_eq!(HappyWanSettings::from_builder(&builder).unwrap().provider_aspect_ratio, expected);
    }
  }

  #[test]
  fn saved_character_tokens_are_rejected_for_both_happy_wan_routes() {
    use tokens::tokens::characters::CharacterToken;

    for model in [RouterVideoModel::HappyWan1p0, RouterVideoModel::HappyWanPrime] {
      let builder = GenerateVideoRequestBuilder {
        model,
        reference_character_tokens: Some(CharacterListRef::CharacterTokens(vec![CharacterToken::generate()])),
        ..Default::default()
      };
      assert!(matches!(builder.build2(), Err(ArtcraftRouterError::InvalidInput(_))));
    }
  }

  #[test]
  fn rejects_unquotable_durations_batches_and_input_shapes() {
    for builder in [
      GenerateVideoRequestBuilder { duration_seconds: Some(46), ..Default::default() },
      GenerateVideoRequestBuilder { video_batch_count: Some(2), ..Default::default() },
      GenerateVideoRequestBuilder { resolution: Some(RouterResolution::FourK), ..Default::default() },
      GenerateVideoRequestBuilder { aspect_ratio: Some(RouterAspectRatio::TallTwoByThree), ..Default::default() },
      GenerateVideoRequestBuilder { prompt: Some("é".repeat(MAX_PROMPT_CHARS + 1)), ..Default::default() },
      GenerateVideoRequestBuilder {
        end_frame: Some(ImageRef::MediaFileToken(MediaFileToken::generate())),
        ..Default::default()
      },
      GenerateVideoRequestBuilder {
        reference_videos: Some(VideoListRef::MediaFileTokens(vec![MediaFileToken::generate()])),
        ..Default::default()
      },
    ] {
      assert!(HappyWanSettings::from_builder(&builder).is_err());
    }
  }

  #[test]
  fn reference_requests_forward_media_and_bill_only_video_input() {
    let image = MediaFileToken::generate();
    let video = MediaFileToken::generate();
    let audio = MediaFileToken::generate();
    let mut builder = GenerateVideoRequestBuilder {
      reference_images: Some(ImageListRef::MediaFileTokens(vec![image.clone()])),
      reference_audio: Some(AudioListRef::MediaFileTokens(vec![audio.clone()])),
      ..Default::default()
    };
    assert_eq!(HappyWanSettings::from_builder(&builder).unwrap().retail_credits(), 44);

    builder.reference_videos = Some(VideoListRef::MediaFileTokens(vec![video.clone()]));
    builder.total_reference_video_input_seconds = Some(5);
    let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftHappyWan1p0(request)) =
      build_happy_wan_1p0(builder).unwrap()
    else { panic!("expected an ArtCraft HappyWan request"); };
    assert_eq!(request.request.reference_image_media_tokens, Some(vec![image]));
    assert_eq!(request.request.reference_video_media_tokens, Some(vec![video]));
    assert_eq!(request.request.reference_audio_media_tokens, Some(vec![audio]));
    assert_eq!(request.estimate_cost().cost_in_credits, Some(88));
  }

  #[test]
  fn reference_video_duration_is_rounded_once_and_validated_before_rounding() {
    let mut builder = GenerateVideoRequestBuilder::default();
    for (durations, expected_seconds) in [
      (vec![Some(2_200), Some(2_200)], 4),
      (vec![Some(2_250), Some(2_250)], 5),
      (vec![Some(45_000)], 45),
    ] {
      set_measured_reference_video_durations(&mut builder, &durations).unwrap();
      assert_eq!(builder.total_reference_video_input_seconds, Some(expected_seconds));
    }
    for durations in [vec![None], vec![Some(1_999)], vec![Some(43_001), Some(2_000)], vec![Some(u64::MAX)]] {
      assert!(set_measured_reference_video_durations(&mut builder, &durations).is_err());
    }
  }

  #[test]
  fn rejects_over_limit_references_and_mixed_keyframes() {
    let video = MediaFileToken::generate();
    let audio = MediaFileToken::generate();
    let image = MediaFileToken::generate();
    for builder in [
      GenerateVideoRequestBuilder {
        reference_images: Some(ImageListRef::MediaFileTokens(vec![image.clone(); 51])),
        ..Default::default()
      },
      GenerateVideoRequestBuilder {
        reference_videos: Some(VideoListRef::MediaFileTokens(vec![video; 11])),
        ..Default::default()
      },
      GenerateVideoRequestBuilder {
        reference_audio: Some(AudioListRef::MediaFileTokens(vec![audio.clone(); 11])),
        ..Default::default()
      },
      GenerateVideoRequestBuilder {
        start_frame: Some(ImageRef::MediaFileToken(image)),
        reference_audio: Some(AudioListRef::MediaFileTokens(vec![audio])),
        ..Default::default()
      },
    ] {
      assert!(validate_reference_inputs(&builder).is_err());
    }
  }

  #[test]
  fn keyframe_quotes_keep_orientation_and_refund_policy() {
    let start_frame = MediaFileToken::generate();
    for (ratio, wire_ratio) in [
      (RouterAspectRatio::Tall, CommonAspectRatio::TallNineBySixteen),
      (RouterAspectRatio::Square, CommonAspectRatio::Square),
    ] {
      let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftHappyWan1p0(request)) =
        build_happy_wan_1p0(GenerateVideoRequestBuilder {
          aspect_ratio: Some(ratio),
          start_frame: Some(ImageRef::MediaFileToken(start_frame.clone())),
          ..Default::default()
        }).unwrap()
      else { panic!("expected an ArtCraft HappyWan request"); };

      assert_eq!(request.request.aspect_ratio, Some(wire_ratio));
      assert_eq!(request.request.start_frame_image_media_token.as_ref(), Some(&start_frame));
      let quote = request.estimate_cost();
      assert!(quote.cost_in_credits.unwrap() > 0);
      assert_eq!(quote.failures_are_refunded, Some(true));
    }
  }

  #[test]
  fn artcraft_request_preserves_long_duration_and_explicit_audio_choice() {
    let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftHappyWan1p0(state)) =
      build_happy_wan_1p0(GenerateVideoRequestBuilder {
        duration_seconds: Some(45),
        generate_audio: Some(false),
        ..Default::default()
      }).unwrap()
    else { panic!("expected an ArtCraft HappyWan request"); };
    assert_eq!(state.request.duration_seconds, Some(45));
    assert_eq!(state.request.generate_audio, Some(false));
  }
}
