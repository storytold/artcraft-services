// The website's Flatpak OCI index (src/lib/flatpak-oci.ts) resolves each stable app's
// <version>-<arch> tag on GHCR and fails the whole index when one is missing. Releases built with
// stage-flatpak-oci push those tags only once the release is published
// (storytold/craft-common-actions#536), a minute or more after the publication that triggers the
// version updater. The updater uses this to list only a version whose images exist.

export const FLATPAK_OCI_ARCHES = ["x86_64", "aarch64"];

/**
 * "present", "missing" (the registry answered 404) or "unknown" (anything else: the updater then
 * keeps its old behaviour rather than holding a version back on a registry outage).
 */
export async function flatpakOciTagState(image, tag, {
  fetchImpl = fetch,
  registry = "https://ghcr.io",
  timeoutMs = 15 * 1000,
} = {}) {
  try {
    // One budget for both requests, so a slow registry cannot stretch the updater's wait.
    const signal = AbortSignal.timeout(timeoutMs);
    const tokenResponse = await fetchImpl(registry + "/token?scope=repository:" + image + ":pull", { signal });
    if (!tokenResponse.ok) return "unknown";
    const { token } = await tokenResponse.json();
    if (!token) return "unknown";
    const response = await fetchImpl(registry + "/v2/" + image + "/manifests/" + encodeURIComponent(tag), {
      method: "HEAD",
      signal,
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.oci.image.manifest.v1+json, application/vnd.oci.image.index.v1+json",
      },
    });
    if (response.ok) return "present";
    if (response.status === 404) return "missing";
    return "unknown";
  } catch {
    return "unknown";
  }
}

/** False only when the registry says an architecture's <version>-<arch> tag does not exist. */
export async function flatpakOciImagesPushed(image, version, options = {}) {
  for (const arch of FLATPAK_OCI_ARCHES) {
    if ((await flatpakOciTagState(image, version + "-" + arch, options)) === "missing") return false;
  }
  return true;
}

/**
 * The newest of versions (sorted oldest first) whose Flatpak OCI images are pushed. A release
 * published within freshMs gets until waitMs after the first check (wall clock, not summed
 * sleeps) for its publish job to push them; an older one
 * whose images never arrived is passed over for the next newest. When none has images it
 * returns the newest, as before, so a package that never had images is not held back.
 */
export async function newestWithFlatpakImages(versions, {
  pushed,
  clock = Date.now,
  now = clock(),
  freshMs = 30 * 60 * 1000,
  waitMs = 10 * 60 * 1000,
  pollMs = 30 * 1000,
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
  warn = () => {},
} = {}) {
  if (versions.length === 0) return undefined;
  const newest = versions[versions.length - 1];
  if (await pushed(newest.text)) return newest;
  const published = Date.parse(newest.publishedAt ?? "");
  if (Number.isFinite(published) && now - published < freshMs) {
    const deadline = now + waitMs;
    while (clock() < deadline) {
      await sleep(Math.min(pollMs, Math.max(0, deadline - clock())));
      if (await pushed(newest.text)) return newest;
    }
  }
  for (let i = versions.length - 2; i >= 0; i--) {
    if (await pushed(versions[i].text)) {
      warn(newest.tag + " has no Flatpak OCI images yet: listing " + versions[i].tag + " until they are pushed");
      return versions[i];
    }
  }
  warn("no release has Flatpak OCI images: listing " + newest.tag);
  return newest;
}
