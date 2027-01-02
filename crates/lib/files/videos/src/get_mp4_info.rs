use std::io::{BufReader, Cursor, Read, Seek, SeekFrom};
use std::time::Duration;

use log::warn;
use mp4::TrackType;

use errors::{anyhow, AnyhowResult};

/// Deepest nesting of container boxes that is followed.
const MAX_DEPTH: usize = 16;

#[derive(Debug, Clone)]
pub struct Mp4Info {
  /// Framerate of the longest video track.
  pub framerate: f64,

  /// Duration of the entire mp4.
  pub duration_millis: u128,

  /// Width of the longest video track.
  pub width: u16,

  /// Height of the longest video track.
  pub height: u16,
}

#[deprecated(note = "The `mp4` crate doesn't handle a lot of real world mp4s. Transition to ffprobe instead.")]
pub fn get_mp4_info_for_bytes(file_bytes: &[u8]) -> AnyhowResult<Mp4Info> {
  get_mp4_info_for_bytes_and_len(file_bytes, file_bytes.len())
}

#[deprecated(note = "The `mp4` crate doesn't handle a lot of real world mp4s. Transition to ffprobe instead.")]
pub fn get_mp4_info_for_bytes_and_len(file_bytes: &[u8], file_size: usize) -> AnyhowResult<Mp4Info> {
  let reader = BufReader::new(Cursor::new(file_bytes));
  get_mp4_info(reader, file_size as u64)
}

#[deprecated(note = "The `mp4` crate doesn't handle a lot of real world mp4s. Transition to ffprobe instead.")]
pub fn get_mp4_info<T: Seek + Read>(mut reader: T, file_size: u64) -> AnyhowResult<Mp4Info> {
  // The `mp4` crate does not require forward progress inside nested boxes, so a nested box with a
  // zero (or impossibly small) size makes it seek back to the same header forever. Reject those
  // before handing the file to it.
  ensure_nested_boxes_make_progress(&mut reader, file_size)?;
  reader.seek(SeekFrom::Start(0))?;

  let mp4 = mp4::Mp4Reader::read_header(reader, file_size)?;

  let mut longest_duration = Duration::from_secs(0);

  let mut framerate = 0.0;
  let mut width = 0;
  let mut height = 0;

  for track in mp4.tracks().values() {
    match track.track_type() {
      Ok(TrackType::Video) => {
        if track.duration() > longest_duration {
          longest_duration = track.duration();
          framerate = track.frame_rate();
          width = track.width();
          height = track.height();
        }
      }
      Err(err) => {
        warn!("Error determining track type: {:?}", err);
        continue;
      },
      _ => continue,
    }
  }

  Ok(Mp4Info {
    framerate,
    duration_millis: mp4.duration().as_millis(),
    width,
    height,
  })
}

/// Walks the container boxes of an MP4 and fails if a nested box declares a size too small to
/// hold its own header (including zero, which is only meaningful for a top-level box).
fn ensure_nested_boxes_make_progress<T: Seek + Read>(reader: &mut T, file_size: u64) -> AnyhowResult<()> {
  // The parent determines which child types the parser actually opens.
  // Data references also have an explicit count instead of filling their container.
  let mut pending = vec![(0u64, file_size, 0usize, *b"root", u32::MAX)];

  while let Some((mut position, end, depth, parent, mut entries)) = pending.pop() {
    let mut mdir = false;
    let mut lists = Vec::new();
    // Every header sits at its own offset past its parent's header, so this reads at most
    // file_size / 8 headers and needs no separate box cap.
    while position < end && entries > 0 {
      entries -= 1;
      if end - position < 8 {
        return Err(anyhow!("mp4 has a truncated box header"));
      }

      reader.seek(SeekFrom::Start(position))?;
      let mut header = [0u8; 8];
      reader.read_exact(&mut header)?;

      let declared_size = u32::from_be_bytes([header[0], header[1], header[2], header[3]]) as u64;
      let box_type: [u8; 4] = [header[4], header[5], header[6], header[7]];

      let (header_len, size) = if declared_size == 1 {
        if end - position < 16 {
          return Err(anyhow!("mp4 has a truncated extended header"));
        }
        let mut large = [0u8; 8];
        reader.read_exact(&mut large)?;
        (16u64, u64::from_be_bytes(large))
      } else {
        (8u64, declared_size)
      };
      // The parser reads a zero largesize as a zero size, so both forms get the same treatment.
      let size = match size {
        // Top level: the parser stops here and never reads the payload, even for a container.
        0 if depth == 0 => break,
        0 => return Err(anyhow!("mp4 has a nested box with a zero size")),
        size => size,
      };

      if size < header_len {
        return Err(anyhow!("mp4 has a box smaller than its own header"));
      }

      if size > end - position && (depth != 0 || size > file_size) {
        return Err(anyhow!("mp4 box extends beyond its container"));
      }
      let box_end = position + size.min(end - position);
      let payload = position + header_len;
      let mut count = u32::MAX;
      let children = match (&parent, &box_type) {
        (b"moov" | b"trak" | b"udta", b"meta") => {
          // FullBox version and flags precede the children. QuickTime may put
          // the handler first instead, as supported by mp4's MetaBox reader.
          if box_end - payload < 4 {
            return Err(anyhow!("mp4 has a truncated metadata header"));
          }
          let mut flags = [0u8; 4];
          reader.read_exact(&mut flags)?;
          if flags == [0; 4] {
            Some(payload + 4)
          } else {
            if box_end - payload < 8 {
              return Err(anyhow!("mp4 has a truncated metadata handler"));
            }
            let mut kind = [0u8; 4];
            reader.read_exact(&mut kind)?;
            if &kind != b"hdlr" {
              return Err(anyhow!("mp4 has unsupported metadata flags"));
            }
            Some(payload)
          }
        }
        (b"dinf", b"dref") => {
          if box_end - payload < 8 {
            return Err(anyhow!("mp4 has a truncated data reference header"));
          }
          let mut header = [0u8; 8];
          reader.read_exact(&mut header)?;
          count = u32::from_be_bytes([header[4], header[5], header[6], header[7]]);
          Some(payload + 8)
        }
        (b"meta", b"hdlr") => {
          if box_end - payload < 12 {
            return Err(anyhow!("mp4 has a truncated metadata handler"));
          }
          reader.seek(SeekFrom::Start(payload + 8))?;
          let mut kind = [0u8; 4];
          reader.read_exact(&mut kind)?;
          mdir = &kind == b"mdir";
          None
        }
        (b"meta", b"ilst") => {
          // The handler may appear after the list. Only mdir parses list entries.
          lists.push((payload, box_end));
          None
        }
        (b"ilst", b"\xa9nam" | b"\xa9day" | b"covr" | b"desc")
        | (b"root", b"moov" | b"moof")
        | (b"moov", b"trak" | b"udta" | b"mvex")
        | (b"trak", b"mdia")
        | (b"mdia", b"minf")
        | (b"minf", b"stbl" | b"dinf")
        | (b"moof", b"traf") => Some(payload),
        _ => None,
      };

      if let Some(start) = children {
        if depth + 1 > MAX_DEPTH {
          return Err(anyhow!("mp4 boxes are nested too deeply"));
        }
        pending.push((start, box_end, depth + 1, box_type, count));
      }

      position = box_end;
    }
    if mdir {
      for (start, limit) in lists {
        pending.push((start, limit, depth + 1, *b"ilst", u32::MAX));
      }
    }
  }

  Ok(())
}

#[cfg(test)]
pub mod tests {
  use std::fs::File;
  use std::io::{BufReader, Cursor};

  use test_utils::test_file_path::test_file_path;

  use crate::get_mp4_info::{ensure_nested_boxes_make_progress, get_mp4_info, get_mp4_info_for_bytes_and_len};

  #[test]
  pub fn test_decode_mp4() {
    let filename = test_file_path("test_data/video/mp4/golden_sun_garoh.mp4")
        .expect("path should exist");

    let file = File::open(filename).expect("file should open");
    let size = file.metadata().expect("should be able to grab metadata").len();
    let reader = BufReader::new(file);

    let info = get_mp4_info(reader, size).expect("mp4 reader should work");

    assert_eq!(info.framerate, 30.0);
    assert_eq!(info.duration_millis, 15168);
    assert_eq!(info.width, 640);
    assert_eq!(info.height, 480);
  }

  #[test]
  fn a_nested_box_with_zero_size_is_refused_instead_of_looping() {
    // A zero size, and a zero largesize behind a size of 1.
    for inner in [box_bytes(b"trak", 0, &[]), box_bytes(b"trak", 1, &[0; 8])] {
      let moov = box_bytes(b"moov", 8 + inner.len() as u32, &inner);
      let mut cursor = Cursor::new(moov.clone());
      assert!(ensure_nested_boxes_make_progress(&mut cursor, moov.len() as u64).is_err());
      assert!(get_mp4_info(Cursor::new(moov.clone()), moov.len() as u64).is_err());
    }
  }

  #[test]
  fn metadata_flags_and_parent_boundaries_are_checked() {
    for child in [
      vec![0],
      box_bytes(b"free", 1, &[0; 4]),
      box_bytes(b"free", 9, &[]),
      box_bytes(b"meta", 20, &[&[0u8; 4][..], &box_bytes(b"free", 0, &[])].concat()),
    ] {
      let moov = box_bytes(b"moov", 8 + child.len() as u32, &child);
      assert!(ensure_nested_boxes_make_progress(&mut Cursor::new(&moov), moov.len() as u64).is_err());
      assert!(get_mp4_info_for_bytes_and_len(&moov, moov.len()).is_err());
    }
    let handler = box_bytes(b"hdlr", 32, &[0; 24]);
    for prefix in [vec![], vec![0; 4]] {
      let body = [prefix, handler.clone()].concat();
      let meta = box_bytes(b"meta", 8 + body.len() as u32, &body);
      assert!(ensure_nested_boxes_make_progress(&mut Cursor::new(&meta), meta.len() as u64).is_ok());
    }
  }

  #[test]
  fn only_dispatched_children_are_scanned() {
    let wrap = |kind: &[u8; 4], bytes: &[u8]| box_bytes(kind, 8 + bytes.len() as u32, bytes);
    let valid = |file: &[u8]| ensure_nested_boxes_make_progress(&mut Cursor::new(file), file.len() as u64).is_ok();
    // mfra is skipped and edts reads a single header, not a loop over children.
    assert!(valid(&wrap(b"mfra", &[0; 8])));
    assert!(valid(&wrap(b"moov", &wrap(b"trak", &wrap(b"edts", &[0; 8])))));
    let mut top = wrap(b"free", &[0; 16]);
    top.extend(box_bytes(b"mdat", 20, &[1]));
    assert!(valid(&top));
    assert!(valid(&wrap(b"moov", &wrap(b"udta", &wrap(b"\xa9day", &[1, 2, 3])))));
    let mut refs = vec![0u8; 12];
    for count in [0u8, 1] {
      refs[7] = count;
      let mut data = wrap(b"dref", &refs);
      for kind in [b"dinf", b"minf", b"mdia", b"trak", b"moov"] {
        data = wrap(kind, &data);
      }
      assert_eq!(valid(&data), count == 0);
    }
    for kind in [b"mdir", b"mdta"] {
      let mut flags = vec![0u8; 4];
      flags.extend(wrap(b"ilst", &wrap(b"desc", &[0; 8])));
      let mut handler = [0u8; 25];
      handler[8..12].copy_from_slice(kind);
      flags.extend(wrap(b"hdlr", &handler));
      assert_eq!(valid(&wrap(b"moov", &wrap(b"meta", &flags))), kind != b"mdir");
    }
  }

  #[test]
  fn a_box_smaller_than_its_header_is_refused() {
    let inner = box_bytes(b"trak", 4, &[]);
    let moov = box_bytes(b"moov", 8 + inner.len() as u32, &inner);
    let mut cursor = Cursor::new(moov.clone());
    assert!(ensure_nested_boxes_make_progress(&mut cursor, moov.len() as u64).is_err());
  }

  #[test]
  fn well_formed_nesting_passes_and_a_top_level_zero_size_ends_the_walk() {
    let inner = box_bytes(b"trak", 8, &[]);
    let moov = box_bytes(b"moov", 8 + inner.len() as u32, &inner);
    // A zero size, and a zero largesize behind a size of 1. The parser stops at either without
    // reading the payload, so a one-byte payload behind a container is fine too.
    for kind in [b"mdat", b"moof"] {
      for last in [box_bytes(kind, 0, &[]), box_bytes(kind, 1, &[0; 8])] {
        let mut file = moov.clone();
        file.extend(last);
        file.extend_from_slice(&[1]);
        let mut cursor = Cursor::new(file.clone());
        assert!(ensure_nested_boxes_make_progress(&mut cursor, file.len() as u64).is_ok());
      }
    }
  }

  fn box_bytes(box_type: &[u8; 4], size: u32, payload: &[u8]) -> Vec<u8> {
    let mut bytes = size.to_be_bytes().to_vec();
    bytes.extend_from_slice(box_type);
    bytes.extend_from_slice(payload);
    bytes
  }
}
