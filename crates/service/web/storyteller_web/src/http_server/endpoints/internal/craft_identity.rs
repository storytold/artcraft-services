use std::{env, sync::Arc};
use std::convert::TryFrom;

use actix_web::http::header::{AUTHORIZATION, CACHE_CONTROL};
use actix_web::web::{self, Data, Json};
use actix_web::{HttpRequest, HttpResponse};
use anyhow::ensure;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use chrono::{SecondsFormat, Utc};
use mysql_queries::queries::users::user::get::get_craft_google_account::{
  get_craft_google_account, CraftGoogleAccountLookup, GetCraftGoogleAccountArgs,
};
use mysql_queries::queries::users::user::get::get_craft_identity_account::{get_craft_identity_account, GetCraftIdentityAccountArgs};
use mysql_queries::queries::users::user::get::get_craft_migration_email::{get_craft_migration_email, GetCraftMigrationEmailArgs};
use mysql_queries::queries::users::user::get::lookup_user_for_login_by_email::lookup_user_for_login_by_email;
use mysql_queries::queries::users::user::get::lookup_user_for_login_by_username::lookup_user_for_login_by_username;
use mysql_queries::queries::users::user::update::fence_craft_legacy_credentials::{
  fence_craft_legacy_credentials, FenceCraftLegacyCredentialsArgs,
};
use password::bcrypt_confirm_password::bcrypt_confirm_password;
use sha2::{Digest, Sha256};
use sqlx::MySqlPool;
use subtle::ConstantTimeEq;
use tokio::sync::Semaphore;
use tokens::tokens::google_sign_in_accounts::GoogleSignInAccountToken;
use tokens::tokens::users::UserToken;
use utoipa::ToSchema;

use crate::http_server::common_responses::common_web_error::CommonWebError;

const DUMMY_HASH: &str = "$2b$12$ieU6.dygzbiZjtED5Qz8Vu8fSjDjE9R4AykzpGI5hL666AjV753Iu";
const PROOF_SECRET: &str = "ARTCRAFT_CRAFT_IDENTITY_PROOF_SECRET";
const CUTOVER_SECRET: &str = "ARTCRAFT_IDENTITY_CUTOVER_SECRET";
const MAIL_SECRET: &str = "ARTCRAFT_CRAFT_IDENTITY_MAIL_SECRET";

pub struct CraftIdentityProofConfig {
  secret_digest: [u8; 32],
  password_slots: Arc<Semaphore>,
}

pub struct CraftIdentityMailConfig([u8; 32]);

pub struct CraftIdentityCutoverConfig([u8; 32]);

impl CraftIdentityCutoverConfig {
  pub fn from_env() -> anyhow::Result<Option<Self>> {
    match env::var(CUTOVER_SECRET) {
      Ok(secret) => {
        ensure!(is_handle(&secret) && [PROOF_SECRET, MAIL_SECRET].iter().all(|name|
          env::var(name).ok().as_deref() != Some(secret.as_str())),
          "{CUTOVER_SECRET} requires a distinct 32-byte base64url credential");
        Ok(Some(Self(Sha256::digest(secret).into())))
      }
      Err(env::VarError::NotPresent) => Ok(None),
      Err(env::VarError::NotUnicode(_)) => anyhow::bail!("invalid {CUTOVER_SECRET}"),
    }
  }
}

impl CraftIdentityMailConfig {
  pub fn from_env() -> anyhow::Result<Option<Self>> {
    match env::var(MAIL_SECRET) {
      Ok(secret) => {
        ensure!(is_handle(&secret) && env::var(PROOF_SECRET).ok().as_deref() != Some(secret.as_str()),
          "{MAIL_SECRET} requires a distinct 32-byte base64url credential");
        Ok(Some(Self(Sha256::digest(secret).into())))
      }
      Err(env::VarError::NotPresent) => Ok(None),
      Err(env::VarError::NotUnicode(_)) => anyhow::bail!("invalid {MAIL_SECRET}"),
    }
  }
}

impl CraftIdentityProofConfig {
  pub fn from_env() -> anyhow::Result<Option<Self>> {
    match env::var(PROOF_SECRET) {
      Ok(secret) => Self::new(&secret).map(Some),
      Err(env::VarError::NotPresent) => Ok(None),
      Err(env::VarError::NotUnicode(_)) => anyhow::bail!("invalid {PROOF_SECRET}"),
    }
  }

  fn new(secret: &str) -> anyhow::Result<Self> {
    ensure!(is_handle(secret), "{PROOF_SECRET} must be a canonical base64url encoding of 32 bytes");
    Ok(Self { secret_digest: Sha256::digest(secret).into(), password_slots: Arc::new(Semaphore::new(4)) })
  }

  fn authenticate(&self, request: &HttpRequest) -> Result<(), CommonWebError> {
    authorize(request, &self.secret_digest)
  }
}

#[derive(Deserialize, ToSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct CraftIdentityPasswordProofRequest {
  username_or_email: String,
  password: String,
}

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CraftIdentityPasswordProofResponse {
  local_account_id: UserToken,
  credential_version: u32,
  authenticated_at: String,
}

#[derive(Deserialize, ToSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct CraftIdentityGoogleProofRequest {
  subject: String,
}

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CraftIdentityGoogleProofResponse {
  local_account_id: UserToken,
  google_link_id: GoogleSignInAccountToken,
  credential_version: i32,
}

#[derive(Deserialize, ToSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct CraftIdentityAccountStatusRequest {
  local_account_id: UserToken,
  /// When supplied, recheck the revision observed at ownership proof.
  credential_version: Option<u32>,
  /// Use the existing Google association's revision instead of the password revision.
  google_link_id: Option<GoogleSignInAccountToken>,
}

#[derive(Deserialize, ToSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct CraftIdentityCutoverRequest {
  local_account_id: UserToken,
  credential_version: u32,
  google_link_id: Option<GoogleSignInAccountToken>,
}

#[derive(Serialize, ToSchema)]
pub struct CraftIdentityCutoverResponse { fenced: bool }

#[derive(Serialize, ToSchema)]
pub struct CraftIdentityAccountStatusResponse { active: bool }

#[derive(Deserialize, ToSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct CraftIdentityMailContactRequest { local_account_id: UserToken }

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CraftIdentityMailContactResponse { email_address: Option<String> }

pub fn configure_craft_identity_proof_routes(app: &mut web::ServiceConfig) {
  app.service(web::scope("/craft-identity")
    .app_data(web::JsonConfig::default().limit(4096))
    .route("/password-proof", web::post().to(craft_identity_password_proof))
    .route("/google-proof", web::post().to(craft_identity_google_proof))
    .route("/account-status", web::post().to(craft_identity_account_status))
    .route("/credential-cutover", web::post().to(craft_identity_credential_cutover))
    .route("/mail-contact", web::post().to(craft_identity_mail_contact)));
}

#[utoipa::path(
  post, tag = "Internal (Craft Identity)", path = "/v1/internal/craft-identity/password-proof",
  request_body = CraftIdentityPasswordProofRequest,
  responses((status = 200, description = "Fresh password proof", body = CraftIdentityPasswordProofResponse),
    (status = 401, description = "Unauthorized or invalid proof"), (status = 429, description = "Password verification busy"))
)]
pub async fn craft_identity_password_proof(
  http_request: HttpRequest,
  body: Json<CraftIdentityPasswordProofRequest>,
  mysql_pool: Data<MySqlPool>,
) -> Result<HttpResponse, CommonWebError> {
  let config = proof_config(&http_request)?;
  let CraftIdentityPasswordProofRequest { username_or_email, password } = body.into_inner();
  let username_or_email = username_or_email.to_lowercase();
  if username_or_email.is_empty() || username_or_email.len() > 320 || password.is_empty() || password.len() > 1024 {
    return Err(CommonWebError::NotAuthorized);
  }
  let password_slot = Arc::clone(&config.password_slots).try_acquire_owned()
    .map_err(|_| CommonWebError::TooManyRequests)?;
  let user = if username_or_email.contains('@') {
    lookup_user_for_login_by_email(&username_or_email, &mysql_pool).await
  } else {
    lookup_user_for_login_by_username(&username_or_email, &mysql_pool).await
  }.map_err(CommonWebError::from_anyhow_error)?;

  let maybe_hash = user.as_ref().filter(|user| !user.is_banned)
    .and_then(|user| std::str::from_utf8(&user.password_hash).ok())
    .filter(|hash| hash.starts_with("$2"));
  let used_account_hash = maybe_hash.is_some();
  let hash = maybe_hash.unwrap_or(DUMMY_HASH).to_owned();
  let password_matches = web::block(move || {
    let _slot = password_slot;
    bcrypt_confirm_password(password, &hash).unwrap_or(false)
  }).await.map_err(CommonWebError::from_error)?;
  let user = user.filter(|_| used_account_hash && password_matches)
    .ok_or(CommonWebError::NotAuthorized)?;
  if eligible_version(&user.token, &mysql_pool).await? != Some(user.password_version) {
    return Err(CommonWebError::NotAuthorized);
  }
  Ok(HttpResponse::Ok().insert_header((CACHE_CONTROL, "no-store")).json(CraftIdentityPasswordProofResponse {
    local_account_id: user.token,
    credential_version: user.password_version,
    authenticated_at: Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true),
  }))
}

#[utoipa::path(
  post, tag = "Internal (Craft Identity)", path = "/v1/internal/craft-identity/google-proof",
  request_body = CraftIdentityGoogleProofRequest,
  responses((status = 200, description = "Existing Google association", body = CraftIdentityGoogleProofResponse),
    (status = 401, description = "Unauthorized or invalid proof"))
)]
pub async fn craft_identity_google_proof(
  http_request: HttpRequest,
  body: Json<CraftIdentityGoogleProofRequest>,
  mysql_pool: Data<MySqlPool>,
) -> Result<HttpResponse, CommonWebError> {
  proof_config(&http_request)?;
  if body.subject.is_empty() || body.subject.len() > 255 || !body.subject.bytes().all(|byte| byte.is_ascii_graphic()) {
    return Err(CommonWebError::NotAuthorized);
  }
  // The authenticated portal attests the subject from its verified Google authorization-code flow.
  let account = get_craft_google_account(GetCraftGoogleAccountArgs {
    lookup: CraftGoogleAccountLookup::Subject(&body.subject),
    mysql_executor: mysql_pool.get_ref(),
  }).await?.ok_or(CommonWebError::NotAuthorized)?;
  Ok(HttpResponse::Ok().insert_header((CACHE_CONTROL, "no-store")).json(CraftIdentityGoogleProofResponse {
    local_account_id: account.local_account_id,
    google_link_id: account.google_link_id,
    credential_version: account.credential_version,
  }))
}

#[utoipa::path(
  post, tag = "Internal (Craft Identity)", path = "/v1/internal/craft-identity/account-status",
  request_body = CraftIdentityAccountStatusRequest,
  responses((status = 200, description = "Current account status", body = CraftIdentityAccountStatusResponse),
    (status = 401, description = "Unauthorized"))
)]
pub async fn craft_identity_account_status(
  http_request: HttpRequest,
  body: Json<CraftIdentityAccountStatusRequest>,
  mysql_pool: Data<MySqlPool>,
) -> Result<HttpResponse, CommonWebError> {
  proof_config(&http_request)?;
  if body.local_account_id.as_str().len() > 32 || body.local_account_id.as_str().is_empty() {
    return Err(CommonWebError::NotAuthorized);
  }
  let active = if let Some(link) = &body.google_link_id {
    let expected = body.credential_version.ok_or(CommonWebError::NotAuthorized)?;
    if link.as_str().is_empty() || link.as_str().len() > 32 {
      return Err(CommonWebError::NotAuthorized);
    }
    get_craft_google_account(GetCraftGoogleAccountArgs {
      lookup: CraftGoogleAccountLookup::Link(link),
      mysql_executor: mysql_pool.get_ref(),
    }).await?.is_some_and(|account| account.local_account_id == body.local_account_id
      && u32::try_from(account.credential_version).ok() == Some(expected))
  } else {
    let version = eligible_version(&body.local_account_id, &mysql_pool).await?;
    version.is_some_and(|current| body.credential_version.is_none_or(|expected| current == expected))
  };
  Ok(HttpResponse::Ok().insert_header((CACHE_CONTROL, "no-store")).json(CraftIdentityAccountStatusResponse { active }))
}

#[utoipa::path(
  post, tag = "Internal (Craft Identity)", path = "/v1/internal/craft-identity/credential-cutover",
  request_body = CraftIdentityCutoverRequest,
  responses((status = 200, description = "Native credential fence status", body = CraftIdentityCutoverResponse),
    (status = 401, description = "Unauthorized"))
)]
pub async fn craft_identity_credential_cutover(
  http_request: HttpRequest,
  body: Json<CraftIdentityCutoverRequest>,
  mysql_pool: Data<MySqlPool>,
) -> Result<HttpResponse, CommonWebError> {
  let config = http_request.app_data::<Data<CraftIdentityCutoverConfig>>().ok_or(CommonWebError::NotFound)?;
  authorize(&http_request, &config.0)?;
  if body.local_account_id.as_str().is_empty() || body.local_account_id.as_str().len() > 32
    || body.google_link_id.as_ref().is_some_and(|id| id.as_str().is_empty() || id.as_str().len() > 32)
  {
    return Err(CommonWebError::NotAuthorized);
  }

  let fenced = fence_craft_legacy_credentials(FenceCraftLegacyCredentialsArgs {
    user_token: &body.local_account_id, credential_version: body.credential_version,
    google_link_id: body.google_link_id.as_ref(), mysql_executor: mysql_pool.get_ref(),
  }).await?;
  Ok(HttpResponse::Ok().insert_header((CACHE_CONTROL, "no-store")).json(CraftIdentityCutoverResponse { fenced }))
}

fn proof_config(request: &HttpRequest) -> Result<Data<CraftIdentityProofConfig>, CommonWebError> {
  let config = request.app_data::<Data<CraftIdentityProofConfig>>().ok_or(CommonWebError::NotFound)?;
  config.authenticate(request)?;
  Ok(config.clone())
}

#[utoipa::path(
  post, tag = "Internal (Craft Identity)", path = "/v1/internal/craft-identity/mail-contact",
  request_body = CraftIdentityMailContactRequest,
  responses((status = 200, description = "Current verified ArtCraft migration address", body = CraftIdentityMailContactResponse),
    (status = 401, description = "Unauthorized"))
)]
pub async fn craft_identity_mail_contact(
  request: HttpRequest,
  body: Json<CraftIdentityMailContactRequest>,
  mysql_pool: Data<MySqlPool>,
) -> Result<HttpResponse, CommonWebError> {
  let config = request.app_data::<Data<CraftIdentityMailConfig>>().ok_or(CommonWebError::NotFound)?;
  authorize(&request, &config.0)?;
  let user_token = &body.local_account_id;
  if user_token.as_str().len() > 32 || user_token.as_str().is_empty() {
    return Err(CommonWebError::NotAuthorized);
  }
  let email_address = get_craft_migration_email(GetCraftMigrationEmailArgs { user_token, mysql_executor: mysql_pool.get_ref() }).await?;
  Ok(HttpResponse::Ok().insert_header((CACHE_CONTROL, "no-store")).json(CraftIdentityMailContactResponse { email_address }))
}

fn authorize(request: &HttpRequest, expected: &[u8; 32]) -> Result<(), CommonWebError> {
  let mut headers = request.headers().get_all(AUTHORIZATION);
  let supplied = headers.next()
    .and_then(|value| value.to_str().ok())
    .and_then(|value| value.strip_prefix("Bearer "))
    .filter(|value| is_handle(value))
    .ok_or(CommonWebError::NotAuthorized)?;
  let digest: [u8; 32] = Sha256::digest(supplied).into();
  if headers.next().is_some() || !bool::from(expected.ct_eq(&digest)) {
    return Err(CommonWebError::NotAuthorized);
  }
  Ok(())
}

async fn eligible_version(user_token: &UserToken, mysql_pool: &MySqlPool) -> Result<Option<u32>, CommonWebError> {
  Ok(get_craft_identity_account(GetCraftIdentityAccountArgs { user_token, mysql_executor: mysql_pool }).await?
    .map(|account| account.password_version))
}

fn is_handle(value: &str) -> bool {
  value.len() == 43 && URL_SAFE_NO_PAD.decode(value).is_ok_and(|decoded| decoded.len() == 32)
}

#[cfg(test)]
mod tests {
  use std::marker::PhantomData;
  use std::net::TcpListener;

  use actix_artcraft::sessions::anonymous_visitor_tracking::avt_cookie_manager::AvtCookieManager;
  use actix_artcraft::sessions::user_sessions::http_user_session_manager::HttpUserSessionManager;
  use actix_web::http::StatusCode;
  use actix_web::{middleware, test, App, HttpServer};
  use mysql_queries::queries::google_sign_in_accounts::insert_google_sign_in_account::{
    insert_google_sign_in_account, InsertGoogleSignInArgs,
  };
  use mysql_queries::queries::google_sign_in_accounts::update_google_sign_in_account::{
    update_google_sign_in_account, UpdateGoogleSignInArgs,
  };
  use mysql_testing::fixtures::login_challenges::create_passwordless_user;
  use mysql_queries::queries::users::user::update::set_user_ban_status::{set_user_ban_status, SetUserBanStatusArgs};
  use mysql_queries::queries::users::user::update::update_password::{update_password, UpdatePasswordArgs};
  use mysql_queries::queries::users::user::update::update_email::{update_email, UpdateEmailArgs, UpdateEmailError};
  use mysql_queries::queries::users::user::update::maybe_update_email_from_synthetic_value::{
    maybe_update_email_from_synthetic_value, MaybeUpdateEmailFromSyntheticValueArgs,
  };
  use mysql_queries::queries::users::user_password_resets::create_password_reset_request::{create_password_reset, CreatePasswordResetArgs};
  use mysql_queries::queries::users::user_password_resets::lookup_password_reset_request::lookup_password_reset_request;
  use mysql_queries::queries::users::user_password_resets::change_password_from_password_reset::{
    change_password_from_password_reset, ChangePasswordFromPasswordResetArgs,
  };
  use mysql_queries::utils::transactor::Transactor;
  use mysql_testing::fixtures::users::{create_test_user, set_test_email_verification, TEST_USER_PASSWORD};
  use serde_json::{json, Value};
  use user_traits_component::traits::internal_session_cache_purge::InternalSessionCachePurge;

  use crate::http_server::endpoints::login_challenges::{craft_identity as desktop, handlers as login_challenges};
  use crate::http_server::endpoints::users::login_handler::login_handler;
  use crate::http_server::endpoints::users::logout_handler::logout_handler;
  use crate::http_server::endpoints::users::session_info_handler::session_info_handler;
  use crate::http_server::middleware::craft_identity_web::{require_live_web_session, CraftIdentityWebConfig};
  use crate::http_server::user_lookup::user_session::session_utils::session_checker::SessionChecker;
  use super::*;

  #[actix_web::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn migration_mail_lookup_is_separately_authorized_and_uses_current_verified_address() {
    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_test_user(&pool).await.unwrap();
    let proof_secret = URL_SAFE_NO_PAD.encode([1; 32]);
    let mail_secret = URL_SAFE_NO_PAD.encode([2; 32]);
    let app = test::init_service(App::new().app_data(Data::new(pool.clone()))
      .app_data(Data::new(CraftIdentityProofConfig::new(&proof_secret).unwrap()))
      .app_data(Data::new(CraftIdentityMailConfig(Sha256::digest(&mail_secret).into())))
      .service(web::scope("/v1/internal").configure(configure_craft_identity_proof_routes))).await;
    let contact = |secret: &str| test::TestRequest::post().uri("/v1/internal/craft-identity/mail-contact")
      .insert_header((AUTHORIZATION, format!("Bearer {secret}")))
      .set_json(json!({ "localAccountId": user.user_token.as_str() })).to_request();

    assert_eq!(test::call_service(&app, contact(&proof_secret)).await.status(), StatusCode::UNAUTHORIZED);
    let before: Value = test::call_and_read_body_json(&app, contact(&mail_secret)).await;
    assert_eq!(before, json!({ "emailAddress": null }));
    set_test_email_verification(&pool, &user.user_token, true, false).await;
    let verified: Value = test::call_and_read_body_json(&app, contact(&mail_secret)).await;
    assert_eq!(verified, json!({ "emailAddress": user.email_address }));
    set_test_email_verification(&pool, &user.user_token, true, true).await;
    let synthetic: Value = test::call_and_read_body_json(&app, contact(&mail_secret)).await;
    assert_eq!(synthetic, json!({ "emailAddress": null }));
  }

  #[actix_web::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn google_proof_reads_the_original_passwordless_account_and_rechecks_its_association() {
    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_passwordless_user(&pool, &[]).await;
    let second_user = create_test_user(&pool).await.unwrap();
    let subject = format!("Google-{}", user.user_token.as_str());
    let email = second_user.email_address.as_str();
    let detached_subject = format!("detached-{subject}");
    let linked = insert_fixture_google(&pool, &subject, Some(&user.user_token), email).await;
    insert_fixture_google(&pool, &detached_subject, None, email).await;

    let secret = URL_SAFE_NO_PAD.encode([3; 32]);
    let app = test::init_service(App::new().app_data(Data::new(pool.clone()))
      .app_data(Data::new(CraftIdentityProofConfig::new(&secret).unwrap()))
      .service(web::scope("/v1/internal").configure(configure_craft_identity_proof_routes))).await;
    let proof = |subject: &str, secret: &str| test::TestRequest::post().uri("/v1/internal/craft-identity/google-proof")
      .insert_header((AUTHORIZATION, format!("Bearer {secret}"))).set_json(json!({ "subject": subject })).to_request();
    let status = |token: &UserToken, version: u32| test::TestRequest::post().uri("/v1/internal/craft-identity/account-status")
      .insert_header((AUTHORIZATION, format!("Bearer {secret}")))
      .set_json(json!({ "localAccountId": token, "googleLinkId": linked, "credentialVersion": version })).to_request();
    assert_eq!(test::call_service(&app, proof(&subject, "invalid")).await.status(), StatusCode::UNAUTHORIZED);
    for unrelated in [email, &subject.to_ascii_lowercase(), &detached_subject] {
      assert_eq!(test::call_service(&app, proof(unrelated, &secret)).await.status(), StatusCode::UNAUTHORIZED);
    }
    let resolved: Value = test::call_and_read_body_json(&app, proof(&subject, &secret)).await;
    assert_eq!(resolved, json!({ "localAccountId": user.user_token, "googleLinkId": linked, "credentialVersion": 0 }));
    let active: Value = test::call_and_read_body_json(&app, status(&user.user_token, 0)).await;
    assert_eq!(active, json!({ "active": true }));
    let different_user: Value = test::call_and_read_body_json(&app, status(&second_user.user_token, 0)).await;
    assert_eq!(different_user, json!({ "active": false }));

    update_google_sign_in_account(UpdateGoogleSignInArgs {
      subject: &subject, email_address: "changed-address@example-test.invalid", is_email_verified: true,
      maybe_locale: None, maybe_name: None, maybe_given_name: None, maybe_family_name: None,
      creator_ip_address: "127.0.0.1", transactor: Transactor::for_pool(&pool),
    }).await.unwrap();
    let changed: Value = test::call_and_read_body_json(&app, status(&user.user_token, 0)).await;
    assert_eq!(changed, json!({ "active": false }));
    let resolved_again: Value = test::call_and_read_body_json(&app, proof(&subject, &secret)).await;
    assert_eq!(resolved_again, json!({ "localAccountId": user.user_token, "googleLinkId": linked, "credentialVersion": 1 }));

    mysql_testing::fixtures::login_challenges::ban_user(&pool, &user.user_token).await;
    assert_eq!(test::call_service(&app, proof(&subject, &secret)).await.status(), StatusCode::UNAUTHORIZED);
    let disabled: Value = test::call_and_read_body_json(&app, status(&user.user_token, 1)).await;
    assert_eq!(disabled, json!({ "active": false }));
  }

  #[actix_web::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn cutover_blocks_existing_reset_codes_and_legacy_credential_writes() {
    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_test_user(&pool).await.unwrap();
    let token = &user.user_token;
    let reset_code = crockford::crockford_entropy_lower(32);
    let reset_args = CreatePasswordResetArgs {
      user_token: token, password_version: 0, ip_address: "127.0.0.1",
      secret_key: &reset_code, mysql_executor: &pool,
    };
    assert!(create_password_reset(CreatePasswordResetArgs { ..reset_args }).await.unwrap());
    assert!(lookup_password_reset_request(&reset_code, &pool).await.unwrap().is_some());

    let read_secret = URL_SAFE_NO_PAD.encode([4; 32]);
    let cutover_secret = URL_SAFE_NO_PAD.encode([5; 32]);
    let app = test::init_service(App::new().app_data(Data::new(pool.clone()))
      .app_data(Data::new(CraftIdentityProofConfig::new(&read_secret).unwrap()))
      .app_data(Data::new(CraftIdentityCutoverConfig(Sha256::digest(&cutover_secret).into())))
      .service(web::scope("/v1/internal").configure(configure_craft_identity_proof_routes))).await;
    let fence = |secret: &str, version| test::TestRequest::post().uri("/v1/internal/craft-identity/credential-cutover")
      .insert_header((AUTHORIZATION, format!("Bearer {secret}")))
      .set_json(json!({ "localAccountId": token, "credentialVersion": version })).to_request();
    assert_eq!(test::call_service(&app, fence(&read_secret, 0)).await.status(), StatusCode::UNAUTHORIZED);
    let stale: Value = test::call_and_read_body_json(&app, fence(&cutover_secret, 1)).await;
    assert_eq!(stale, json!({ "fenced": false }));
    for _ in 0..2 {
      let fenced: Value = test::call_and_read_body_json(&app, fence(&cutover_secret, 0)).await;
      assert_eq!(fenced, json!({ "fenced": true }));
    }

    assert!(lookup_password_reset_request(&reset_code, &pool).await.unwrap().is_none());
    assert!(!create_password_reset(CreatePasswordResetArgs {
      secret_key: &crockford::crockford_entropy_lower(32), ..reset_args
    }).await.unwrap());
    assert!(!update_password(UpdatePasswordArgs {
      user_token: token, password_hash: DUMMY_HASH, ip_address: "127.0.0.1",
      transactor: Transactor::for_pool(&pool),
    }).await.unwrap());
    assert!(matches!(update_email(UpdateEmailArgs {
      token, email_address: "blocked@example-test.invalid", email_gravatar_hash: "00000000000000000000000000000000",
      ip_address: "127.0.0.1", transactor: Transactor::for_pool(&pool),
    }).await, Err(UpdateEmailError::CredentialOwnerChanged)));

    let mut transaction = pool.begin().await.unwrap();
    let subject = format!("after-cutover-{}", token.as_str());
    assert!(insert_google_sign_in_account(InsertGoogleSignInArgs {
      subject: &subject, maybe_user_token: Some(token), email_address: &user.email_address,
      is_email_verified: true, maybe_locale: None, maybe_name: None, maybe_given_name: None,
      maybe_family_name: None, creator_ip_address: "127.0.0.1", transaction: &mut transaction,
    }).await.is_err());
    transaction.rollback().await.unwrap();

    set_test_email_verification(&pool, token, false, true).await;
    let checkout_email = format!("checkout-{}", user.email_address);
    let mut connection = pool.acquire().await.unwrap();
    maybe_update_email_from_synthetic_value(MaybeUpdateEmailFromSyntheticValueArgs {
      user_token: token, email_address: &checkout_email, email_gravatar_hash: "00000000000000000000000000000000",
      mysql_connection: &mut connection,
    }).await.unwrap();
    assert!(lookup_user_for_login_by_email(&checkout_email, &pool).await.unwrap().is_none());
    assert_eq!(lookup_user_for_login_by_email(&user.email_address, &pool).await.unwrap().unwrap().token, *token);
  }

  #[actix_web::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn a_committed_reset_rejects_an_in_flight_cutover_using_the_old_password_version() {
    use std::time::Duration;

    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_test_user(&pool).await.unwrap();
    let reset_code = crockford::crockford_entropy_lower(32);
    assert!(create_password_reset(CreatePasswordResetArgs {
      user_token: &user.user_token, password_version: 0, ip_address: "127.0.0.1",
      secret_key: &reset_code, mysql_executor: &pool,
    }).await.unwrap());
    let reset = lookup_password_reset_request(&reset_code, &pool).await.unwrap().unwrap();

    let writer = pool.clone();
    let user_token = user.user_token.clone();
    let mut cutover = tokio::spawn(async move {
      fence_craft_legacy_credentials(FenceCraftLegacyCredentialsArgs {
        user_token: &user_token, credential_version: 0, google_link_id: None, mysql_executor: &writer,
      }).await.unwrap()
    });
    assert!(tokio::time::timeout(Duration::from_millis(80), &mut cutover).await.is_err());
    change_password_from_password_reset(ChangePasswordFromPasswordResetArgs {
      password_reset_token: &reset.reset_state.password_reset_token, user_token: &reset.reset_state.user_token,
      new_password_hash: DUMMY_HASH, ip_address: "127.0.0.1", mysql_transaction: reset.transaction,
    }).await.unwrap();
    assert!(!tokio::time::timeout(Duration::from_secs(4), cutover).await.unwrap().unwrap());
    assert!(lookup_password_reset_request(&reset_code, &pool).await.unwrap().is_none());
    assert!(fence_craft_legacy_credentials(FenceCraftLegacyCredentialsArgs {
      user_token: &user.user_token, credential_version: 1, google_link_id: None, mysql_executor: &pool,
    }).await.unwrap());
  }

  #[actix_web::test]
  async fn rejects_missing_duplicate_and_wrong_service_credentials() {
    let secret = URL_SAFE_NO_PAD.encode([1; 32]);
    let auth = CraftIdentityProofConfig::new(&secret).unwrap();
    let value = format!("Bearer {secret}");
    let authorized = test::TestRequest::default().insert_header((AUTHORIZATION, value.as_str())).to_http_request();
    assert!(auth.authenticate(&authorized).is_ok());
    let duplicate = test::TestRequest::default().append_header((AUTHORIZATION, value.as_str()))
      .append_header((AUTHORIZATION, value.as_str())).to_http_request();
    assert!(matches!(auth.authenticate(&duplicate), Err(CommonWebError::NotAuthorized)));
    let missing = test::TestRequest::default().to_http_request();
    assert!(matches!(auth.authenticate(&missing), Err(CommonWebError::NotAuthorized)));
    let other = test::TestRequest::default().insert_header((AUTHORIZATION, format!("Bearer {}", URL_SAFE_NO_PAD.encode([2; 32]))))
      .to_http_request();
    assert!(matches!(auth.authenticate(&other), Err(CommonWebError::NotAuthorized)));
  }

  #[actix_web::test]
  #[cfg_attr(feature = "skip_database_tests", ignore)]
  async fn password_proof_returns_original_id_and_rechecks_rotation_and_ban() {
    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_test_user(&pool).await.unwrap();
    let secret = URL_SAFE_NO_PAD.encode([1; 32]);
    let service = test::init_service(App::new()
      .app_data(Data::new(CraftIdentityProofConfig::new(&secret).unwrap()))
      .app_data(Data::new(pool.clone()))
      .service(web::scope("/v1/internal").configure(configure_craft_identity_proof_routes))).await;

    let proof = |login: &str, password: &str| test::TestRequest::post()
      .uri("/v1/internal/craft-identity/password-proof")
      .insert_header((AUTHORIZATION, format!("Bearer {secret}")))
      .set_json(json!({ "usernameOrEmail": login, "password": password })).to_request();
    let failed = test::call_service(&service, proof(&user.email_address, "wrong fixture password")).await;
    assert_eq!(failed.status(), StatusCode::UNAUTHORIZED);

    let proven = test::call_service(&service, proof(&user.username.to_uppercase(), TEST_USER_PASSWORD)).await;
    assert_eq!(proven.status(), StatusCode::OK);
    assert_eq!(proven.headers().get(CACHE_CONTROL).unwrap(), "no-store");
    let proven = test::read_body_json::<Value, _>(proven).await;
    assert_eq!(proven["localAccountId"], user.user_token.as_str());
    assert!(proven["authenticatedAt"].as_str().unwrap().ends_with('Z'));
    assert_eq!(proven.as_object().unwrap().len(), 3);

    let status = |include_version| {
      let mut body = json!({ "localAccountId": user.user_token.as_str() });
      if include_version { body["credentialVersion"] = proven["credentialVersion"].clone(); }
      test::TestRequest::post().uri("/v1/internal/craft-identity/account-status")
        .insert_header((AUTHORIZATION, format!("Bearer {secret}"))).set_json(body).to_request()
    };
    let active = test::call_service(&service, status(true)).await;
    assert_eq!(test::read_body_json::<Value, _>(active).await, json!({ "active": true }));

    update_password(UpdatePasswordArgs {
      user_token: &user.user_token, password_hash: DUMMY_HASH, ip_address: "127.0.0.1", transactor: Transactor::for_pool(&pool),
    }).await.unwrap();
    let stale = test::call_service(&service, status(true)).await;
    assert_eq!(test::read_body_json::<Value, _>(stale).await, json!({ "active": false }));
    let active = test::call_service(&service, status(false)).await;
    assert_eq!(test::read_body_json::<Value, _>(active).await, json!({ "active": true }));

    set_user_ban_status(SetUserBanStatusArgs {
      subject_user_token: &user.user_token, mod_user_token: &user.user_token, is_banned: true,
      maybe_mod_comments: None, mysql_executor: &pool, phantom: PhantomData,
    }).await.unwrap();
    let blocked = test::call_service(&service, status(false)).await;
    assert_eq!(test::read_body_json::<Value, _>(blocked).await, json!({ "active": false }));
  }

  #[actix_web::test]
  #[ignore = "starts a disposable proof server for the Craft Identity browser test"]
  async fn serve_disposable_artcraft_proof() {
    let pool = mysql_testing::pool::create_test_pool().await;
    let user = create_test_user(&pool).await.unwrap();
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    let config = Data::new(CraftIdentityProofConfig::from_env().unwrap().expect("setup a fixture-only secret"));
    let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
    let maybe_desktop = desktop::CraftIdentityDesktopConfig::from_env().unwrap().map(Data::new);
    let maybe_web = CraftIdentityWebConfig::from_env().unwrap().map(Data::new);
    let maybe_cutover = CraftIdentityCutoverConfig::from_env().unwrap().map(Data::new);
    let signer = HttpUserSessionManager::new("localhost", "local_desktop_integration_test_key").unwrap();
    let checker = SessionChecker::new(&signer);
    let avt = AvtCookieManager::new("localhost", "local_desktop_integration_test_key").unwrap();
    let legacy_session = signer.create_cookie(&user.session_token, &user.user_token).unwrap();
    let google = if maybe_web.is_some() {
      let google_only = create_passwordless_user(&pool, &[]).await;
      let subject = format!("FixtureGoogle-{}", google_only.user_token.as_str());
      insert_fixture_google(&pool, &subject, Some(&google_only.user_token), &google_only.email_address).await;
      Some(json!({ "id": google_only.user_token, "username": google_only.username, "subject": subject }))
    } else { None };
    println!("ARTCRAFT_PROOF_FIXTURE {}", json!({ "origin": origin, "username": user.username,
      "id": user.user_token.as_str(), "legacySession": legacy_session.value(), "google": google }));
    struct NoSessionCache;
    impl InternalSessionCachePurge for NoSessionCache {
      fn best_effort_purge_session_cache(&self, _: &HttpRequest) {}
    }
    HttpServer::new(move || {
      let cache_purge = Data::from(std::sync::Arc::new(NoSessionCache) as std::sync::Arc<dyn InternalSessionCachePurge>);
      let app = App::new().app_data(config.clone()).app_data(Data::new(pool.clone()))
        .app_data(Data::new(signer.clone())).app_data(Data::new(checker.clone())).app_data(Data::new(avt.clone()))
        .app_data(cache_purge)
        .wrap(middleware::from_fn(desktop::require_live_desktop_session))
        .wrap(middleware::from_fn(require_live_web_session))
        .route("/v1/login", web::post().to(login_handler))
        .route("/v1/session", web::get().to(session_info_handler))
        .route("/session", web::get().to(session_info_handler))
        .route("/v1/logout", web::post().to(logout_handler))
        .service(web::scope("/v1/internal").configure(configure_craft_identity_proof_routes));
      let app = match &maybe_desktop {
        Some(desktop) => app.app_data(desktop.clone()).configure(login_challenges::configure),
        None => app,
      };
      let app = match &maybe_cutover {
        Some(config) => app.app_data(config.clone()),
        None => app,
      };
      match &maybe_web {
        Some(config) => app.app_data(config.clone()),
        None => app,
      }
    })
      .workers(1).listen(listener).unwrap().run().await.unwrap();
  }
  async fn insert_fixture_google(
    pool: &MySqlPool,
    subject: &str,
    maybe_user_token: Option<&UserToken>,
    email_address: &str,
  ) -> GoogleSignInAccountToken {
    let mut transaction = pool.begin().await.unwrap();
    let link = insert_google_sign_in_account(InsertGoogleSignInArgs {
      subject, maybe_user_token, email_address, is_email_verified: true,
      maybe_locale: None, maybe_name: None, maybe_given_name: None, maybe_family_name: None,
      creator_ip_address: "127.0.0.1", transaction: &mut transaction,
    }).await.unwrap();
    transaction.commit().await.unwrap();
    link
  }

}
