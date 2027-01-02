use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::webhooks::fal::process_success::attach_cover_image::{attach_cover_image, AttachCoverImageArgs};
use crate::http_server::endpoints::webhooks::fal::process_success::download_mesh_file::download_mesh_file;
use crate::http_server::endpoints::webhooks::fal::process_success::resolve_mesh_file_metadata::resolve_mesh_file_metadata;
use crate::state::server_state::ServerState;
use bytes::Bytes;
use bucket_paths::legacy::typified_paths::public::media_files::bucket_file_path::MediaFileBucketPath;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::by_table::media_files::media_file_engine_category::MediaFileEngineCategory;
use enums::by_table::media_files::media_file_origin_category::MediaFileOriginCategory;
use enums::by_table::media_files::media_file_origin_product_category::MediaFileOriginProductCategory;
use enums::by_table::media_files::media_file_type::MediaFileType;
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::{ModelMeshData, ModelObjData, PreprocessedImageData};
use hashing::sha256::sha256_hash_bytes::sha256_hash_bytes;
use log::{info, warn};
use enums::common::generation_provider::GenerationProvider;
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::FalJobDetails;
use mysql_queries::queries::media_files::create::insert_builder::media_file_insert_builder::MediaFileInsertBuilder;
use tokens::tokens::batch_generations::BatchGenerationToken;
use tokens::tokens::media_files::MediaFileToken;

const PREFIX: Option<&str> = Some("artcraft_");

// NB: triposplat ply gaussian splat files also arrive via this payload handler.
//  These are decidedly *not* "mesh" files!
pub async fn prepare_model_mesh_payload(model_mesh_data: &ModelMeshData, job: &FalJobDetails, server_state: &ServerState) -> Result<MediaFileInsertBuilder, CommonWebError> {
  let mesh_url = model_mesh_data.url.as_deref().ok_or_else(|| {
    warn!("No `url` in model mesh payload");
    CommonWebError::server_error_with_message("no `url` in model mesh payload")
  })?;

  prepare_mesh_file(UploadMeshFileArgs { mesh_url, maybe_content_type: model_mesh_data.content_type.as_deref(), maybe_file_name: model_mesh_data.file_name.as_deref(), maybe_batch_token: None, job, server_state }).await
}

/// `model_obj` payloads (e.g. Hunyuan 3D v3.1 Rapid's OBJ output) have the
/// same file shape as `model_mesh` and get the same handling.
pub async fn prepare_model_obj_payload(model_obj_data: &ModelObjData, job: &FalJobDetails, server_state: &ServerState) -> Result<MediaFileInsertBuilder, CommonWebError> {
  let mesh_url = model_obj_data.url.as_deref().ok_or_else(|| {
    warn!("No `url` in model obj payload");
    CommonWebError::server_error_with_message("no `url` in model obj payload")
  })?;

  prepare_mesh_file(UploadMeshFileArgs { mesh_url, maybe_content_type: model_obj_data.content_type.as_deref(), maybe_file_name: model_obj_data.file_name.as_deref(), maybe_batch_token: None, job, server_state }).await
}

pub(crate) struct UploadMeshFileArgs<'a> {
  pub mesh_url: &'a str,
  pub maybe_content_type: Option<&'a str>,
  /// Used as a last-resort extension hint when neither magic bytes nor the
  /// fal content_type identify the file (common for FBX/OBJ meshes).
  pub maybe_file_name: Option<&'a str>,
  /// Set when the mesh is one of several files from a single generation
  /// (e.g. part splitting).
  pub maybe_batch_token: Option<&'a BatchGenerationToken>,
  pub job: &'a FalJobDetails,
  pub server_state: &'a ServerState,
}

/// Download a mesh from fal and upload it to our bucket before settlement. Shared by the single-mesh payload handlers
/// (`model_mesh`, `model_obj`) and the multi-file `result_files` handler.
pub(crate) async fn prepare_mesh_file(args: UploadMeshFileArgs<'_>) -> Result<MediaFileInsertBuilder, CommonWebError> {
  let UploadMeshFileArgs { mesh_url, maybe_content_type, maybe_file_name, maybe_batch_token, job, server_state } = args;

  // Download with a retry if the first attempt returns suspiciously few bytes.
  let mut file_bytes = download_mesh_file(mesh_url).await.map_err(|err| {
    warn!("Failed to download mesh from {}: {:?}", mesh_url, err);
    CommonWebError::from_error(err)
  })?;

  if file_bytes.len() <= 10 {
    warn!("Downloaded only {} bytes from {} — retrying once", file_bytes.len(), mesh_url,);
    file_bytes = download_mesh_file(mesh_url).await.map_err(|err| {
      warn!("Failed to download mesh on retry from {}: {:?}", mesh_url, err);
      CommonWebError::from_error(err)
    })?;
  }

  // Resolve mesh metadata. A validated OBJ ZIP package is unpacked to its OBJ.
  // Other files retain the magic bytes / fal content_type / file name order.
  let mut metadata = resolve_mesh_file_metadata(&file_bytes, maybe_content_type, maybe_file_name).map_err(|err| {
    warn!("Could not resolve mesh metadata: {} (bytes: {}, fal content_type: {:?}, file_name: {:?})", err, file_bytes.len(), maybe_content_type, maybe_file_name,);
    CommonWebError::server_error_with_message(&err.to_string())
  })?;

  // For a ZIP package, store the extracted raw OBJ (size, hash, and upload
  // below all use these bytes) rather than the downloaded archive.
  let extracted_from_zip = metadata.replacement_file_bytes.is_some();
  let file_bytes = match metadata.replacement_file_bytes.take() {
    Some(extracted) => Bytes::from(extracted),
    None => file_bytes,
  };

  let mime_type = metadata.mime_type.as_str();

  if extracted_from_zip {
    if metadata.discarded_companion_files > 0 {
      warn!("Discarding {} MTL/texture companion file(s) from OBJ ZIP package; only raw OBJ is stored, without materials or textures", metadata.discarded_companion_files,);
    }
    // The mime type came from the fixed OBJ hint after extraction, not from the webhook.
    info!("Mime type of mesh: {}, extracted OBJ from ZIP package ({} bytes)", mime_type, file_bytes.len());
  } else {
    info!("Mime type of mesh: {}, source: {:?}", mime_type, metadata.source);
  }

  let media_file_type = metadata.media_file_type;
  let extension_with_period = metadata.extension_with_period;

  let file_size_bytes = file_bytes.len();
  let file_hash = sha256_hash_bytes(&file_bytes).map_err(|err| {
    warn!("Failed to hash mesh bytes: {:?}", err);
    CommonWebError::from_anyhow_error(err)
  })?;

  // PLY results are Gaussian splats (e.g. TripoSplat), not meshes: store
  // them the way the World Labs splat pipeline does — `Splat` media class,
  // tagged as world generation, with no `Object` engine category. No fal
  // mesh endpoint returns PLY, so the file type is a reliable discriminator.
  let is_gaussian_splat = matches!(media_file_type, MediaFileType::Ply);

  let public_upload_path = MediaFileBucketPath::generate_new(PREFIX, Some(&extension_with_period));

  info!("Uploading media to bucket path: {}", public_upload_path.get_full_object_path_str());

  server_state.public_bucket_client.upload_file_with_content_type_process(public_upload_path.get_full_object_path_str(), file_bytes.as_ref(), &mime_type).await.map_err(|err| {
    warn!("Failed to upload mesh to bucket: {:?}", err);
    CommonWebError::from_anyhow_error(err)
  })?;

  let mut insert_builder = MediaFileInsertBuilder::new().checksum_sha2(&file_hash).creator_ip_address(&job.creator_ip_address).file_size_bytes(file_size_bytes as u64).maybe_batch_generation_token(maybe_batch_token).maybe_creator_anonymous_visitor(job.maybe_creator_anonymous_visitor_token.as_ref()).maybe_creator_user(job.maybe_creator_user_token.as_ref()).maybe_generation_provider(Some(GenerationProvider::Artcraft)).maybe_prompt_token(job.maybe_prompt_token.as_ref()).maybe_source_job_token(Some(&job.job_token)).maybe_platform_type(job.maybe_platform_type).media_file_origin_category(MediaFileOriginCategory::Inference).media_file_type(media_file_type).mime_type(mime_type).public_bucket_directory_hash(&public_upload_path);

  if is_gaussian_splat {
    insert_builder = insert_builder.media_file_class(MediaFileClass::Splat).media_file_origin_product_category(MediaFileOriginProductCategory::WorldGeneration);
  } else {
    insert_builder = insert_builder.media_file_class(MediaFileClass::Mesh).maybe_engine_category(Some(MediaFileEngineCategory::Object));
  }

  Ok(insert_builder)
}

/// Attach a TripoSplat `preprocessed_image` (the segmented input image) as
/// the cover image of the uploaded splat, mirroring how `model_glb` results
/// attach their `thumbnail`.
pub(super) async fn try_to_attach_preprocessed_image(preprocessed_image: &PreprocessedImageData, job: &FalJobDetails, server_state: &ServerState, splat_media_token: &MediaFileToken) -> Result<(), CommonWebError> {
  info!("Fal Preprocessed Image Data: {:?}", preprocessed_image);

  let image_url = preprocessed_image.url.as_deref().ok_or_else(|| {
    warn!("No `url` in preprocessed image payload");
    CommonWebError::server_error_with_message("no `url` in preprocessed image payload")
  })?;

  attach_cover_image(AttachCoverImageArgs { image_url, maybe_content_type: preprocessed_image.content_type.as_deref(), maybe_origin_product_category: Some(MediaFileOriginProductCategory::WorldGeneration), target_media_token: splat_media_token, job, server_state }).await
}

// This test exercises the complete download -> ZIP extraction -> bucket write ->
// media_files row path. It uses the guarded test database and the existing
// in-process stub bucket from TestHarness; no real provider or storage is called.
#[cfg(test)]
mod uploader_integration_tests {
  use std::io::{Cursor, Read, Write};
  use std::marker::PhantomData;
  use std::net::TcpListener;
  use std::sync::atomic::{AtomicU64, Ordering};
  use std::thread;
  use std::time::{SystemTime, UNIX_EPOCH};

  use bucket_paths::legacy::typified_paths::public::media_files::bucket_file_path::MediaFileBucketPath;
  use enums::by_table::media_files::media_file_class::MediaFileClass;
  use enums::by_table::media_files::media_file_type::MediaFileType;
  use enums::common::job_status_plus::JobStatusPlus;
  use enums::common::visibility::Visibility;
  use fal_client::webhook_payload::hydrate_webhook_contents::hydrate_webhook_contents;
  use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::HydratedWebhookContents;
  use fal_client::webhook_payload::parse_raw_webhook_payload::parse_raw_webhook_payload;
  use hashing::sha256::sha256_hash_bytes::sha256_hash_bytes;
  use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::get_inference_job_by_fal_id;
  use mysql_queries::queries::generic_inference::api_providers::fal::insert_generic_inference_job_for_fal_queue::{insert_generic_inference_job_for_fal_queue, FalCategory, InsertGenericInferenceForFalArgs};
  use mysql_queries::queries::generic_inference::job::list_media_files_by_source_job::{
    list_media_files_by_source_job, ListMediaFilesBySourceJobArgs,
  };
  use mysql_queries::queries::generic_inference::web::get_inference_job_status_value::get_inference_job_status_value;
  use mysql_queries::queries::media_files::get::get_media_file::get_media_file;
  use mysql_queries::queries::media_files::get::get_media_file_storage_metadata::{get_media_file_storage_metadata, GetMediaFileStorageMetadataArgs};
  use tokens::tokens::generic_inference_jobs::InferenceJobToken;
  use tokens::tokens::users::UserToken;
  use zip::write::FileOptions;
  use zip::ZipWriter;

  use super::{prepare_mesh_file, FalJobDetails, UploadMeshFileArgs};
  use crate::http_server::endpoints::omni_gen::generate::video::tests::support::TestHarness;
  use crate::http_server::endpoints::webhooks::fal::{finish_fal_job_success, handle_successful_fal_webhook};

  const OBJ_BYTES: &[u8] = b"v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n";

  #[tokio::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn zip_obj_upload_stores_raw_obj_and_consistent_metadata() {
    let harness = TestHarness::create().await;

    let job = register_mesh_job(&harness, None).await;

    let zip_bytes = make_obj_package();
    let source_url = serve_bytes_once(zip_bytes.clone());

    // Deliberately supply misleading non-ZIP hints: ZIP magic must win.
    let prepared = prepare_mesh_file(UploadMeshFileArgs { mesh_url: &source_url, maybe_content_type: Some("model/obj"), maybe_file_name: Some("model.obj"), maybe_batch_token: None, job: &job, server_state: &harness.server_state }).await.unwrap_or_else(|err| panic!("mesh upload failed: {:?}", err));
    let mut connection = harness.pool.acquire().await.expect("acquire settlement connection");
    let published = finish_fal_job_success(
      &mut connection, &job.job_token, &[prepared], None, &Default::default(),
    ).await.expect("settle mesh output").expect("job could settle");
    let media_token = published[0].as_ref().expect("required mesh output was published");
    drop(connection);

    let media = get_media_file(media_token, true, &harness.pool).await.expect("query uploaded media row").expect("uploaded media row exists");

    assert_eq!(media.media_type, MediaFileType::Obj);
    assert_eq!(media.media_class, MediaFileClass::Mesh);
    assert_eq!(media.maybe_mime_type.as_deref(), Some("model/obj"));
    assert_eq!(media.maybe_public_bucket_extension.as_deref(), Some(".obj"));

    let storage_metadata = get_media_file_storage_metadata(GetMediaFileStorageMetadataArgs { media_file_token: media_token, mysql_executor: &harness.pool }).await.expect("read stored size and checksum");

    assert_eq!(storage_metadata.file_size_bytes, OBJ_BYTES.len() as i32);
    assert_eq!(storage_metadata.checksum_sha2, sha256_hash_bytes(OBJ_BYTES).expect("hash OBJ bytes"));

    // Read the uploaded object back through the actual LegacyBucketClient.
    let object_path = MediaFileBucketPath::from_object_hash(&media.public_bucket_directory_hash, media.maybe_public_bucket_prefix.as_deref(), media.maybe_public_bucket_extension.as_deref());
    let stored_bytes = harness.server_state.public_bucket_client.download_file(object_path.get_full_object_path_str()).await.expect("download uploaded mesh from the test bucket");

    assert_eq!(stored_bytes, OBJ_BYTES, "bucket must contain raw OBJ, not ZIP bytes");
    assert_ne!(stored_bytes, zip_bytes);
  }

  #[tokio::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn object_webhooks_publish_their_result_sets_once() {
    let harness = TestHarness::create().await;
    let user = harness.create_funded_user(0).await;
    let glb = b"glTF\x02\0\0\0\x30\0\0\0\x1c\0\0\0JSON{\"asset\":{\"version\":\"2.0\"}} ";
    let ply = b"ply\nformat ascii 1.0\nelement vertex 0\nend_header\n";
    let cases = [
      (serde_json::json!({
        "model_glb": {"url": serve_bytes_once(glb.to_vec()), "content_type": "model/gltf-binary"},
        "model_glb_pbr": {"url": serve_bytes_once(glb.to_vec()), "content_type": "model/gltf-binary"}
      }), MediaFileClass::Mesh, MediaFileType::Glb, 2),
      (serde_json::json!({
        "model_mesh": {"url": serve_bytes_once(ply.to_vec()), "file_name": "result.ply"}
      }), MediaFileClass::Splat, MediaFileType::Ply, 1),
      (serde_json::json!({
        "model_obj": {"url": serve_bytes_once(OBJ_BYTES.to_vec()), "file_name": "result.obj"}
      }), MediaFileClass::Mesh, MediaFileType::Obj, 1),
      (serde_json::json!({
        "result_files": [
          {"url": serve_bytes_once(OBJ_BYTES.to_vec()), "file_name": "first.obj"},
          {"url": serve_bytes_once(OBJ_BYTES.to_vec()), "file_name": "second.obj"}
        ]
      }), MediaFileClass::Mesh, MediaFileType::Obj, 2),
    ];

    for (payload, media_class, media_type, expected_count) in cases {
      let job = register_mesh_job(&harness, Some(&user.user_token)).await;
      let external_id = &job.external_third_party_id;
      let body = serde_json::json!({
        "status": "OK",
        "request_id": external_id,
        "gateway_request_id": external_id,
        "payload": payload,
      }).to_string();
      let HydratedWebhookContents::Success(success) = hydrate_webhook_contents(&parse_raw_webhook_payload(&body).unwrap()) else {
        panic!("valid object payload must parse as a success");
      };
      let mut connection = harness.pool.acquire().await.unwrap();
      for _ in 0..2 {
        handle_successful_fal_webhook(&harness.server_state, &mut connection, external_id, &success, &body, &harness.server_state.pager).await.unwrap();
      }
      drop(connection);

      assert_eq!(get_inference_job_status_value(&harness.pool, &job.job_token).await.unwrap(), Some(JobStatusPlus::CompleteSuccess));
      let files = list_media_files_by_source_job(ListMediaFilesBySourceJobArgs {
        job_token: &job.job_token,
        creator_user_token: &user.user_token,
        mysql_executor: &harness.pool,
        phantom: PhantomData,
      }).await.unwrap();
      assert_eq!(files.len(), expected_count);
      assert!(files.iter().all(|file| file.media_class == media_class && file.media_type == media_type));
      if expected_count > 1 {
        assert!(files[0].maybe_batch_token.is_some());
        assert!(files.iter().all(|file| file.maybe_batch_token == files[0].maybe_batch_token));
      }
    }
  }

  async fn register_mesh_job(harness: &TestHarness, maybe_user_token: Option<&UserToken>) -> FalJobDetails {
    let external_id = format!("mesh-upload-e2e-{}", InferenceJobToken::generate().as_str());
    let now = SystemTime::now().duration_since(UNIX_EPOCH).expect("system clock").as_nanos() as u64;
    static NEXT_ID: AtomicU64 = AtomicU64::new(0);
    let idempotency_token = format!("{:016x}{:016x}", now, NEXT_ID.fetch_add(1, Ordering::Relaxed));
    insert_generic_inference_job_for_fal_queue(InsertGenericInferenceForFalArgs {
      uuid_idempotency_token: &idempotency_token,
      maybe_external_third_party_id: &external_id,
      fal_category: FalCategory::ObjectGeneration,
      maybe_model_type: None,
      maybe_inference_args: None,
      maybe_creator_user_token: maybe_user_token,
      maybe_avt_token: None,
      maybe_prompt_token: None,
      creator_ip_address: "127.0.0.1",
      creator_set_visibility: Visibility::Public,
      maybe_platform_type: None,
      mysql_executor: &harness.pool,
      phantom: PhantomData,
    }).await.expect("insert test fal job");
    get_inference_job_by_fal_id(&external_id, &harness.pool).await.expect("read test fal job").expect("test fal job exists")
  }

  fn make_obj_package() -> Vec<u8> {
    let mut writer = ZipWriter::new(Cursor::new(Vec::new()));
    writer.start_file("model.obj", FileOptions::default()).expect("start OBJ entry");
    writer.write_all(OBJ_BYTES).expect("write OBJ entry");
    writer.start_file("material.mtl", FileOptions::default()).expect("start MTL entry");
    writer.write_all(b"newmtl material\n").expect("write MTL entry");
    writer.finish().expect("finish ZIP package").into_inner()
  }

  fn serve_bytes_once(body: Vec<u8>) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").expect("bind local test HTTP server");
    let address = listener.local_addr().expect("local test HTTP server address");

    thread::spawn(move || {
      let (mut stream, _) = listener.accept().expect("accept mesh download");
      let mut request = [0_u8; 2048];
      let _ = stream.read(&mut request);
      let headers = format!("HTTP/1.1 200 OK\r\nContent-Type: application/zip\r\nContent-Length: {}\r\nConnection: close\r\n\r\n", body.len(),);
      stream.write_all(headers.as_bytes()).expect("write HTTP headers");
      stream.write_all(&body).expect("write ZIP response body");
    });

    format!("http://{address}/model.zip")
  }
}
