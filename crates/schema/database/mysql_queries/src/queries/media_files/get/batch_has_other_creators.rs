use sqlx::pool::PoolConnection;
use sqlx::MySql;

use errors::AnyhowResult;
use tokens::tokens::anonymous_visitor_tracking::AnonymousVisitorTrackingToken;
use tokens::tokens::batch_generations::BatchGenerationToken;
use tokens::tokens::users::UserToken;

/// Whether the batch already holds a media file that the caller did not create. A batch token only
/// groups files; possessing a readable token must not be enough to add files to someone else's
/// batch, so uploads into an existing batch require this to be `false`.
///
/// A logged-in caller owns the files created by their user token. A logged-out caller owns the
/// anonymous files created with their visitor cookie. An empty (new) batch has no other creators.
pub async fn batch_has_other_creators(
  batch_token: &BatchGenerationToken,
  maybe_user_token: Option<&UserToken>,
  maybe_avt_token: Option<&AnonymousVisitorTrackingToken>,
  mysql_connection: &mut PoolConnection<MySql>,
) -> AnyhowResult<bool> {
  let user_token = maybe_user_token.map(|token| token.as_str());
  let avt_token = maybe_avt_token.map(|token| token.as_str());

  let has_others : i64 = sqlx::query_scalar(r#"
SELECT EXISTS(
  SELECT 1
  FROM media_files
  WHERE maybe_batch_token = ?
  AND NOT (
    (? IS NOT NULL AND maybe_creator_user_token = ?)
    OR (? IS NOT NULL AND maybe_creator_user_token IS NULL AND maybe_creator_anonymous_visitor_token = ?)
  )
)
  "#)
      .bind(batch_token.as_str())
      .bind(user_token)
      .bind(user_token)
      .bind(avt_token)
      .bind(avt_token)
      .fetch_one(&mut **mysql_connection)
      .await?;

  Ok(has_others != 0)
}
