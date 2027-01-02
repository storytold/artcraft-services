//! The shared video-generation core behind BOTH generate endpoints:
//!
//! - `/v1/omni_gen/generate/video` (web session or API key)
//! - `/v1/omni_api/generate/video` (API key only; URL inputs pre-ingested)
//!
//! The handlers are razor thin: they authenticate, build a
//! [`VideoGenerationAuth`], and delegate here. THIS module is authoritative
//! for generation behavior — validation of the omni_gen request shape,
//! idempotency, media/character resolution, reference-video probing,
//! billing, provider dispatch, and job/prompt record writing.

use artcraft_router::generate::generate_video::providers::fal::pixverse_v7::build as pixverse;
use artcraft_router::generate::generate_video::providers::fal::muse_video_2::build::{
  set_measured_muse_video_durations, validate_muse_inputs,
};
use artcraft_router::generate::generate_video::providers::magi_2::{
  validate_magi_2_generation, validate_magi_2_reference_durations,
};
use artcraft_router::generate::generate_video::providers::kling_4p0::{
  measured_reference_video_input_seconds as measure_kling_references,
  validate_reference_inputs as validate_kling_reference_inputs,
};
use artcraft_router::generate::generate_video::providers::wan_3p0_common::normalize_wan_3p0_builder;
use artcraft_router::generate::generate_video::providers::kinovi::minimax_h3::build::{
  validate_kinovi_minimax_h3_inputs, validate_kinovi_minimax_h3_reference_durations,
};
use super::wan_3p0_reference_duration::validate_wan_3p0_reference_duration;
use std::collections::HashMap;
use std::sync::Arc;

use actix_web::web::Json;
use actix_web::{web, HttpRequest};
use log::{error, info, warn};
use sqlx::pool::PoolConnection;
use sqlx::{Acquire, MySql};

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use artcraft_api_defs::omni_gen::generate_response::omni_gen_video_generate_response::OmniGenVideoGenerateResponse;
use artcraft_router::generate::generate_video::generate_video_response::GenerateVideoResponse;
use artcraft_router::generate::generate_video::providers::happy_wan_1p0::{
  set_measured_reference_video_durations, validate_reference_inputs,
};
use enums::by_table::debug_logs::debug_log_level::DebugLogLevel;
use enums::by_table::debug_logs::debug_log_type::DebugLogType;
use enums::common::generation::common_model_type::CommonModelType;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::platform_type::PlatformType;
use http_server_common::request::get_request_ip::get_request_ip;
use mysql_queries::queries::debug_logs::insert_debug_log::{insert_debug_log, InsertDebugLogArgs};
use mysql_queries::queries::generic_inference::api_providers::kinovi_web::insert_generic_inference_job_for_kinovi_web_queue_with_apriori_job_token::KinoviVersion;
use mysql_queries::queries::idepotency_tokens::insert_idempotency_token::insert_idempotency_token;
use tokens::tokens::anonymous_visitor_tracking::AnonymousVisitorTrackingToken;
use tokens::tokens::characters::CharacterToken;
use tokens::tokens::media_files::MediaFileToken;
use tokens::tokens::non_unique::debug_logs_event_token::DebugLogEventToken;
use tokens::tokens::users::UserToken;

use crate::billing::wallets::recover_generation_charge::require_charge_for_job_registration;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::generate::common::generation_debug_logs::GenerationDebugLogContext;
use crate::http_server::endpoints::generate::common::probed_reference_videos::{
  download_and_probe_reference_media, fetch_reference_video_sources, ProbedReferenceMedia, ReferenceMediaKind, ReferenceMediaSource,
};
use crate::http_server::endpoints::omni_gen::generate::video::first_party_minimax_h3::enqueue_first_party_minimax_h3_job::{
  enqueue_first_party_minimax_h3_job, first_party_minimax_h3_model, EnqueueFirstPartyMinimaxH3JobArgs,
};
use crate::http_server::endpoints::omni_gen::generate::video::helpers::hydrate_router_request::hydrate_to_router_request;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::resolve_kinovi_character_ids::resolve_kinovi_character_ids;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::write_prompt_records::{
  write_prompt_records, WritePromptRecordsArgs,
};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::insert_fal_job::{insert_fal_job, InsertFalJobArgs};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::insert_gmicloud_job::{insert_gmicloud_job, InsertGmiCloudJobArgs};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::insert_grok_api_job::{insert_grok_api_job, InsertGrokApiJobArgs};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::insert_kinovi_web_jobs::{insert_kinovi_web_jobs, InsertKinoviWebJobsArgs};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::shared_job_args::SharedJobArgs;
use crate::http_server::endpoints::omni_gen::generate::video::pipeline_v2::run_pipeline_v2::{run_pipeline_v2, RunPipelineV2Args};
use artcraft_router::api::router_resolution::RouterResolution;
use artcraft_router::generate::generate_video::providers::seedance_2p6::{
  set_measured_seedance_2p6_video_durations, validate_measured_seedance_2p6_audio_durations,
  validate_seedance_2p6_inputs,
};
use mysql_queries::payloads::generic_inference_args::generic_inference_args::{
  GenericInferenceArgs, PolymorphicInferenceArgs, SeedanceDraftArgs,
};
use crate::http_server::endpoints::omni_gen::generate::video::seedance_draft::{
  prepare_seedance_draft_finish, validate_seedance_draft, SeedanceDraftInput,
};
use crate::http_server::endpoints::omni_gen::shared_utils::kinovi_account::KinoviAccount;
use crate::http_server::endpoints::omni_gen::shared_utils::sora_latency_metrics::{
  duration_tag, model_tag_from_video_model, record_sora_enqueue, resolution_tag,
  resolve_plan_tag_for_user_in_transaction,
};
use crate::http_server::validations::validate_idempotency_token_format::validate_idempotency_token_format;
use crate::state::server_state::ServerState;
use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::lookup_media_files_as_cdn_url_list_and_map;
use super::muse_image_size::validate_muse_image_sizes;
use super::pixverse_media::validate_pixverse_media;

/// Who is generating, as established by the calling handler's authentication.
pub struct VideoGenerationAuth<'a> {
  pub user_token: &'a UserToken,

  /// Web sessions only; API-key callers pass None.
  pub maybe_avt_token: Option<AnonymousVisitorTrackingToken>,

  /// API-key callers pass `Some(PlatformType::ApiKey)`; web sessions infer
  /// the platform from the request.
  pub maybe_platform_type: Option<PlatformType>,
}

/// Run one authenticated video generation end to end and return the HTTP
/// response body. `mysql_connection` is the handler's already-open
/// connection (it authenticated on it); the pipeline manages its lifetime
/// from here.
pub async fn run_authenticated_video_generation(
  http_request: &HttpRequest,
  request: &OmniGenVideoCostAndGenerateRequest,
  server_state: &web::Data<Arc<ServerState>>,
  auth: VideoGenerationAuth<'_>,
  mut mysql_connection: PoolConnection<MySql>,
) -> Result<Json<OmniGenVideoGenerateResponse>, CommonWebError> {
  let is_pixverse = request.model == Some(CommonVideoModel::PixVerseV7);
  let is_muse = request.model == Some(CommonVideoModel::MuseVideo2);
  let validate_muse_images = is_muse && (request.start_frame_image_media_token.is_some()
    || request.reference_image_media_tokens.as_ref().is_some_and(|tokens| !tokens.is_empty()));
  let is_happy_wan = matches!(request.model, Some(CommonVideoModel::HappyWan1p0 | CommonVideoModel::HappyWanPrime));
  if request.model == Some(CommonVideoModel::HappyWan1p0) && !server_state.inference_providers.happy_wan_enabled {
    return Err(CommonWebError::NotFound);
  }

  if request.model == Some(CommonVideoModel::Seedance2p6Flash)
    && !server_state.inference_providers.seedance_2p6_flash_enabled
  {
    return Err(CommonWebError::NotFound);
  }

  if request.model == Some(CommonVideoModel::MinimaxH3Max)
    && !server_state.inference_providers.minimax_h3_kinovi_web_enabled
  {
    return Err(CommonWebError::NotFound);
  }

  let seedance_draft = validate_seedance_draft(request)?;
  let is_seedance_preview = matches!(seedance_draft, Some(SeedanceDraftInput::Preview));
  let debug_log_event_token = DebugLogEventToken::generate();

  let maybe_prompt_model_type: Option<CommonModelType> = request.model
    .as_ref()
    .map(|m| m.to_common_model_type());

  let VideoGenerationAuth {
    user_token,
    maybe_avt_token,
    maybe_platform_type,
  } = auth;

  // ==================== IDEMPOTENCY ==================== //

  let idempotency_token = request.idempotency_token.as_deref()
    .unwrap_or("")
    .to_string();

  if let Err(reason) = validate_idempotency_token_format(&idempotency_token) {
    return Err(CommonWebError::BadInputWithSimpleMessage(reason));
  }

  if !validate_muse_images {
    reserve_video_idempotency_token(&idempotency_token, &mut mysql_connection).await?;
  }

  let finish_seedance_draft = match seedance_draft {
    Some(SeedanceDraftInput::Finish { media_token, resolution }) => Some(
      prepare_seedance_draft_finish(media_token, resolution, user_token, &mut mysql_connection).await?,
    ),
    _ => None,
  };

  let mut router_builder = hydrate_to_router_request(request)?;
  if is_seedance_preview {
    router_builder.resolution = Some(RouterResolution::FourEightyP);
  }
  let minimax_h3_on_kinovi = matches!(request.model, Some(CommonVideoModel::MinimaxH3 | CommonVideoModel::MinimaxH3Max))
    && server_state.inference_providers.minimax_h3_kinovi_web_enabled;
  if minimax_h3_on_kinovi {
    validate_kinovi_minimax_h3_inputs(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }
  let is_kling = request.model == Some(CommonVideoModel::Kling4p0);
  let is_seedance_2p6 = matches!(request.model, Some(CommonVideoModel::Seedance2p6 | CommonVideoModel::Seedance2p6Flash));
  let has_kling_references = if is_kling {
    let (images, videos) = validate_kling_reference_inputs(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
    images > 0 || videos > 0
  } else {
    false
  };
  let recover_submission_charge = minimax_h3_on_kinovi || is_seedance_2p6 || is_pixverse || is_muse || is_happy_wan || has_kling_references
    || matches!(request.model, Some(CommonVideoModel::Kling4p5 | CommonVideoModel::Magi2 | CommonVideoModel::Seedance2p5Flash))
    || seedance_draft.is_some();
  if is_seedance_2p6 {
    validate_seedance_2p6_inputs(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }
  let is_magi = request.model == Some(CommonVideoModel::Magi2);
  if is_magi {
    validate_magi_2_generation(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }
  if is_pixverse {
    pixverse::validate_inputs(&router_builder, true)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }
  if is_muse {
    validate_muse_inputs(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }
  if is_happy_wan {
    validate_reference_inputs(&router_builder)
      .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
  }

  // ==================== RESOLVE MEDIA TOKENS ==================== //

  let mut all_tokens: Vec<MediaFileToken> = Vec::new();

  if let Some(token) = &request.start_frame_image_media_token {
    all_tokens.push(token.clone());
  }
  if let Some(token) = &request.end_frame_image_media_token {
    all_tokens.push(token.clone());
  }
  if let Some(tokens) = &request.reference_image_media_tokens {
    all_tokens.extend(tokens.iter().cloned());
  }
  if let Some(tokens) = &request.reference_video_media_tokens {
    all_tokens.extend(tokens.iter().cloned());
  }
  if let Some(tokens) = &request.reference_audio_media_tokens {
    all_tokens.extend(tokens.iter().cloned());
  }

  let media_file_to_url_map: Option<HashMap<MediaFileToken, String>> = if all_tokens.is_empty() {
    None
  } else {
    info!("Resolving {} media file tokens to CDN URLs", all_tokens.len());
    let resolved = lookup_media_files_as_cdn_url_list_and_map(
      &http_request,
      &mut mysql_connection,
      server_state.server_environment,
server_state.maybe_media_cdn_override_url.as_deref(),
      &all_tokens,
      &crate::util::lookup::media_read_policy::scope_for_user_token(user_token, false),
    ).await?;
    if is_pixverse {
      validate_pixverse_media(request, &resolved)?;
    }
    if validate_muse_images {
      // Legacy files with no recorded size may need a storage request.
      drop(mysql_connection);
      validate_muse_image_sizes(
        request.start_frame_image_media_token.as_ref(),
        request.reference_image_media_tokens.as_deref().unwrap_or_default(),
        &resolved,
      ).await?;
      mysql_connection = server_state.mysql_pool.acquire().await?;
      // Reserve the token only once the images pass preflight. Billing and submission
      // still happen after this reservation, including when two requests race.
      reserve_video_idempotency_token(&idempotency_token, &mut mysql_connection).await?;
    }
    Some(resolved.token_to_url_map)
  };

  // ==================== RESOLVE CHARACTERS ==================== //

  let kinovi_character_id_map: Option<HashMap<CharacterToken, String>> =
    resolve_kinovi_character_ids(
      request.reference_character_tokens.as_deref(),
      &mut mysql_connection,
    ).await?;

  let is_wan = matches!(request.model, Some(CommonVideoModel::Wan3p0 | CommonVideoModel::Wan3p0Prime));
  if is_wan {
    router_builder = normalize_wan_3p0_builder(router_builder).map_err(|error| {
      CommonWebError::BadInputWithSimpleMessage(error.to_string())
    })?;
  }

  // ==================== REFERENCE VIDEO INPUT SECONDS ==================== //

  // Seedance 2.5 and HappyWan bill reference-video input seconds. Wan needs them for
  // its combined input/output limit. Stored durations cannot be trusted, so every
  // reference video is downloaded and ffprobed; the downloaded files are
  // kept and handed to the pipeline so the Kinovi upload reuses them
  // instead of downloading the same bytes twice.
  let mut maybe_probed_reference_videos: Option<ProbedReferenceMedia> = None;

  if is_pixverse || is_magi || minimax_h3_on_kinovi || is_seedance_2p6 || is_muse || is_wan || is_happy_wan || is_kling || matches!(request.model, Some(CommonVideoModel::Seedance2p5 | CommonVideoModel::Seedance2p5Ultra | CommonVideoModel::Seedance2p5Flash)) {
    if let Some(video_tokens) = request.reference_video_media_tokens.as_deref().filter(|tokens| !tokens.is_empty()) {
      let video_sources = fetch_reference_video_sources(
        video_tokens,
        &http_request,
        server_state.server_environment,
        server_state.maybe_media_cdn_override_url.as_deref(),
        &mut mysql_connection,
        &crate::util::lookup::media_read_policy::scope_for_user_token(user_token, false),
      ).await?;

      // Downloads + ffprobe are slow — release the pool slot across them,
      // then re-acquire for billing. Seedance 2.6, Wan, and HappyWan
      // require a successful measurement.
      drop(mysql_connection);
      let probed = download_and_probe_reference_media(&video_sources, ReferenceMediaKind::Video).await;
      if is_magi {
        validate_magi_2_reference_durations(&probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if minimax_h3_on_kinovi {
        router_builder.total_reference_video_input_millis = Some(
          validate_kinovi_minimax_h3_reference_durations(&probed.durations_millis)
            .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?,
        );
      } else if is_seedance_2p6 {
        set_measured_seedance_2p6_video_durations(&mut router_builder, &probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if is_pixverse {
        router_builder.total_reference_video_input_millis = Some(
          pixverse::measured_clip_millis(&probed.durations_millis)
            .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?,
        );
      } else if is_muse {
        set_measured_muse_video_durations(&mut router_builder, &probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if is_wan {
        router_builder.total_reference_video_input_seconds = Some(
          validate_wan_3p0_reference_duration(
            router_builder.duration_seconds.unwrap_or(5), &probed.durations_millis,
          )?,
        );
      } else if is_happy_wan {
        set_measured_reference_video_durations(&mut router_builder, &probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if is_kling {
        router_builder.total_reference_video_input_seconds = Some(
          measure_kling_references(&probed.durations_millis)
            .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?,
        );
      } else {
        router_builder.total_reference_video_input_seconds = Some(probed.total_input_seconds);
      }
      mysql_connection = server_state.mysql_pool.acquire().await?;

      maybe_probed_reference_videos = Some(probed);
    }
  }

  // Validate reference audio before billing and reuse the probed files for Kinovi upload.
  let mut maybe_probed_reference_audio = None;
  if is_pixverse || is_magi || minimax_h3_on_kinovi || is_seedance_2p6 {
    if let Some(audio_tokens) = request.reference_audio_media_tokens.as_deref().filter(|tokens| !tokens.is_empty()) {
      let sources = audio_tokens.iter().map(|token| {
        let cdn_url = media_file_to_url_map.as_ref().and_then(|urls| urls.get(token))
          .ok_or_else(|| CommonWebError::BadInputWithSimpleMessage("Reference audio could not be resolved".to_owned()))?;
        Ok(ReferenceMediaSource { media_token: token.clone(), cdn_url: cdn_url.clone() })
      }).collect::<Result<Vec<_>, CommonWebError>>()?;

      drop(mysql_connection);
      let probed = download_and_probe_reference_media(&sources, ReferenceMediaKind::Audio).await;
      if is_pixverse {
        pixverse::measured_clip_millis(&probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if is_magi {
        validate_magi_2_reference_durations(&probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else if minimax_h3_on_kinovi {
        validate_kinovi_minimax_h3_reference_durations(&probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      } else {
        validate_measured_seedance_2p6_audio_durations(&probed.durations_millis)
          .map_err(|error| CommonWebError::BadInputWithSimpleMessage(error.to_string()))?;
      }
      mysql_connection = server_state.mysql_pool.acquire().await?;
      maybe_probed_reference_audio = Some(probed);
    }
  }
  let predownloaded_media_paths = if maybe_probed_reference_audio.is_some() || maybe_probed_reference_videos.is_some() {
    Some([maybe_probed_reference_videos.as_ref(), maybe_probed_reference_audio.as_ref()]
      .into_iter().flatten().flat_map(|probed| probed.local_paths_by_url())
      .map(|(url, path)| (url.clone(), path.clone()))
      .collect())
  } else {
    None
  };

  // ==================== PIPELINE DISPATCH ==================== //

  let kinovi_account = match request.model {
    Some(CommonVideoModel::MinimaxH3 | CommonVideoModel::MinimaxH3Max) if minimax_h3_on_kinovi => KinoviAccount::BytePlusUltra,
    // These models use the shared Kinovi Studio account.
    Some(CommonVideoModel::Wan3p0 | CommonVideoModel::Wan3p0Prime | CommonVideoModel::HappyWan1p0 | CommonVideoModel::Magi2 | CommonVideoModel::Kling4p5) => KinoviAccount::BytePlusUltra,
    // BytePlus Ultra
    Some(CommonVideoModel::Seedance2p0BytePlusUltra) => KinoviAccount::BytePlusUltra,
    Some(CommonVideoModel::Seedance2p0BytePlusUltraFast) => KinoviAccount::BytePlusUltra,
    Some(CommonVideoModel::Seedance2p0BytePlusUltraMini) => KinoviAccount::BytePlusUltra,
    Some(CommonVideoModel::Seedance2p5Ultra) => KinoviAccount::BytePlusUltra,
    // BytePlus
    Some(CommonVideoModel::Seedance2p0BytePlus) => KinoviAccount::BytePlus,
    Some(CommonVideoModel::Seedance2p0BytePlusFast) => KinoviAccount::BytePlus,
    Some(CommonVideoModel::Seedance2p0BytePlusMini) => KinoviAccount::BytePlus,
    Some(CommonVideoModel::PreviewModel) => KinoviAccount::BytePlus,
    Some(CommonVideoModel::PreviewModelFast) => KinoviAccount::BytePlus,
    // Everything else goes through Volcengine
    _ => KinoviAccount::Volcengine,
  };

  // ==================== DEBUG LOG: HTTP REQUEST ==================== //

  let ip_address = get_request_ip(&http_request);
  let request_url = http_request.uri().to_string();

  if let Err(err) = insert_debug_log(InsertDebugLogArgs {
    apriori_debug_log_event_token: Some(&debug_log_event_token),
    maybe_creator_user_token: Some(user_token),
    debug_log_type: DebugLogType::HttpRequest,
    maybe_log_level: Some(DebugLogLevel::Info),
    maybe_ip_address: Some(&ip_address),
    maybe_url: Some(&request_url),
    message: &serde_json::to_string(&*request).unwrap_or_default(),
    mysql_executor: &mut *mysql_connection,
    phantom: Default::default(),
  }).await {
    warn!("Failed to insert HTTP request debug log: {:?}", err);
  }

  // ==================== FIRST-PARTY MINIMAX H3 (TURBO / ULTRA) ==================== //

  // These models run on our own GPU inference — no provider call is made.
  // The module bills the wallet (Ultra only), writes the prompt + job
  // records, and returns; a scheduler picks the pending jobs up later.
  if let Some(minimax_model) = first_party_minimax_h3_model(request.model) {
    return enqueue_first_party_minimax_h3_job(EnqueueFirstPartyMinimaxH3JobArgs {
      minimax_model,
      request: &request,
      user_token,
      maybe_avt_token: maybe_avt_token.as_ref(),
      maybe_prompt_model_type,
      maybe_platform_type,
      idempotency_token: &idempotency_token,
      ip_address: &ip_address,
      debug_log_event_token: &debug_log_event_token,
      mysql_connection,
    }).await;
  }

  // NB: The pipeline takes over the connection for its remaining pre-request DB writes (billing,
  // outbound provider request debug log) and releases it before the (slow, external) generation
  // call — holding a pool slot across that call is what starves the pool and causes PoolTimedOut
  // on unrelated endpoints. We re-acquire below to write the result.

  let debug_log_context = GenerationDebugLogContext {
    event_token: &debug_log_event_token,
    user_token,
    ip_address: &ip_address,
    request_url: &request_url,
  };

  let pipeline_result = run_pipeline_v2(RunPipelineV2Args {
    router_builder: &router_builder,
    is_seedance_preview,
    finish_seedance_draft,
    recover_submission_charge,
    minimax_h3_on_kinovi,
    server_state: &server_state,
    user_token,
    media_file_to_url_map: &media_file_to_url_map,
    kinovi_character_id_map: &kinovi_character_id_map,
    kinovi_account,
    debug_log_context: &debug_log_context,
    predownloaded_media_paths: predownloaded_media_paths.as_ref(),
    mysql_connection,
  }).await;

  // ==================== DEBUG LOG: PIPELINE ERROR ==================== //

  let pipeline_result = match pipeline_result {
    Ok(result) => result,
    Err(err) => {
      // Best-effort error log; never mask the original error.
      if let Ok(mut error_log_connection) = server_state.mysql_pool.acquire().await {
        if let Err(log_err) = insert_debug_log(InsertDebugLogArgs {
          apriori_debug_log_event_token: Some(&debug_log_event_token),
          maybe_creator_user_token: Some(user_token),
          debug_log_type: DebugLogType::BackendFailure,
          maybe_log_level: Some(DebugLogLevel::Error),
          maybe_ip_address: Some(&ip_address),
          maybe_url: Some(&request_url),
          message: &format!("Video generation pipeline failed: {:?}", err),
          mysql_executor: &mut *error_log_connection,
          phantom: Default::default(),
        }).await {
          warn!("Failed to insert pipeline error debug log: {:?}", log_err);
        }
      }
      return Err(err);
    }
  };

  let mut mysql_connection = server_state.mysql_pool.acquire().await?;

  // NB: Outbound provider requests (Fal/Grok/Kinovi) are debug-logged inside
  // the pipeline BEFORE the send, so the payload is captured even on failure.

  // ==================== WRITE RESULT ==================== //

  let mut transaction = mysql_connection.begin().await.map_err(|err| {
    error!("Error starting MySQL transaction: {:?}", err);
    CommonWebError::from_error(err)
  })?;

  // -- Prompt + context items --

  let prompt_token = write_prompt_records(WritePromptRecordsArgs {
    request: &request,
    user_token,
    maybe_prompt_model_type,
    ip_address: &ip_address,
    transaction: &mut transaction,
  }).await;

  // -- Inference job --

  if recover_submission_charge {
    if let Some(ledger_entry_token) = &pipeline_result.billing.maybe_wallet_ledger_entry_token {
      require_charge_for_job_registration(
        &pipeline_result.billing.apriori_job_token, ledger_entry_token, &mut transaction,
      ).await?;
    }
  }
  let (primary_job_token, all_job_tokens) = match &pipeline_result.response {
    GenerateVideoResponse::KinoviWeb(payload) => {
      info!("Inserting kinovi_web job(s) with token: {:?}", pipeline_result.billing.apriori_job_token);

      let kinovi_version = match kinovi_account {
        KinoviAccount::Volcengine => KinoviVersion::Volcengine,
        KinoviAccount::BytePlus => KinoviVersion::BytePlus,
        KinoviAccount::BytePlusUltra => KinoviVersion::BytePlusUltra,
      };

      let result = insert_kinovi_web_jobs(InsertKinoviWebJobsArgs {
        primary_order_id: &payload.order_id,
        maybe_inference_args: is_seedance_preview.then(|| GenericInferenceArgs {
          inference_category: None,
          args: Some(PolymorphicInferenceArgs::SeedanceDraft(SeedanceDraftArgs {
            task_id: payload.task_id.clone(),
            duration_seconds: router_builder.duration_seconds.unwrap_or(5) as u8,
            reference_video_seconds: router_builder.total_reference_video_input_seconds,
          })),
        }),
        maybe_additional_order_ids: payload.maybe_order_ids.as_deref(),
        maybe_wallet_ledger_entry_token: pipeline_result.billing.maybe_wallet_ledger_entry_token.as_ref(),
        kinovi_version,
        shared: SharedJobArgs {
          apriori_job_token: &pipeline_result.billing.apriori_job_token,
          idempotency_token: &idempotency_token,
          user_token,
          maybe_avt_token: maybe_avt_token.as_ref(),
          maybe_model_type: request.model.map(|v| v.to_common_model_type()),
          maybe_prompt_token: prompt_token.as_ref(),
          maybe_debug_log_event_token: Some(&debug_log_event_token),
          maybe_platform_type,
          maybe_cost_estimates: Some(pipeline_result.cost_estimates),
          ip_address: &ip_address,
          transaction: &mut transaction,
        },
      }).await?;
      (result.primary_job_token, result.all_job_tokens)
    }
    GenerateVideoResponse::Fal(payload) => {
      let external_id = payload.request_id.as_deref().ok_or_else(|| {
        error!("Fal generation response missing request_id");
        CommonWebError::server_error_with_message("Fal generation response missing request_id")
      })?;
      info!("Inserting fal job with token: {:?}", pipeline_result.billing.apriori_job_token);
      let token = insert_fal_job(InsertFalJobArgs {
        external_job_id: external_id,
        maybe_wallet_ledger_entry_token: pipeline_result.billing.maybe_wallet_ledger_entry_token.as_ref().filter(|_| is_muse || is_pixverse),
        shared: SharedJobArgs {
          apriori_job_token: &pipeline_result.billing.apriori_job_token,
          idempotency_token: &idempotency_token,
          user_token,
          maybe_avt_token: maybe_avt_token.as_ref(),
          maybe_model_type: request.model.map(|v| v.to_common_model_type()),
          maybe_prompt_token: prompt_token.as_ref(),
          maybe_debug_log_event_token: Some(&debug_log_event_token),
          maybe_platform_type,
          maybe_cost_estimates: Some(pipeline_result.cost_estimates),
          ip_address: &ip_address,
          transaction: &mut transaction,
        },
      }).await?;

      // Issue #1069 investigation: Sora enqueue volume by plan (no behavior change).
      if let Some(model) = request.model.and_then(model_tag_from_video_model) {
        let plan = resolve_plan_tag_for_user_in_transaction(user_token, &mut transaction).await;
        record_sora_enqueue(
          &server_state.metrics,
          model,
          plan,
          resolution_tag(request.resolution),
          duration_tag(request.duration_seconds),
        );
      }

      (
        token.clone(), 
        vec![token],
      )
    }
    GenerateVideoResponse::Artcraft(payload) => {
      (
        payload.inference_job_token.clone(),
        vec![payload.inference_job_token.clone()],
      )
    }
    GenerateVideoResponse::GmiCloud(payload) => {
      info!("Inserting GmiCloud job with token: {:?}", pipeline_result.billing.apriori_job_token);
      let token = insert_gmicloud_job(InsertGmiCloudJobArgs {
        external_request_id: &payload.request_id,
        shared: SharedJobArgs {
          apriori_job_token: &pipeline_result.billing.apriori_job_token,
          idempotency_token: &idempotency_token,
          user_token,
          maybe_avt_token: maybe_avt_token.as_ref(),
          maybe_model_type: request.model.map(|v| v.to_common_model_type()),
          maybe_prompt_token: prompt_token.as_ref(),
          maybe_debug_log_event_token: Some(&debug_log_event_token),
          maybe_platform_type,
          maybe_cost_estimates: Some(pipeline_result.cost_estimates),
          ip_address: &ip_address,
          transaction: &mut transaction,
        },
      }).await?;

      (
        token.clone(),
        vec![token],
      )
    }
    GenerateVideoResponse::Grok(payload) => {
      info!("Inserting Grok (xAI) API job with token: {:?}", pipeline_result.billing.apriori_job_token);
      let token = insert_grok_api_job(InsertGrokApiJobArgs {
        external_request_id: &payload.request_id,
        shared: SharedJobArgs {
          apriori_job_token: &pipeline_result.billing.apriori_job_token,
          idempotency_token: &idempotency_token,
          user_token,
          maybe_avt_token: maybe_avt_token.as_ref(),
          maybe_model_type: request.model.map(|v| v.to_common_model_type()),
          maybe_prompt_token: prompt_token.as_ref(),
          maybe_debug_log_event_token: Some(&debug_log_event_token),
          maybe_platform_type,
          maybe_cost_estimates: Some(pipeline_result.cost_estimates),
          ip_address: &ip_address,
          transaction: &mut transaction,
        },
      }).await?;

      (
        token.clone(),
        vec![token],
      )
    }
    other => {
      error!("Unexpected generation response variant: {:?}", other);
      return Err(CommonWebError::server_error_with_message("Unexpected generation response"));
    }
  };

  transaction.commit().await.map_err(|err| {
    error!("Error committing transaction: {:?}", err);
    CommonWebError::from_error(err)
  })?;

  Ok(Json(OmniGenVideoGenerateResponse {
    success: true,
    inference_job_token: primary_job_token,
    all_job_tokens,
  }))
}

async fn reserve_video_idempotency_token(
  token: &str,
  mysql_connection: &mut PoolConnection<MySql>,
) -> Result<(), CommonWebError> {
  insert_idempotency_token(token, &mut **mysql_connection)
    .await
    .map_err(|error| {
      error!("Error inserting idempotency token: {:?}", error);
      CommonWebError::BadInputWithSimpleMessage("repeated idempotency token".to_string())
    })?;
  Ok(())
}
