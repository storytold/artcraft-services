use std::fmt::Display;
use std::sync::Arc;
use actix_web::http::StatusCode;
use actix_web::{web, HttpRequest, HttpResponse, ResponseError};
use log::{error, info, warn};
use serde::Deserialize;
use sqlx::MySqlPool;
use strum_macros::Display;

use crockford::crockford_entropy_lower;
use enums::by_table::email_sender_jobs::email_category::EmailCategory;
use http_server_common::request::get_request_ip::get_request_ip;
use http_server_common::response::serialize_as_json_error::serialize_as_json_error;
use uuid_utils::uuid::generate_random_uuid;
use mysql_queries::payloads::email_sender_jobs::email_sender_job_args::{EmailSenderJobArgs, PolymorphicEmailSenderJobArgs};
use mysql_queries::payloads::email_sender_jobs::subtypes::email_job_password_reset_args::EmailJobPasswordResetArgs;
use mysql_queries::queries::email_sender_jobs::insert_email_sender_job::{insert_email_sender_job, InsertEmailSenderJobArgs};
use mysql_queries::queries::users::user::get::lookup_user_for_login_by_email::lookup_user_for_login_by_email;
use mysql_queries::queries::users::user::get::lookup_user_for_login_by_username::lookup_user_for_login_by_username;
use mysql_queries::queries::users::user::get::lookup_user_for_login_result::UserRecordForLogin;
use mysql_queries::queries::users::user_password_resets::create_password_reset_request::{create_password_reset, CreatePasswordResetArgs};
use server_environment::ServerEnvironment;
use crate::email::send_password_reset_email::{send_password_reset_email, SendPasswordResetEmailArgs};
use crate::http_server::requests::get_request_domain_branding::{get_request_domain_branding, DomainBranding};
use crate::state::server_state::ServerState;
use crate::http_server::middleware::craft_identity_web::CraftIdentityWebConfig;

/// Caps detached reset tasks so a slow database or mail provider can't pile them up without bound.
const MAX_CONCURRENT_RESET_TASKS: usize = 64;
static RESET_TASK_PERMITS: tokio::sync::Semaphore = tokio::sync::Semaphore::const_new(MAX_CONCURRENT_RESET_TASKS);

#[derive(Deserialize)]
pub struct PasswordResetRequestedRequest {
    username_or_email: String,
}

#[derive(Serialize)]
pub struct PasswordResetRequestedResponse {
    success: bool,
}

#[derive(Serialize, Debug, Display)]
pub enum PasswordResetRequestedRequestError {
    NoSuchUser,
    Internal,
}

#[derive(Serialize, Debug)]
pub struct PasswordResetRequestedErrorResponse {
    success: bool,
    kind: PasswordResetRequestedRequestError,
}
impl Display for PasswordResetRequestedErrorResponse {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{:?}", self)
    }
}

impl From<PasswordResetRequestedRequestError> for PasswordResetRequestedErrorResponse {
    fn from(value: PasswordResetRequestedRequestError) -> Self {
        Self { kind: value, success: false }
    }
}
impl From<errors::AnyhowError> for PasswordResetRequestedErrorResponse {
    fn from(value: errors::AnyhowError) -> Self {
        log::error!("Internal error: {value}");
        Self { kind: PasswordResetRequestedRequestError::Internal, success: false }
    }
}

impl ResponseError for PasswordResetRequestedErrorResponse {
    //TODO: Yknow, clean this up and stuff
    fn status_code(&self) -> StatusCode {
        StatusCode::INTERNAL_SERVER_ERROR
    }
  
    fn error_response(&self) -> HttpResponse {
        serialize_as_json_error(self)
    }
  }

/// 
/// Non-authenticated!
/// 
/// - create password reset request
///     - sends email?
///     - inserts record and stuff
pub async fn password_reset_request_handler(
    http_request: HttpRequest,
    request: web::Json<PasswordResetRequestedRequest>,
    mysql_pool: web::Data<MySqlPool>,
    server_environment: web::Data<ServerEnvironment>,
    server_state: web::Data<Arc<ServerState>>,
) -> Result<HttpResponse, PasswordResetRequestedErrorResponse> {

    let username_or_email = normalize_username_or_email(&request.username_or_email);

    // TODO(bt,2023-11-12): I need to prevent user lookup attacks.
    let maybe_user = if username_or_email.contains("@") {
        lookup_user_for_login_by_email(&username_or_email, &mysql_pool).await
    } else {
        lookup_user_for_login_by_username(&username_or_email, &mysql_pool).await
    }.map_err(|e| {
        warn!("Password reset user lookup error: {:?}", e);
        PasswordResetRequestedRequestError::NoSuchUser
    })?;

    let user = match maybe_user {
        Some(user) => user,
        None => {
            // NB: Don't let the user know if the account exists. This is to prevent
            // user lookup attacks.
            return success_response();
        }
    };

    // NB: Everything below depends on whether the account exists (database writes, the email job,
    // and an external email send). Doing it in the background keeps the response time the same for
    // known and unknown accounts, so timing can't be used to enumerate them.
    // NB: Shed load instead of queueing; the response stays the same either way.
    let permit = match RESET_TASK_PERMITS.try_acquire() {
        Ok(permit) => permit,
        Err(_) => {
            warn!("Too many password reset tasks in flight; dropping this request.");
            return success_response();
        }
    };

    let identity = http_request.app_data::<web::Data<CraftIdentityWebConfig>>().cloned();
    let ip_address = get_request_ip(&http_request);
    let domain_branding = get_request_domain_branding(&http_request)
        .unwrap_or(DomainBranding::GetArtCraft);
    let server_environment = **server_environment;
    let mysql_pool = mysql_pool.into_inner();
    let server_state = server_state.into_inner();

    actix_web::rt::spawn(async move {
        let _permit = permit; // released when the task ends, even on panic
        if let Some(config) = identity {
            if config.identity.require_unlinked(user.token.as_str()).await.is_err() {
                return;
            }
        }
        let result = issue_password_reset(
            user, ip_address, &mysql_pool, &server_state, server_environment, domain_branding).await;
        if let Err(err) = result {
            error!("Password reset could not be issued: {:?}", err);
        }
    });

    success_response()
}

async fn issue_password_reset(
    user: UserRecordForLogin,
    ip_address: String,
    mysql_pool: &MySqlPool,
    server_state: &ServerState,
    server_environment: ServerEnvironment,
    domain_branding: DomainBranding,
) -> Result<(), PasswordResetRequestedErrorResponse> {
    let secret_key = crockford_entropy_lower(32);

    let created = create_password_reset(CreatePasswordResetArgs {
        user_token: &user.token,
        password_version: user.password_version,
        ip_address: &ip_address,
        secret_key: &secret_key,
        mysql_executor: mysql_pool,
    }).await.map_err(|err| {
        log::error!("Error creating password reset: {err}");
        PasswordResetRequestedRequestError::Internal
    })?;
    if !created {
        return Ok(());
    }

    let uuid_idempotency_token = generate_random_uuid();

    // TODO(bt,2023-11-15): i18n
    let ietf_language_tag = "en";
    let ietf_primary_language_subtag = "en";

    insert_email_sender_job(InsertEmailSenderJobArgs {
        uuid_idempotency_token: &uuid_idempotency_token,
        destination_email_address: &user.email_address,
        maybe_destination_user_token: Some(&user.token),
        email_category: EmailCategory::PasswordReset,
        maybe_email_args: Some(EmailSenderJobArgs {
            args: Some(PolymorphicEmailSenderJobArgs::Pr(EmailJobPasswordResetArgs {
                password_reset_secret_key: Some(secret_key.clone()),
            })),
        }),
        ietf_language_tag,
        ietf_primary_language_subtag,
        maybe_creator_user_token: None,
        maybe_avt_token: None,
        creator_ip_address: &ip_address,
        priority_level: 1,
        is_debug_request: false,
        maybe_routing_tag: None,
        mysql_pool: mysql_pool,
    })
        .await
        .map_err(|err| {
            log::error!("Error inserting email job: {err}");
            PasswordResetRequestedRequestError::Internal
        })?;

    info!("Sending password reset email...");

    send_password_reset_email(SendPasswordResetEmailArgs {
        email_address_destination: &user.email_address,
        verification_token: &secret_key,
        resend_api_key: &server_state.resend.api_key,
        server_environment,
        domain_branding,
    }).await?;

    Ok(())
}

fn success_response() -> Result<HttpResponse, PasswordResetRequestedErrorResponse> {
    let response = PasswordResetRequestedResponse {
        success: true,
    };

    let body = serde_json::to_string(&response)
        .map_err(|e| {
            error!("error returning response: {:?}",  e);
            PasswordResetRequestedRequestError::Internal
        })?;

    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .body(body))
}

/// Usernames and emails are stored trimmed and lowercased, and the `users` columns
/// compare case-sensitively, so the lookup input has to be normalized the same way.
fn normalize_username_or_email(username_or_email: &str) -> String {
    username_or_email.trim().to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::normalize_username_or_email;

    #[test]
    fn lowercases_email() {
        // Phone keyboards capitalize the first letter.
        assert_eq!(normalize_username_or_email("Alice@Example.com"), "alice@example.com");
    }

    #[test]
    fn lowercases_username() {
        assert_eq!(normalize_username_or_email("AliceCrafts"), "alicecrafts");
    }

    #[test]
    fn trims_whitespace() {
        assert_eq!(normalize_username_or_email("  alice@example.com \n"), "alice@example.com");
    }
}
