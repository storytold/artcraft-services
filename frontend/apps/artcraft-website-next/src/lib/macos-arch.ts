import type { CraftDesktopPlatform } from "./crafting-app-releases";
import type { CraftDownload } from "./crafting-apps";

export type MacosArchitecture = "aarch64" | "x86_64";

export type DetectedDesktop = {
  platform: CraftDesktopPlatform;
  arch?: CraftDownload["arch"];
};

export type ArchitectureClientHints = {
  architecture?: string;
  bitness?: string;
};

/**
 * Map User-Agent Client Hints `architecture` to a macOS release architecture.
 *
 * Safari and Firefox do not expose `navigator.userAgentData` and freeze the
 * User-Agent string to `Intel Mac OS X` even on Apple Silicon Macs, so any
 * missing, unknown, or rejected hint leaves the CPU unknown.
 */
export function resolveMacosArchitecture(
  hints?: ArchitectureClientHints,
): MacosArchitecture | undefined {
  const arch = hints?.architecture?.trim().toLowerCase() ?? "";
  if (arch === "x86" || arch === "x86_64" || arch === "x86-64" || arch === "x64") {
    return "x86_64";
  }
  if (arch === "arm" || arch === "arm64" || arch === "aarch64") return "aarch64";
  return undefined;
}

export function macosArchLabel(arch: MacosArchitecture): string {
  return arch === "aarch64" ? "Apple Silicon" : "Intel";
}

/** The platform's first recommended file, or one matching the detected CPU if any. */
export function pickDownload(
  downloads: readonly CraftDownload[],
  { platform, arch }: DetectedDesktop,
): CraftDownload | undefined {
  const candidates = downloads.filter(
    (download) => download.group === platform && download.recommended,
  );
  if (platform === "macOS") {
    const images = candidates.filter((download) => download.fileName.endsWith(".dmg"));
    return images.find((download) => arch && download.arch === arch)
      ?? images.find((download) => download.arch === "universal" || !download.arch);
  }
  const matching = candidates.find((download) => arch && download.arch === arch);
  return platform === "FreeBSD" && arch ? matching : matching ?? candidates[0];
}

/**
 * When macOS ships separate Apple Silicon and Intel builds, return the
 * recommended macOS download for the opposite CPU and same file extension
 * (e.g. `.dmg`), so Intel visitors on Safari or Firefox (where client hints
 * are unavailable) still see a direct Intel download beside the primary CTA.
 * Never returns a universal build or a different file type (such as a CLI zip).
 */
export function alternateMacosDownload(
  downloads: readonly CraftDownload[],
  selected: CraftDownload | undefined,
): CraftDownload | undefined {
  if (!selected || selected.group !== "macOS") return undefined;
  if (selected.arch !== "aarch64" && selected.arch !== "x86_64") return undefined;
  const opposite: MacosArchitecture = selected.arch === "aarch64" ? "x86_64" : "aarch64";
  const selectedExt = fileExtension(selected.fileName);
  return downloads.find(
    (download) =>
      download.group === "macOS" &&
      download.recommended &&
      download.arch === opposite &&
      fileExtension(download.fileName) === selectedExt,
  );
}

/**
 * Ordered primary buttons for a platform card. When macOS publishes separate
 * Apple Silicon and Intel DMGs, derive the pair independently of `selected`
 * and keep Apple Silicon first and Intel second so buttons never shift or swap
 * targets during hydration (including on bridge catalogs that also list a
 * universal DMG). Falls back to `[selected]` while only universal exists.
 */
export function orderedMacosPrimaryDownloads(
  downloads: readonly CraftDownload[],
  selected: CraftDownload,
): CraftDownload[] {
  const pair = splitMacosPair(downloads, fileExtension(selected.fileName));
  return pair ?? [selected];
}

/** True when the list contains both Apple Silicon and Intel recommended macOS DMGs. */
export function hasSplitMacosDownloads(downloads: readonly CraftDownload[]): boolean {
  return splitMacosPair(downloads, ".dmg") !== undefined;
}

export function splitMacosPair(
  downloads: readonly CraftDownload[],
  ext = ".dmg",
): [CraftDownload, CraftDownload] | undefined {
  const arm = downloads.find(
    (download) =>
      download.group === "macOS" &&
      download.recommended &&
      download.arch === "aarch64" &&
      fileExtension(download.fileName) === ext,
  );
  const intel = downloads.find(
    (download) =>
      download.group === "macOS" &&
      download.recommended &&
      download.arch === "x86_64" &&
      fileExtension(download.fileName) === ext,
  );
  return arm && intel ? [arm, intel] : undefined;
}

function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : "";
}
