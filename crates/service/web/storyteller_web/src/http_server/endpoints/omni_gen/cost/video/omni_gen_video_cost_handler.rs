use std::convert::TryFrom;
use std::sync::Arc;

use actix_web::http::header;
use actix_web::web::{self, Json};
use actix_web::HttpRequest;
use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use artcraft_api_defs::omni_gen::cost_response::omni_gen_video_cost_response::OmniGenVideoCostResponse;
use artcraft_router::api::router_provider::RouterProvider;
use artcraft_router::api::router_resolution::RouterResolution;
use artcraft_router::generate::generate_video::providers::seedance_2p6::{
  set_measured_seedance_2p6_video_durations, validate_seedance_2p6_inputs,
};
use artcraft_router::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use artcraft_router::generate::generate_video::providers::kling_4p0::{
  measured_reference_video_input_seconds as measure_kling_references,
  validate_reference_inputs as validate_kling_reference_inputs,
};
use artcraft_router::generate::generate_video::providers::fal::pixverse_v7::build as pixverse;
use artcraft_router::generate::generate_video::providers::fal::muse_video_2::build::{
  set_measured_muse_video_durations, validate_muse_inputs,
};
use artcraft_router::generate::generate_video::providers::kinovi::minimax_h3::{
  build::{validate_kinovi_minimax_h3_media, validate_kinovi_minimax_h3_reference_durations},
  cost::estimate_kinovi_minimax_h3_retail,
};
use artcraft_router::generate::generate_video::providers::happy_wan_1p0::{
  reference_video_input_seconds, set_measured_reference_video_durations, validate_reference_inputs,
};
use enums::common::generation::common_video_model::CommonVideoModel;
use log::warn;
use tokens::tokens::media_files::MediaFileToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::generate::common::probed_reference_videos::{
  download_and_probe_reference_media, fetch_reference_video_sources, ProbedReferenceMedia, ReferenceMediaKind,
};
use crate::http_server::endpoints::omni_gen::shared_utils::map_router_cost_error::map_router_cost_error;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::hydrate_router_request::hydrate_to_router_request;
use crate::http_server::endpoints::omni_gen::generate::video::seedance_draft::{
  prepare_seedance_draft_finish, validate_seedance_draft, SeedanceDraftInput,
};
use crate::state::server_state::ServerState;
use crate::http_server::user_lookup::api_or_web_session::require_any_session_or_key::require_any_session_or_key;
use crate::util::lookup::media_read_policy::{scope_for_session, scope_for_user_token};

/// Estimate the cost of a video generation.
#[utoipa::path(
  post,
  tag = "Omni Gen",
  path = "/v1/omni_gen/cost/video",
  request_body = OmniGenVideoCostAndGenerateRequest,
  responses(
    (status = 200, description = "Success", body = OmniGenVideoCostResponse),
    (status = 400, description = "Bad input"),
    (status = 500, description = "Server error"),
  ),
)]
pub async fn omni_gen_video_cost_handler(
  http_request: HttpRequest,
  request: Json<OmniGenVideoCostAndGenerateRequest>,
  maybe_server_state: Option<web::Data<Arc<ServerState>>>,
) -> Result<Json<OmniGenVideoCostResponse>, CommonWebError> {
  let is_pixverse = request.model == Some(CommonVideoModel::PixVerseV7);
  let is_muse = request.model == Some(CommonVideoModel::MuseVideo2);
  let is_happy_wan = matches!(request.model, Some(CommonVideoModel::HappyWan1p0 | CommonVideoModel::HappyWanPrime));
  let is_kling = request.model == Some(CommonVideoModel::Kling4p0);
  let is_seedance_2p6 = matches!(request.model, Some(CommonVideoModel::Seedance2p6 | CommonVideoModel::Seedance2p6Flash));
  if request.model == Some(CommonVideoModel::HappyWan1p0)
    && !maybe_server_state.as_ref().is_some_and(|state| state.inference_providers.happy_wan_enabled)
  {
    return Err(CommonWebError::NotFound);
  }

  if request.model == Some(CommonVideoModel::Seedance2p6Flash)
    && !maybe_server_state.as_ref().is_some_and(|state| state.inference_providers.seedance_2p6_flash_enabled)
  {
    return Err(CommonWebError::NotFound);
  }

  let seedance_draft = validate_seedance_draft(&request)?;
  if let Some(SeedanceDraftInput::Finish { media_token, resolution }) = &seedance_draft {
    let state = maybe_server_state.as_ref().ok_or(CommonWebError::NotAuthorized)?;
    let mut connection = state.mysql_pool.acquire().await?;
    let session = require_any_session_or_key(
      &http_request, &state.session_checker, &state.avt_cookie_manager, &mut *connection,
    ).await?;
    let finish = prepare_seedance_draft_finish(media_token, *resolution, &session.user_token, &mut connection).await?;
    return Ok(Json(cost_response(finish.retail_cost())));
  }

  // The UI polls this endpoint while composing, so it does not require a
  // prompt or media. Validate model-specific inputs needed for the quote.
  let mut builder = hydrate_to_router_request(&request)?;

  if matches!(seedance_draft, Some(SeedanceDraftInput::Preview)) {
    builder.resolution = Some(RouterResolution::FourEightyP);
  }
  builder.provider = RouterProvider::Artcraft; // NB: User is paying for ArtCraft credits / generation

  if matches!(request.model, Some(CommonVideoModel::MinimaxH3 | CommonVideoModel::MinimaxH3Max)) {
    if let Some(server_state) = maybe_server_state.as_ref()
      .filter(|state| state.inference_providers.minimax_h3_kinovi_web_enabled)
    {
      validate_kinovi_minimax_h3_media(&builder).map_err(map_router_cost_error)?;
      if let Some(video_tokens) = request.reference_video_media_tokens.as_deref().filter(|tokens| !tokens.is_empty()) {
        // Studio quotes from the selected clips' durations before their tokens
        // are available. Generation still measures the actual uploaded files.
        let hint = request.estimate_only.and_then(|estimate| estimate.total_input_video_duration_millis);
        builder.total_reference_video_input_millis = if let Some(millis) = hint {
          Some(u64::from(millis))
        } else {
          probe_reference_videos(&http_request, server_state, video_tokens, request.model).await?
            .map(|probed| validate_kinovi_minimax_h3_reference_durations(&probed.durations_millis))
            .transpose()
            .map_err(map_router_cost_error)?
        };
      }
      let estimate = estimate_kinovi_minimax_h3_retail(&builder).map_err(map_router_cost_error)?;
      return Ok(Json(cost_response(estimate)));
    }
    if request.model == Some(CommonVideoModel::MinimaxH3Max) {
      return Err(CommonWebError::NotFound);
    }
  }

  // Seedance 2.5, HappyWan and Kling 4.0 use the combined reference-video
  // duration to calculate the price. Prefer the
  // frontend-supplied `estimate_only` hint (cheap — the UI polls this
  // endpoint while composing); fall back to a best-effort server-side
  // download + ffprobe when it's absent. Either way this only shapes the
  // QUOTE: the generate endpoint always measures the inputs itself and
  // bills from its own measurement.
  if is_seedance_2p6 {
    validate_seedance_2p6_inputs(&builder).map_err(map_router_cost_error)?;
  }
  if is_pixverse {
    pixverse::validate_inputs(&builder, false).map_err(map_router_cost_error)?;
  }
  if is_muse {
    validate_muse_inputs(&builder).map_err(map_router_cost_error)?;
  }
  let video_count = if is_happy_wan {
    validate_reference_inputs(&builder).map_err(map_router_cost_error)?
  } else {
    if is_kling {
      validate_kling_reference_inputs(&builder).map_err(map_router_cost_error)?;
    }
    0
  };
  if is_pixverse || is_seedance_2p6 || is_muse || is_happy_wan || is_kling || matches!(request.model, Some(CommonVideoModel::Seedance2p5 | CommonVideoModel::Seedance2p5Ultra | CommonVideoModel::Seedance2p5Flash)) {
    let frontend_input_millis = request.estimate_only
      .and_then(|estimate| estimate.total_input_video_duration_millis)
      .filter(|_| builder.happy_wan_transform.is_none() || video_count == 1);

    if let Some(millis) = frontend_input_millis {
      if is_pixverse || is_seedance_2p6 || is_muse {
        builder.total_reference_video_input_millis = Some(u64::from(millis));
      } else if let Some(transform) = &mut builder.happy_wan_transform {
        transform.source_duration_millis = Some(u64::from(millis));
      } else {
        builder.total_reference_video_input_seconds = Some(if is_happy_wan {
          builder.total_reference_video_input_millis = Some(u64::from(millis));
          reference_video_input_seconds(u64::from(millis)).map_err(map_router_cost_error)?
        } else {
          millis_to_whole_seconds(millis)
        });
      }
    } else if let (Some(server_state), Some(video_tokens)) = (
      maybe_server_state.as_ref(),
      request.reference_video_media_tokens.as_deref().filter(|tokens| !tokens.is_empty()),
    ) {
      if let Some(probed) = probe_reference_videos(
        &http_request, server_state, video_tokens, request.model,
      ).await? {
        if is_seedance_2p6 {
          set_measured_seedance_2p6_video_durations(&mut builder, &probed.durations_millis)
            .map_err(map_router_cost_error)?;
        } else if is_pixverse {
          builder.total_reference_video_input_millis = Some(
            pixverse::measured_clip_millis(&probed.durations_millis).map_err(map_router_cost_error)?,
          );
        } else if is_muse {
          set_measured_muse_video_durations(&mut builder, &probed.durations_millis)
            .map_err(map_router_cost_error)?;
        } else if is_happy_wan {
          set_measured_reference_video_durations(&mut builder, &probed.durations_millis)
            .map_err(map_router_cost_error)?;
        } else if is_kling {
          builder.total_reference_video_input_seconds = Some(
            measure_kling_references(&probed.durations_millis).map_err(map_router_cost_error)?,
          );
        } else {
          builder.total_reference_video_input_seconds = Some(probed.total_input_seconds);
        }
      }
    }
  }

  let mut estimate = builder.build2()
    .map_err(map_router_cost_error)?
    .estimate_cost()
    .map_err(map_router_cost_error)?;

  if matches!(seedance_draft, Some(SeedanceDraftInput::Preview)) {
    estimate.failures_are_refunded = Some(true);
  }
  Ok(Json(cost_response(estimate)))
}

fn cost_response(estimate: VideoGenerationCostEstimate) -> OmniGenVideoCostResponse {
  OmniGenVideoCostResponse {
    success: true,
    cost_in_credits: estimate.cost_in_credits,
    cost_in_usd_cents: estimate.cost_in_usd_cents,
    is_free: estimate.is_free,
    is_unlimited: estimate.is_unlimited,
    is_rate_limited: estimate.is_rate_limited,
    has_watermark: estimate.has_watermark,
    failures_are_refunded: estimate.failures_are_refunded,
  }
}

/// Round a frontend-supplied millisecond duration UP to whole seconds,
/// saturating to `u16` (the router clamps to the model's max regardless).
fn millis_to_whole_seconds(millis: u32) -> u16 {
  u16::try_from(u64::from(millis).div_ceil(1_000)).unwrap_or(u16::MAX)
}

/// Probe the combined reference-video runtime for the quote.
/// The downloaded files are dropped after probing — only the generate
/// endpoint keeps them for the provider upload.
async fn probe_reference_videos(
  http_request: &HttpRequest,
  server_state: &ServerState,
  video_tokens: &[MediaFileToken],
  model: Option<CommonVideoModel>,
) -> Result<Option<ProbedReferenceMedia>, CommonWebError> {
  let is_happy_wan = matches!(model, Some(CommonVideoModel::HappyWan1p0 | CommonVideoModel::HappyWanPrime));
  let requires_fal_probe = matches!(model, Some(CommonVideoModel::MuseVideo2 | CommonVideoModel::PixVerseV7));
  let is_seedance_2p6 = matches!(model, Some(CommonVideoModel::Seedance2p6 | CommonVideoModel::Seedance2p6Flash));
  let is_minimax_h3 = matches!(model, Some(CommonVideoModel::MinimaxH3 | CommonVideoModel::MinimaxH3Max));
  let requires_measurement = is_minimax_h3 || is_seedance_2p6 || is_happy_wan || requires_fal_probe
    || model == Some(CommonVideoModel::Kling4p0);
  let video_sources = {
    // Scoped so the pool slot is released before the (slow) download+probe.
    let mut mysql_connection = match server_state.mysql_pool.acquire().await {
      Ok(connection) => connection,
      Err(err) if requires_measurement => return Err(err.into()),
      Err(err) => {
        warn!("Cost quote: failed to acquire connection for reference video probe: {:?}", err);
        return Ok(None);
      }
    };

    // NB: Best effort, like the rest of the quote: without a session only media any reader may
    // see is probed, so a signed-in user's own private reference videos still count.
    let maybe_user_session = server_state
      .session_checker
      .maybe_get_user_session_from_connection(http_request, &mut mysql_connection)
      .await
      .ok()
      .flatten();

    let api_session = if (is_minimax_h3 || is_seedance_2p6 || is_happy_wan || requires_fal_probe)
      && http_request.headers().contains_key(header::AUTHORIZATION)
    {
      Some(require_any_session_or_key(
        http_request, &server_state.session_checker, &server_state.avt_cookie_manager, &mut *mysql_connection,
      ).await?)
    } else {
      None
    };
    let media_scope = match api_session.as_ref() {
      Some(session) => scope_for_user_token(&session.user_token, false),
      None => scope_for_session(maybe_user_session.as_ref()),
    };

    match fetch_reference_video_sources(
      video_tokens,
      http_request,
      server_state.server_environment,
      server_state.maybe_media_cdn_override_url.as_deref(),
      &mut mysql_connection,
      &media_scope,
    ).await {
      Ok(sources) => sources,
      Err(err) if requires_measurement => return Err(err),
      Err(err) => {
        warn!("Cost quote: failed to fetch reference video sources: {:?}", err);
        return Ok(None);
      }
    }
  };

  Ok(Some(download_and_probe_reference_media(&video_sources, ReferenceMediaKind::Video).await))
}

#[cfg(test)]
mod tests {
  use actix_http::StatusCode;
  use actix_web::test::TestRequest;
  use actix_web::ResponseError;
  use enums::common::generation::common_resolution::CommonResolution;
  use enums::common::generation::common_video_model::CommonVideoModel;

  use super::*;

  #[tokio::test]
  async fn pixverse_v7_quotes_a_draft_and_rounds_combined_video_seconds() {
    use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::EstimateFields;

    let mut request = base_request(CommonVideoModel::PixVerseV7);
    assert_eq!(post_cost_request(request.clone()).await.unwrap().cost_in_credits, Some(41));
    request.reference_video_media_tokens = Some(vec![MediaFileToken::generate(), MediaFileToken::generate()]);
    assert!(post_cost_request(request.clone()).await.is_err());
    request.estimate_only = Some(EstimateFields {
      total_input_video_duration_millis: Some(6_700),
      total_input_audio_duration_millis: Some(8_000),
    });
    assert_eq!(post_cost_request(request.clone()).await.unwrap().cost_in_credits, Some(99));
    request.duration_seconds = Some(61);
    assert_eq!(post_cost_request(request).await.unwrap_err().status_code(), StatusCode::BAD_REQUEST);
  }

  mod cost_without_inputs_tests {
    use super::*;

    /// Regression: xAI's v1.5 rejects text-to-video at generation time, but
    /// the cost endpoint must still quote an image-less request — the cost
    /// UI polls for a price before the user attaches an image. This request
    /// shape used to be rejected (handler validation, then a router build
    /// error that surfaced as a 500).
    #[tokio::test]
    async fn grok_1p5_without_an_image_gets_a_quote() {
      let response = post_cost_request(base_request(CommonVideoModel::GrokImagineVideo1p5))
        .await
        .expect("image-less grok 1.5 cost estimate should succeed");
      assert!(response.success);
      assert!(response.cost_in_credits.unwrap() > 0);
    }

    /// Flux 3 defaults (5s, 720p) quote at 98 credits; the 1080p tier quotes
    /// at 167 for 5s. Flux 3 Draft (always 720p) quotes at 35 for 5s.
    #[tokio::test]
    async fn flux_3_quotes_by_variant_and_resolution_tier() {
      let full_default = post_cost_request(base_request(CommonVideoModel::Flux3))
        .await
        .expect("flux 3 default cost estimate should succeed");
      assert_eq!(full_default.cost_in_credits, Some(98));

      let mut full_high_res = base_request(CommonVideoModel::Flux3);
      full_high_res.resolution = Some(CommonResolution::TenEightyP);
      let full_high_res_quote = post_cost_request(full_high_res)
        .await
        .expect("flux 3 1080p cost estimate should succeed");
      assert_eq!(full_high_res_quote.cost_in_credits, Some(167));

      let draft_default = post_cost_request(base_request(CommonVideoModel::Flux3Draft))
        .await
        .expect("flux 3 draft cost estimate should succeed");
      assert_eq!(draft_default.cost_in_credits, Some(35));
    }

    /// MiniMax H3 defaults (5s, 2K) quote at 150 credits; the 768P tier
    /// (720p and below) quotes at 92 for 5s.
    #[tokio::test]
    async fn minimax_h3_quotes_by_resolution_tier() {
      let default_quote = post_cost_request(base_request(CommonVideoModel::MinimaxH3))
        .await
        .expect("minimax h3 default cost estimate should succeed");
      assert_eq!(default_quote.cost_in_credits, Some(150));

      let mut low_res = base_request(CommonVideoModel::MinimaxH3);
      low_res.resolution = Some(CommonResolution::SevenTwentyP);
      let low_res_quote = post_cost_request(low_res)
        .await
        .expect("minimax h3 768P-tier cost estimate should succeed");
      assert_eq!(low_res_quote.cost_in_credits, Some(92));
    }

    /// Seedance 2.5 Ultra has its own (higher) price than Seedance 2.5.
    #[tokio::test]
    async fn seedance_2p5_ultra_quotes_above_regular_seedance_2p5() {
      let regular = post_cost_request(base_request(CommonVideoModel::Seedance2p5))
        .await
        .expect("seedance 2.5 cost estimate should succeed");
      let ultra = post_cost_request(base_request(CommonVideoModel::Seedance2p5Ultra))
        .await
        .expect("seedance 2.5 ultra cost estimate should succeed");

      // Defaults (5s, 720p): regular 134 credits, ultra 158.
      assert_eq!(regular.cost_in_credits, Some(134));
      assert_eq!(ultra.cost_in_credits, Some(158));
    }

    #[tokio::test]
    async fn bare_model_gets_a_quote_for_representative_models() {
      for model in [
        CommonVideoModel::Flux3,
        CommonVideoModel::Flux3Draft,
        CommonVideoModel::GrokImagineVideo,
        CommonVideoModel::Kling3p0Pro,
        CommonVideoModel::MinimaxH3,
        CommonVideoModel::Seedance2p0,
        CommonVideoModel::Sora2,
        CommonVideoModel::Veo3p1,
        CommonVideoModel::ViduQ3,
      ] {
        let response = post_cost_request(base_request(model))
          .await
          .unwrap_or_else(|e| panic!("bare-model cost estimate should succeed for {model:?}: {e:?}"));
        assert!(response.cost_in_credits.unwrap() > 0, "no cost for {model:?}");
      }
    }
  }

  mod error_mapping_tests {
    use super::*;

    #[tokio::test]
    async fn unroutable_model_returns_400_not_500() {
      // grok_video has no Artcraft route in the router; this must surface
      // as a 400, not a 500 (it 500'd in production before the
      // map_router_cost_error mapping).
      let err = post_cost_request(base_request(CommonVideoModel::GrokVideo))
        .await
        .expect_err("unroutable model should be rejected");
      assert_eq!(err.status_code(), StatusCode::BAD_REQUEST);
    }
  }

  async fn post_cost_request(
    body: OmniGenVideoCostAndGenerateRequest,
  ) -> Result<OmniGenVideoCostResponse, CommonWebError> {
    let http_request = TestRequest::post()
      .uri("/v1/omni_gen/cost/video")
      .to_http_request();
    // No ServerState in unit tests: the reference-video probe is skipped and
    // quotes come from the router alone.
    omni_gen_video_cost_handler(http_request, Json(body), None)
      .await
      .map(Json::into_inner)
  }

  fn base_request(model: CommonVideoModel) -> OmniGenVideoCostAndGenerateRequest {
    OmniGenVideoCostAndGenerateRequest {
      seedance_draft: None,
      idempotency_token: None,
      model: Some(model),
      prompt: None,
      negative_prompt: None,
      start_frame_image_media_token: None,
      end_frame_image_media_token: None,
      reference_image_media_tokens: None,
      reference_video_media_tokens: None,
      reference_audio_media_tokens: None,
      reference_character_tokens: None,
      resolution: None,
      aspect_ratio: None,
      bitrate: None,
      maybe_output_format: None,
      quality: None,
      duration_seconds: None,
      video_batch_count: None,
      generate_audio: None,
      happy_wan_operation: None,
      video_transform_operation: None,
      estimate_only: None,
    }
  }
}
