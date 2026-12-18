use std::marker::PhantomData;

use actix_web::test::TestRequest;
use actix_web::web::{Bytes, Data};
use bucket_paths::legacy::typified_paths::public::media_files::bucket_file_path::MediaFileBucketPath;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::by_table::media_files::media_file_type::MediaFileType;
use enums::common::job_status_plus::JobStatusPlus;
use enums::common::visibility::Visibility;
use mysql_queries::queries::generic_inference::api_providers::fal::insert_generic_inference_job_for_fal_queue::{
  insert_generic_inference_job_for_fal_queue, FalCategory, InsertGenericInferenceForFalArgs,
};
use mysql_queries::queries::generic_inference::job::list_media_files_by_source_job::{
  list_media_files_by_source_job, ListMediaFilesBySourceJobArgs,
};
use mysql_queries::queries::generic_inference::web::get_inference_job_status::get_inference_job_status;
use serde_json::json;
use test_utils::test_file_path::test_file_path;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;
use uuid_utils::uuid::generate_random_uuid;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::generate::video::tests::support::{stub_traffic, TestHarness};
use crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::fal_webhook_handler;
use crate::util::http_download_url_to_bytes::FIXTURE_MEDIA_DOWNLOAD;

const VIDEO_URL: &str = "https://provider.example.test/result";

#[tokio::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn saves_valid_videos_and_completes_the_job() {
  let harness = TestHarness::create().await;
  let user = mysql_testing::fixtures::users::create_test_user(&harness.pool).await.unwrap();

  for (fixture, mime, media_type) in [
    ("test_data/video/mp4/golden_sun_garoh.mp4", "video/mp4", MediaFileType::Mp4),
    ("test_data/video/mov/majoras_mask_intro.mov", "video/quicktime", MediaFileType::Mov),
  ] {
    let bytes = Bytes::from(std::fs::read(test_file_path(fixture).unwrap()).unwrap());
    let request_id = generate_random_uuid();
    let job = insert_job(&harness, &user.user_token, &request_id).await;

    complete_job(&harness, &request_id, mime, bytes.clone()).await.unwrap();

    let status = get_inference_job_status(&job, &harness.pool).await.unwrap().unwrap();
    assert_eq!(status.status, JobStatusPlus::CompleteSuccess);
    let result = status.maybe_result_details.expect("job should point to its saved video");
    let rows = list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
      job_token: &job,
      creator_user_token: &user.user_token,
      mysql_executor: &harness.pool,
      phantom: PhantomData,
    }).await.unwrap();
    let [row] = rows.as_slice() else {
      panic!("expected one saved video for {fixture}, found {}", rows.len());
    };
    assert_eq!(row.token.as_str(), result.entity_token);
    assert_eq!(row.media_class, MediaFileClass::Video);
    assert_eq!(row.media_type, media_type);
    assert!(row.maybe_duration_millis.is_some_and(|duration| duration > 0));

    let path = MediaFileBucketPath::from_object_hash(
      &row.public_bucket_directory_hash,
      row.maybe_public_bucket_prefix.as_deref(),
      row.maybe_public_bucket_extension.as_deref(),
    );
    let stored = harness.server_state.public_bucket_client
        .download_file(path.get_full_object_path_str()).await.unwrap();
    assert_eq!(stored.as_slice(), bytes.as_ref(), "saving must preserve the original {fixture}");
  }
}

#[tokio::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn rejects_invalid_video_before_saving_or_completing_the_job() {
  let harness = TestHarness::create().await;
  let user = mysql_testing::fixtures::users::create_test_user(&harness.pool).await.unwrap();
  let request_id = generate_random_uuid();
  let job = insert_job(&harness, &user.user_token, &request_id).await;
  let bytes = Bytes::from(format!("Non-video fixture response for {request_id}"));

  assert!(complete_job(&harness, &request_id, "video/mp4", bytes.clone()).await.is_err());

  let status = get_inference_job_status(&job, &harness.pool).await.unwrap().unwrap();
  assert_ne!(status.status, JobStatusPlus::CompleteSuccess);
  assert!(status.maybe_result_details.is_none());
  let rows = list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
    job_token: &job,
    creator_user_token: &user.user_token,
    mysql_executor: &harness.pool,
    phantom: PhantomData,
  }).await.unwrap();
  assert!(rows.is_empty());
  assert!(!stub_traffic().lock().unwrap().uploads.values().any(|body| body.as_slice() == bytes.as_ref()));
}

async fn insert_job(harness: &TestHarness, user: &UserToken, request_id: &str) -> InferenceJobToken {
  insert_generic_inference_job_for_fal_queue(InsertGenericInferenceForFalArgs {
    uuid_idempotency_token: &generate_random_uuid(),
    maybe_external_third_party_id: request_id,
    fal_category: FalCategory::VideoGeneration,
    maybe_model_type: None,
    maybe_inference_args: None,
    maybe_prompt_token: None,
    maybe_creator_user_token: Some(user),
    maybe_avt_token: None,
    creator_ip_address: "127.0.0.1",
    creator_set_visibility: Visibility::Private,
    maybe_platform_type: None,
    mysql_executor: &harness.pool,
    phantom: PhantomData,
  }).await.unwrap()
}

async fn complete_job(
  harness: &TestHarness,
  request_id: &str,
  mime: &str,
  bytes: Bytes,
) -> Result<(), CommonWebError> {
  let request = TestRequest::post().to_http_request();
  let body = Bytes::from(json!({
    "request_id": request_id,
    "gateway_request_id": request_id,
    "status": "OK",
    "payload": { "video": { "url": VIDEO_URL, "content_type": mime } },
  }).to_string());
  FIXTURE_MEDIA_DOWNLOAD.scope(
    Box::new(move |url| (url == VIDEO_URL).then(|| bytes.clone())),
    fal_webhook_handler(request, body, Data::new(harness.server_state.clone())),
  ).await.map(|_| ())
}
