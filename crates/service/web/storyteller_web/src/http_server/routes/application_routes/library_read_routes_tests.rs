//! Route-level checks for the three library reads whose auth accepts an API key:
//! `GET /v1/jobs/session`, `GET /v1/media_files/project/list`, and the mesh and
//! splat lists. Real routes, real cookies and headers, migrated local database.
use std::marker::PhantomData;
use std::sync::Arc;

use actix_http::Request;
use actix_web::body::MessageBody;
use actix_web::cookie::Cookie;
use actix_web::dev::{Service, ServiceResponse};
use actix_web::http::StatusCode;
use actix_web::{test, web, App};
use artcraft_api_keys::ArtcraftApiKey;
use enums::by_table::generic_inference_jobs::inference_category::InferenceCategory;
use enums::by_table::generic_inference_jobs::inference_job_type::InferenceJobType;
use enums::by_table::media_files::media_file_project_type::MediaFileProjectType;
use enums::common::visibility::Visibility;
use mysql_queries::queries::api_keys::delete_api_key::{delete_api_key, DeleteApiKeyArgs};
use mysql_queries::queries::api_keys::insert_api_key::{insert_api_key, InsertApiKeyArgs};
use mysql_queries::queries::generic_inference::web::insert_generic_inference_job::{
  insert_generic_inference_job, InsertGenericInferenceArgs,
};
use mysql_testing::fixtures::media_files::create_test_video_media_file;
use mysql_testing::fixtures::users::{create_test_user, TestUser};
use mysql_testing::isolated::IsolatedTestDatabase;
use serde_json::Value;
use sqlx::MySqlPool;
use tokens::tokens::anonymous_visitor_tracking::AnonymousVisitorTrackingToken;
use tokens::tokens::api_keys::ApiKeyToken;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;

use super::job_routes::add_job_routes;
use super::media_files_routes::add_media_file_routes;
use crate::http_server::endpoints::omni_gen::generate::video::tests::support::build_test_server_state;
use crate::state::server_state::ServerState;

const SESSION_ROUTE: &str = "/v1/jobs/session";
const PROJECT_ROUTE: &str = "/v1/media_files/project/list";
const MESH_ROUTE: &str = "/v1/media_files/mesh/list";
const SPLAT_ROUTE: &str = "/v1/media_files/splat/list";
const ALL_ROUTES: [&str; 4] = [SESSION_ROUTE, PROJECT_ROUTE, MESH_ROUTE, SPLAT_ROUTE];
const BAD_KEY: &str = "artcraft_api_no_such_key_0000000000000000";
const MEDIA_CDN_STUB: &str = "http://127.0.0.1:1";

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
/// A valid API key returns only the key owner's rows on every library read.
async fn library_reads_return_only_the_api_key_owners_rows() {
  let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
  let db = IsolatedTestDatabase::create().await;
  let owner = create_test_user(&db.pool).await.expect("owner");
  let other = create_test_user(&db.pool).await.expect("other");
  let (owner_key, _) = create_api_key(&db.pool, &owner).await;
  let owner_rows = seed_rows(&db.pool, &owner).await;
  seed_rows(&db.pool, &other).await;
  let app = build_app(build_test_server_state(db.pool.clone(), MEDIA_CDN_STUB.to_string())).await;

  for (path, expected) in [
    (SESSION_ROUTE, vec![owner_rows.job.clone()]),
    (PROJECT_ROUTE, vec![owner_rows.project.clone()]),
    (MESH_ROUTE, vec![owner_rows.mesh.clone()]),
    (SPLAT_ROUTE, vec![owner_rows.splat.clone()]),
  ] {
    let (status, body) = get(&app, path, &[], Some(owner_key.as_str_be_careful())).await;
    assert_eq!(status, StatusCode::OK, "{path} with the owner's key");
    assert_eq!(returned_tokens(path, &body), expected, "{path} must return only the owner's rows");
  }

  drop(app);
  db.destroy().await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
/// A bad or revoked Authorization header is 401 on every library read, even with a valid cookie.
async fn bad_or_revoked_key_is_401_even_with_a_valid_cookie() {
  let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
  let db = IsolatedTestDatabase::create().await;
  let owner = create_test_user(&db.pool).await.expect("owner");
  let (owner_key, owner_key_token) = create_api_key(&db.pool, &owner).await;
  seed_rows(&db.pool, &owner).await;
  let state = build_test_server_state(db.pool.clone(), MEDIA_CDN_STUB.to_string());
  let cookies = [session_cookie(&state, &owner)];
  let app = build_app(state).await;

  for path in ALL_ROUTES {
    let (status, _) = get(&app, path, &cookies, Some(owner_key.as_str_be_careful())).await;
    assert_eq!(status, StatusCode::OK, "{path} with a valid key before revocation");

    let (status, _) = get(&app, path, &cookies, Some(BAD_KEY)).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED, "{path} with a bad key and a valid cookie");
  }

  revoke_api_key(&db.pool, &owner_key_token).await;
  for path in ALL_ROUTES {
    let (status, _) = get(&app, path, &cookies, Some(owner_key.as_str_be_careful())).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED, "{path} with a revoked key and a valid cookie");
  }

  drop(app);
  db.destroy().await;
}

#[actix_web::test]
#[cfg_attr(feature = "skip_database_tests", ignore)]
/// With no header, the website session and the visitor cookie still list their own rows.
async fn no_header_keeps_the_website_session_and_visitor_cookie_working() {
  let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
  let db = IsolatedTestDatabase::create().await;
  let owner = create_test_user(&db.pool).await.expect("owner");
  let owner_rows = seed_rows(&db.pool, &owner).await;
  let visitor = AnonymousVisitorTrackingToken::generate();
  let visitor_job = insert_job(&db.pool, None, Some(&visitor)).await;
  let state = build_test_server_state(db.pool.clone(), MEDIA_CDN_STUB.to_string());
  let owner_cookie = session_cookie(&state, &owner);
  let visitor_cookie = visitor_cookie(&state, &visitor);
  let app = build_app(state).await;

  let (status, body) = get(&app, SESSION_ROUTE, std::slice::from_ref(&owner_cookie), None).await;
  assert_eq!(status, StatusCode::OK, "website session without a header");
  assert_eq!(returned_tokens(SESSION_ROUTE, &body), vec![owner_rows.job.clone()]);

  let (status, body) = get(&app, SESSION_ROUTE, std::slice::from_ref(&visitor_cookie), None).await;
  assert_eq!(status, StatusCode::OK, "visitor cookie without a header");
  assert_eq!(returned_tokens(SESSION_ROUTE, &body), vec![visitor_job]);

  for (path, expected) in [
    (PROJECT_ROUTE, vec![owner_rows.project.clone()]),
    (MESH_ROUTE, vec![owner_rows.mesh.clone()]),
    (SPLAT_ROUTE, vec![owner_rows.splat.clone()]),
  ] {
    let (status, body) = get(&app, path, std::slice::from_ref(&owner_cookie), None).await;
    assert_eq!(status, StatusCode::OK, "{path} with the website session and no header");
    assert_eq!(returned_tokens(path, &body), expected, "{path} must return the session user's rows");
  }

  drop(app);
  db.destroy().await;
}

/// Builds the real job and media routes over the given server state.
async fn build_app(
  state: ServerState,
) -> impl Service<Request, Response = ServiceResponse<impl MessageBody<Error: std::fmt::Debug>>, Error = actix_web::Error> {
  test::init_service(add_job_routes(add_media_file_routes(
    App::new().app_data(web::Data::new(Arc::new(state))),
  )))
  .await
}

/// Sends a GET with optional cookies and Bearer key, returning status and JSON body.
async fn get<S, B>(app: &S, path: &str, cookies: &[Cookie<'static>], bearer: Option<&str>) -> (StatusCode, Value)
where
  S: Service<Request, Response = ServiceResponse<B>, Error = actix_web::Error>,
  B: MessageBody,
  B::Error: std::fmt::Debug,
{
  let mut request = test::TestRequest::get().uri(path);
  for cookie in cookies {
    request = request.cookie(cookie.clone());
  }
  if let Some(key) = bearer {
    request = request.insert_header(("Authorization", format!("Bearer {key}")));
  }
  let response = test::call_service(app, request.to_request()).await;
  let status = response.status();
  let body = test::read_body(response).await;
  (status, serde_json::from_slice(&body).unwrap_or(Value::Null))
}

/// The sorted item tokens of a list response for the given route.
fn returned_tokens(path: &str, body: &Value) -> Vec<String> {
  let (items, field) = if path == SESSION_ROUTE {
    (&body["jobs"], "job_token")
  } else {
    (&body["results"], "token")
  };
  let mut tokens = items
    .as_array()
    .unwrap_or_else(|| panic!("{path} response has no list: {body}"))
    .iter()
    .map(|item| item[field].as_str().expect("token string").to_string())
    .collect::<Vec<_>>();
  tokens.sort();
  tokens
}

/// The website session cookie for a user.
fn session_cookie(state: &ServerState, user: &TestUser) -> Cookie<'static> {
  let cookie = state
    .session_cookie_manager
    .create_cookie(&user.session_token, &user.user_token)
    .expect("create session cookie");
  Cookie::new("session", cookie.value().to_string())
}

/// The anonymous visitor cookie for a visitor token.
fn visitor_cookie(state: &ServerState, visitor: &AnonymousVisitorTrackingToken) -> Cookie<'static> {
  state
    .avt_cookie_manager
    .make_new_cookie_with_apriori_token(visitor)
    .expect("create visitor cookie")
    .into_owned()
}

struct OwnerRows {
  mesh: String,
  splat: String,
  project: String,
  job: String,
}

/// Seeds one mesh, splat, project and job owned by the user.
async fn seed_rows(pool: &MySqlPool, owner: &TestUser) -> OwnerRows {
  OwnerRows {
    mesh: media_row(pool, &owner.user_token, "mesh", None).await,
    splat: media_row(pool, &owner.user_token, "splat", None).await,
    project: media_row(pool, &owner.user_token, "project", Some(MediaFileProjectType::Scene3d)).await,
    job: insert_job(pool, Some(&owner.user_token), None).await,
  }
}

/// A video media row re-tagged as another class, so each list reads a distinct class.
async fn media_row(
  pool: &MySqlPool,
  owner: &UserToken,
  class: &str,
  maybe_project_type: Option<MediaFileProjectType>,
) -> String {
  let token = create_test_video_media_file(pool, owner, None).await.expect("media row");
  sqlx::query("UPDATE media_files SET media_class = ?, maybe_project_type = ? WHERE token = ?")
    .bind(class)
    .bind(maybe_project_type.map(|project_type| project_type.to_str()))
    .bind(token.as_str())
    .execute(pool)
    .await
    .expect("retag media row");
  token.as_str().to_string()
}

/// Inserts a text-to-speech job owned by a user or an anonymous visitor.
async fn insert_job(
  pool: &MySqlPool,
  maybe_creator: Option<&UserToken>,
  maybe_visitor: Option<&AnonymousVisitorTrackingToken>,
) -> String {
  let idempotency = InferenceJobToken::generate().as_str().to_string();
  let (job_token, _) = insert_generic_inference_job(InsertGenericInferenceArgs {
    uuid_idempotency_token: &idempotency,
    job_type: InferenceJobType::FalQueue,
    maybe_product_category: None,
    inference_category: InferenceCategory::TextToSpeech,
    maybe_model_type: None,
    maybe_model_token: None,
    maybe_input_source_token: None,
    maybe_input_source_token_type: None,
    maybe_download_url: None,
    maybe_cover_image_media_file_token: None,
    maybe_raw_inference_text: None,
    maybe_max_duration_seconds: None,
    maybe_inference_args: None,
    maybe_creator_user_token: maybe_creator,
    maybe_avt_token: maybe_visitor,
    creator_ip_address: "127.0.0.1",
    creator_set_visibility: Visibility::Private,
    priority_level: 0,
    requires_keepalive: false,
    is_debug_request: false,
    maybe_routing_tag: None,
    mysql_pool: pool,
  })
  .await
  .expect("insert inference job");
  job_token.as_str().to_string()
}

/// Inserts a live API key for the user and returns it with its row token.
async fn create_api_key(pool: &MySqlPool, user: &TestUser) -> (ArtcraftApiKey, ApiKeyToken) {
  let entropy = user.user_token.as_str().trim_start_matches("user_").to_string();
  let api_key = ArtcraftApiKey::new_from_str(&format!("artcraft_api_test{entropy}"));
  let mut connection = pool.acquire().await.expect("acquire for api key");
  let token = insert_api_key(InsertApiKeyArgs {
    owner_user_token: &user.user_token,
    ip_address: "127.0.0.1",
    name: "test key",
    maybe_description: None,
    api_key: &api_key,
    mysql_executor: &mut *connection,
    phantom: PhantomData,
  })
  .await
  .expect("insert api key");
  (api_key, token)
}

/// Deletes (revokes) an API key row.
async fn revoke_api_key(pool: &MySqlPool, token: &ApiKeyToken) {
  let mut connection = pool.acquire().await.expect("acquire for revoke");
  delete_api_key(DeleteApiKeyArgs {
    token,
    mysql_executor: &mut *connection,
    phantom: PhantomData,
  })
  .await
  .expect("revoke api key");
}
