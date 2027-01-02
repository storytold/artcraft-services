use anyhow::bail;
use log::{error, info, warn};
use std::path::Path;
use std::io::Read;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use errors::AnyhowResult;
use crate::ffmpeg::ffmpeg_timestamp_from_duration::ffmpeg_timestamp_from_duration;
use crate::ffprobe::ffprobe_get_info::ffprobe_get_info;

/// Longest an ffmpeg run may take before it is killed. Generous: re-encoding a long upload is slow,
/// but the caller is an HTTP request handler.
const FFMPEG_DEADLINE: Duration = Duration::from_secs(15 * 60);

/// With a requested frame rate, ffmpeg duplicates frames to fill gaps in the timeline, so a few
/// frames spread over a very long timeline become millions of encoded frames. Output is capped at
/// this many seconds of video (two hours). Uploads have no duration limit of their own, so an input
/// that would exceed the cap is refused before encoding when its duration is known.
const MAX_RESAMPLED_OUTPUT_SECONDS: u64 = 2 * 60 * 60;

/// How much of ffmpeg's stderr is kept for the error log.
const STDERR_TAIL_BYTES: usize = 4096;

/// The maximum number of frames written when resampling to `frame_rate`.
fn max_output_frames(frame_rate: u8) -> u64 {
  u64::from(frame_rate) * MAX_RESAMPLED_OUTPUT_SECONDS
}

/// The length of video the ffmpeg command below produces from an input of `input_duration`.
/// `-to` is a position in the input, and it is only passed together with `-ss`.
fn requested_output_duration(input_duration: Duration, maybe_start_offset: Option<Duration>, maybe_end_offset: Option<Duration>) -> Duration {
  let end = match (maybe_start_offset, maybe_end_offset) {
    (Some(_), Some(end_offset)) => end_offset.min(input_duration),
    _ => input_duration,
  };
  end.saturating_sub(maybe_start_offset.unwrap_or_default())
}

pub struct Args<'a> {
  pub video_input_path: &'a Path,
  pub video_output_path: &'a Path,
  pub maybe_new_frame_rate: Option<u8>,
  pub maybe_start_offset: Option<Duration>,
  pub maybe_end_offset: Option<Duration>,
}

pub fn ffmpeg_trim_and_resample(args: Args<'_>) -> AnyhowResult<()> {

  let maybe_start_offset = args.maybe_start_offset
      .map(|duration| ffmpeg_timestamp_from_duration(duration));

  let maybe_end_offset = args.maybe_end_offset
      .map(|duration| ffmpeg_timestamp_from_duration(duration));

  let maybe_new_frame_rate = args.maybe_new_frame_rate
      .map(|fps| format!("{}", fps));

  // At the frame cap ffmpeg stops with a success status, so an input that is too long would come
  // back shortened and be stored as if complete. Refuse it before encoding when its duration is
  // known; `-frames:v` below stays as the backstop for inputs whose duration is missing or wrong.
  if args.maybe_new_frame_rate.is_some() {
    let maybe_input_duration = match ffprobe_get_info(args.video_input_path) {
      Ok(info) => info.duration.map(|duration| Duration::from_millis(u64::from(duration.millis))),
      Err(err) => {
        warn!("Could not probe video before resampling: {:?}", err);
        None
      }
    };
    if let Some(input_duration) = maybe_input_duration {
      let requested = requested_output_duration(input_duration, args.maybe_start_offset, args.maybe_end_offset);
      if requested > Duration::from_secs(MAX_RESAMPLED_OUTPUT_SECONDS) {
        bail!("video is too long to resample: {} seconds requested, at most {} seconds",
            requested.as_secs(), MAX_RESAMPLED_OUTPUT_SECONDS);
      }
    }
  }

  let mut command= Command::new("ffmpeg");

  command.arg("-i").arg(&args.video_input_path);

  if let Some(start_offset) = maybe_start_offset.as_deref() {
    // ffmpeg -ss 00:01:00 -to 00:02:00 -i input.mp4 -c copy output.mp4
    // ffmpeg -i movie.mp4 -ss 00:00:03 -t 00:00:08 -async 1 cut.mp4

    command.arg("-ss").arg(start_offset);

    if let Some(end_offset) = maybe_end_offset.as_deref() {
      command.arg("-to").arg(end_offset);
    }
  }

  if let Some(frame_rate) = maybe_new_frame_rate.as_deref() {
    // ffmpeg -i input.mov -r 24 -y output.mov
    // See also: https://stackoverflow.com/questions/45462731/using-ffmpeg-to-change-framerate
    // See also: https://trac.ffmpeg.org/wiki/ChangingFrameRate
    // We might also want to use video filter, eg:
    //     ffmpeg -i input -vf fps=14,crop=480:360:20:0,scale=256:-1 output
    command.arg("-r").arg(frame_rate);

    if let Some(new_frame_rate) = args.maybe_new_frame_rate {
      command.arg("-frames:v").arg(max_output_frames(new_frame_rate).to_string());
    }
  }

  info!("Calling ffmpeg...");

  let mut child = command
      .arg(&args.video_output_path)
      .stdin(Stdio::null())
      .stdout(Stdio::null())
      .stderr(Stdio::piped())
      .spawn()?;

  // Drain stderr while ffmpeg runs (a full pipe would stall it), keeping only the tail.
  let mut stderr_pipe = child.stderr.take();
  let stderr_reader = match std::thread::Builder::new().spawn(move || {
    let mut tail: Vec<u8> = Vec::new();
    if let Some(pipe) = stderr_pipe.as_mut() {
      let mut chunk = [0u8; 8192];
      while let Ok(count) = pipe.read(&mut chunk) {
        if count == 0 {
          break;
        }
        tail.extend_from_slice(&chunk[..count]);
        if tail.len() > STDERR_TAIL_BYTES {
          let excess = tail.len() - STDERR_TAIL_BYTES;
          tail.drain(..excess);
        }
      }
    }
    tail
  }) {
    Ok(reader) => reader,
    Err(error) => {
      let _ = child.kill();
      let _ = child.wait();
      return Err(error.into());
    }
  };

  let started_at = Instant::now();
  let status = loop {
    match child.try_wait()? {
      Some(status) => break status,
      None if started_at.elapsed() > FFMPEG_DEADLINE => {
        let _ = child.kill();
        let _ = child.wait();
        let _ = stderr_reader.join();
        error!("ffmpeg exceeded its {:?} deadline and was killed", FFMPEG_DEADLINE);
        bail!("ffmpeg timed out");
      }
      None => std::thread::sleep(Duration::from_millis(50)),
    }
  };

  let stderr_tail = stderr_reader.join().unwrap_or_default();

  if !status.success() {
    error!("bad exit status: {}", status);

    // Debug-format (escaped): ffmpeg echoes uploaded-file metadata, which may hold newlines.
    error!("ffmpeg stderr (last {} bytes): {:?}", STDERR_TAIL_BYTES, String::from_utf8_lossy(&stderr_tail));

    bail!("ffmpeg failed: {:?}", status.to_string());
  }

  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;
  use tempdir::TempDir;
  use test_utils::test_file_path::test_file_path;

  #[test]
  fn output_frames_are_capped_by_the_frame_rate() {
    assert_eq!(max_output_frames(24), 24 * 7200);
    assert_eq!(max_output_frames(255), 255 * 7200);
  }

  #[test]
  fn requested_length_follows_the_trim_offsets() {
    let hour = Duration::from_secs(3600);
    assert_eq!(requested_output_duration(3 * hour, None, None), 3 * hour);
    assert_eq!(requested_output_duration(3 * hour, Some(hour), None), 2 * hour);
    assert_eq!(requested_output_duration(3 * hour, Some(hour), Some(2 * hour)), hour);
    // `-to` is not passed without `-ss`, and it cannot reach past the end of the input.
    assert_eq!(requested_output_duration(3 * hour, None, Some(hour)), 3 * hour);
    assert_eq!(requested_output_duration(3 * hour, Some(hour), Some(5 * hour)), 2 * hour);
    assert_eq!(requested_output_duration(hour, Some(2 * hour), None), Duration::ZERO);
  }

  #[test]
  fn trims_and_resamples_a_video() {
    let input_path = test_file_path("test_data/video/mov/majoras_mask_intro.mov")
        .expect("test video should exist");
    let temp_dir = TempDir::new_in("/tmp", "ffmpeg_trim_and_resample_test")
        .expect("should create temp dir");
    let output_path = temp_dir.path().join("resampled.mp4");

    ffmpeg_trim_and_resample(Args {
      video_input_path: &input_path,
      video_output_path: &output_path,
      maybe_new_frame_rate: Some(12),
      maybe_start_offset: Some(Duration::from_secs(0)),
      maybe_end_offset: Some(Duration::from_secs(1)),
    }).expect("ffmpeg should succeed");

    let probe = ffprobe::ffprobe(&output_path).expect("ffprobe should read the output");
    let video_stream = probe.streams.iter()
        .find(|s| s.codec_type.as_deref() == Some("video"))
        .expect("should have a video stream");
    assert_eq!(video_stream.r_frame_rate, "12/1");
    let duration: f64 = probe.format.duration.as_deref().expect("duration").parse().expect("number");
    assert!(duration <= 1.5, "output should be trimmed to about a second, got {duration}");
  }

  #[test]
  fn a_failed_ffmpeg_run_is_an_error() {
    let temp_dir = TempDir::new_in("/tmp", "ffmpeg_trim_and_resample_test")
        .expect("should create temp dir");
    let error = ffmpeg_trim_and_resample(Args {
      video_input_path: &temp_dir.path().join("missing.mov"),
      video_output_path: &temp_dir.path().join("out.mp4"),
      maybe_new_frame_rate: None,
      maybe_start_offset: None,
      maybe_end_offset: None,
    }).expect_err("ffmpeg cannot read a missing input");
    assert!(error.to_string().contains("ffmpeg failed"), "{error}");
  }
}
