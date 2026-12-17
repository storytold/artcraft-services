//! Fault injection for settlement tests on the guarded fixture database.

use enums::common::job_status_plus::JobStatusPlus;
use sqlx::MySqlPool;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;

pub async fn reject_job_failure_update(
  pool: &MySqlPool,
  job_token: &InferenceJobToken,
) -> Result<String, sqlx::Error> {
  let token = job_token.as_str();
  assert!(token.len() <= 40 && token.chars().all(|c| c.is_ascii_alphanumeric() || c == '_'));
  let trigger = format!("test_reject_failure_{token}");
  let failure = JobStatusPlus::CompleteFailure.to_str();
  sqlx::raw_sql(&format!(
    "CREATE TRIGGER `{trigger}` BEFORE UPDATE ON generic_inference_jobs
     FOR EACH ROW BEGIN
       IF NEW.token = '{token}' AND NEW.status = '{failure}' THEN
         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'fixture rejected job failure update';
       END IF;
     END"
  )).execute(pool).await?;
  Ok(trigger)
}

pub async fn remove_job_failure_rejection(pool: &MySqlPool, trigger: &str) -> Result<(), sqlx::Error> {
  assert!(trigger.starts_with("test_reject_failure_") && trigger.chars().all(|c| c.is_ascii_alphanumeric() || c == '_'));
  sqlx::raw_sql(&format!("DROP TRIGGER `{trigger}`")).execute(pool).await?;
  Ok(())
}
