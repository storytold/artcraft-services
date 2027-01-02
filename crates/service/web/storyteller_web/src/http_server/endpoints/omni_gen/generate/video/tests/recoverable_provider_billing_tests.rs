use std::sync::Arc;

use actix_web::test::TestRequest;
use actix_web::web::{Data, Json, Query};
use actix_web::ResponseError;
use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{
  EstimateFields, HappyWanOperation,
};
use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_image_cost_and_generate_request::OmniGenImageCostAndGenerateRequest;
use artcraft_api_defs::omni_gen::models::omni_gen_video_models::OmniGenVideoModelsQuery;
use artcraft_api_keys::ArtcraftApiKey;
use artcraft_router::generate::generate_image::generate_image_response::{
  FalImageResponsePayload, GenerateImageResponse, KinoviWebImageResponsePayload,
};
use bucket_paths::legacy::typified_paths::public::media_files::bucket_file_path::MediaFileBucketPath;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::by_table::media_files::media_file_origin_category::MediaFileOriginCategory;
use enums::by_table::media_files::media_file_type::MediaFileType;
use enums::common::generation::common_image_model::CommonImageModel;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;
use enums::common::job_status_plus::JobStatusPlus;
use enums::common::visibility::Visibility;
use fal_client::error::api_generic_error::FalGenericApiError;
use fal_client::error::fal_error_plus::FalErrorPlus;
use fal_client::polling::poll_job_response::poll_job_response::PollJobResponse;
use fal_client::polling::poll_job_status::poll_job_status::{FalJobStatus, PollJobStatusResponse};
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::ErrorData;
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::get_inference_job_by_fal_id;
use mysql_queries::queries::generic_inference::api_providers::fal::list_stalled_muse_video_jobs::{
  list_stalled_muse_video_jobs, ListStalledMuseVideoJobsArgs, StalledMuseVideoJob,
};
use mysql_queries::queries::generic_inference::job::list_media_files_by_source_job::{
  list_media_files_by_source_job, ListMediaFilesBySourceJobArgs,
};
use mysql_queries::queries::generic_inference::web::get_inference_job_status_value::get_inference_job_status_value;
use mysql_queries::queries::media_files::create::insert_builder::media_file_insert_builder::MediaFileInsertBuilder;
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::{
  list_due_generation_charges, GenerationChargeRecovery, ListDueGenerationChargesArgs,
};
use mysql_queries::queries::wallets::refund::refund_unregistered_generation_charge::refund_unregistered_generation_charge;
use mysql_testing::fixtures::inference_jobs::backdate_inference_job;
use mysql_testing::fixtures::media_files::create_probeable_test_video_media_file;
use mysql_testing::fixtures::users::TestUser;
use tokio::sync::Barrier;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;

use crate::billing::wallets::recover_generation_charge::require_charge_for_job_registration;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_api::generate::image::omni_api_image_generate_handler::omni_api_image_generate_handler;
use crate::http_server::endpoints::omni_gen::cost::image::omni_gen_image_cost_handler::omni_gen_image_cost_handler;
use crate::http_server::endpoints::omni_gen::cost::video::omni_gen_video_cost_handler::omni_gen_video_cost_handler;
use crate::http_server::endpoints::omni_gen::generate::image::insert_db_job::insert_image_generation_job::insert_image_generation_job;
use crate::http_server::endpoints::omni_gen::generate::image::insert_db_job::shared_job_args::SharedJobArgs;
use crate::http_server::endpoints::omni_gen::generate::image::omni_gen_image_generate_handler::omni_gen_image_generate_handler;
use crate::http_server::endpoints::omni_gen::generate::image::pipeline_result::ImagePipelineResult;
use crate::http_server::endpoints::omni_gen::models::video::omni_gen_video_models_handler::omni_gen_video_models_handler;
use crate::http_server::endpoints::omni_gen::shared_utils::kinovi_account::KinoviAccount;

use crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::fal_webhook_handler;
use crate::http_server::endpoints::webhooks::fal::handle_failed_fal_webhook_with_status;
use crate::http_server::endpoints::webhooks::fal::reconcile_muse_video_jobs::{
  load_muse_video_job_for_replay, reconcile_job_with_provider, reconcile_muse_video_job_by_token,
};
use crate::util::http_download_url_to_bytes::FIXTURE_MEDIA_DOWNLOAD;

use super::support::{
  base_generate_request, stub_traffic, uuid_v4_like, TestHarness, HAPPY_WAN_REFERENCE_AUDIO_PREFIX,
  MAGI_2_REFERENCE_IMAGE_PREFIX,
};

const STARTING_BALANCE: u64 = 20_000;

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_happy_wan_omni_gen() {
  exercise_billing(ProviderRoute::HappyWan, Surface::OmniGen, 44).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_happy_wan_omni_api() {
  exercise_billing(ProviderRoute::HappyWan, Surface::OmniApi, 44).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_pixverse_v7() {
  exercise_billing(ProviderRoute::PixVerseV7, Surface::OmniGen, 41).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn pixverse_v7_bills_measured_reference_time_and_ignores_the_quote_hint() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, HAPPY_WAN_REFERENCE_AUDIO_PREFIX).await;
  let mut request = base_generate_request(CommonVideoModel::PixVerseV7);
  request.prompt = Some(format!("accept:{}", uuid_v4_like()));
  request.reference_image_media_tokens = Some(vec![refs[0].clone()]);
  request.reference_video_media_tokens = Some(vec![refs[1].clone()]);
  request.reference_audio_media_tokens = Some(vec![refs[2].clone()]);
  request.estimate_only = Some(EstimateFields { total_input_video_duration_millis: Some(1), ..Default::default() });
  request.generate_audio = Some(true);

  let mut wrong_media = request.clone();
  wrong_media.reference_image_media_tokens = Some(vec![refs[2].clone()]);
  wrong_media.idempotency_token = Some(uuid_v4_like());
  assert!(matches!(harness.post_generate(&user, wrong_media).await, Err(CommonWebError::BadInputWithSimpleMessage(_))));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);

  harness.post_generate(&user, request).await.unwrap();
  // Five output seconds plus the three-second video, with no charge for the audio.
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 66);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_muse_video_2() {
  exercise_billing(ProviderRoute::MuseVideo2, Surface::OmniGen, 46).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn muse_video_rejects_oversized_first_frame_and_references_before_charging() {
  const LIMIT: u64 = 20 * 1024 * 1024;
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let api_key = harness.create_api_key(&user).await;
  let create_image = async |file_size| {
    MediaFileInsertBuilder::new()
      .creator_user(&user.user_token)
      .creator_ip_address("127.0.0.1")
      .creator_set_visibility(Visibility::Private)
      .media_file_class(MediaFileClass::Image)
      .media_file_type(MediaFileType::Png)
      .media_file_origin_category(MediaFileOriginCategory::Upload)
      .is_user_upload(true)
      .is_intermediate_system_file(false)
      .mime_type("image/png")
      .file_size_bytes(file_size)
      .checksum_sha2(&"0".repeat(64))
      .public_bucket_directory_hash(&MediaFileBucketPath::generate_new(None, Some(".png")))
      .insert_pool(&harness.pool).await.unwrap()
  };
  let at_limit = create_image(LIMIT).await;
  let oversized = create_image(LIMIT + 1).await;
  let starting_ledger_count = harness.ledger_entries(&user).await.len();

  let mut first_frame = base_generate_request(CommonVideoModel::MuseVideo2);
  first_frame.start_frame_image_media_token = Some(oversized.clone());
  let rejected = harness.post_generate(&user, first_frame.clone()).await.err().expect("oversized first frame");
  assert!(matches!(rejected, CommonWebError::BadInputWithSimpleMessage(message) if message.contains("first frame")));

  let mut references = base_generate_request(CommonVideoModel::MuseVideo2);
  references.reference_image_media_tokens = Some(vec![at_limit.clone(), oversized]);
  let rejected = harness.post_generate_via_api_key(&api_key, references).await.err().expect("oversized reference");
  assert!(matches!(rejected, CommonWebError::BadInputWithSimpleMessage(message) if message.contains("Reference image 2")));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  assert_eq!(harness.ledger_entries(&user).await.len(), starting_ledger_count);

  let request_id = uuid_v4_like();
  first_frame.prompt = Some(format!("accept:{request_id}"));
  first_frame.start_frame_image_media_token = Some(at_limit);
  let job = harness.post_generate(&user, first_frame.clone()).await.unwrap().inference_job_token;
  assert_eq!(get_inference_job_status_value(&harness.pool, &job).await.unwrap(), Some(JobStatusPlus::Pending));

  let after_success = harness.wallet_balance(&user).await;
  let duplicate = harness.post_generate(&user, first_frame).await.err().expect("a successful request reserves its token");
  assert!(matches!(duplicate, CommonWebError::BadInputWithSimpleMessage(message) if message.contains("repeated idempotency token")));
  assert_eq!(harness.wallet_balance(&user).await, after_success);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn muse_video_verified_queue_422_refunds_exactly_once_with_duplicate_callbacks() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let request_id = uuid_v4_like();
  let mut request = base_generate_request(CommonVideoModel::MuseVideo2);
  request.prompt = Some(format!("accept:{request_id}"));
  let job_token = harness.post_generate(&user, request).await.unwrap().inference_job_token;
  let debit = get_inference_job_by_fal_id(&request_id, &harness.pool).await.unwrap().unwrap()
    .maybe_wallet_ledger_entry_token.unwrap();
  backdate_inference_job(&harness.pool, &job_token, 25 * 60).await.unwrap();
  let candidate = load_muse_video_job_for_replay(&harness.server_state, &job_token).await.unwrap().unwrap();
  assert_eq!(candidate.request_id, request_id);

  let status = |id: &str, reported_failure| PollJobStatusResponse {
    status: FalJobStatus::Completed,
    reported_failure,
    request_id: Some(id.to_string()),
    response_url: None,
    maybe_queue_position: None,
    maybe_inference_time: None,
    raw_body: String::new(),
  };
  let rejection = |body: &str| FalErrorPlus::ApiGeneric(FalGenericApiError::UncategorizedBadResponseWithStatusAndBody {
    status_code: reqwest::StatusCode::UNPROCESSABLE_ENTITY,
    body: body.to_string(),
  });
  let wrong_request = reconcile_job_with_provider(&harness.server_state, &candidate,
    async |_| Ok(status("other-request", false)),
    async |_| panic!("a mismatched provider request cannot establish a rejection"),
  ).await;
  assert!(wrong_request.is_err());
  let unverified = reconcile_job_with_provider(&harness.server_state, &candidate,
    async |_| Ok(status(&request_id, false)),
    async |_| Err(rejection(r#"{"detail":"unstructured gateway error"}"#)),
  ).await;
  assert!(unverified.is_err());
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));

  let barrier = Barrier::new(3);
  let queue = || reconcile_job_with_provider(&harness.server_state, &candidate,
    async |_| Ok(status(&request_id, false)),
    async |_| {
      barrier.wait().await;
      Err(rejection(r#"{"detail":[{"loc":["body","reference_image_urls",6],"type":"file_too_large","input":"https://example.invalid/private-image"}]}"#))
    },
  );
  let error = ErrorData { message: None, error_type: None };
  let callback = handle_failed_fal_webhook_with_status(
    &harness.server_state, &request_id, &error, None, "{}", async |_| {
      barrier.wait().await;
      // Match the production case where only the result carries the rejection.
      Ok(status(&request_id, false))
    },
  );
  let (first, duplicate, callback) = tokio::join!(queue(), queue(), callback);
  first.unwrap();
  duplicate.unwrap();
  callback.unwrap();
  handle_failed_fal_webhook_with_status(
    &harness.server_state, &request_id, &error, None, "{}",
    async |_| panic!("a settled job skips the fal status lookup"),
  ).await.unwrap();

  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::CompleteFailure));
  reconcile_muse_video_job_by_token(&harness.server_state, &job_token).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  let unknown = InferenceJobToken::generate();
  assert!(matches!(
    reconcile_muse_video_job_by_token(&harness.server_state, &unknown).await,
    Err(CommonWebError::NotFound),
  ));
  let ledger = harness.ledger_entries(&user).await;
  let original = ledger.iter().find(|entry| entry.maybe_entity_ref.as_deref() == Some(job_token.as_str())).unwrap();
  assert!(original.is_refunded);
  assert_eq!(ledger.iter().filter(|entry| entry.maybe_entity_ref.as_deref() == Some(debit.as_str())).count(), 1);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn muse_video_queue_recovery_and_late_callback_save_one_video() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let external_id = uuid_v4_like();
  let mut request = base_generate_request(CommonVideoModel::MuseVideo2);
  request.prompt = Some(format!("accept:{external_id}"));
  let job_token = harness.post_generate(&user, request).await.unwrap().inference_job_token;

  let list_candidates = async || {
    list_stalled_muse_video_jobs(ListStalledMuseVideoJobsArgs {
      after_id: 0,
      mysql_executor: &harness.pool,
    }).await.unwrap()
  };
  assert!(!list_candidates().await.iter().any(|job| job.job_token == job_token));
  backdate_inference_job(&harness.pool, &job_token, 3).await.unwrap();
  let candidate = list_candidates().await.into_iter().find(|job| job.job_token == job_token).unwrap();
  assert_eq!(candidate.request_id, external_id);

  let webhook = |payload: serde_json::Value| {
    let body = serde_json::json!({
      "request_id": external_id, "gateway_request_id": external_id, "status": "OK", "payload": payload,
    });
    fal_webhook_handler(
      TestRequest::post().uri("/v1/webhooks/fal").to_http_request(),
      body.to_string().into(),
      Data::new(harness.server_state.clone()),
    )
  };

  let malformed = webhook(serde_json::json!({})).await.err()
    .expect("success callback without a video must be rejected");
  assert_eq!(malformed.status_code().as_u16(), 500);
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);

  let url = "https://v3b.fal.media/files/test/muse-video.mp4";
  let payload = serde_json::json!({ "video": { "url": url, "content_type": "video/mp4" } });
  let data = bytes::Bytes::from_static(include_bytes!(concat!(
    env!("CARGO_MANIFEST_DIR"), "/../../../../frontend/apps/artcraft-website-next/tests/fixtures/clip.mp4",
  )));

  let download = || {
    let data = data.clone();
    Box::new(move |requested: &str| (requested == url).then(|| data.clone()))
      as Box<dyn Fn(&str) -> Option<bytes::Bytes> + Send + Sync>
  };
  let completed = async |_: &str| Ok(PollJobStatusResponse {
    status: FalJobStatus::Completed,
    reported_failure: false,
    request_id: Some(external_id.clone()),
    response_url: None,
    maybe_queue_position: None,
    maybe_inference_time: None,
    raw_body: String::new(),
  });
  reconcile_job_with_provider(
    &harness.server_state,
    &candidate,
    async |url| {
      let mut status = completed(url).await?;
      status.status = FalJobStatus::InProgress;
      Ok(status)
    },
    async |_| panic!("a running Muse request has no result to fetch"),
  ).await.unwrap();

  let expired = reconcile_job_with_provider(
    &harness.server_state,
    &candidate,
    completed,
    async |_| Err(FalErrorPlus::ApiGeneric(FalGenericApiError::UncategorizedBadResponseWithStatusAndBody {
      status_code: reqwest::StatusCode::NOT_FOUND,
      body: String::new(),
    })),
  ).await;
  assert!(expired.is_err());
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);

  let recover = reconcile_job_with_provider(
    &harness.server_state,
    &candidate,
    completed,
    async |_| Ok(PollJobResponse {
      payload: payload.clone(),
      raw_body: payload.to_string(),
      extracted_contents: None,
    }),
  );
  let (recovered, callback) = tokio::join!(
    FIXTURE_MEDIA_DOWNLOAD.scope(download(), recover),
    FIXTURE_MEDIA_DOWNLOAD.scope(download(), webhook(payload.clone())),
  );
  recovered.unwrap();
  callback.unwrap();
  FIXTURE_MEDIA_DOWNLOAD.scope(
    Box::new(|_| panic!("a settled Muse job must skip video download")),
    webhook(payload),
  ).await.unwrap();

  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::CompleteSuccess));
  assert!(!list_candidates().await.iter().any(|job| job.job_token == job_token));
  let output = list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
    job_token: &job_token,
    creator_user_token: &user.user_token,
    mysql_executor: &harness.pool,
    phantom: Default::default(),
  }).await.unwrap();
  assert_eq!(output.len(), 1);
  assert_eq!(output[0].media_class, MediaFileClass::Video);
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn happy_wan_reference_quote_charge_and_provider_payload_match() {
  let mut harness = TestHarness::create().await;
  enable_happy_wan(&mut harness);
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let mut videos = Vec::new();
  for _ in 0..2 {
    let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 2_400)
      .await.unwrap();
    videos.push(video);
  }
  let audio = MediaFileInsertBuilder::new()
    .creator_user(&user.user_token)
    .creator_ip_address("127.0.0.1")
    .creator_set_visibility(Visibility::Private)
    .media_file_class(MediaFileClass::Audio)
    .media_file_type(MediaFileType::Audio)
    .is_user_upload(true)
    .is_intermediate_system_file(false)
    .media_file_origin_category(MediaFileOriginCategory::Upload)
    .mime_type("audio/wav")
    .file_size_bytes(96_078)
    .maybe_duration_millis(Some(3_000))
    .checksum_sha2(&"0".repeat(64))
    .public_bucket_directory_hash(&MediaFileBucketPath::generate_new(Some(HAPPY_WAN_REFERENCE_AUDIO_PREFIX), Some(".wav")))
    .insert_pool(&harness.pool)
    .await.unwrap();

  let mut request = base_generate_request(CommonVideoModel::HappyWan1p0);
  request.reference_video_media_tokens = Some(videos);
  request.reference_audio_media_tokens = Some(vec![audio]);
  let measured_quote = FIXTURE_MEDIA_DOWNLOAD.scope(
    harness.media_download_fixture(),
    omni_gen_video_cost_handler(
      harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
    ),
  ).await.unwrap();
  assert_eq!(measured_quote.cost_in_credits, Some(88));

  request.estimate_only = Some(EstimateFields {
    total_input_video_duration_millis: Some(4_800),
    ..Default::default()
  });
  let hinted_quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(hinted_quote.cost_in_credits, Some(88));

  // Generation measures the file even if the caller submits a lower quote hint.
  request.estimate_only.as_mut().unwrap().total_input_video_duration_millis = Some(1_000);
  let api_key = harness.create_api_key(&user).await;
  for (index, surface) in [Surface::OmniGen, Surface::OmniApi].iter().copied().enumerate() {
    let prompt = format!("accept:{}", uuid_v4_like());
    request.prompt = Some(prompt.clone());
    request.idempotency_token = Some(uuid_v4_like());
    let result = match surface {
      Surface::OmniGen => harness.post_generate(&user, request.clone()).await,
      Surface::OmniApi => harness.post_generate_via_api_key(&api_key, request.clone()).await,
    }.unwrap();
    assert!(result.success);
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 88 * (index as u64 + 1));

    let traffic = stub_traffic().lock().unwrap();
    let params = traffic.workflows.iter().map(|payload| &payload["0"]["json"]["apiParams"])
      .find(|params| params["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(params["model"], "happywan-ref-to-video");
    let video_urls = params["videoUrls"].as_array().unwrap();
    assert_eq!(video_urls.len(), 2);
    assert!(video_urls.iter().all(|url| url.as_str().unwrap().ends_with(".mp4")));
    assert!(params["audioUrls"][0].as_str().unwrap().ends_with(".wav"));
    assert!(params.get("mode").is_none());
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn happy_wan_prime_reference_uses_fal_and_quotes_the_measured_input_rate() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 5_250).await.unwrap();
  let mut request = base_generate_request(CommonVideoModel::HappyWanPrime);
  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  request.reference_video_media_tokens = Some(vec![video]);
  let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
    harness.media_download_fixture(),
    omni_gen_video_cost_handler(
      harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
    ),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(132));

  let api_key = harness.create_api_key(&user).await;
  harness.post_generate_via_api_key(&api_key, request).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 132);
  let traffic = stub_traffic().lock().unwrap();
  let params = traffic.happy_wan_prime_requests.iter()
    .find(|params| params["prompt"].as_str() == Some(prompt.as_str())).unwrap();
  assert_eq!(params["resolution"], "720p");
  let references = params["reference_video_urls"].as_array().unwrap();
  assert_eq!(references.len(), 1);
  assert!(references[0].as_str().unwrap().contains("dur5250ms"));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn happy_wan_prime_edit_quotes_and_bills_source_and_reference_videos() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let source = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 10_000).await.unwrap();
  let reference = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 5_000).await.unwrap();
  let mut request = base_generate_request(CommonVideoModel::HappyWanPrime);
  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  request.happy_wan_operation = Some(HappyWanOperation::Edit);
  request.reference_video_media_tokens = Some(vec![source, reference]);
  request.estimate_only = Some(EstimateFields {
    total_input_video_duration_millis: Some(15_000),
    ..Default::default()
  });
  let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
    harness.media_download_fixture(),
    omni_gen_video_cost_handler(
      harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
    ),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(306));

  let api_key = harness.create_api_key(&user).await;
  harness.post_generate_via_api_key(&api_key, request).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 306);

  let traffic = stub_traffic().lock().unwrap();
  let payload = traffic.happy_wan_prime_requests.iter()
    .find(|payload| payload["prompt"].as_str() == Some(prompt.as_str())).unwrap();
  assert!(payload["video_url"].as_str().unwrap().contains("dur10000ms"));
  let references = payload["reference_video_urls"].as_array().unwrap();
  assert_eq!(references.len(), 1);
  assert!(references[0].as_str().unwrap().contains("dur5000ms"));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn happy_wan_edit_and_extend_quote_and_charge_measured_source_duration() {
  let mut harness = TestHarness::create().await;
  enable_happy_wan(&mut harness);
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 8_300)
    .await.unwrap();
  let api_key = harness.create_api_key(&user).await;

  for (operation, provider_model, task_type, surface) in [
    (HappyWanOperation::Edit, "happywan-edit", "edit", Surface::OmniGen),
    (HappyWanOperation::Extend, "happywan-extend", "extend", Surface::OmniApi),
  ] {
    let prompt = format!("accept:{}", uuid_v4_like());
    let mut request = base_generate_request(CommonVideoModel::HappyWan1p0);
    request.prompt = Some(prompt.clone());
    request.happy_wan_operation = Some(operation);
    request.reference_video_media_tokens = Some(vec![video.clone()]);
    request.maybe_output_format = Some(CommonVideoOutputFormat::Mov);
    let http_request = TestRequest::post()
      .uri("/v1/omni_gen/cost/video")
      .insert_header(("Authorization", format!("Bearer {}", api_key.as_str_be_careful())))
      .to_http_request();
    let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
      harness.media_download_fixture(),
      omni_gen_video_cost_handler(http_request, Json(request.clone()), Some(Data::new(harness.server_state.clone()))),
    ).await.unwrap();
    // 8.3 seconds of input and 8.3 seconds of reserved output round once to 17.
    assert_eq!(quote.cost_in_credits, Some(149));

    request.estimate_only = Some(EstimateFields {
      total_input_video_duration_millis: Some(2_000),
      ..Default::default()
    });
    let before = harness.wallet_balance(&user).await;
    let result = match surface {
      Surface::OmniGen => harness.post_generate(&user, request).await,
      Surface::OmniApi => harness.post_generate_via_api_key(&api_key, request).await,
    }.unwrap();
    assert!(result.success);
    assert_eq!(harness.wallet_balance(&user).await, before - 149);

    let traffic = stub_traffic().lock().unwrap();
    let params = traffic.workflows.iter().map(|payload| &payload["0"]["json"]["apiParams"])
      .find(|params| params["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(params["model"], provider_model);
    assert_eq!(params["reference_task_type"], task_type);
    assert_eq!(params["duration"], "-1");
    assert_eq!(params["aspectRatio"], "adaptive");
    assert_eq!(params["output_format"], "mov");
    assert_eq!(params["videoUrls"].as_array().unwrap().len(), 1);
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn magi_2_rejects_short_video_or_audio_before_debit_and_submission() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, "dur1900ms").await;
  let short = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 1_900).await.unwrap();
  for (video, audio) in [(short, None), (refs[1].clone(), Some(refs[2].clone()))] {
    let mut request = base_generate_request(CommonVideoModel::Magi2);
    let prompt = format!("accept:{}", uuid_v4_like());
    request.prompt = Some(prompt.clone());
    request.reference_video_media_tokens = Some(vec![video]);
    request.reference_audio_media_tokens = audio.map(|token| vec![token]);
    let error = harness.post_generate(&user, request).await.err().expect("short clip");
    assert!(matches!(error, CommonWebError::BadInputWithSimpleMessage(ref message) if message.contains("at least 2 seconds")));
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
    assert!(stub_traffic().lock().unwrap().workflows.iter().all(|payload| {
      payload["0"]["json"]["apiParams"]["prompt"].as_str() != Some(prompt.as_str())
    }));
  }
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| entry.credits_delta >= 0));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn magi_2_web_omni_sends_mixed_references_and_recovers_rejected_charges() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;

  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, HAPPY_WAN_REFERENCE_AUDIO_PREFIX).await;
  let mut request = base_generate_request(CommonVideoModel::Magi2);
  request.reference_image_media_tokens = Some(vec![refs[0].clone()]);
  request.reference_video_media_tokens = Some(vec![refs[1].clone()]);
  request.reference_audio_media_tokens = Some(vec![refs[2].clone()]);

  let quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(46));

  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  let accepted = harness.post_generate(&user, request.clone()).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
  let job = accepted.inference_job_token;
  assert_eq!(get_inference_job_status_value(&harness.pool, &job).await.unwrap(), Some(JobStatusPlus::Pending));
  {
    let traffic = stub_traffic().lock().unwrap();
    let task = traffic.workflows.iter().map(|payload| &payload["0"]["json"])
      .find(|task| task["apiParams"]["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(task["businessType"], "magi-2-generation");
    let params = &task["apiParams"];
    assert_eq!(params["model"], "magi-2/reference-to-video");
    assert_eq!(params["duration"], 5);
    assert_eq!(params["generateAudio"], true);
    let fixture_origin = &harness.stub_kinovi_base_url;
    for (key, extension) in [("imageUrls", ".png"), ("videoUrls", ".mp4"), ("audioUrls", ".wav")] {
      let urls = params[key].as_array().unwrap();
      assert_eq!(urls.len(), 1);
      let url = urls[0].as_str().unwrap();
      assert!(url.starts_with(fixture_origin) && url.ends_with(extension), "{url}");
    }
  }

  request.prompt = Some("reject MAGI-2 reference fixture".to_owned());
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn kling_4p5_omni_quote_matches_debit_and_rejected_submission_recovers_charge() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, HAPPY_WAN_REFERENCE_AUDIO_PREFIX).await;
  let mut request = base_generate_request(CommonVideoModel::Kling4p5);
  request.reference_image_media_tokens = Some(vec![refs[0].clone()]);
  request.duration_seconds = Some(10);
  request.resolution = Some(CommonResolution::FourEightyP);

  let quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(59));

  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  let response = harness.post_generate(&user, request.clone()).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 59);
  assert_eq!(
    get_inference_job_status_value(&harness.pool, &response.inference_job_token).await.unwrap(),
    Some(JobStatusPlus::Pending),
  );
  {
    let traffic = stub_traffic().lock().unwrap();
    let task = traffic.workflows.iter().map(|payload| &payload["0"]["json"])
      .find(|task| task["apiParams"]["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(task["businessType"], "kling-45-generation");
    let params = &task["apiParams"];
    assert_eq!(params["model"], "kling-4.5/reference-to-video");
    assert_eq!(params["duration"], 10);
    assert_eq!(params["resolution"], "480p");
    assert_eq!(params["imageUrls"].as_array().unwrap().len(), 1);
  }

  let rejected_prompt = format!("reject Kling 4.5 fixture: {}", uuid_v4_like());
  request.prompt = Some(rejected_prompt.clone());
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request.clone()).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 59);
  assert!(stub_traffic().lock().unwrap().workflows.iter().any(|payload| {
    let task = &payload["0"]["json"];
    task["businessType"] == "kling-45-generation"
      && task["apiParams"]["prompt"].as_str() == Some(rejected_prompt.as_str())
  }));

  let invalid_prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(invalid_prompt.clone());
  request.reference_video_media_tokens = Some(vec![refs[1].clone()]);
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 59);
  assert!(!stub_traffic().lock().unwrap().workflows.iter().any(|payload| {
    payload["0"]["json"]["apiParams"]["prompt"].as_str() == Some(invalid_prompt.as_str())
  }));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn minimax_h3_max_is_unavailable_without_kinovi_and_never_falls_back() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let request = base_generate_request(CommonVideoModel::MinimaxH3Max);
  let quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await;
  assert!(matches!(quote, Err(CommonWebError::NotFound)));
  assert!(matches!(harness.post_generate(&user, request).await, Err(CommonWebError::NotFound)));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn minimax_h3_kinovi_routes_all_modes_with_marked_up_quotes_and_refunds_rejections() {
  exercise_kinovi_h3(CommonVideoModel::MinimaxH3, CommonResolution::TwoK,
    "minimax-h3", "2k", 125, 162, 150).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn minimax_h3_max_kinovi_routes_all_modes_with_measured_debits_and_recovers_rejections() {
  exercise_kinovi_h3(CommonVideoModel::MinimaxH3Max, CommonResolution::SevenTwentyP,
    "minimax-h3-max", "768p", 78, 124, 109).await;
}

async fn exercise_kinovi_h3(
  model_id: CommonVideoModel, resolution: CommonResolution, prefix: &str, wire_resolution: &str,
  output_cost: u64, reference_cost: u64, hinted_cost: u64,
) {
  let mut harness = TestHarness::create().await;
  Arc::get_mut(&mut harness.server_state).unwrap().inference_providers.minimax_h3_kinovi_web_enabled = true;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, HAPPY_WAN_REFERENCE_AUDIO_PREFIX).await;
  let mut request = base_generate_request(model_id);
  request.duration_seconds = Some(10);
  request.resolution = Some(resolution);
  let workflow = format!("{prefix}-sg-generation");

  let mut balance = STARTING_BALANCE;
  for (model, image_count, video_count, audio_count, expected_credits) in [
    (format!("{prefix}-text-to-video"), 0, 0, 0, output_cost),
    (format!("{prefix}-image-to-video"), 2, 0, 0, output_cost),
    (format!("{prefix}-reference-to-video"), 1, 1, 1, reference_cost),
  ] {
    let prompt = format!("accept:{}", uuid_v4_like());
    request.idempotency_token = Some(uuid_v4_like());
    request.prompt = Some(prompt.clone());
    request.start_frame_image_media_token = (image_count == 2).then(|| refs[0].clone());
    request.end_frame_image_media_token = request.start_frame_image_media_token.clone();
    request.reference_image_media_tokens = (image_count == 1).then(|| vec![refs[0].clone()]);
    request.reference_video_media_tokens = (video_count == 1).then(|| vec![refs[1].clone()]);
    request.reference_audio_media_tokens = (audio_count == 1).then(|| vec![refs[2].clone()]);

    request.estimate_only = None;
    let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
      harness.media_download_fixture(),
      omni_gen_video_cost_handler(
        harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
      ),
    ).await.unwrap();
    assert_eq!(quote.cost_in_credits, Some(expected_credits));

    if video_count > 0 {
      // A 2-second UI hint can affect the estimate. The fixture is 3 seconds,
      // so only the measured price may be debited.
      request.estimate_only = Some(EstimateFields {
        total_input_video_duration_millis: Some(2_000),
        ..Default::default()
      });
      let hinted_quote = omni_gen_video_cost_handler(
        harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
      ).await.unwrap();
      assert_eq!(hinted_quote.cost_in_credits, Some(hinted_cost));
    }

    let result = harness.post_generate(&user, request.clone()).await.unwrap();
    balance -= expected_credits;
    assert_eq!(harness.wallet_balance(&user).await, balance);
    assert_eq!(
      get_inference_job_status_value(&harness.pool, &result.inference_job_token).await.unwrap(),
      Some(JobStatusPlus::Pending),
    );

    let traffic = stub_traffic().lock().unwrap();
    let task = traffic.workflows.iter().map(|payload| &payload["0"]["json"])
      .find(|task| task["apiParams"]["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    let params = &task["apiParams"];
    assert_eq!(task["businessType"], workflow);
    assert_eq!(params["model"], model);
    assert_eq!(params["resolution"], wire_resolution);
    assert_eq!(params["duration"], 10);
    for (field, count) in [("imageUrls", image_count), ("videoUrls", video_count), ("audioUrls", audio_count)] {
      assert_eq!(params[field].as_array().map_or(0, Vec::len), count);
    }
  }

  let prompt = format!("reject MiniMax H3 fixture: {}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request.clone()).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, balance);
  // Reusing the rejected job's token cannot submit, debit or refund it again.
  assert!(harness.post_generate(&user, request).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, balance);
  assert_eq!(stub_traffic().lock().unwrap().workflows.iter().filter(|payload| {
    let task = &payload["0"]["json"];
    task["businessType"] == workflow
      && task["apiParams"]["prompt"].as_str() == Some(prompt.as_str())
  }).count(), 1);
}

async fn create_kinovi_mixed_references(
  pool: &sqlx::MySqlPool,
  user_token: &tokens::tokens::users::UserToken,
  audio_prefix: &str,
) -> Vec<tokens::tokens::media_files::MediaFileToken> {
  let mut refs = Vec::new();
  for (class, file_type, mime, extension, prefix) in [
    (MediaFileClass::Image, MediaFileType::Png, "image/png", ".png", MAGI_2_REFERENCE_IMAGE_PREFIX),
    (MediaFileClass::Video, MediaFileType::Video, "video/mp4", ".mp4", "dur3000ms"),
    (MediaFileClass::Audio, MediaFileType::Audio, "audio/wav", ".wav", audio_prefix),
  ] {
    refs.push(MediaFileInsertBuilder::new()
      .creator_user(user_token)
      .creator_ip_address("127.0.0.1")
      .creator_set_visibility(Visibility::Private)
      .media_file_class(class)
      .media_file_type(file_type)
      .is_user_upload(true)
      .is_intermediate_system_file(false)
      .media_file_origin_category(MediaFileOriginCategory::Upload)
      .mime_type(mime)
      .file_size_bytes(9_600)
      .checksum_sha2(&"0".repeat(64))
      .public_bucket_directory_hash(&MediaFileBucketPath::generate_new(Some(prefix), Some(extension)))
      .insert_pool(pool)
      .await.unwrap());
  }
  refs
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn seedance_2p6_flash_is_hidden_and_rejected_before_charging_by_default() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let key = harness.create_api_key(&user).await;
  let catalog = omni_gen_video_models_handler(
    TestRequest::default().to_http_request(),
    Data::new(harness.server_state.clone()),
    Query(OmniGenVideoModelsQuery { provider: None, catalog_version: Some(6) }),
  ).await.unwrap();
  assert!(catalog.models.iter().any(|item| item.model == CommonVideoModel::Seedance2p6));
  assert!(catalog.models.iter().any(|item| item.model == CommonVideoModel::MuseVideo2));
  assert!(!catalog.models.iter().any(|item| item.model == CommonVideoModel::Seedance2p6Flash));
  assert!(!catalog.providers.iter().flat_map(|provider| &provider.models)
    .any(|item| item.model == CommonVideoModel::Seedance2p6Flash));

  let mut request = base_generate_request(CommonVideoModel::Seedance2p6Flash);
  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  let quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await;
  assert!(matches!(quote, Err(CommonWebError::NotFound)));
  assert!(matches!(harness.post_generate(&user, request.clone()).await, Err(CommonWebError::NotFound)));
  assert!(matches!(harness.post_generate_via_api_key(&key, request).await, Err(CommonWebError::NotFound)));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| entry.credits_delta >= 0));
  assert!(!stub_traffic().lock().unwrap().workflows.iter()
    .any(|payload| payload["0"]["json"]["apiParams"]["prompt"].as_str() == Some(prompt.as_str())));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn seedance_2p6_measures_reference_video_and_refunds_a_rejected_submission() {
  assert_seedance_2p6_reference_billing(
    CommonVideoModel::Seedance2p6, "seedance26-video-generation", "seedance2-6-ref-to-video", 149,
  ).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn seedance_2p6_flash_uses_its_own_reference_rate_and_kinovi_workflow() {
  assert_seedance_2p6_reference_billing(
    CommonVideoModel::Seedance2p6Flash, "seedance26-flash-video-generation", "seedance2-6-flash-ref-to-video", 100,
  ).await;
}

async fn assert_seedance_2p6_reference_billing(
  model: CommonVideoModel,
  business_type: &str,
  provider_model: &str,
  measured_cost: u64,
) {
  let mut harness = TestHarness::create().await;
  Arc::get_mut(&mut harness.server_state).unwrap().inference_providers.seedance_2p6_flash_enabled =
    model == CommonVideoModel::Seedance2p6Flash;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, HAPPY_WAN_REFERENCE_AUDIO_PREFIX).await;
  let mut request = base_generate_request(model);
  request.reference_image_media_tokens = Some(vec![refs[0].clone()]);
  request.reference_video_media_tokens = Some(vec![refs[1].clone()]);
  request.reference_audio_media_tokens = Some(vec![refs[2].clone()]);
  request.generate_audio = Some(false);

  let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
    harness.media_download_fixture(),
    omni_gen_video_cost_handler(
      harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
    ),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(measured_cost));
  assert_eq!(quote.failures_are_refunded, Some(true));

  request.estimate_only = Some(EstimateFields {
    total_input_video_duration_millis: Some(3_000),
    ..Default::default()
  });
  let hinted_quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(hinted_quote.cost_in_credits, Some(measured_cost));

  // A shorter duration supplied in the request must never lower the actual charge.
  request.estimate_only.as_mut().unwrap().total_input_video_duration_millis = Some(1_000);
  let prompt = format!("accept:{}", uuid_v4_like());
  request.prompt = Some(prompt.clone());
  let accepted = harness.post_generate(&user, request.clone()).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - measured_cost);
  assert_eq!(
    get_inference_job_status_value(&harness.pool, &accepted.inference_job_token).await.unwrap(),
    Some(JobStatusPlus::Pending),
  );
  {
    let traffic = stub_traffic().lock().unwrap();
    let task = traffic.workflows.iter().map(|payload| &payload["0"]["json"])
      .find(|task| task["apiParams"]["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(task["businessType"], business_type);
    let params = &task["apiParams"];
    assert_eq!(params["model"], provider_model);
    assert_eq!(params["duration"], "5s");
    assert_eq!(params["generate_audio"], false);
    let fixture_origin = &harness.stub_kinovi_base_url;
    for (key, extension) in [("imageUrls", ".png"), ("videoUrls", ".mp4"), ("audioUrls", ".wav")] {
      let urls = params[key].as_array().unwrap();
      assert_eq!(urls.len(), 1);
      let url = urls[0].as_str().unwrap();
      assert!(url.starts_with(fixture_origin) && url.ends_with(extension), "{url}");
    }
  }

  request.prompt = Some("reject Seedance 2.6 fixture".to_owned());
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - measured_cost);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn seedance_2p6_rejects_short_reference_media_before_charging() {
  let mut harness = TestHarness::create().await;
  Arc::get_mut(&mut harness.server_state).unwrap().inference_providers.seedance_2p6_flash_enabled = true;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let refs = create_kinovi_mixed_references(&harness.pool, &user.user_token, "dur1900ms").await;
  let short_video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 1_900).await.unwrap();

  for model in [CommonVideoModel::Seedance2p6, CommonVideoModel::Seedance2p6Flash] {
    for (video, audio, kind) in [
      (Some(short_video.clone()), None, "video"),
      (Some(refs[1].clone()), Some(refs[2].clone()), "audio"),
    ] {
      let mut request = base_generate_request(model);
      let prompt = format!("accept:{}", uuid_v4_like());
      request.prompt = Some(prompt.clone());
      request.reference_video_media_tokens = video.map(|token| vec![token]);
      request.reference_audio_media_tokens = audio.map(|token| vec![token]);

      let error = harness.post_generate(&user, request).await.err().expect("short reference should be rejected");
      assert!(matches!(error, CommonWebError::BadInputWithSimpleMessage(ref message)
        if message.contains(&format!("reference {kind} clip must be at least 2 seconds"))));
      assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
      let traffic = stub_traffic().lock().unwrap();
      assert!(traffic.workflows.iter().all(|payload| {
        payload["0"]["json"]["apiParams"]["prompt"].as_str() != Some(prompt.as_str())
      }));
    }
  }
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| entry.credits_delta >= 0));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn kling_4p0_omni_reference_quotes_and_charges_measured_duration() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 12_500)
    .await.unwrap();
  let mut request = base_generate_request(CommonVideoModel::Kling4p0);
  request.reference_video_media_tokens = Some(vec![video]);

  let quote = FIXTURE_MEDIA_DOWNLOAD.scope(
    harness.media_download_fixture(),
    omni_gen_video_cost_handler(
      harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
    ),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(280));

  request.estimate_only = Some(EstimateFields {
    total_input_video_duration_millis: Some(12_500),
    ..Default::default()
  });
  let quote = omni_gen_video_cost_handler(
    harness.authed_request(&user), Json(request.clone()), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(quote.cost_in_credits, Some(280));

  request.estimate_only.as_mut().unwrap().total_input_video_duration_millis = Some(3_000);
  let api_key = harness.create_api_key(&user).await;
  for (index, surface) in [Surface::OmniGen, Surface::OmniApi].iter().copied().enumerate() {
    let prompt = format!("accept:{}", uuid_v4_like());
    request.prompt = Some(prompt.clone());
    request.idempotency_token = Some(uuid_v4_like());
    let result = match surface {
      Surface::OmniGen => harness.post_generate(&user, request.clone()).await,
      Surface::OmniApi => harness.post_generate_via_api_key(&api_key, request.clone()).await,
    }.unwrap();
    assert!(result.success);
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 280 * (index as u64 + 1));

    let traffic = stub_traffic().lock().unwrap();
    let payload = traffic.kling_reference_requests.iter()
      .find(|payload| payload["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    let urls = payload["video_urls"].as_array().unwrap();
    assert_eq!(urls.len(), 1);
    let reference_url = urls[0].as_str().unwrap();
    let fixture_origin = harness.server_state.maybe_media_cdn_override_url.as_deref().unwrap();
    let fixture_path = reference_url.strip_prefix(fixture_origin).unwrap();
    assert!(fixture_path.contains("dur12500ms"), "{fixture_path}");
    assert_eq!(payload["duration"], 5);
    assert_eq!(payload["resolution"], "1080p");
  }

  let balance = harness.wallet_balance(&user).await;
  request.prompt = Some("reject Kling reference fixture".to_owned());
  request.idempotency_token = Some(uuid_v4_like());
  assert!(harness.post_generate(&user, request).await.is_err());
  assert_eq!(harness.wallet_balance(&user).await, balance);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn kling_4p0_rejects_short_reference_videos_before_charging() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 2_500)
    .await.unwrap();
  let mut request = base_generate_request(CommonVideoModel::Kling4p0);
  request.reference_video_media_tokens = Some(vec![video]);

  let result = harness.post_generate(&user, request).await;
  assert!(matches!(
    result,
    Err(CommonWebError::BadInputWithSimpleMessage(message))
      if message.contains("each clip must be 3 to 30 seconds")
  ));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn happy_wan_over_limit_reference_video_is_rejected_before_charging() {
  let mut harness = TestHarness::create().await;
  enable_happy_wan(&mut harness);
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let video = create_probeable_test_video_media_file(&harness.pool, &user.user_token, 46_000)
    .await.unwrap();
  let mut request = base_generate_request(CommonVideoModel::HappyWan1p0);
  request.reference_video_media_tokens = Some(vec![video]);

  let error = harness.post_generate(&user, request).await.err().expect("over-limit reference must be rejected");
  assert!(matches!(
    error,
    CommonWebError::BadInputWithSimpleMessage(message)
      if message.contains("reference videos must total at most 45 seconds")
  ));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| entry.credits_delta >= 0));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_nano_banana_2p1_omni_api() {
  exercise_billing(ProviderRoute::NanoBanana(CommonImageModel::NanoBanana2p1), Surface::OmniApi, 5).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_nano_banana_3_omni_gen() {
  exercise_billing(ProviderRoute::NanoBanana(CommonImageModel::NanoBanana3), Surface::OmniGen, 15).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn quotes_happy_wan_when_enabled_and_nano_banana_through_fal() {
  let mut harness = TestHarness::create().await;
  let happy_wan = base_generate_request(CommonVideoModel::HappyWan1p0);
  let video_quote = omni_gen_video_cost_handler(
    TestRequest::default().to_http_request(), Json(happy_wan.clone()), Some(Data::new(harness.server_state.clone())),
  ).await;
  assert!(matches!(video_quote, Err(CommonWebError::NotFound)));

  enable_happy_wan(&mut harness);
  let video_quote = omni_gen_video_cost_handler(
    TestRequest::default().to_http_request(), Json(happy_wan), Some(Data::new(harness.server_state.clone())),
  ).await.unwrap();
  assert_eq!(video_quote.cost_in_credits, Some(44));

  for (model, four_k_credits) in [(CommonImageModel::NanoBanana2p1, 16), (CommonImageModel::NanoBanana3, 15)] {
    for (resolution, credits) in [(CommonResolution::OneK, 5), (CommonResolution::TwoK, 7), (CommonResolution::FourK, four_k_credits)] {
      let image = serde_json::from_value(serde_json::json!({"model": model, "resolution": resolution})).unwrap();
      let quote = omni_gen_image_cost_handler(
        TestRequest::default().to_http_request(), Json(image),
      ).await.unwrap();
      assert_eq!(quote.cost_in_credits, Some(credits));
    }
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn muse_image_2_quote_and_charge_match_for_text_and_reference_edits() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let reference = MediaFileInsertBuilder::new()
    .creator_user(&user.user_token)
    .creator_ip_address("127.0.0.1")
    .creator_set_visibility(Visibility::Private)
    .media_file_class(MediaFileClass::Image)
    .media_file_type(MediaFileType::Png)
    .media_file_origin_category(MediaFileOriginCategory::Upload)
    .is_user_upload(true)
    .is_intermediate_system_file(false)
    .mime_type("image/png")
    .file_size_bytes(9_600)
    .checksum_sha2(&"0".repeat(64))
    .public_bucket_directory_hash(&MediaFileBucketPath::generate_new(None, Some(".png")))
    .insert_pool(&harness.pool).await.unwrap();

  for (index, media_tokens) in [Vec::new(), vec![reference]].into_iter().enumerate() {
    let request_id = uuid_v4_like();
    let request: OmniGenImageCostAndGenerateRequest = serde_json::from_value(serde_json::json!({
      "model": "muse_image_2",
      "idempotency_token": uuid_v4_like(),
      "prompt": format!("accept:{request_id}"),
      "image_batch_count": 2,
      "image_media_tokens": media_tokens,
    })).unwrap();
    let quote = omni_gen_image_cost_handler(
      TestRequest::default().to_http_request(), Json(request.clone()),
    ).await.unwrap();
    assert_eq!(quote.cost_in_credits, Some(4));

    let response = omni_gen_image_generate_handler(
      harness.authed_request(&user), Json(request), Data::new(harness.server_state.clone()),
    ).await.unwrap();
    let row = get_inference_job_by_fal_id(&request_id, &harness.pool).await.unwrap().unwrap();
    assert_eq!(row.job_token, response.inference_job_token);
    assert_eq!(row.status, JobStatusPlus::Pending);
    assert!(row.maybe_wallet_ledger_entry_token.is_some());
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 4 * (index as u64 + 1));
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn shared_image_registration_preserves_fal_and_kinovi_pending_jobs() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let responses = [
    GenerateImageResponse::Fal(FalImageResponsePayload {
      request_id: Some(uuid_v4_like()),
      gateway_request_id: None,
      maybe_status_url: None,
      maybe_response_url: None,
      maybe_outbound_request: None,
    }),
    GenerateImageResponse::KinoviWeb(KinoviWebImageResponsePayload {
      order_id: uuid_v4_like(),
      task_id: uuid_v4_like(),
      maybe_order_ids: Some(vec![uuid_v4_like()]),
      maybe_task_ids: None,
    }),
  ];

  for response in responses {
    let mut transaction = harness.pool.begin().await.unwrap();
    let pipeline = ImagePipelineResult {
      apriori_job_token: InferenceJobToken::generate(),
      response,
      maybe_wallet_ledger_entry_token: None,
    };
    let job_token = insert_image_generation_job(&pipeline, KinoviAccount::Volcengine, SharedJobArgs {
      apriori_job_token: &pipeline.apriori_job_token,
      idempotency_token: &uuid_v4_like(),
      user_token: &user.user_token,
      maybe_avt_token: None,
      maybe_prompt_token: None,
      maybe_debug_log_event_token: None,
      maybe_model_type: None,
      maybe_platform_type: None,
      ip_address: "127.0.0.1",
      transaction: &mut transaction,
    }).await.unwrap();
    transaction.commit().await.unwrap();
    assert_eq!(job_token, pipeline.apriori_job_token);
    assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  }
}

#[derive(Clone, Copy)]
enum Surface {
  OmniGen,
  OmniApi,
}

enum ProviderRoute {
  HappyWan,
  MuseVideo2,
  PixVerseV7,
  NanoBanana(CommonImageModel),
}

async fn exercise_billing(route: ProviderRoute, surface: Surface, cost: u64) {
  let mut harness = TestHarness::create().await;
  enable_happy_wan(&mut harness);
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let api_key = harness.create_api_key(&user).await;

  let rejection = generate(&route, surface, &harness, &user, &api_key, "reject").await;
  assert_eq!(rejection.unwrap_err().status_code().as_u16(), 500);
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  let ledger = harness.ledger_entries(&user).await;
  let rejected_debit = ledger.iter().find(|entry| entry.credits_delta < 0).unwrap();
  assert!(rejected_debit.is_refunded);
  assert!(!has_recovery(&harness, rejected_debit.maybe_entity_ref.as_deref().unwrap()).await);

  let external_id = uuid_v4_like();
  let prompt = format!("accept:{external_id}");
  let registered_job = generate(&route, surface, &harness, &user, &api_key, &prompt).await.expect("register accepted job");
  let balance_after_success = harness.wallet_balance(&user).await;
  assert_eq!(balance_after_success, STARTING_BALANCE - cost);
  assert!(!has_recovery(&harness, registered_job.as_str()).await);

  // The provider accepts the request again. The duplicate external ID makes the real job INSERT fail.
  let failed_registration = generate(&route, surface, &harness, &user, &api_key, &prompt).await;
  assert_eq!(failed_registration.unwrap_err().status_code().as_u16(), 500);
  let balance_after_failure = harness.wallet_balance(&user).await;
  assert_eq!(balance_after_failure, balance_after_success - cost);
  let ledger = harness.ledger_entries(&user).await;
  let failed_job = ledger.iter().rev().find(|entry| entry.credits_delta < 0)
    .unwrap().maybe_entity_ref.as_deref().unwrap();
  assert_ne!(failed_job, registered_job.as_str());
  assert!(has_recovery(&harness, failed_job).await);
  assert!(!due_charges(&harness).await.iter().any(|entry| entry.job_token.as_str() == failed_job));

  sqlx::query("UPDATE generation_charge_recovery SET recover_after = UTC_TIMESTAMP(6) WHERE job_token = ?")
    .bind(failed_job).execute(&harness.pool).await.unwrap();
  let charge = due_charges(&harness).await.into_iter()
    .find(|entry| entry.job_token.as_str() == failed_job).expect("find expired recovery record");

  let mut transaction = harness.pool.begin().await.unwrap();
  assert!(refund_unregistered_generation_charge(&charge, &mut transaction).await.unwrap());
  transaction.rollback().await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, balance_after_failure);
  assert!(has_recovery(&harness, failed_job).await);

  let (first, second) = tokio::join!(refund(&harness, &charge), refund(&harness, &charge));
  assert_ne!(first, second);
  assert_eq!(harness.wallet_balance(&user).await, balance_after_success);
  assert!(!has_recovery(&harness, failed_job).await);
  let mut transaction = harness.pool.begin().await.unwrap();
  assert!(require_charge_for_job_registration(&charge.job_token, &charge.ledger_entry_token, &mut transaction)
    .await.is_err());
  transaction.rollback().await.unwrap();

  let fal_app = match route {
    ProviderRoute::NanoBanana(CommonImageModel::NanoBanana2p1) => Some("google/nano-banana-2.1"),
    ProviderRoute::NanoBanana(CommonImageModel::NanoBanana3) => Some("google/nano-banana-3"),
    ProviderRoute::MuseVideo2 => Some("meta/muse-video-2"),
    ProviderRoute::PixVerseV7 => Some("pixverse/v7"),
    _ => None,
  };
  if let Some(app) = fal_app {
    exercise_fal_failure(&harness, &user, app, &external_id, &registered_job, cost).await;
  }
}

async fn exercise_fal_failure(
  harness: &TestHarness,
  user: &TestUser,
  app: &str,
  external_id: &str,
  job_token: &InferenceJobToken,
  cost: u64,
) {
  let job = get_inference_job_by_fal_id(external_id, &harness.pool).await.unwrap().unwrap();
  let debit = job.maybe_wallet_ledger_entry_token.expect("Fal job references its wallet debit");
  let url = format!("https://queue.fal.run/{app}/requests/{external_id}/status");
  let error = ErrorData {
    message: Some(format!("Generation failed! {}", "é".repeat(300))),
    error_type: None,
  };

  let status = |status, reported_failure, request_id: &str| PollJobStatusResponse {
    status,
    reported_failure,
    request_id: Some(request_id.to_owned()),
    response_url: None,
    maybe_queue_position: None,
    maybe_inference_time: None,
    raw_body: String::new(),
  };

  let check_in_progress = handle_failed_fal_webhook_with_status(
    &harness.server_state, external_id, &error, None, "{}",
    async |_| Ok(status(FalJobStatus::InProgress, false, external_id)),
  ).await;
  assert!(check_in_progress.is_err());

  let wrong_request_id = uuid_v4_like();
  let check_wrong_request = handle_failed_fal_webhook_with_status(
    &harness.server_state, external_id, &error, None, "{}",
    async |_| Ok(status(FalJobStatus::Completed, true, &wrong_request_id)),
  ).await;
  assert!(check_wrong_request.is_err());

  handle_failed_fal_webhook_with_status(
    &harness.server_state, external_id, &error, None, "{}",
    async |_| Ok(status(FalJobStatus::Completed, false, external_id)),
  ).await.unwrap();
  assert_eq!(harness.wallet_balance(user).await, STARTING_BALANCE - cost);
  assert_eq!(get_inference_job_status_value(&harness.pool, job_token).await.unwrap(), Some(JobStatusPlus::Pending));

  let barrier = Barrier::new(2);
  let provider_failed = async |status_url: &str| {
    assert_eq!(status_url, url);
    barrier.wait().await;
    Ok(status(FalJobStatus::Completed, true, external_id))
  };
  let callback = handle_failed_fal_webhook_with_status(
    &harness.server_state, external_id, &error, None, "{}", provider_failed,
  );
  let duplicate = async {
    if app == "meta/muse-video-2" {
      let candidate = StalledMuseVideoJob {
        id: 0,
        job_token: job_token.clone(),
        request_id: external_id.to_string(),
      };
      reconcile_job_with_provider(&harness.server_state, &candidate, provider_failed,
        async |_| panic!("failed jobs have no video to fetch"),
      ).await
    } else {
      handle_failed_fal_webhook_with_status(
        &harness.server_state, external_id, &error, None, "{}", provider_failed,
      ).await.map(|_| ())
    }
  };
  let (first, duplicate) = tokio::join!(callback, duplicate);
  first.unwrap();
  duplicate.unwrap();
  handle_failed_fal_webhook_with_status(
    &harness.server_state, external_id, &error, None, "{}",
    async |_| panic!("a settled job skips the fal status lookup"),
  ).await.unwrap();
  assert_eq!(harness.wallet_balance(user).await, STARTING_BALANCE);
  assert_eq!(get_inference_job_status_value(&harness.pool, job_token).await.unwrap(), Some(JobStatusPlus::CompleteFailure));

  let ledger = harness.ledger_entries(user).await;
  let original = ledger.iter().find(|entry| entry.maybe_entity_ref.as_deref() == Some(job_token.as_str())).unwrap();
  assert!(original.is_refunded);
  assert_eq!(ledger.iter().filter(|entry| entry.maybe_entity_ref.as_deref() == Some(debit.as_str())).count(), 1);
}

fn enable_happy_wan(harness: &mut TestHarness) {
  Arc::get_mut(&mut harness.server_state).unwrap().inference_providers.happy_wan_enabled = true;
}

async fn generate(
  route: &ProviderRoute,
  surface: Surface,
  harness: &TestHarness,
  user: &TestUser,
  api_key: &ArtcraftApiKey,
  prompt: &str,
) -> Result<InferenceJobToken, CommonWebError> {
  match route {
    ProviderRoute::HappyWan | ProviderRoute::MuseVideo2 | ProviderRoute::PixVerseV7 => {
      let model = match route {
        ProviderRoute::MuseVideo2 => CommonVideoModel::MuseVideo2,
        ProviderRoute::PixVerseV7 => CommonVideoModel::PixVerseV7,
        _ => CommonVideoModel::HappyWan1p0,
      };
      let mut request = base_generate_request(model);
      request.prompt = Some(prompt.to_string());
      match surface {
        Surface::OmniGen => harness.post_generate(user, request).await,
        Surface::OmniApi => harness.post_generate_via_api_key(api_key, request).await,
      }.map(|result| result.inference_job_token)
    }
    ProviderRoute::NanoBanana(model) => {
      let uri = match surface {
        Surface::OmniGen => "/v1/omni_gen/generate/image",
        Surface::OmniApi => "/v1/omni_api/generate/image",
      };
      let http_request = TestRequest::post().uri(uri)
        .insert_header(("Authorization", format!("Bearer {}", api_key.as_str_be_careful())))
        .peer_addr("127.0.0.1:9999".parse().unwrap()).to_http_request();
      let resolution = match model {
        CommonImageModel::NanoBanana3 => CommonResolution::FourK,
        _ => CommonResolution::OneK,
      };
      let request = serde_json::json!({
        "idempotency_token": uuid_v4_like(),
        "model": model,
        "prompt": prompt,
        "resolution": resolution,
      });
      let state = Data::new(harness.server_state.clone());
      match surface {
        Surface::OmniGen => omni_gen_image_generate_handler(http_request, Json(serde_json::from_value(request).unwrap()), state).await,
        Surface::OmniApi => omni_api_image_generate_handler(http_request, Json(serde_json::from_value(request).unwrap()), state).await,
      }.map(|result| result.into_inner().inference_job_token)
    }
  }
}

async fn has_recovery(harness: &TestHarness, job_token: &str) -> bool {
  sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM generation_charge_recovery WHERE job_token = ?")
    .bind(job_token).fetch_one(&harness.pool).await.unwrap() != 0
}

async fn due_charges(harness: &TestHarness) -> Vec<GenerationChargeRecovery> {
  list_due_generation_charges(ListDueGenerationChargesArgs { mysql_executor: &harness.pool }).await.unwrap()
}

async fn refund(harness: &TestHarness, charge: &GenerationChargeRecovery) -> bool {
  let mut transaction = harness.pool.begin().await.unwrap();
  let issued = refund_unregistered_generation_charge(charge, &mut transaction).await.unwrap();
  transaction.commit().await.unwrap();
  issued
}
