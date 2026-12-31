//! Exercise the callback and persistence paths with a guarded test database,
//! fixture downloads and the existing local bucket stub. No provider submission.
use actix_web::test::TestRequest;
use actix_web::web::{Bytes, Data};
use actix_web::ResponseError;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::common::generation::common_model_type::CommonModelType;
use enums::common::job_status_plus::JobStatusPlus;
use mysql_queries::queries::generic_inference::job::list_media_files_by_source_job::{
  list_media_files_by_source_job, JobMediaFileRecord, ListMediaFilesBySourceJobArgs,
};
use mysql_queries::queries::generic_inference::web::get_inference_job_status::get_inference_job_status;
use mysql_queries::queries::generic_inference::web::job_status::GenericInferenceJobStatus;
use mysql_queries::queries::media_files::get::get_media_file::get_media_file;
use serde_json::{json, Value};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;
use uuid_utils::uuid::generate_random_uuid;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::generate::audio::insert_db_job::insert_fal_job::{
  insert_fal_job, InsertFalJobArgs,
};
use crate::http_server::endpoints::omni_gen::generate::video::insert_db_job::shared_job_args::SharedJobArgs;
use crate::http_server::endpoints::omni_gen::generate::video::tests::support::TestHarness;
use crate::http_server::endpoints::webhooks::fal::fal_webhook_handler::fal_webhook_handler;
use crate::util::http_download_url_to_bytes::FIXTURE_MEDIA_DOWNLOAD;

const AUDIO: &str = "https://media.example/voice.wav";
const VIDEO: &str = "https://media.example/translated.mp4";

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn translation_keeps_audio_primary_and_replay_does_not_duplicate_the_batch() {
  let fixture = AudioJob::create().await;
  let payload = json!({
    "audio": {"url": AUDIO, "content_type": "audio/wav", "duration": 4.125},
    "video": {"url": VIDEO, "content_type": "video/mp4", "duration": 4.5, "width": 640, "height": 360}
  });
  let (first, concurrent) = tokio::join!(fixture.deliver(&payload), fixture.deliver(&payload));
  first.unwrap();
  concurrent.unwrap();
  FIXTURE_MEDIA_DOWNLOAD.scope(
    Box::new(|_| panic!("a completed job must skip downloads")),
    fixture.callback(&payload),
  ).await.unwrap();

  let files = fixture.files().await;
  assert_eq!(files.len(), 2);
  let audio = files.iter().find(|f| f.media_class == MediaFileClass::Audio).unwrap();
  let video = files.iter().find(|f| f.media_class == MediaFileClass::Video).unwrap();
  assert_eq!(audio.maybe_duration_millis, Some(4_125));
  assert_eq!(video.maybe_duration_millis, Some(4_500));
  assert!(audio.maybe_batch_token.is_some());
  assert_eq!(audio.maybe_batch_token, video.maybe_batch_token);
  let job = fixture.status().await;
  assert_eq!(job.status, JobStatusPlus::CompleteSuccess);
  let result = job.maybe_result_details.unwrap();
  assert_eq!(result.entity_token, audio.token.as_str());
  assert_eq!(result.maybe_batch_token, audio.maybe_batch_token);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn broken_stem_leaves_no_partial_batch_and_a_corrected_callback_can_retry() {
  let fixture = AudioJob::create().await;
  let mut payload = json!({"stems": [
    {"type": "speaker", "description": "  vocals ", "audio": {"url": AUDIO, "content_type": "audio/wav"}},
    {"type": "sfx", "description": "  rain ", "audio": {"content_type": "audio/wav"}},
    {"type": "bgm", "description": "", "audio": {"url": AUDIO, "content_type": "audio/wav"}},
    {"type": "other", "description": "雨".repeat(100), "audio": {"url": AUDIO, "content_type": "audio/wav"}}
  ]});
  let err = fixture.deliver(&payload).await.unwrap_err();
  assert_eq!(err.status_code().as_u16(), 500);
  assert!(fixture.files().await.is_empty());
  assert_eq!(fixture.status().await.status, JobStatusPlus::Pending);

  payload["stems"][1]["audio"]["url"] = json!(AUDIO);
  fixture.deliver(&payload).await.unwrap();
  let files = fixture.files().await;
  assert_eq!(files.len(), 4);
  let batch = fixture.status().await.maybe_result_details.unwrap().maybe_batch_token.unwrap();
  let mut titles = Vec::new();
  for file in files {
    assert_eq!(file.media_class, MediaFileClass::Audio);
    assert_eq!(file.maybe_batch_token.as_ref(), Some(&batch));
    let media = get_media_file(&file.token, false, &fixture.harness.pool).await.unwrap().unwrap();
    titles.push(media.maybe_title.unwrap());
  }
  titles.sort();
  assert_eq!(titles[0], format!("Audio stem · {}", "雨".repeat(96)));
  assert_eq!(&titles[1..], ["Background music", "Sound effects · rain", "Vocals"]);
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
async fn missing_track_and_empty_stems_cannot_complete_a_job() {
  let fixture = AudioJob::create().await;
  for invalid in [json!({}), json!({"video": {"url": VIDEO}}), json!({"stems": []})] {
    assert!(fixture.deliver(&invalid).await.is_err());
    assert_eq!(fixture.status().await.status, JobStatusPlus::Pending);
  }
  let payload = json!({"audio": {"url": AUDIO, "content_type": "audio/wav"}});
  fixture.deliver(&payload).await.unwrap();
  let files = fixture.files().await;
  assert_eq!(files.len(), 1);
  assert_eq!(files[0].media_class, MediaFileClass::Audio);
  assert!(files[0].maybe_batch_token.is_none());
  assert_eq!(fixture.status().await.maybe_result_details.unwrap().entity_token, files[0].token.as_str());
}

struct AudioJob {
  harness: TestHarness,
  creator: UserToken,
  token: InferenceJobToken,
  request_id: String,
}

impl AudioJob {
  async fn create() -> Self {
    let harness = TestHarness::create().await;
    let creator = mysql_testing::fixtures::users::create_test_user(&harness.pool).await.unwrap().user_token;
    let request_id = generate_random_uuid();
    let mut transaction = harness.pool.begin().await.unwrap();
    let token = insert_fal_job(InsertFalJobArgs {
      external_job_id: &request_id,
      shared: SharedJobArgs {
        apriori_job_token: &InferenceJobToken::generate(),
        idempotency_token: &generate_random_uuid(),
        user_token: &creator,
        maybe_model_type: Some(CommonModelType::SeedAudio1p5),
        maybe_avt_token: None,
        maybe_prompt_token: None,
        maybe_debug_log_event_token: None,
        maybe_platform_type: None,
        maybe_cost_estimates: None,
        ip_address: "127.0.0.1",
        transaction: &mut transaction,
      },
    }).await.unwrap();
    transaction.commit().await.unwrap();
    Self { harness, creator, token, request_id }
  }

  async fn files(&self) -> Vec<JobMediaFileRecord> {
    list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
      job_token: &self.token,
      creator_user_token: &self.creator,
      mysql_executor: &self.harness.pool,
      phantom: Default::default(),
    }).await.unwrap()
  }

  async fn status(&self) -> GenericInferenceJobStatus {
    get_inference_job_status(&self.token, &self.harness.pool).await.unwrap().unwrap()
  }

  async fn deliver(&self, payload: &Value) -> Result<(), CommonWebError> {
    FIXTURE_MEDIA_DOWNLOAD.scope(Box::new(|url| Some(match url {
      // A recognizable header suffices for the MIME detector. No decoder runs here.
      AUDIO => Bytes::from_static(b"RIFF\x24\x00\x00\x00WAVEfmt \x10\x00\x00\x00"),
      VIDEO => Bytes::from_static(include_bytes!(concat!(
        env!("CARGO_MANIFEST_DIR"), "/../../../../frontend/apps/artcraft-website-next/tests/fixtures/clip.mp4",
      ))),
      _ => panic!("unexpected download: {}", url),
    })), self.callback(payload)).await
  }

  async fn callback(&self, payload: &Value) -> Result<(), CommonWebError> {
    let body = json!({
      "request_id": self.request_id, "gateway_request_id": self.request_id, "status": "OK", "payload": payload,
    });
    fal_webhook_handler(
      TestRequest::post().uri("/v1/webhooks/fal").to_http_request(),
      body.to_string().into(),
      Data::new(self.harness.server_state.clone()),
    ).await.map(|_| ())
  }
}
