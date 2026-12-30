type Clip = { duration: number; mediaToken: string };

// Recreate stores 0 if the browser cannot load metadata. Never quote a partial
// input duration. Send all video tokens so the API can measure the full set.
export function h3MaxReferences(videos: Clip[], audios: Clip[]) {
  const known = ({ duration }: Clip) => Number.isFinite(duration) && duration > 0;
  const probeVideos = videos.some((clip) => !known(clip));
  const overLimit = (clips: Clip[]) =>
    Math.round(clips.filter(known).reduce((sum, clip) => sum + clip.duration, 0) * 1000) > 15_000;

  let error: string | undefined;
  if ([...videos, ...audios].some((clip) => known(clip) && clip.duration < 2)) {
    error = "Each MiniMax H3 Max video or audio reference must be at least 2 seconds.";
  } else if (overLimit(videos) || overLimit(audios)) {
    error = "Use up to 15 seconds of video and 15 seconds of audio.";
  } else if (probeVideos && videos.some((video) => !video.mediaToken)) {
    error = "Wait for your videos to finish uploading.";
  }
  return { probeVideos, error };
}
