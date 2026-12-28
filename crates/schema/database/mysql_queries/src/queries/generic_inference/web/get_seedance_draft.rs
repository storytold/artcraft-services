use sqlx::MySqlConnection;
use tokens::tokens::media_files::MediaFileToken;
use tokens::tokens::users::UserToken;

use crate::payloads::generic_inference_args::generic_inference_args::{
  GenericInferenceArgs, PolymorphicInferenceArgs, SeedanceDraftArgs,
};

pub async fn get_seedance_draft(
  media_token: &MediaFileToken,
  owner: &UserToken,
  connection: &mut MySqlConnection,
) -> anyhow::Result<Option<SeedanceDraftArgs>> {
  let args = sqlx::query_scalar::<_, String>(
    r#"SELECT j.maybe_inference_args
       FROM media_files m
       JOIN generic_inference_jobs j ON j.token = m.maybe_source_job_token
       WHERE m.token = ?
         AND m.maybe_creator_user_token = ?
         AND j.maybe_creator_user_token = m.maybe_creator_user_token
         AND m.user_deleted_at IS NULL AND m.mod_deleted_at IS NULL
         AND j.on_success_result_entity_token = m.token
         AND j.status = 'complete_success'
         AND j.maybe_model_type = 'seedance_2p5'
         AND j.created_at > NOW() - INTERVAL 7 DAY
         AND j.maybe_inference_args IS NOT NULL"#,
  )
    .bind(media_token.as_str())
    .bind(owner.as_str())
    .fetch_optional(connection)
    .await?;

  let Some(args) = args else { return Ok(None); };
  let args: GenericInferenceArgs = serde_json::from_str(&args)?;
  Ok(match args.args {
    Some(PolymorphicInferenceArgs::SeedanceDraft(draft)) => Some(draft),
    _ => None,
  })
}
