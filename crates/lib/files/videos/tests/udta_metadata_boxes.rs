//! Metadata under `moov > udta` is walked before the `mp4` crate reads it, because the crate loops
//! forever on a child that cannot make progress.

use videos::get_mp4_info::get_mp4_info_for_bytes_and_len;

#[test]
fn a_zero_size_child_is_refused_instead_of_looping() {
  // With the version and flags word, and without it as QuickTime may write it.
  for prefix in [vec![], vec![0; 4]] {
    let body = [prefix, box_bytes(b"hdlr", &[0; 25]), 0u32.to_be_bytes().to_vec(), b"free".to_vec()].concat();

    assert!(parse_error(&in_udta_meta(&body)).contains("zero size"));
  }
}

#[test]
fn well_formed_metadata_reaches_the_parser() {
  for prefix in [vec![], vec![0; 4]] {
    let body = [prefix, box_bytes(b"hdlr", &[0; 25])].concat();

    // The parser runs, and reports what this bare file lacks.
    assert!(parse_error(&in_udta_meta(&body)).contains("mvhd"));
  }
}

#[test]
fn nonzero_flags_without_a_whole_handler_are_refused() {
  assert!(parse_error(&in_udta_meta(&[0, 0, 0, 32])).contains("truncated metadata handler"));
  assert!(parse_error(&in_udta_meta(b"\0\0\0\x08free")).contains("unsupported metadata flags"));
}

fn parse_error(file: &[u8]) -> String {
  get_mp4_info_for_bytes_and_len(file, file.len()).expect_err("file should be refused").to_string()
}

fn in_udta_meta(body: &[u8]) -> Vec<u8> {
  box_bytes(b"moov", &box_bytes(b"udta", &box_bytes(b"meta", body)))
}

fn box_bytes(box_type: &[u8; 4], payload: &[u8]) -> Vec<u8> {
  let mut bytes = (8 + payload.len() as u32).to_be_bytes().to_vec();
  bytes.extend_from_slice(box_type);
  bytes.extend_from_slice(payload);
  bytes
}
