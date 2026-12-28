use sqlx::{Executor, MySql, MySqlConnection};
use tokens::tokens::anonymous_visitor_tracking::AnonymousVisitorTrackingToken;
use tokens::tokens::batch_generations::BatchGenerationToken;
use tokens::tokens::users::UserToken;


/// Keep the pool permit until the write finishes. A named lock belongs to the
/// session, so even a cancelled acquisition must never put it back into the pool.
pub(crate) struct BatchConnection(Option<sqlx::pool::PoolConnection<MySql>>);

impl BatchConnection {
  pub(crate) fn new(connection: sqlx::pool::PoolConnection<MySql>) -> Self {
    Self(Some(connection))
  }

  pub(crate) fn connection(&mut self) -> Result<&mut MySqlConnection, sqlx::Error> {
    self.0.as_deref_mut().ok_or_else(|| sqlx::Error::Protocol("Closed batch connection".into()))
  }

  pub(crate) async fn close(mut self) {
    if let Some(connection) = self.0.take() {
      // A failed disconnect must not turn a committed write into a retry.
      let _ = connection.close().await;
    }
  }
}

impl Drop for BatchConnection {
  fn drop(&mut self) {
    if let Some(connection) = self.0.take() {
      // Cancellation or an early error. Immediately discard the raw session.
      drop(connection.detach());
    }
  }
}

/// Serialize the final ownership check and insert, even for an empty batch.
/// Match the binary column's trailing-space rules.
pub(crate) async fn lock_upload_batch(connection: &mut MySqlConnection, batch: &BatchGenerationToken) -> Result<bool, sqlx::Error> {
  let acquired = sqlx::query_scalar!(
    r#"SELECT GET_LOCK(SHA2(CONCAT(DATABASE(), ':image-batch:', RTRIM(?)), 256), 10) AS "held?: i64""#,
    batch.as_str(),
  ).fetch_one(connection).await?;
  Ok(acquired == Some(1))
}

pub struct BatchHasOtherCreatorsArgs<'a, E> {
  pub batch_token: &'a BatchGenerationToken,
  pub maybe_user_token: Option<&'a UserToken>,
  pub maybe_avt_token: Option<&'a AnonymousVisitorTrackingToken>,
  pub mysql_executor: E,
}

/// Whether the batch already holds a media file that the caller did not create. A batch token only
/// groups files; possessing a readable token must not be enough to add files to someone else's
/// batch, so uploads into an existing batch require this to be `false`.
///
/// A logged-in caller owns the files created by their user token. A logged-out caller owns the
/// anonymous files created with their visitor cookie. An empty (new) batch has no other creators.
pub async fn batch_has_other_creators<'c, E>(
  args: BatchHasOtherCreatorsArgs<'_, E>,
) -> Result<bool, sqlx::Error>
where E: Executor<'c, Database = MySql>
{
  let user_token = args.maybe_user_token.map(|token| token.as_str());
  let avt_token = args.maybe_avt_token.map(|token| token.as_str());
  let has_others = sqlx::query_scalar!(r#"
SELECT EXISTS(
  SELECT 1
  FROM media_files
  WHERE maybe_batch_token = ?
  AND NOT (
    (? IS NOT NULL AND maybe_creator_user_token <=> ?)
    OR (? IS NOT NULL AND maybe_creator_user_token IS NULL AND maybe_creator_anonymous_visitor_token <=> ?)
  )
) AS "has_others!: i64"
  "#, args.batch_token.as_str(), user_token, user_token, avt_token, avt_token)
      .fetch_one(args.mysql_executor)
      .await?;
  Ok(has_others != 0)
}

/// Uses connection-local fixtures only. Run against a disposable test database.
#[cfg(test)]
#[tokio::test]
#[ignore = "requires TEST_DATABASE_URL pointing to a MySQL test database"]
async fn upload_batch_ownership() -> Result<(), Box<dyn std::error::Error>> {
  use sqlx::Connection;
  let url = std::env::var("TEST_DATABASE_URL")?;
  let mut db = MySqlConnection::connect(&url).await?;
  sqlx::query("CREATE TEMPORARY TABLE media_files (maybe_batch_token VARCHAR(32),
    maybe_creator_user_token VARCHAR(32), maybe_creator_anonymous_visitor_token VARCHAR(32))")
      .execute(&mut db).await?;
  let batch = BatchGenerationToken("batch".into());
  let user = UserToken("owner".into());
  let other = UserToken("other".into());
  let visitor = AnonymousVisitorTrackingToken("visitor".into());
  let foreign = AnonymousVisitorTrackingToken("other".into());
  assert!(lock_upload_batch(&mut db, &batch).await?);
  let mut second = MySqlConnection::connect(&url).await?;
  let mut lock = Box::pin(lock_upload_batch(&mut second, &batch));
  assert!(tokio::time::timeout(std::time::Duration::from_millis(100), &mut lock).await.is_err());
  let mut tx = db.begin().await?;
  assert!(!batch_has_other_creators(BatchHasOtherCreatorsArgs {
    batch_token: &batch, maybe_user_token: Some(&user), maybe_avt_token: None, mysql_executor: &mut *tx,
  }).await?);
  sqlx::query("INSERT INTO media_files VALUES ('batch', NULL, 'visitor')").execute(&mut *tx).await?;
  for (account, cookie, refused) in [
    (Some(&user), None, true), (None, Some(&visitor), false), (Some(&user), Some(&visitor), false),
    (None, None, true), (None, Some(&foreign), true), (Some(&user), Some(&foreign), true),
  ] {
    assert_eq!(batch_has_other_creators(BatchHasOtherCreatorsArgs {
      batch_token: &batch, maybe_user_token: account, maybe_avt_token: cookie, mysql_executor: &mut *tx,
    }).await?, refused);
  }
  sqlx::query("UPDATE media_files SET maybe_creator_user_token = 'owner'").execute(&mut *tx).await?;
  for (account, refused) in [(Some(&user), false), (Some(&other), true), (None, true)] {
    assert_eq!(batch_has_other_creators(BatchHasOtherCreatorsArgs {
      batch_token: &batch, maybe_user_token: account, maybe_avt_token: Some(&visitor), mysql_executor: &mut *tx,
    }).await?, refused);
  }
  tx.commit().await?;
  db.close().await?;
  assert!(lock.await?);
  Ok(())
}

#[cfg(test)]
#[tokio::test]
#[ignore = "requires TEST_DATABASE_URL pointing to a MySQL test database"]
async fn batch_lock_retains_the_pool_permit() -> Result<(), Box<dyn std::error::Error>> {
  let pool = sqlx::mysql::MySqlPoolOptions::new().max_connections(1)
      .connect(&std::env::var("TEST_DATABASE_URL")?).await?;
  let batch = BatchGenerationToken("pool-test".into());
  let mut guard = BatchConnection::new(pool.acquire().await?);
  assert!(lock_upload_batch(guard.connection()?, &batch).await?);
  assert!(pool.try_acquire().is_none());
  assert_eq!(pool.size(), 1);
  drop(guard);
  let mut next = BatchConnection::new(pool.acquire().await?);
  assert!(lock_upload_batch(next.connection()?, &batch).await?);
  next.close().await;
  pool.close().await;
  Ok(())
}
