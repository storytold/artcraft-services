use std::sync::Arc;
use std::time::Duration;

use actix_web::test::TestRequest;
use actix_web::web::{Bytes, Data, Json};
use actix_web::ResponseError;
use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{
  EstimateFields, HappyWanOperation,
};
use artcraft_api_keys::ArtcraftApiKey;
use artcraft_router::generate::generate_image::generate_image_response::{
  FalImageResponsePayload, GenerateImageResponse, KinoviWebImageResponsePayload,
};
use base64::prelude::*;
use bucket_paths::legacy::typified_paths::public::media_files::bucket_file_path::MediaFileBucketPath;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::by_table::media_files::media_file_origin_category::MediaFileOriginCategory;
use enums::by_table::media_files::media_file_type::MediaFileType;
use enums::by_table::wallet_ledger_entries::wallet_ledger_entry_type::WalletLedgerEntryType;
use enums::common::generation::common_image_model::CommonImageModel;
use enums::common::generation::common_model_type::CommonModelType;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;
use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;
use enums::common::job_status_plus::JobStatusPlus;
use enums::common::visibility::Visibility;
use fal_client::webhook_payload::hydrate_webhook_contents::hydrate_webhook_contents;
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::{ErrorData, HydratedWebhookContents};
use fal_client::webhook_payload::parse_raw_webhook_payload::parse_raw_webhook_payload;
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::get_inference_job_by_fal_id;
use mysql_queries::queries::generic_inference::job::list_media_files_by_source_job::{list_media_files_by_source_job, ListMediaFilesBySourceJobArgs};
use mysql_queries::queries::generic_inference::job::select_inference_job_status_for_update::select_inference_job_status_for_update;
use mysql_queries::queries::generic_inference::web::get_inference_job_status_value::get_inference_job_status_value;
use mysql_queries::queries::media_files::create::insert_builder::media_file_insert_builder::MediaFileInsertBuilder;
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::{
  list_due_generation_charges, GenerationChargeRecovery, ListDueGenerationChargesArgs,
};
use mysql_queries::queries::wallets::refill_monthly_credits_balance_on_wallet::refill_monthly_credits_balance_on_wallet;
use mysql_queries::queries::wallets::refund::refund_unregistered_generation_charge::refund_unregistered_generation_charge;
use mysql_queries::queries::wallets::refund::try_to_refund_ledger_entry::try_to_refund_ledger_entry;
use mysql_testing::fixtures::inference_jobs::{reject_job_failure_update, remove_job_failure_rejection};
use mysql_testing::fixtures::media_files::create_probeable_test_video_media_file;
use mysql_testing::fixtures::users::TestUser;
use mysql_testing::fixtures::wallets::{artcraft_wallet_balance, fund_wallet_banked, WalletBalance};
use tokio::sync::Barrier;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::billing::wallets::attempt_wallet_deduction::attempt_wallet_deduction_else_common_web_error;
use crate::billing::wallets::recover_generation_charge::require_charge_for_job_registration;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_api::generate::image::omni_api_image_generate_handler::omni_api_image_generate_handler;
use crate::http_server::endpoints::omni_gen::cost::image::omni_gen_image_cost_handler::omni_gen_image_cost_handler;
use crate::http_server::endpoints::omni_gen::cost::video::omni_gen_video_cost_handler::omni_gen_video_cost_handler;
use crate::http_server::endpoints::omni_gen::generate::image::insert_db_job::insert_image_generation_job::insert_image_generation_job;
use crate::http_server::endpoints::omni_gen::generate::image::insert_db_job::shared_job_args::SharedJobArgs;
use crate::http_server::endpoints::omni_gen::generate::image::omni_gen_image_generate_handler::omni_gen_image_generate_handler;
use crate::http_server::endpoints::omni_gen::generate::image::pipeline_result::ImagePipelineResult;
use crate::http_server::endpoints::omni_gen::generate::insert_fal_job::{insert_fal_job, FalCategory, InsertFalJobArgs};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::shared_job_args::SharedJobArgs as VideoSharedJobArgs;
use crate::http_server::endpoints::omni_gen::shared_utils::kinovi_account::KinoviAccount;

use crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::fal_webhook_handler;
use crate::http_server::endpoints::webhooks::fal::{finish_fal_job_success, handle_failed_fal_webhook, handle_successful_fal_webhook};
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
async fn recoverable_provider_billing_muse_video_2() {
  exercise_billing(ProviderRoute::MuseVideo2, Surface::OmniGen, 46).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_fal_rejects_unsigned_and_late_failures() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let api_key = harness.create_api_key(&user).await;
  let external_id = uuid_v4_like();
  let job = generate(&ProviderRoute::MuseVideo2, Surface::OmniGen, &harness, &user, &api_key, &format!("accept:{external_id}")).await.unwrap();
  let body = serde_json::json!({
    "status": "ERROR",
    "request_id": external_id,
    "gateway_request_id": external_id,
  }).to_string();

  let now = chrono::Utc::now().timestamp();
  let invalid_requests = [
    TestRequest::post().to_http_request(),
    TestRequest::post()
      .insert_header(("x-fal-webhook-request-id", external_id.as_str()))
      .insert_header(("x-fal-webhook-user-id", "test-fal-account"))
      .insert_header(("x-fal-webhook-timestamp", now.to_string()))
      .insert_header(("x-fal-webhook-signature", "bad-signature"))
      .to_http_request(),
    TestRequest::post()
      .insert_header(("x-fal-webhook-request-id", external_id.as_str()))
      .insert_header(("x-fal-webhook-user-id", "test-fal-account"))
      .insert_header(("x-fal-webhook-timestamp", (now - 3600).to_string()))
      .insert_header(("x-fal-webhook-signature", "11".repeat(64)))
      .to_http_request(),
  ];
  for request in invalid_requests {
    let rejection = fal_webhook_handler(
      request, Bytes::from(body.clone()), Data::new(harness.server_state.clone()),
    ).await.err().expect("invalid callback must be rejected");
    assert_eq!(rejection.status_code().as_u16(), 401);
    assert_eq!(get_inference_job_status_value(&harness.pool, &job).await.unwrap(), Some(JobStatusPlus::Pending));
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
  }

  let prepared = [prepared_fal_video_fixture(&job, &user)];
  let mut connection = harness.pool.acquire().await.unwrap();
  assert!(finish_fal_job_success(&mut connection, &job, &prepared, None).await.unwrap().is_some());
  drop(connection);
  deliver_duplicate_failures(&harness, &external_id).await;
  assert_eq!(get_inference_job_status_value(&harness.pool, &job).await.unwrap(), Some(JobStatusPlus::CompleteSuccess));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 46);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn recoverable_provider_billing_fal_finds_legacy_debit_by_job_token() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let debit = debit_for_test_job(&harness, &user, &job_token, 132).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::HappyWanPrime, None).await;
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 132);
  deliver_duplicate_failures(&harness, &external_id).await;
  assert_fal_refund(&harness, &user, &job_token, &debit).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_failure_refunds_the_exact_charge_across_categories_and_credit_types() {
  let harness = TestHarness::create().await;
  let cost = 45;
  let cases = [
    (FalCategory::ImageGeneration, CommonModelType::Flux3p1Image, 0, WalletLedgerEntryType::DeductBanked),
    (FalCategory::VideoGeneration, CommonModelType::HappyWanPrime, 30, WalletLedgerEntryType::DeductMixed),
    (FalCategory::AudioGeneration, CommonModelType::SeedAudio1p5, 60, WalletLedgerEntryType::DeductMonthly),
    (FalCategory::ObjectGeneration, CommonModelType::Hunyuan3d3, 20, WalletLedgerEntryType::DeductMixed),
    (FalCategory::ObjectGeneration, CommonModelType::TripoSplat, 0, WalletLedgerEntryType::DeductBanked),
  ];
  for (category, model, monthly_credits, debit_type) in cases {
    let user = harness.create_funded_user(STARTING_BALANCE).await;
    if monthly_credits > 0 {
      let wallet = fund_wallet_banked(&harness.pool, &user.user_token, 0).await.unwrap();
      let mut transaction = harness.pool.begin().await.unwrap();
      refill_monthly_credits_balance_on_wallet(&wallet, monthly_credits, None, &mut transaction).await.unwrap();
      transaction.commit().await.unwrap();
    }
    let job_token = InferenceJobToken::generate();
    let external_id = uuid_v4_like();
    let debit = debit_for_test_job(&harness, &user, &job_token, cost).await;
    register_test_fal_job(&harness, &user, &job_token, &external_id, category, model, Some(&debit)).await;
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE + monthly_credits - cost);

    deliver_duplicate_failures(&harness, &external_id).await;
    assert_eq!(artcraft_wallet_balance(&harness.pool, &user.user_token).await.unwrap(), Some(WalletBalance {
      banked_credits: STARTING_BALANCE + monthly_credits.min(cost),
      monthly_credits: monthly_credits.saturating_sub(cost),
    }));
    assert_fal_refund_ledger(&harness, &user, &job_token, &debit, Some(debit_type)).await;
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_failure_and_manual_refund_race_credit_the_wallet_once() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let debit = debit_for_test_job(&harness, &user, &job_token, 50).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::MuseVideo2, Some(&debit)).await;

  let barrier = Barrier::new(2);
  tokio::join!(
    async {
      let mut transaction = harness.pool.begin().await.unwrap();
      barrier.wait().await;
      try_to_refund_ledger_entry(&debit, &mut transaction).await.unwrap();
      transaction.commit().await.unwrap();
    },
    async {
      barrier.wait().await;
      deliver_duplicate_failures(&harness, &external_id).await;
    },
  );
  assert_fal_refund(&harness, &user, &job_token, &debit).await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_success_and_failure_race_choose_one_result_and_one_billing_outcome() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let debit = debit_for_test_job(&harness, &user, &job_token, 50).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::MuseVideo2, Some(&debit)).await;
  let prepared = [prepared_fal_video_fixture(&job_token, &user), prepared_fal_video_fixture(&job_token, &user)];
  let mut connection = harness.pool.acquire().await.unwrap();
  let barrier = Barrier::new(2);
  let (success, ()) = tokio::join!(
    async {
      barrier.wait().await;
      finish_fal_job_success(&mut connection, &job_token, &prepared, None).await.unwrap()
    },
    async {
      barrier.wait().await;
      deliver_duplicate_failures(&harness, &external_id).await;
    },
  );
  assert!(finish_fal_job_success(&mut connection, &job_token, &prepared, None).await.unwrap().is_none());
  drop(connection);

  if let Some(published) = success {
    assert_eq!(published.len(), 2);
    assert_eq!(count_published_fal_outputs(&harness, &user, &job_token).await, 2);
    assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::CompleteSuccess));
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 50);
    assert!(harness.ledger_entries(&user).await.iter().all(|entry| {
      !entry.is_refunded && entry.maybe_entity_ref.as_deref() != Some(debit.as_str())
    }));
  } else {
    assert_eq!(count_published_fal_outputs(&harness, &user, &job_token).await, 0);
    assert_fal_refund(&harness, &user, &job_token, &debit).await;
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_success_does_not_publish_any_media_when_a_batch_insert_fails() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let debit = debit_for_test_job(&harness, &user, &job_token, 50).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::MuseVideo2, Some(&debit)).await;
  let invalid_batch = [prepared_fal_video_fixture(&job_token, &user), MediaFileInsertBuilder::new()];
  let mut connection = harness.pool.acquire().await.unwrap();
  assert!(finish_fal_job_success(&mut connection, &job_token, &invalid_batch, None).await.is_err());
  drop(connection);
  assert_eq!(count_published_fal_outputs(&harness, &user, &job_token).await, 0);
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 50);

  deliver_duplicate_failures(&harness, &external_id).await;
  assert_fal_refund(&harness, &user, &job_token, &debit).await;
  let late_batch = [prepared_fal_video_fixture(&job_token, &user)];
  let mut connection = harness.pool.acquire().await.unwrap();
  assert!(finish_fal_job_success(&mut connection, &job_token, &late_batch, None).await.unwrap().is_none());

  // The caller still holds its connection while another delivery locks the job.
  let mut retry_transaction = harness.pool.begin().await.unwrap();
  let status = tokio::time::timeout(
    Duration::from_secs(5),
    select_inference_job_status_for_update(&mut *retry_transaction, &job_token),
  ).await.expect("late success must release the row lock before returning").unwrap();
  assert_eq!(status, Some(JobStatusPlus::CompleteFailure));
  retry_transaction.rollback().await.unwrap();
  drop(connection);
  assert_eq!(count_published_fal_outputs(&harness, &user, &job_token).await, 0);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_image_and_audio_success_publish_once_and_keep_the_charge() {
  let harness = TestHarness::create().await;
  let png = Bytes::from(BASE64_STANDARD.decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNoYGAAAAGEAIH5/mWIAAAAAElFTkSuQmCC",
  ).unwrap());
  let wav = Bytes::from_static(include_bytes!(concat!(env!("CARGO_MANIFEST_DIR"), "/../../../../test_data/audio/wav/smrpg_correct.wav")));
  let image = serde_json::json!({"url": "https://fal-fixture.invalid/one.png", "content_type": "image/png"});
  let cases = [
    (FalCategory::ImageGeneration, CommonModelType::Flux3p1Image, serde_json::json!({"image": image.clone()}), png.clone(), 1),
    (FalCategory::ImageGeneration, CommonModelType::Flux3p1Image, serde_json::json!({
      "images": [image, {"url": "https://fal-fixture.invalid/two.png", "content_type": "image/png"}]
    }), png, 2),
    (FalCategory::AudioGeneration, CommonModelType::SeedAudio1p0, serde_json::json!({
      "audio": {"url": "https://fal-fixture.invalid/audio.wav", "content_type": "audio/wav"}
    }), wav, 1),
  ];

  for (category, model, payload, fixture, expected_count) in cases {
    let user = harness.create_funded_user(STARTING_BALANCE).await;
    let job_token = InferenceJobToken::generate();
    let external_id = uuid_v4_like();
    let debit = debit_for_test_job(&harness, &user, &job_token, 50).await;
    register_test_fal_job(&harness, &user, &job_token, &external_id, category, model, Some(&debit)).await;
    let body = serde_json::json!({
      "status": "OK",
      "request_id": external_id,
      "gateway_request_id": external_id,
      "payload": payload,
    }).to_string();
    let HydratedWebhookContents::Success(success) = hydrate_webhook_contents(&parse_raw_webhook_payload(&body).unwrap()) else {
      panic!("valid fal payload must parse as a success");
    };
    let mut connection = harness.pool.acquire().await.unwrap();
    FIXTURE_MEDIA_DOWNLOAD.scope(
      Box::new(move |url| url.starts_with("https://fal-fixture.invalid/").then(|| fixture.clone())),
      handle_successful_fal_webhook(&harness.server_state, &mut connection, &external_id, &success, &body, &harness.server_state.pager),
    ).await.unwrap();
    // The replay must exit before attempting another download.
    handle_successful_fal_webhook(&harness.server_state, &mut connection, &external_id, &success, &body, &harness.server_state.pager).await.unwrap();
    drop(connection);

    deliver_duplicate_failures(&harness, &external_id).await;
    assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::CompleteSuccess));
    assert_eq!(count_published_fal_outputs(&harness, &user, &job_token).await, expected_count);
    assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 50);
  }
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn unbilled_legacy_fal_job_cannot_refund_another_users_debit() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let other_user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let other_debit = debit_for_test_job(&harness, &other_user, &job_token, 50).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::HappyWanPrime, None).await;

  deliver_duplicate_failures(&harness, &external_id).await;
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::CompleteFailure));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE);
  assert_eq!(harness.wallet_balance(&other_user).await, STARTING_BALANCE - 50);
  assert!(harness.ledger_entries(&other_user).await.iter().all(|entry| {
    !entry.is_refunded && entry.maybe_entity_ref.as_deref() != Some(other_debit.as_str())
  }));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn ambiguous_legacy_fal_debits_leave_the_job_and_wallet_untouched() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  debit_for_test_job(&harness, &user, &job_token, 50).await;
  debit_for_test_job(&harness, &user, &job_token, 70).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::HappyWanPrime, None).await;

  let error = ErrorData { message: Some("Fal failed".to_owned()), error_type: None };
  let result = handle_failed_fal_webhook(&harness.server_state, &external_id, &error, None, "{}").await;
  assert_eq!(result.err().expect("ambiguous debit must be rejected").status_code().as_u16(), 500);
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 120);
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| !entry.is_refunded));
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn fal_refund_rolls_back_on_failed_job_update_and_retry_settles_once() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;
  let job_token = InferenceJobToken::generate();
  let external_id = uuid_v4_like();
  let debit = debit_for_test_job(&harness, &user, &job_token, 50).await;
  register_test_fal_job(&harness, &user, &job_token, &external_id, FalCategory::VideoGeneration, CommonModelType::MuseVideo2, Some(&debit)).await;

  // Reject the status write after the wallet helper has applied the refund in the transaction.
  let trigger = reject_job_failure_update(&harness.pool, &job_token).await.unwrap();
  let error = ErrorData { message: Some("Fal failed".to_owned()), error_type: None };
  let result = handle_failed_fal_webhook(&harness.server_state, &external_id, &error, None, "{}").await;
  remove_job_failure_rejection(&harness.pool, &trigger).await.unwrap();
  let error = result.err().expect("the status write must fail");
  assert_eq!(error.status_code().as_u16(), 500);
  assert!(error.clone_cause_arc().unwrap().to_string().contains("fixture rejected job failure update"));
  assert_eq!(get_inference_job_status_value(&harness.pool, &job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 50);
  assert!(harness.ledger_entries(&user).await.iter().all(|entry| {
    !entry.is_refunded && entry.maybe_entity_ref.as_deref() != Some(debit.as_str())
  }));

  deliver_duplicate_failures(&harness, &external_id).await;
  assert_fal_refund(&harness, &user, &job_token, &debit).await;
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
  let generated = harness.post_generate_via_api_key(&api_key, request).await.unwrap();
  assert_eq!(harness.wallet_balance(&user).await, STARTING_BALANCE - 132);
  {
    let traffic = stub_traffic().lock().unwrap();
    let params = traffic.happy_wan_prime_requests.iter()
      .find(|params| params["prompt"].as_str() == Some(prompt.as_str())).unwrap();
    assert_eq!(params["resolution"], "720p");
    let references = params["reference_video_urls"].as_array().unwrap();
    assert_eq!(references.len(), 1);
    assert!(references[0].as_str().unwrap().contains("dur5250ms"));
  }

  let external_id = prompt.strip_prefix("accept:").unwrap();
  exercise_fal_failure(&harness, &user, external_id, &generated.inference_job_token, 132).await;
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
async fn magi_2_web_omni_sends_mixed_references_and_recovers_rejected_charges() {
  let harness = TestHarness::create().await;
  let user = harness.create_funded_user(STARTING_BALANCE).await;

  let mut refs = Vec::new();
  for (class, file_type, mime, extension, prefix) in [
    (MediaFileClass::Image, MediaFileType::Png, "image/png", ".png", MAGI_2_REFERENCE_IMAGE_PREFIX),
    (MediaFileClass::Video, MediaFileType::Video, "video/mp4", ".mp4", "dur3000ms"),
    (MediaFileClass::Audio, MediaFileType::Audio, "audio/wav", ".wav", HAPPY_WAN_REFERENCE_AUDIO_PREFIX),
  ] {
    refs.push(MediaFileInsertBuilder::new()
      .creator_user(&user.user_token)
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
      .insert_pool(&harness.pool)
      .await.unwrap());
  }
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

  if matches!(route, ProviderRoute::MuseVideo2 | ProviderRoute::NanoBanana(_)) {
    exercise_fal_failure(&harness, &user, &external_id, &registered_job, cost).await;
  }
}

async fn exercise_fal_failure(
  harness: &TestHarness,
  user: &TestUser,
  external_id: &str,
  job_token: &InferenceJobToken,
  cost: u64,
) {
  let job = get_inference_job_by_fal_id(external_id, &harness.pool).await.unwrap().unwrap();
  let debit = job.maybe_wallet_ledger_entry_token.expect("Fal job references its wallet debit");
  assert_eq!(harness.wallet_balance(user).await, STARTING_BALANCE - cost);
  assert_eq!(get_inference_job_status_value(&harness.pool, job_token).await.unwrap(), Some(JobStatusPlus::Pending));
  deliver_duplicate_failures(harness, external_id).await;
  assert_fal_refund(harness, user, job_token, &debit).await;
}

async fn assert_fal_refund(
  harness: &TestHarness,
  user: &TestUser,
  job_token: &InferenceJobToken,
  debit: &WalletLedgerEntryToken,
) {
  assert_eq!(harness.wallet_balance(user).await, STARTING_BALANCE);
  assert_fal_refund_ledger(harness, user, job_token, debit, None).await;
}

async fn assert_fal_refund_ledger(
  harness: &TestHarness,
  user: &TestUser,
  job_token: &InferenceJobToken,
  debit: &WalletLedgerEntryToken,
  expected_debit_type: Option<WalletLedgerEntryType>,
) {
  assert_eq!(get_inference_job_status_value(&harness.pool, job_token).await.unwrap(), Some(JobStatusPlus::CompleteFailure));

  let ledger = harness.ledger_entries(user).await;
  let original = ledger.iter().find(|entry| entry.maybe_entity_ref.as_deref() == Some(job_token.as_str())).unwrap();
  assert!(original.is_refunded);
  assert!(original.credits_delta < 0);
  if let Some(expected_debit_type) = expected_debit_type {
    assert_eq!(original.entry_type, expected_debit_type.to_str());
  }
  let mut refunds = ledger.iter().filter(|entry| entry.maybe_entity_ref.as_deref() == Some(debit.as_str()));
  let refund = refunds.next().expect("refund linked to original debit");
  assert!(refunds.next().is_none(), "the debit has exactly one refund");
  assert_eq!(refund.entry_type, WalletLedgerEntryType::RefundBanked.to_str());
  assert_eq!(refund.credits_delta, -original.credits_delta);
}

async fn debit_for_test_job(
  harness: &TestHarness,
  user: &TestUser,
  job_token: &InferenceJobToken,
  cost: u64,
) -> WalletLedgerEntryToken {
  let mut connection = harness.pool.acquire().await.unwrap();
  attempt_wallet_deduction_else_common_web_error(
    &user.user_token, Some(job_token.as_str()), cost, &mut connection,
  ).await.unwrap().ledger_entry_token
}

fn prepared_fal_video_fixture(job_token: &InferenceJobToken, user: &TestUser) -> MediaFileInsertBuilder {
  MediaFileInsertBuilder::new()
    .creator_user(&user.user_token)
    .creator_ip_address("127.0.0.1")
    .media_file_class(MediaFileClass::Video)
    .media_file_type(MediaFileType::Mp4)
    .media_file_origin_category(MediaFileOriginCategory::Inference)
    .maybe_source_job_token(Some(job_token))
    .mime_type("video/mp4")
    .file_size_bytes(128)
    .checksum_sha2(&"0".repeat(64))
    .public_bucket_directory_hash(&MediaFileBucketPath::generate_new(Some("test_output"), Some(".mp4")))
}

async fn count_published_fal_outputs(harness: &TestHarness, user: &TestUser, job_token: &InferenceJobToken) -> usize {
  list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
    job_token,
    creator_user_token: &user.user_token,
    mysql_executor: &harness.pool,
    phantom: Default::default(),
  }).await.unwrap().len()
}

async fn register_test_fal_job(
  harness: &TestHarness,
  user: &TestUser,
  job_token: &InferenceJobToken,
  external_id: &str,
  category: FalCategory,
  model: CommonModelType,
  maybe_wallet_ledger_entry_token: Option<&WalletLedgerEntryToken>,
) {
  let mut transaction = harness.pool.begin().await.unwrap();
  insert_fal_job(InsertFalJobArgs {
    external_job_id: external_id,
    category,
    maybe_wallet_ledger_entry_token,
    shared: VideoSharedJobArgs {
      idempotency_token: &uuid_v4_like(),
      apriori_job_token: job_token,
      maybe_model_type: Some(model),
      maybe_prompt_token: None,
      user_token: &user.user_token,
      maybe_avt_token: None,
      ip_address: "127.0.0.1",
      maybe_platform_type: None,
      maybe_cost_estimates: None,
      maybe_debug_log_event_token: None,
      transaction: &mut transaction,
    },
  }).await.unwrap();
  transaction.commit().await.unwrap();
}

async fn deliver_duplicate_failures(harness: &TestHarness, external_id: &str) {
  let error = ErrorData {
    message: Some(format!("Generation failed! {}", "é".repeat(300))),
    error_type: None,
  };
  let barrier = Barrier::new(2);
  let deliver = || async {
    barrier.wait().await;
    handle_failed_fal_webhook(&harness.server_state, external_id, &error, None, "{}").await
  };
  let (first, duplicate) = tokio::join!(deliver(), deliver());
  first.unwrap();
  duplicate.unwrap();
  handle_failed_fal_webhook(&harness.server_state, external_id, &error, None, "{}").await.unwrap();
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
    ProviderRoute::HappyWan | ProviderRoute::MuseVideo2 => {
      let model = match route {
        ProviderRoute::MuseVideo2 => CommonVideoModel::MuseVideo2,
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
