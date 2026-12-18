use std::collections::HashMap;

use anyhow::anyhow;
use once_cell::sync::Lazy;
use regex::Regex;
use sqlx::MySqlPool;

use errors::AnyhowResult;

/// Check that tokens are alphanumeric or can have colons.
static SAFE_TOKENS_REGEX : Lazy<Regex> = Lazy::new(|| {
  Regex::new("^[a-zA-Z0-9:]+$").unwrap()
});

/// Check that tokens are alphanumeric or can have colons.
#[must_use]
fn check_token_safety(token: &str) -> AnyhowResult<()> {
  if SAFE_TOKENS_REGEX.is_match(token) {
    Ok(())
  } else {
    Err(anyhow!("Token contains invalid characters"))
  }
}

pub async fn reorder_twitch_event_rules(
  rule_token_to_order_map: HashMap<String, u32>,
  user_token: &str,
  ip_address_update: &str,
  mysql_pool: &MySqlPool
) -> AnyhowResult<bool> {

  // THIS IS NOT SANITIZED, so we check for injection here.
  for (rule_token, _position) in rule_token_to_order_map.iter() {
    check_token_safety(rule_token.as_str())?;
  }

  check_token_safety(user_token)?;

// NB: Sadly upserts fail due to other required primary keys that we cannot supply here (eg. uuid).
//  let query_inner = rule_token_to_order_map.iter()
//      .map(|(token, position)|  {
//        format!("(\"{}\", {}, \"{}\")", token.as_str(), position, ip_address_update)
//      })
//      .collect::<Vec<String>>()
//      .join(", ");
//
//  // Upsert to accomplish multiple updates at once.
//  // tl;dr https://stackoverflow.com/a/34866431
//  // ALSO THIS IS NOT SANITIZED.
//  let query = format!(r#"
//INSERT INTO twitch_event_rules (token, user_specified_rule_order, ip_address_last_update)
//VALUES
//    {}
//ON DUPLICATE KEY UPDATE
//    token=VALUES(token),
//    user_specified_rule_order=VALUES(user_specified_rule_order),
//    ip_address_last_update=VALUES(ip_address_last_update)
//        "#, query_inner);

  // Fix an iteration order so the placeholders and their bound values line up.
  let rules = rule_token_to_order_map.iter().collect::<Vec<(&String, &u32)>>();

  // NB: This, unfortunately, cannot be statically checked. The SQL text only depends on
  // the number of rules; every token, position, and IP address is a bound parameter.
  let query_sql = build_reorder_query(rules.len());
  let mut query = sqlx::query(sqlx::AssertSqlSafe(query_sql));

  for (token, position) in rules.iter() {
    query = query.bind(token.as_str()).bind(**position);
  }
  for (token, _position) in rules.iter() {
    query = query.bind(token.as_str()).bind(ip_address_update);
  }
  query = query.bind(user_token);
  for (token, _position) in rules.iter() {
    query = query.bind(token.as_str());
  }

  let result = query.execute(mysql_pool).await;

  match result {
    Err(err) => Err(anyhow!("error with query: {:?}", err)),
    Ok(_r) => Ok(true),
  }
}

/// Build the UPDATE for `rule_count` rules. Bind order: (token, position) per rule,
/// (token, ip address) per rule, the user token, then each rule token.
fn build_reorder_query(rule_count: usize) -> String {
  let case_arms = vec!["when token = ? then ?"; rule_count].join("\n       ");
  let token_placeholders = vec!["?"; rule_count].join(", ");

  format!(r#"
UPDATE twitch_event_rules
SET
    user_specified_rule_order = (case
       {case_arms}
    end),
    ip_address_last_update = (case
       {case_arms}
    end)
    WHERE user_token = ?
    AND deleted_at IS NULL
    AND token IN ({token_placeholders})
  "#)
}

#[cfg(test)]
mod tests {
  use crate::queries::twitch::twitch_event_rules::reorder_twitch_event_rules::{build_reorder_query, check_token_safety};

  #[test]
  fn reorder_query_binds_every_value() {
    let sql = build_reorder_query(3);
    // 2 per rule for each CASE, 1 for the user token, 1 per rule for the IN list.
    assert_eq!(sql.matches('?').count(), 3 * 2 + 3 * 2 + 1 + 3);
    assert!(!sql.contains('\''));
    assert!(sql.contains("token IN (?, ?, ?)"));
  }

  #[test]
  fn safe_tokens() {
    assert!(check_token_safety("foo").is_ok());
    assert!(check_token_safety("FOO").is_ok());
    assert!(check_token_safety("12345").is_ok());
    assert!(check_token_safety("abcdefABCDEF012345679").is_ok());
    assert!(check_token_safety("PREFIX:TOKEN1234").is_ok());
  }

  #[test]
  fn unsafe_tokens() {
    assert!(check_token_safety("").is_err());
    assert!(check_token_safety(",").is_err());
    assert!(check_token_safety("ABCD,").is_err());
    assert!(check_token_safety("foo;").is_err());
    assert!(check_token_safety("foo;foo").is_err());
    assert!(check_token_safety("foo;foo").is_err());
    assert!(check_token_safety("\"foo").is_err());
    assert!(check_token_safety("foo\"").is_err());
    assert!(check_token_safety("foo'").is_err());
    assert!(check_token_safety("foo'bar").is_err());
    assert!(check_token_safety("foo`foo").is_err());
  }
}
