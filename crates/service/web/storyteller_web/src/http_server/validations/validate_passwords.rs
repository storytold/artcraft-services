
use password::constants::BCRYPT_MAX_PASSWORD_BYTES;

/// The shortest password (in bytes) accepted anywhere a password is chosen.
pub const MIN_PASSWORD_BYTES: usize = 6;

pub fn validate_passwords(password: &str, password_confirmation: &str) -> Result<(), String> {
  if password.trim().len() < MIN_PASSWORD_BYTES {
    return Err("password is too short".to_string());
  }

  if password.len() > BCRYPT_MAX_PASSWORD_BYTES {
    return Err(format!("password is too long (at most {} bytes)", BCRYPT_MAX_PASSWORD_BYTES));
  }

  if password != password_confirmation {
    return Err("passwords do not match".to_string());
  }

  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn minimum_length_is_enforced() {
    assert!(validate_passwords("12345", "12345").is_err());
    assert!(validate_passwords("123456", "123456").is_ok());
    assert!(validate_passwords(" abcde", " abcde").is_err());
    assert!(validate_passwords("ééé", "ééé").is_ok());
    assert!(validate_passwords(" abcdef", "abcdef").is_err());
    assert!(validate_passwords(" abcdef", " abcdef").is_ok());
  }
}
