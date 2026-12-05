use sqlx::{Executor, MySql};
use tokens::tokens::google_sign_in_accounts::GoogleSignInAccountToken;
use tokens::tokens::users::UserToken;

pub enum CraftGoogleAccountLookup<'a> {
  Subject(&'a str),
  Link(&'a GoogleSignInAccountToken),
}

pub struct GetCraftGoogleAccountArgs<'a, T> {
  pub lookup: CraftGoogleAccountLookup<'a>,
  pub mysql_executor: T,
}

pub struct CraftGoogleAccount {
  pub local_account_id: UserToken,
  pub google_link_id: GoogleSignInAccountToken,
  pub credential_version: i32,
}

/// Resolve an existing Google association for an eligible ArtCraft account.
pub async fn get_craft_google_account<'c, T>(
  args: GetCraftGoogleAccountArgs<'_, T>,
) -> Result<Option<CraftGoogleAccount>, sqlx::Error>
where
  T: Executor<'c, Database = MySql>,
{
  let (subject, link) = match args.lookup {
    CraftGoogleAccountLookup::Subject(subject) => (Some(subject), None),
    CraftGoogleAccountLookup::Link(link) => (None, Some(link.as_str())),
  };
  sqlx::query_as!(
    CraftGoogleAccount,
    r#"SELECT u.token AS `local_account_id: UserToken`,
              g.token AS `google_link_id: GoogleSignInAccountToken`,
              g.version AS credential_version
       FROM google_sign_in_accounts g
       JOIN users u ON u.token = g.maybe_user_token
       WHERE (g.subject = ? OR g.token = ?) AND g.version >= 0
         AND u.is_banned = FALSE AND u.is_temporary = FALSE
         AND u.user_deleted_at IS NULL AND u.mod_deleted_at IS NULL"#,
    subject,
    link,
  )
  .fetch_optional(args.mysql_executor)
  .await
}
