use std::sync::Arc;

use artcraft_router::generate::generate_video::providers::kling_4p0::{
  MAX_REFERENCE_IMAGES, MAX_REFERENCE_VIDEOS, MAX_REFERENCE_VIDEO_SECONDS,
};
use crate::configs::omni_gen::video_models::enable_happy_wan_v4_capabilities;
use crate::configs::omni_gen::video_models::video_models::OMNI_GEN_VIDEO_MODELS_AND_PROVIDERS;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::user_lookup::user_session::session_utils::lookup::user_session_feature_flags::UserSessionFeatureFlags;
use crate::state::server_state::ServerState;
use actix_web::web::{Json, Query};
use actix_web::{web, HttpRequest};
use artcraft_api_defs::omni_gen::models::omni_gen_video_models::{
  OmniGenVideoModelsQuery,
  OmniGenVideoModelsResponse,
};
use enums::common::generation::common_video_model::CommonVideoModel;
use log::warn;

/// Models hidden behind the Minimax feature flags. MinimaxH3 itself stays
/// available to everyone.
const MINIMAX_GATED_MODELS: [CommonVideoModel; 2] = [
  CommonVideoModel::MinimaxH3Turbo,
  CommonVideoModel::MinimaxH3Ultra,
];

/// List available video models.
#[utoipa::path(
  get,
  tag = "Omni Gen",
  path = "/v1/omni_gen/models/video",
  params(OmniGenVideoModelsQuery),
  responses(
    (status = 200, description = "Success", body = OmniGenVideoModelsResponse),
    (status = 500, description = "Server error"),
  ),
)]
pub async fn omni_gen_video_models_handler(
  http_request: HttpRequest,
  server_state: web::Data<Arc<ServerState>>,
  query: Query<OmniGenVideoModelsQuery>,
) -> Result<Json<OmniGenVideoModelsResponse>, CommonWebError> {
  let mut response = video_models_for_catalog_version(query.catalog_version);

  if server_state.inference_providers.minimax_h3_kinovi_web_enabled {
    apply_standard_h3_kinovi_limits(&mut response, query.catalog_version);
  }
  if !server_state.inference_providers.happy_wan_enabled {
    remove_models(&mut response, &[CommonVideoModel::HappyWan1p0]);
  }
  if !server_state.inference_providers.seedance_2p6_flash_enabled {
    remove_models(&mut response, &[CommonVideoModel::Seedance2p6Flash]);
  }

  if !server_state.inference_providers.minimax_h3_kinovi_web_enabled {
    remove_models(&mut response, &[CommonVideoModel::MinimaxH3Max]);
  }

  if !can_see_minimax(&http_request, &server_state).await? {
    remove_models(&mut response, &MINIMAX_GATED_MODELS);
  }

  if !can_use_quicktime(&http_request, &server_state).await? {
    for model in &mut response.models {
      if matches!(model.model, CommonVideoModel::Seedance2p5 | CommonVideoModel::Seedance2p5Ultra) {
        model.output_format_options = None;
        model.output_format_default = None;
      }
    }
  }

  Ok(Json(response))
}

// Keep the original limits for older desktop clients and the fal route.
fn apply_standard_h3_kinovi_limits(response: &mut OmniGenVideoModelsResponse, version: Option<u16>) {
  use artcraft_router::generate::generate_video::providers::kinovi::minimax_h3::build::{
    MAX_PROMPT_UTF16_UNITS, MIN_DURATION_SECONDS,
  };

  if version.unwrap_or_default() >= 7 {
    if let Some(model) = response.models.iter_mut().find(|item| item.model == CommonVideoModel::MinimaxH3) {
      model.duration_seconds_min = Some(MIN_DURATION_SECONDS);
      model.text_prompt_max_length = Some(MAX_PROMPT_UTF16_UNITS);
    }
  }
}

/// Whether the (optional) logged-in user holds a Minimax feature flag.
/// Anonymous requests see the ungated model list.
pub async fn can_see_minimax(
  http_request: &HttpRequest,
  server_state: &ServerState,
) -> Result<bool, CommonWebError> {

  let mut mysql_connection = server_state.mysql_pool.acquire().await?;

  let maybe_user_session = server_state
      .session_checker
      .maybe_get_user_session_from_connection(&http_request, &mut mysql_connection)
      .await
      .map_err(|e| {
        warn!("Session checker error: {:?}", e);
        CommonWebError::from(e)
      })?;

  let user_session = match maybe_user_session {
    Some(session) => session,
    None => return Ok(false),
  };

  let user_feature_flags =
      UserSessionFeatureFlags::new(user_session.maybe_feature_flags.as_deref());

  let can_use_minimax = user_feature_flags.can_use_minimax();
  let can_use_minimax_priority = user_feature_flags.can_use_minimax_priority();

  Ok(can_use_minimax || can_use_minimax_priority)
}

/// Whether the (optional) logged-in user holds the QuickTime feature flag.
/// Anonymous requests do not expose the output-format options.
pub async fn can_use_quicktime(
  http_request: &HttpRequest,
  server_state: &ServerState,
) -> Result<bool, CommonWebError> {
  let mut mysql_connection = server_state.mysql_pool.acquire().await?;

  let maybe_user_session = server_state
      .session_checker
      .maybe_get_user_session_from_connection(&http_request, &mut mysql_connection)
      .await
      .map_err(|e| {
        warn!("Session checker error: {:?}", e);
        CommonWebError::from(e)
      })?;

  let user_session = match maybe_user_session {
    Some(session) => session,
    None => return Ok(false),
  };

  let user_feature_flags =
      UserSessionFeatureFlags::new(user_session.maybe_feature_flags.as_deref());

  Ok(user_feature_flags.can_use_quicktime())
}

fn video_models_for_catalog_version(version: Option<u16>) -> OmniGenVideoModelsResponse {
  let mut response = (*OMNI_GEN_VIDEO_MODELS_AND_PROVIDERS).clone();
  // Released v3 desktop routers only accept text and keyframes for HappyWan and Kling 4.0.
  if version.is_some_and(|version| version >= 4) {
    if let Some(happy_wan) = response.models.iter_mut().find(|item| item.model == CommonVideoModel::HappyWan1p0) {
      enable_happy_wan_v4_capabilities(happy_wan);
    }
    if let Some(kling) = response.models.iter_mut().find(|item| item.model == CommonVideoModel::Kling4p0) {
      kling.image_references_supported = Some(true);
      kling.image_references_max = Some(MAX_REFERENCE_IMAGES as u16);
      kling.video_references_supported = Some(true);
      kling.video_references_max = Some(MAX_REFERENCE_VIDEOS as u16);
      kling.video_references_max_total_duration_seconds = Some(MAX_REFERENCE_VIDEO_SECONDS);
    }
  } else {
    remove_models(&mut response, &[CommonVideoModel::Magi2, CommonVideoModel::HappyWanPrime, CommonVideoModel::Seedance2p5Flash]);
    for model in &mut response.models {
      model.seedance_draft_supported = None;
    }
  }
  if version.unwrap_or(1) < 5 {
    remove_models(&mut response, &[CommonVideoModel::MuseVideo2]);
  }
  if version.unwrap_or(1) < 9 {
    remove_models(&mut response, &[CommonVideoModel::PixVerseV7]);
  }
  if version.unwrap_or(1) < 8 {
    remove_models(&mut response, &[CommonVideoModel::MinimaxH3Max]);
  }
  if version.unwrap_or(1) < 7 {
    remove_models(&mut response, &[CommonVideoModel::Kling4p5]);
  }
  if version.unwrap_or(1) < 6 {
    remove_models(&mut response, &[CommonVideoModel::Seedance2p6, CommonVideoModel::Seedance2p6Flash]);
  }
  if version.unwrap_or(1) < 2 {
    // Older Tauri builds can display unknown IDs but reject them at submission.
    remove_models(&mut response, &[CommonVideoModel::Kling4p0]);
  }
  if version.unwrap_or(1) < 3 {
    remove_models(&mut response, &[CommonVideoModel::HappyWan1p0]);
  }
  response
}

/// Strip the given models from both the top-level model list and every
/// provider's model list.
fn remove_models(response: &mut OmniGenVideoModelsResponse, hidden_models: &[CommonVideoModel]) {
  response.models.retain(|details| !hidden_models.contains(&details.model));
  for provider in &mut response.providers {
    provider.models.retain(|details| !hidden_models.contains(&details.model));
  }
}

// NB: Keeping this for future reference if we need to feature gate other models.
pub async fn can_see_happy_horse(
  http_request: &HttpRequest,
  server_state: &ServerState,
) -> Result<bool, CommonWebError> {

  let mut mysql_connection = server_state.mysql_pool.acquire().await?;

  let maybe_user_session = server_state
      .session_checker
      .maybe_get_user_session_from_connection(&http_request, &mut mysql_connection)
      .await
      .map_err(|e| {
        warn!("Session checker error: {:?}", e);
        CommonWebError::from(e)
      })?;
  
  let user_session = match maybe_user_session {
    Some(session) => session,
    None => return Ok(false),
  };

  let user_feature_flags =
      UserSessionFeatureFlags::new(user_session.maybe_feature_flags.as_deref());

  let can_use_happy_horse = user_feature_flags.can_use_happy_horse();
  let can_use_happy_horse_ratelimited = user_feature_flags.can_use_happy_horse_rate_limited();

  Ok(can_use_happy_horse || can_use_happy_horse_ratelimited)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn pixverse_v7_requires_v9_and_advertises_the_studio_controls() {
    for version in [None, Some(8), Some(9)] {
      let catalog = video_models_for_catalog_version(version);
      let details = catalog.models.iter().find(|m| m.model == CommonVideoModel::PixVerseV7);
      let listed = catalog.providers.iter().flat_map(|p| &p.models).any(|m| m.model == CommonVideoModel::PixVerseV7);
      assert_eq!(listed, version == Some(9));
      assert_eq!(details.is_some(), listed);
      if let Some(model) = details {
        assert_eq!(model.text_to_video_supported, Some(true));
        assert_eq!(model.starting_keyframe_supported, Some(true));
        assert_ne!(model.ending_keyframe_supported, Some(true));
        assert_eq!(model.show_generate_with_sound_toggle, Some(true));
        assert_eq!((model.duration_seconds_min, model.duration_seconds_max), (Some(3), Some(60)));
        assert_eq!(model.resolution_options.as_ref().unwrap().len(), 4);
        assert_eq!(model.image_references_max, Some(30));
        assert_eq!(model.video_references_max, Some(5));
        assert_eq!(model.audio_references_max, Some(5));
      }
    }
  }

  #[test]
  fn standard_h3_limits_follow_kinovi_only_for_current_catalogs() {
    for version in [None, Some(6), Some(7), Some(8)] {
      let mut response = video_models_for_catalog_version(version);
      let limits = |response: &OmniGenVideoModelsResponse| {
        let model = response.models.iter().find(|item| item.model == CommonVideoModel::MinimaxH3).unwrap();
        (model.duration_seconds_min, model.text_prompt_max_length, model.duration_seconds_default)
      };
      assert_eq!(limits(&response), (Some(5), Some(7_000), Some(5)));
      apply_standard_h3_kinovi_limits(&mut response, version);
      let expected = if version.unwrap_or_default() >= 7 { (4, 10_000) } else { (5, 7_000) };
      assert_eq!(limits(&response), (Some(expected.0), Some(expected.1), Some(5)));
    }
  }

  #[test]
  fn seedance_flash_and_draft_are_exposed_in_the_web_catalog() {
    for (version, expected) in [(None, false), (Some(3), false), (Some(4), true)] {
      let catalog = video_models_for_catalog_version(version);
      let flash = catalog.models.iter().find(|model| model.model == CommonVideoModel::Seedance2p5Flash);
      assert_eq!(flash.is_some(), expected);
      assert!(flash.and_then(|model| model.seedance_draft_supported).is_none());
      let standard = catalog.models.iter().find(|model| model.model == CommonVideoModel::Seedance2p5).unwrap();
      assert_eq!(standard.seedance_draft_supported, expected.then_some(true));
    }
  }

  #[test]
  fn happy_wan_is_exposed_only_in_catalog_version_three_or_later() {
    for (version, expected) in [(None, false), (Some(2), false), (Some(3), true), (Some(4), true)] {
      let catalog = video_models_for_catalog_version(version);
      let is_happy_wan = |model| model == CommonVideoModel::HappyWan1p0;
      assert_eq!(catalog.models.iter().any(|item| is_happy_wan(item.model)), expected);
      assert_eq!(catalog.providers.iter().flat_map(|p| &p.models).any(|item| is_happy_wan(item.model)), expected);
    }
  }

  #[test]
  fn muse_video_2_separates_omni_references_from_video_transforms() {
    use enums::common::generation::video_transform_operation::VideoTransformOperation;

    for version in [None, Some(1), Some(2), Some(3), Some(4), Some(5)] {
      let catalog = video_models_for_catalog_version(version);
      let muse = catalog.models.iter().find(|item| item.model == CommonVideoModel::MuseVideo2);
      let listed_by_provider = catalog.providers.iter().flat_map(|p| &p.models)
        .any(|item| item.model == CommonVideoModel::MuseVideo2);
      assert_eq!(muse.is_some(), version == Some(5));
      assert_eq!(listed_by_provider, version == Some(5));
      if let Some(model) = muse {
        assert_eq!(model.text_to_video_supported, Some(true));
        assert_eq!(model.text_prompt_max_length, Some(32_000));
        assert_eq!(model.starting_keyframe_supported, Some(true));
        assert_ne!(model.ending_keyframe_supported, Some(true));
        assert_eq!(model.image_references_max, Some(20));
        assert_eq!(model.audio_references_max, Some(5));
        assert_ne!(model.video_references_supported, Some(true));
        assert_eq!(model.video_transform_operations, Some(vec![
          VideoTransformOperation::Edit, VideoTransformOperation::Continue,
        ]));
      }
    }
  }

  #[test]
  fn seedance_2p6_catalog_advertises_keyframes_and_omni_reference() {
    use enums::common::generation::{
      common_aspect_ratio::CommonAspectRatio as Ratio, common_resolution::CommonResolution as Resolution,
    };

    let fixed_ratios = [
      Ratio::WideSixteenByNine, Ratio::TallNineBySixteen, Ratio::Square,
      Ratio::WideFourByThree, Ratio::TallThreeByFour, Ratio::WideTwentyOneByNine,
    ];
    for (expected_model, expected_images, expected_clips, expected_resolutions) in [
      (CommonVideoModel::Seedance2p6, 30, 10, vec![Resolution::SevenTwentyP, Resolution::TenEightyP, Resolution::FourK]),
      (CommonVideoModel::Seedance2p6Flash, 10, 5, vec![Resolution::SevenTwentyP, Resolution::TenEightyP]),
    ] {
      for version in [None, Some(5), Some(6)] {
        let catalog = video_models_for_catalog_version(version);
        let is_seedance = |model| model == expected_model;
        let model = catalog.models.iter().find(|item| is_seedance(item.model));
        let listed = catalog.providers.iter().flat_map(|provider| &provider.models)
          .any(|item| is_seedance(item.model));
        assert_eq!(model.is_some(), version == Some(6));
        assert_eq!(listed, version == Some(6));
        if let Some(model) = model {
          assert_eq!(model.text_to_video_supported, Some(true));
          assert_eq!(model.starting_keyframe_supported, Some(true));
          assert_eq!(model.ending_keyframe_supported, Some(true));
          assert_eq!(model.image_references_supported, Some(true));
          assert_eq!(model.video_references_supported, Some(true));
          assert_eq!(model.audio_references_supported, Some(true));
          assert_eq!(model.show_generate_with_sound_toggle, Some(true));
          assert_eq!(model.batch_size_options.as_deref(), Some(&[1][..]));
          assert_eq!(model.image_references_max, Some(expected_images));
          assert_eq!(model.video_references_max, Some(expected_clips));
          assert_eq!(model.audio_references_max, Some(expected_clips));
          assert_eq!(model.video_references_max_total_duration_seconds, Some(30));
          assert_eq!(model.audio_references_max_total_duration_seconds, Some(30));
          assert_eq!(model.duration_seconds_min, Some(4));
          assert_eq!(model.duration_seconds_max, Some(30));
          assert_eq!(model.aspect_ratio_options.as_deref(), Some(fixed_ratios.as_slice()));
          assert_eq!(model.resolution_options.as_deref(), Some(expected_resolutions.as_slice()));
        }
      }
    }
  }

  #[test]
  fn minimax_h3_max_is_distinct_and_requires_catalog_v8() {
    use enums::common::generation::common_resolution::CommonResolution;

    for version in [None, Some(7), Some(8)] {
      let catalog = video_models_for_catalog_version(version);
      let max = catalog.models.iter().find(|item| item.model == CommonVideoModel::MinimaxH3Max);
      assert_eq!(max.is_some(), version == Some(8));
      assert_eq!(catalog.providers.iter().flat_map(|p| &p.models)
        .any(|item| item.model == CommonVideoModel::MinimaxH3Max), max.is_some());
      let standard = catalog.models.iter().find(|item| item.model == CommonVideoModel::MinimaxH3).unwrap();
      assert_eq!(standard.resolution_default, Some(CommonResolution::TwoK));
      if let Some(max) = max {
        assert_eq!(max.full_name.as_deref(), Some("MiniMax H3 Max"));
        assert_eq!(max.resolution_options.as_deref(), Some([CommonResolution::FourEightyP, CommonResolution::SevenTwentyP].as_slice()));
        assert_eq!((max.duration_seconds_min, max.duration_seconds_max), (Some(5), Some(15)));
        assert_eq!((max.image_references_max, max.video_references_max, max.audio_references_max), (Some(9), Some(3), Some(3)));
      }
    }
  }

  #[test]
  fn magi_2_advertises_keyframes_and_all_omni_media_in_the_web_catalog() {
    let is_magi_2 = |model| model == CommonVideoModel::Magi2;
    for version in [None, Some(1), Some(2), Some(3)] {
      let legacy = video_models_for_catalog_version(version);
      assert!(!legacy.models.iter().any(|item| is_magi_2(item.model)));
      assert!(!legacy.providers.iter().flat_map(|p| &p.models).any(|item| is_magi_2(item.model)));
    }

    let current = video_models_for_catalog_version(Some(4));
    let model = current.models.iter().find(|item| is_magi_2(item.model)).unwrap();
    assert_eq!(model.text_to_video_supported, Some(true));
    assert_eq!(model.starting_keyframe_supported, Some(true));
    assert_eq!(model.ending_keyframe_supported, Some(true));
    assert_eq!(model.image_references_supported, Some(true));
    assert_eq!(model.image_references_max, Some(10));
    assert_eq!(model.video_references_supported, Some(true));
    assert_eq!(model.video_references_max, Some(5));
    assert_eq!(model.audio_references_supported, Some(true));
    assert_eq!(model.audio_references_max, Some(5));
    assert!(current.providers.iter().flat_map(|p| &p.models).any(|item| is_magi_2(item.model)));
  }

  #[test]
  fn happy_wan_advertises_reference_media_and_operations_in_catalog_v4() {
    use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::HappyWanOperation;
    use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;

    let legacy = video_models_for_catalog_version(Some(3));
    assert!(!legacy.models.iter().any(|item| item.model == CommonVideoModel::HappyWanPrime));
    assert!(!legacy.providers.iter().flat_map(|p| &p.models).any(|item| item.model == CommonVideoModel::HappyWanPrime));
    let happy_wan = legacy.models.iter().find(|item| item.model == CommonVideoModel::HappyWan1p0).unwrap();
    assert!(happy_wan.starting_keyframe_supported.unwrap_or_default());
    assert!(!happy_wan.image_references_supported.unwrap_or_default());
    assert!(!happy_wan.video_references_supported.unwrap_or_default());
    assert!(!happy_wan.audio_references_supported.unwrap_or_default());
    assert!(happy_wan.happy_wan_operations.is_none());

    let catalog = video_models_for_catalog_version(Some(4));
    let happy_wan = catalog.models.iter().find(|item| item.model == CommonVideoModel::HappyWan1p0).unwrap();
    assert_eq!(happy_wan.starting_keyframe_supported, Some(true));
    assert_eq!(happy_wan.ending_keyframe_supported, Some(true));
    assert_eq!(happy_wan.image_references_supported, Some(true));
    assert_eq!(happy_wan.video_references_supported, Some(true));
    assert_eq!(happy_wan.audio_references_supported, Some(true));
    assert_eq!(happy_wan.image_references_max, Some(50));
    assert_eq!(happy_wan.video_references_max, Some(10));
    assert_eq!(happy_wan.audio_references_max, Some(10));
    assert_eq!(happy_wan.video_references_max_total_duration_seconds, Some(45));
    assert_eq!(happy_wan.audio_references_max_total_duration_seconds, Some(45));
    assert_eq!(happy_wan.happy_wan_operations, Some(vec![HappyWanOperation::Edit, HappyWanOperation::Extend]));
    assert_eq!(happy_wan.output_format_options, Some(vec![CommonVideoOutputFormat::Mp4, CommonVideoOutputFormat::Mov]));
    assert_eq!(happy_wan.batch_size_options, Some(vec![1]));
    assert!(!happy_wan.character_references_supported.unwrap_or_default());

    let prime = catalog.models.iter().find(|item| item.model == CommonVideoModel::HappyWanPrime).unwrap();
    assert_eq!(prime.batch_size_options, Some(vec![1]));
    assert!(!prime.character_references_supported.unwrap_or_default());
    assert_eq!(prime.image_references_max, Some(50));
    assert_eq!(prime.video_references_max, Some(10));
    assert_eq!(prime.audio_references_max, Some(10));
    assert!(prime.output_format_options.is_none());
  }

  #[test]
  fn kling_4p5_is_listed_with_kinovi_web_capabilities() {
    use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
    use enums::common::generation::common_resolution::CommonResolution;

    let legacy = video_models_for_catalog_version(Some(6));
    let current = video_models_for_catalog_version(Some(7));
    let is_kling = |model| model == CommonVideoModel::Kling4p5;
    assert!(!legacy.models.iter().any(|item| is_kling(item.model)));
    let model = current.models.iter().find(|item| is_kling(item.model)).unwrap();
    assert_eq!(model.full_name.as_deref(), Some("Kling 4.5"));
    assert_eq!(model.text_to_video_supported, Some(true));
    assert_eq!(model.starting_keyframe_supported, Some(true));
    assert_eq!(model.ending_keyframe_supported, Some(true));
    assert_eq!(model.image_references_supported, Some(true));
    assert_eq!(model.image_references_max, Some(9));
    assert_ne!(model.video_references_supported, Some(true));
    assert_ne!(model.audio_references_supported, Some(true));
    assert!(model.aspect_ratio_options.as_ref().unwrap().contains(&CommonAspectRatio::Auto));
    assert_eq!(model.duration_seconds_min, Some(3));
    assert_eq!(model.duration_seconds_max, Some(45));
    assert_eq!(model.duration_seconds_default, Some(10));
    assert_eq!(model.resolution_options.as_deref(), Some([
      CommonResolution::FourEightyP, CommonResolution::TenEightyP,
    ].as_slice()));
    assert!(current.providers.iter().flat_map(|provider| &provider.models)
      .any(|item| item.model == CommonVideoModel::Kling4p5));
    assert!(!legacy.providers.iter().flat_map(|provider| &provider.models)
      .any(|item| item.model == CommonVideoModel::Kling4p5));
  }

  #[test]
  fn kling_4p0_advertises_image_and_video_references_to_current_clients() {
    for version in [3, 4] {
      let catalog = video_models_for_catalog_version(Some(version));
      let kling = catalog.models.iter().find(|item| item.model == CommonVideoModel::Kling4p0).unwrap();
      assert_eq!(kling.image_references_supported.unwrap_or(false), version == 4);
      assert_eq!(kling.video_references_supported.unwrap_or(false), version == 4);
      assert!(!kling.audio_references_supported.unwrap_or(false));
      assert_eq!(kling.starting_keyframe_supported, Some(true));
      assert_eq!(kling.ending_keyframe_supported, Some(true));
      if version == 4 {
        assert_eq!(kling.image_references_max, Some(10));
        assert_eq!(kling.video_references_max, Some(5));
        assert_eq!(kling.video_references_max_total_duration_seconds, Some(30));
      }
    }
  }

  #[test]
  fn only_updated_clients_discover_kling_4p0() {
    let original = video_models_for_catalog_version(None);
    let updated = video_models_for_catalog_version(Some(2));
    let kling4 = CommonVideoModel::Kling4p0;
    assert!(!original.models.iter().any(|item| item.model == kling4));
    assert!(!original.providers.iter().flat_map(|p| &p.models).any(|item| item.model == kling4));
    assert!(updated.models.iter().any(|item| item.model == kling4));
    assert!(updated.providers.iter().flat_map(|p| &p.models).any(|item| item.model == kling4));
  }
}
