// NB: Incrementally getting rid of build warnings...
#![forbid(unused_imports)]
#![forbid(unused_mut)]

use log::warn;
use sqlx::{Executor, MySql};

#[derive(Clone, Serialize, Deserialize)]
pub struct SessionRecord {
  pub user_token: String,
}

pub struct GetUserSessionByTokenLightArgs<'a, E> {
  pub mysql_executor: E,
  pub session_token: &'a str,
}

pub async fn get_user_session_by_token_light<'e, 'c : 'e, E>(
  args: GetUserSessionByTokenLightArgs<'_, E>,
) -> Result<Option<SessionRecord>, sqlx::Error>
  where E: 'e + Executor<'c, Database = MySql>
{
  let maybe_session_record = sqlx::query_as!(
      SessionRecord,
        r#"
SELECT
    user_token
FROM user_sessions
WHERE token = ?
AND deleted_at IS NULL
AND expires_at > NOW()
        "#,
        args.session_token,
    )
      .fetch_one(args.mysql_executor)
      .await;

  match maybe_session_record {
    Ok(session_record) => Ok(Some(session_record)),
    Err(sqlx::Error::RowNotFound) => {
      warn!("No live session for the presented credential");
      Ok(None)
    },
    Err(err) => {
      warn!("Session query error: {:?}", err);
      Err(err)
    }
  }
}
