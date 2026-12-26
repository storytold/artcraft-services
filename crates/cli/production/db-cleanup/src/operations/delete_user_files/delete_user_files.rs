use std::thread;
use std::time::Duration;

use log::info;
use sqlx::{MySql, Pool};

use enums::common::view_as::ViewAs;
use errors::{anyhow, AnyhowResult};
use mysql_queries::queries::media_files::delete::delete_media_file::delete_media_file_as_mod;
use mysql_queries::queries::media_files::list::list_media_files_for_user::{list_media_files_for_user, ListMediaFileForUserArgs};
use mysql_queries::queries::media_files::list::user_media_file_filters::UserMediaFileFilters;
use mysql_queries::queries::users::user_profiles::get_user_profile_by_token::get_user_profile_by_token;
use mysql_queries::queries::users::user_profiles::get_user_profile_by_username::get_user_profile_by_username;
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

/// Deletes every file of the account identified by its immutable user token. The listing is keyed by
/// username, which the account owner can change while this runs, so each batch resolves the token's
/// current username first rather than reusing the one the operator typed.
pub async fn delete_all_files(user_token: &UserToken, mysql: &Pool<MySql>) -> AnyhowResult<()> {
  loop {
    let current_profile = get_user_profile_by_token(user_token, mysql).await?
        .ok_or_else(|| anyhow!("user no longer exists: {:?}", user_token))?;
    let username = current_profile.username.as_str();

    // NB: Deleted files drop out of this listing, so the next batch is always the first page.
    // (Advancing an offset skipped every other batch.)
    info!("Querying next batch of files...");

    let media_files = list_media_files_for_user(ListMediaFileForUserArgs {
      filters: UserMediaFileFilters {
        username,
        maybe_filter_media_types: None,
        maybe_filter_media_classes: None,
        maybe_filter_engine_categories: None,
        include_user_uploads: true,
        view_as: ViewAs::Moderator,
      },
      limit: 100,
      offset: 0,
      sort_ascending: false,
      mysql_executor: mysql,
    }).await?;

    if media_files.is_empty() {
      break;
    }

    for file in media_files {
      info!("Deleting file: {:?}", &file.token);
      delete_media_file_as_mod(&file.token, ECHELON_USER_TOKEN, mysql).await?;
    }

    thread::sleep(Duration::from_millis(1000));
  }

  Ok(())
}
