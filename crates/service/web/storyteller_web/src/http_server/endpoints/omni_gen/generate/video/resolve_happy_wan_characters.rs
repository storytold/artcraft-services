use mysql_queries::queries::characters::get_character_by_token::get_character_by_token;
use sqlx::{pool::PoolConnection, MySql};
use tokens::tokens::users::UserToken;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;

use crate::http_server::common_responses::common_web_error::CommonWebError;

pub async fn resolve_happy_wan_characters(
  request: &OmniGenVideoCostAndGenerateRequest,
  user: &UserToken,
  connection: &mut PoolConnection<MySql>,
) -> Result<Option<OmniGenVideoCostAndGenerateRequest>, CommonWebError> {
  let Some(tokens) = request.reference_character_tokens.as_deref().filter(|tokens| !tokens.is_empty()) else {
    return Ok(None);
  };
  let mut resolved = request.clone();
  resolved.reference_character_tokens = None;
  let images = resolved.reference_image_media_tokens.get_or_insert_default();
  let mut names = Vec::with_capacity(tokens.len());

  // Saved Kinovi IDs are private to the account that created them. Use the
  // owner's character image on this provider route and check it with the same
  // media read scope as the other reference images.
  for token in tokens {
    let character = get_character_by_token(token, connection).await?
      .filter(|character| character.is_active && character.maybe_creator_user_token.as_ref() == Some(user))
      .ok_or_else(character_unavailable)?;
    let image = character.maybe_full_image_media_token.or(character.maybe_original_upload_media_token)
      .ok_or_else(character_unavailable)?;
    images.push(image);
    names.push((character.character_name, images.len()));
  }

  if let Some(prompt) = resolved.prompt.as_mut() {
    *prompt = replace_character_mentions(prompt, &names);
  }
  Ok(Some(resolved))
}

fn replace_character_mentions(prompt: &str, names: &[(Option<String>, usize)]) -> String {
  let mut labels = Vec::new();
  for (index, (name, image)) in names.iter().enumerate() {
    labels.push((format!("@Character{}", index + 1), *image));
    if let Some(name) = name.as_deref().filter(|name| !name.trim().is_empty()) {
      labels.push((format!("@{name}"), *image));
    }
  }
  labels.sort_by_key(|(label, _)| std::cmp::Reverse(label.len()));

  let mut result = String::new();
  let mut copied = 0;
  for (start, _) in prompt.match_indices('@') {
    if start < copied {
      continue;
    }
    if let Some((label, image)) = labels.iter().find(|(label, _)| {
      prompt[start..].strip_prefix(label.as_str()).is_some_and(|rest| {
        !rest.chars().next().is_some_and(|c| c.is_alphanumeric() || c == '_')
      })
    }) {
      result.push_str(&prompt[copied..start]);
      result.push_str(&format!("@Image{image}"));
      copied = start + label.len();
    }
  }
  result.push_str(&prompt[copied..]);
  result
}

fn character_unavailable() -> CommonWebError {
  CommonWebError::BadInputWithSimpleMessage("A saved character has no available reference image".to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn uses_saved_image_slots_after_explicit_images_without_matching_name_prefixes() {
    let names = [(Some("Ada".into()), 3), (Some("Ada Blue".into()), 4)];
    let prompt = "@Ada Blue waves at @Ada. Match @Character2's coat and leave @Adaline and @Image1 alone.";
    assert_eq!(
      replace_character_mentions(prompt, &names),
      "@Image4 waves at @Image3. Match @Image4's coat and leave @Adaline and @Image1 alone.",
    );
  }
}
