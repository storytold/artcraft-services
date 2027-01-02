use std::thread;
use std::time::Duration;

use log::info;
use sqlx::{MySql, Pool};

use errors::{anyhow, AnyhowResult};
use mysql_queries::queries::media_files::delete::delete_media_file::delete_media_file_as_mod;
use mysql_queries::queries::users::user_profiles::get_user_profile_by_username::get_user_profile_by_username;
use tokens::tokens::media_files::MediaFileToken;
use tokens::tokens::users::UserToken;

use crate::cli_args::Args;
use crate::util::constants::ECHELON_USER_TOKEN;

pub async fn delete_user_files(args: &Args, mysql: &Pool<MySql>) -> AnyhowResult<()> {
  info!("delete user files for username: {:?}", args.username);

  let username = match args.username.as_deref() {
    Some(username) => username,
    None => return Err(anyhow!("username is required")),
  };

  let maybe_user_profile = get_user_profile_by_username(username, mysql).await?;

  let user_profile = match maybe_user_profile {
    Some(user_profile) => user_profile,
    None => return Err(anyhow!("user not found")),
  };

  info!("user_profile: {:?}", &user_profile);

  delete_all_files(&user_profile.user_token, mysql).await?;

  Ok(())
}

/// Keep the account token fixed throughout the cleanup, including after a rename.
/// Match the moderator listing's eligibility conditions. Deleted rows leave the
/// first page, so advancing an offset would skip files.
pub async fn delete_all_files(user_token: &UserToken, mysql: &Pool<MySql>) -> AnyhowResult<()> {
  loop {
    let media_files = sqlx::query_scalar::<_, String>(r#"
      SELECT token FROM media_files
      WHERE maybe_creator_user_token = ?
        AND NOT is_intermediate_system_file
        AND user_deleted_at IS NULL
        AND mod_deleted_at IS NULL
      ORDER BY created_at DESC, id DESC
      LIMIT 100
    "#)
        .bind(user_token.as_str())
        .fetch_all(mysql)
        .await?;

    if media_files.is_empty() {
      break;
    }

    for token in media_files {
      let token = MediaFileToken::new_from_str(&token);
      info!("Deleting file: {:?}", &token);
      delete_media_file_as_mod(&token, ECHELON_USER_TOKEN, mysql).await?;
    }

    thread::sleep(Duration::from_millis(1000));
  }

  Ok(())
}
