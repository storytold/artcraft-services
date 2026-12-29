use sqlx::{MySqlPool, Result};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;

pub async fn backdate_inference_job(
  pool: &MySqlPool,
  job_token: &InferenceJobToken,
  minutes: u32,
) -> Result<()> {
  sqlx::query("UPDATE generic_inference_jobs SET created_at = NOW() - INTERVAL ? MINUTE WHERE token = ?")
    .bind(minutes)
    .bind(job_token.as_str())
    .execute(pool)
    .await?;
  Ok(())
}
