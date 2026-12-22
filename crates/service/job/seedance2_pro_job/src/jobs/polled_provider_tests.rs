use std::collections::HashMap;
use std::net::TcpListener;
use std::sync::Arc;
use std::time::Duration;

use actix_web::{dev::ServerHandle, web, App, HttpResponse, HttpServer};
use cloud_storage::legacy_bucket_client::LegacyBucketClient;
use concurrency::relaxed_atomic_bool::RelaxedAtomicBool;
use enums::common::job_status_plus::JobStatusPlus;
use jobs_common::job_stats::JobStats;
use kinovi_web_client::creds::kinovi_web_session::KinoviWebSession;
use kinovi_web_client::happy_wan_api::HappyWanApiClient;
use kinovi_web_client::requests::poll_orders::poll_orders::TaskStatus;
use mysql_queries::queries::generic_inference::api_providers::insert_polled_generation_job::{
  insert_polled_generation_job, InsertPolledGenerationJobArgs, PolledGenerationProvider,
};
use mysql_queries::queries::generic_inference::web::get_inference_job_status_value::get_inference_job_status_value;
use mysql_queries::queries::wallets::generation_charge_recovery::insert_generation_charge_recovery::{
  insert_generation_charge_recovery, InsertGenerationChargeRecoveryArgs,
};
use mysql_queries::queries::wallets::spend::try_to_spend_wallet_balance::try_to_spend_wallet_balance;
use mysql_testing::fixtures::users::create_test_user;
use mysql_testing::fixtures::wallets::{artcraft_wallet_balance, fund_wallet_banked};
use mysql_testing::isolated::IsolatedTestDatabase;
use pager::client::pager_builder::PagerBuilder;
use replicate_client::ReplicateClient;
use serde_json::json;
use server_environment::ServerEnvironment;
use sqlx::MySqlPool;
use tokio::sync::Notify;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

use crate::job_dependencies::JobDependencies;
use crate::kinovi_version::KinoviVersion;
use crate::loop_heartbeats::LoopHeartbeats;
use crate::order_reconciler::OrderReconciler;

use super::kinovi_api_polling::poll_kinovi_api;
use super::order_processing_job::process_one_order::process_one_order;
use super::order_processing_job::recover_generation_charges::recover_generation_charges;
use super::replicate_polling::poll_replicate;

#[actix_web::test]
async fn provider_pollers_stage_only_terminal_jobs_and_refund_failed_generations() {
  let database = IsolatedTestDatabase::create().await;
  let deps = dependencies(database.pool.clone());
  let (port, server) = provider_server();
  let user = create_test_user(&deps.mysql_pool).await.unwrap();
  let wallet = fund_wallet_banked(&deps.mysql_pool, &user.user_token, 100).await.unwrap();
  let mut failed_jobs = Vec::new();
  for (prefix, is_kinovi) in [("kinovi", true), ("replicate", false)] {
    for state in ["Pending", "Error", "Complete", "Failed"] {
      let id = format!("{prefix}{state}");
      let job = InferenceJobToken::generate();
      let ledger = if state == "Failed" {
        let mut transaction = deps.mysql_pool.begin().await.unwrap();
        let debit = try_to_spend_wallet_balance(&wallet, 10, Some(job.as_str()), &mut transaction).await.unwrap();
        transaction.commit().await.unwrap();
        failed_jobs.push(id.clone());
        Some(debit.wallet_ledger_entry_token)
      } else {
        None
      };
      let provider = if is_kinovi { PolledGenerationProvider::KinoviApi } else { PolledGenerationProvider::Replicate };
      insert_job(&deps.mysql_pool, &user.user_token, provider, &id, &job, ledger.as_ref()).await;
    }
  }

  tokio::join!(
    poll_kinovi_api(deps.clone(), HappyWanApiClient::for_local_test(port).unwrap()),
    poll_replicate(deps.clone(), ReplicateClient::for_local_test(port).unwrap()),
    async {
      tokio::time::timeout(Duration::from_secs(10), async {
        while deps.order_reconciler.len() != 4 || deps.job_stats.get_status().unwrap().total_failure_count < 2 {
          tokio::time::sleep(Duration::from_millis(10)).await;
        }
      }).await.expect("both providers to report all terminal jobs and transient errors");
      stop(&deps);
    },
  );

  for id in ["kinoviComplete", "replicateComplete"] {
    let staged = deps.order_reconciler.remove(id).unwrap();
    assert_eq!(staged.kinovi_record.task_status, TaskStatus::Completed);
    assert!(staged.kinovi_record.result_url.is_some());
  }
  assert_eq!(artcraft_wallet_balance(&deps.mysql_pool, &user.user_token).await.unwrap().unwrap().total(), 80);
  for id in failed_jobs {
    let failed = deps.order_reconciler.remove(&id).unwrap();
    assert_eq!(failed.kinovi_record.task_status, TaskStatus::Failed);
    process_one_order(&deps, &failed).await.unwrap();
    process_one_order(&deps, &failed).await.unwrap();
    assert_eq!(
      get_inference_job_status_value(&deps.mysql_pool, &failed.database_record.job_token).await.unwrap(),
      Some(JobStatusPlus::CompleteFailure),
    );
  }
  assert!(deps.order_reconciler.is_empty());
  assert_eq!(artcraft_wallet_balance(&deps.mysql_pool, &user.user_token).await.unwrap().unwrap().total(), 100);
  server.stop(false).await;
  database.destroy().await;
}

#[actix_web::test]
async fn recovery_worker_refunds_only_expired_unregistered_charges() {
  let database = IsolatedTestDatabase::create().await;
  let deps = dependencies(database.pool.clone());
  let user = create_test_user(&deps.mysql_pool).await.unwrap();
  let wallet = fund_wallet_banked(&deps.mysql_pool, &user.user_token, 100).await.unwrap();
  let expired = InferenceJobToken::generate();
  let fresh = InferenceJobToken::generate();
  for job in [&expired, &fresh] {
    let mut transaction = deps.mysql_pool.begin().await.unwrap();
    let debit = try_to_spend_wallet_balance(&wallet, 10, Some(job.as_str()), &mut transaction).await.unwrap();
    insert_generation_charge_recovery(InsertGenerationChargeRecoveryArgs {
      job_token: job,
      ledger_entry_token: &debit.wallet_ledger_entry_token,
      mysql_executor: &mut *transaction,
    }).await.unwrap();
    transaction.commit().await.unwrap();
  }
  sqlx::query("UPDATE generation_charge_recovery SET recover_after = UTC_TIMESTAMP(6) WHERE job_token = ?")
    .bind(expired.as_str()).execute(&deps.mysql_pool).await.unwrap();
  tokio::join!(recover_generation_charges(&deps), async {
    tokio::time::timeout(Duration::from_secs(10), async {
      loop {
        let balance = artcraft_wallet_balance(&deps.mysql_pool, &user.user_token).await.unwrap().unwrap();
        if balance.total() != 80 {
          assert_eq!(balance.total(), 90);
          break;
        }
        tokio::time::sleep(Duration::from_millis(10)).await;
      }
    }).await.expect("recovery worker to settle the expired charge");
    stop(&deps);
  });
  database.destroy().await;
}

async fn insert_job(
  pool: &MySqlPool,
  user: &UserToken,
  provider: PolledGenerationProvider,
  id: &str,
  job: &InferenceJobToken,
  ledger: Option<&WalletLedgerEntryToken>,
) {
  insert_polled_generation_job(InsertPolledGenerationJobArgs {
    apriori_job_token: job,
    uuid_idempotency_token: id,
    provider,
    external_job_id: id,
    maybe_model_type: None,
    maybe_prompt_token: None,
    maybe_wallet_ledger_entry_token: ledger,
    creator_user_token: user,
    maybe_avt_token: None,
    creator_ip_address: "127.0.0.1",
    maybe_platform_type: None,
    maybe_cost_estimates: None,
    maybe_debug_log_event_token: None,
    mysql_executor: pool,
  }).await.unwrap();
}

fn provider_server() -> (u16, ServerHandle) {
  let listener = TcpListener::bind("127.0.0.1:0").unwrap();
  let port = listener.local_addr().unwrap().port();
  let server = HttpServer::new(|| App::new()
    .route("/api/v1/jobs/recordInfo", web::get().to(|params: web::Query<HashMap<String, String>>| async move {
      let id = &params["taskId"];
      if id.ends_with("Error") {
        return HttpResponse::ServiceUnavailable().finish();
      }
      let status = if id.ends_with("Complete") { "success" } else if id.ends_with("Failed") { "fail" } else { "generating" };
      HttpResponse::Ok().json(json!({
        "taskId": id, "status": status,
        "output": [{"url": "https://static.kinovi.ai/video.mp4", "mediaType": "video/mp4"}],
      }))
    }))
    .route("/v1/predictions/{id}", web::get().to(|id: web::Path<String>| async move {
      if id.ends_with("Error") {
        return HttpResponse::ServiceUnavailable().finish();
      }
      let status = if id.ends_with("Complete") { "succeeded" } else if id.ends_with("Failed") { "failed" } else { "processing" };
      HttpResponse::Ok().json(json!({
        "id": id.into_inner(), "status": status, "output": "https://replicate.delivery/image.png",
      }))
    })))
    .workers(1).disable_signals().listen(listener).unwrap().run();
  let handle = server.handle();
  actix_web::rt::spawn(server);
  (port, handle)
}

fn dependencies(mysql_pool: MySqlPool) -> JobDependencies {
  let client = reqwest::Client::builder().no_proxy().build().unwrap();
  JobDependencies {
    mysql_pool,
    public_bucket_client: LegacyBucketClient::create("fixture", "fixture", "local", "fixture", "http://127.0.0.1:1", None, None).unwrap(),
    download_client: client.clone(),
    api_download_client: client,
    kinovi_web_session: KinoviWebSession::from_cookies_string(String::new()),
    kinovi_version: KinoviVersion::BytePlus,
    server_environment: ServerEnvironment::Development,
    job_stats: JobStats::new(),
    poll_interval_millis: 0,
    maybe_max_job_age: None,
    poll_max_retries: 0,
    poll_retry_max_delay_millis: 0,
    credits_alert_threshold: 0,
    application_shutdown: RelaxedAtomicBool::new(false),
    shutdown_notify: Arc::new(Notify::new()),
    pager: PagerBuilder::new().build(),
    order_reconciler: OrderReconciler::new(),
    heartbeats: LoopHeartbeats::new(),
  }
}

fn stop(deps: &JobDependencies) {
  deps.application_shutdown.set(true);
  deps.shutdown_notify.notify_waiters();
}
