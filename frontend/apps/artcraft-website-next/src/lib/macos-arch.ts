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
 * missing, unknown, or rejected hint defaults to Apple Silicon (`aarch64`).
 */
export function resolveMacosArchitecture(
  hints?: ArchitectureClientHints,
): MacosArchitecture {
  const arch = hints?.architecture?.trim().toLowerCase() ?? "";
  if (arch === "x86" || arch === "x86_64" || arch === "x86-64" || arch === "x64") {
    return "x86_64";
  }
  return "aarch64";
}

/** The platform's first recommended file, or one matching the detected CPU if any. */
export function pickDownload(
  downloads: readonly CraftDownload[],
  { platform, arch }: DetectedDesktop,
): CraftDownload | undefined {
  const candidates = downloads.filter(
    (download) => download.group === platform && download.recommended,
  );
  const matching = candidates.find((download) => arch && download.arch === arch);
  return platform === "FreeBSD" && arch ? matching : matching ?? candidates[0];
}

/**
 * When macOS ships separate Apple Silicon and Intel builds, return the other
 * recommended macOS build so Intel visitors on Safari or Firefox (where client
 * hints are unavailable) still see a direct download beside the primary CTA.
 * Returns `undefined` while only a single universal DMG is published.
 */
export function alternateMacosDownload(
  downloads: readonly CraftDownload[],
  selected: CraftDownload | undefined,
): CraftDownload | undefined {
  if (!selected || selected.group !== "macOS") return undefined;
  return downloads.find(
    (download) =>
      download.group === "macOS" &&
      download.recommended &&
      download.href !== selected.href,
  );
}
