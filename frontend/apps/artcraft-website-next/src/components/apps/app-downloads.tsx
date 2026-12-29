"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AppleIcon,
  ArrowDownIcon,
  ArrowDownToLineIcon,
  ChevronDownIcon,
  SquareTerminalIcon,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { WindowsIcon } from "@/components/icons";
import { Button, type ButtonProps } from "@/components/ui";
import { craftLauncherDownloads, craftLauncherReleasePageUrl } from "@/lib/craft-launcher";
import {
  CRAFT_DESKTOP_PLATFORMS,
  type CraftDesktopPlatform,
} from "@/lib/crafting-app-releases";
import type { CraftDownload } from "@/lib/crafting-apps";
import {
  alternateMacosDownload,
  splitMacosPair,
  macosArchLabel,
  orderedMacosPrimaryDownloads,
  pickDownload,
  resolveMacosArchitecture,
  type ArchitectureClientHints,
  type DetectedDesktop,
  type MacosArchitecture,
} from "@/lib/macos-arch";

// OS-aware downloads for /apps/<slug>, modeled on the ArtCraft /download
// page. Detection runs after mount (no user agent on the server), so the
// first paint treats every platform equally and "Your system" arrives with
// hydration. Phones, tablets and Chromebooks keep the neutral layout.

const PLATFORM_ICONS: Record<CraftDesktopPlatform, ReactNode> = {
  macOS: <AppleIcon aria-hidden className="h-5 w-5" />,
  Windows: <WindowsIcon className="h-5 w-5" />,
  Linux: <SquareTerminalIcon aria-hidden className="h-5 w-5" />,
  FreeBSD: <SquareTerminalIcon aria-hidden className="h-5 w-5" />,
};

/**
 * One card per desktop platform: its recommended build as the main button,
 * then every other file for that platform. The visitor's platform is tagged
 * "Your system" and gets the solid button. These are the app's standalone
 * installers (the launcher above them installs the whole family), so each
 * button says "Standalone for <platform>" and each file list names the app.
 */
export function AppPlatformDownloads({
  name,
  downloads,
}: {
  name: string;
  downloads: CraftDownload[];
}) {
  const detected = useDetectedDesktop();

  return (
    <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-4">
      {CRAFT_DESKTOP_PLATFORMS.map((platform, i) => {
        const files = downloads.filter((download) => download.group === platform);
        const detectedDownload = detected?.platform === platform && pickDownload(files, detected);
        const isDetected = !!detectedDownload;
        const main = detectedDownload || pickDownload(files, { platform }) || files.find((file) => platform === "macOS" && file.recommended && file.fileName.endsWith(".dmg"));
        if (!main) return null;
        const primaryDownloads =
          platform === "macOS" ? orderedMacosPrimaryDownloads(files, main) : [main];
        const hasSplitMac = primaryDownloads.length > 1;
        const others = files.filter((download) => !primaryDownloads.includes(download));

        return (
          <article key={platform} data-reveal className="flex min-w-0 flex-col bg-bg">
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-2.5 md:px-8">
              <p className="hud-label text-muted">
                {isDetected ? (
                  <span className="text-(--app-ink,var(--accent-ink))">Your system</span>
                ) : (
                  "Platform"
                )}
              </p>
              <p className="hud-label text-faint">{String(i + 1).padStart(2, "0")}</p>
            </div>
            <div className="flex flex-1 flex-col p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center border border-line text-ink">
                  {PLATFORM_ICONS[platform]}
                </span>
                <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink-strong">
                  {platform}
                </h3>
              </div>
              <p className="mt-5 text-sm text-ink">{main.label}</p>
              <p className="mt-1 text-sm text-muted">{main.description}</p>
              {primaryDownloads.map((download, idx) => {
                const isPrimaryButton = isDetected && download === main;
                const buttonLabel =
                  hasSplitMac && (download.arch === "aarch64" || download.arch === "x86_64")
                    ? `Standalone for macOS (${macosArchLabel(download.arch)})`
                    : `Standalone for ${platform}`;
                return (
                  <Button
                    key={download.href}
                    href={download.href}
                    variant={isPrimaryButton ? "primary" : "secondary"}
                    className={twMerge(
                      idx === 0 ? "mt-6" : "mt-2.5",
                      "w-full whitespace-normal text-center",
                    )}
                  >
                    <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
                    {buttonLabel}
                  </Button>
                );
              })}
              {platform === "FreeBSD" && (
                <Link href="/freebsd" className="hud-label mt-4 text-muted hover:text-ink">FreeBSD package repository →</Link>
              )}
              {others.length > 0 && (
                <>
                  <p className="hud-label mt-8 text-faint">
                    Other {name} files for {platform}
                  </p>
                  <ul className="mt-2 border-t border-line">
                    {others.map((download) => (
                      <li key={download.href} className="border-b border-line">
                        <DownloadRow download={download} />
                      </li>
                    ))}
                  </ul>
                  {platform === "Linux" && (
                    <Link
                      href="/linux"
                      className="hud-label mt-4 inline-flex items-center gap-1.5 text-muted hover:text-ink"
                    >
                      Package repositories (Flatpak, APT & RPM) →
                    </Link>
                  )}
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** A compact file link: label, description and filename. */
export function DownloadRow({ download, className }: { download: CraftDownload; className?: string }) {
  return (
    <a
      href={download.href}
      title={download.fileName}
      className={twMerge(
        "group/file flex items-center justify-between gap-4 py-3 hover:bg-bg-sunken",
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm text-ink">{download.label}</span>
        <span className="block text-sm text-muted">{download.description}</span>
        <span className="mt-1 block truncate font-mono text-[11px] text-faint">
          {download.fileName}
        </span>
      </span>
      <ArrowDownToLineIcon
        aria-hidden
        className="h-4 w-4 shrink-0 text-muted group-hover/file:text-ink"
      />
    </a>
  );
}

/**
 * The app's own hero CTA, used only while ArtCraft Launcher has no release: a
 * direct download once the OS is known, else a jump to #get-it.
 */
export function AppHeroDownloadButton({
  recommended,
  name,
}: {
  recommended: CraftDownload[];
  name: string;
}) {
  const detected = useDetectedDesktop();
  const mine = detected && pickDownload(recommended, detected);
  const altMac = alternateMacosDownload(recommended, mine ?? undefined);
  const mineLabel =
    mine && altMac && (mine.arch === "aarch64" || mine.arch === "x86_64")
      ? `Download for macOS (${macosArchLabel(mine.arch)})`
      : mine
        ? `Download for ${mine.group}`
        : `Download ${name}`;
  return (
    <Button href={mine ? mine.href : "#get-it"} size="lg">
      <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
      {mineLabel}
    </Button>
  );
}

/**
 * ArtCraft Launcher's CTA: a direct download for the visitor's system once
 * it is known (with the file's platform and build underneath), else a jump
 * to `fallbackHref`, where every platform is listed.
 *
 * On Linux, offers the recommended build and a dropdown for other formats.
 * Flatpak is the default where available; RISC-V defaults to the tarball.
 *
 * `children` (the page's other CTAs) share the button's row, and the platform
 * line and all-downloads link sit under that whole row, so they never set a
 * button's width. Below sm the row stacks full width.
 */
export function LauncherDownloadButton({
  recommended,
  allDownloads,
  fallbackHref,
  size = "lg",
  variant = "primary",
  fullWidth = false,
  centered = false,
  className,
  children,
}: {
  recommended: CraftDownload[];
  allDownloads?: CraftDownload[];
  fallbackHref: string;
  size?: ButtonProps["size"];
  variant?: ButtonProps["variant"];
  fullWidth?: boolean;
  centered?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const detected = useDetectedDesktop();
  const mine = detected && pickDownload(recommended, detected);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [selectedDownload, setSelectedDownload] = useState<CraftDownload | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isLinux = detected?.platform === "Linux";
  const downloads = allDownloads ?? (isLinux ? craftLauncherDownloads() : []);
  const linuxDownloads = isLinux
    ? downloads.filter(
        (download) =>
          download.group === "Linux" &&
          (!detected.arch || !download.arch || download.arch === detected.arch),
      )
    : [];

  const linuxOptions = isLinux
    ? [...linuxDownloads].sort(
        (a, b) => linuxFormatPriority(a.fileName) - linuxFormatPriority(b.fileName),
      )
    : [];

  const defaultLinuxDownload =
    linuxOptions.find((d) => d.fileName.endsWith(".flatpak")) ?? mine;
  const activeDownload = selectedDownload ?? defaultLinuxDownload ?? mine;

  const hasLinuxMenu = isLinux && linuxOptions.length > 0 && !!activeDownload;
  const shown = hasLinuxMenu ? activeDownload : mine;
  const altMac = alternateMacosDownload(recommended, shown ?? undefined);
  const macInstallers = splitMacosPair(recommended);
  const isPrimary = variant === "primary";

  const button = hasLinuxMenu ? (
    <div
      ref={menuRef}
      className={twMerge("relative inline-flex items-stretch", fullWidth ? "w-full" : "w-fit")}
    >
      <Button
        href={activeDownload.href}
        size={size}
        variant={variant}
        className="grow pr-4"
      >
        <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
        Download Launcher
      </Button>
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label="Other Linux download formats"
        className={twMerge(
          "flex items-center justify-center transition-colors duration-150 cursor-pointer",
          size === "lg" ? "h-12 px-3.5" : size === "sm" ? "px-2 py-1.5" : "px-3 py-2",
          isPrimary
            ? "bg-invert-bg text-invert-fg border-l border-invert-fg/20 hover:opacity-80"
            : "border border-line-strong border-l-0 bg-bg text-ink hover:bg-invert-bg hover:text-invert-fg",
        )}
      >
        <ChevronDownIcon
          aria-hidden
          className={twMerge(
            "h-4 w-4 transition-transform duration-150",
            menuOpen && "rotate-180",
          )}
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute top-full left-0 z-50 mt-1 w-full min-w-[280px] border border-line bg-bg-raised p-1 shadow-lg text-left"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="hud-label text-[11px] text-faint">Select Linux format</p>
          </div>
          <ul className="flex flex-col">
            {linuxOptions.map((opt) => {
              const isDefault = opt.fileName === defaultLinuxDownload?.fileName;
              const isSelected = activeDownload.fileName === opt.fileName;
              return (
                <li key={opt.href}>
                  <a
                    href={opt.href}
                    download={opt.fileName}
                    role="menuitem"
                    onClick={() => {
                      setSelectedDownload(opt);
                      setMenuOpen(false);
                    }}
                    className={twMerge(
                      "group/opt flex items-center justify-between gap-3 p-2.5 text-left transition-colors duration-150 hover:bg-bg-sunken",
                      isSelected && "bg-ink/5",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="block text-sm font-medium text-ink">
                          {opt.label}
                        </span>
                        {isDefault && (
                          <span className="hud-label text-[10px] text-(--app-ink,var(--accent-ink))">
                            Default
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-muted">
                        {opt.description}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[10px] text-faint">
                        {opt.fileName}
                      </span>
                    </span>
                    <ArrowDownToLineIcon
                      aria-hidden
                      className="h-4 w-4 shrink-0 text-muted group-hover/opt:text-ink"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  ) : detected?.platform === "macOS" && !mine && macInstallers ? (
    macInstallers.map((installer) => (
      <Button key={installer.href} href={installer.href} size={size} variant={variant} className={fullWidth ? "w-full" : undefined}>
        <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
        Download Launcher ({installer.arch === "aarch64" ? "Apple Silicon" : "Intel"})
      </Button>
    ))
  ) : (
    <Button
      href={mine ? mine.href : fallbackHref}
      size={size}
      variant={variant}
      className={fullWidth ? "w-full" : undefined}
    >
      <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
      Download Launcher
    </Button>
  );

  return (
    <div
      className={twMerge(
        "flex flex-col gap-3",
        centered && "w-full max-w-sm items-center text-center sm:max-w-none",
        className,
      )}
    >
      <div
        className={twMerge(
          "flex w-full flex-col gap-3 max-sm:*:w-full sm:flex-row sm:flex-wrap sm:items-start",
          centered && "sm:justify-center",
        )}
      >
        {button}
        {children}
      </div>
      <div className={twMerge("flex flex-col items-start gap-2", centered && "items-center")}>
        {shown?.arch === "riscv64" && (
          <span className="text-xs text-muted">{shown.description}</span>
        )}
        {/* Reserved line, so the layout doesn't shift when detection lands. */}
        <span aria-hidden={!shown} className="hud-label min-h-4 text-faint">
          {shown ? (
            <>
              For {shown.group} · {shown.label}
              {(shown.group === "Linux" || shown.group === "FreeBSD") && (
                <>
                  {" · "}
                  <Link href={shown.group === "FreeBSD" ? "/freebsd" : "/linux"} className="underline hover:text-ink">
                    Repository Setup
                  </Link>
                </>
              )}
            </>
          ) : (
            " "
          )}
        </span>
        {macInstallers && (
          <span aria-hidden={!altMac} className="min-h-10 text-sm sm:min-h-5">
            {altMac && (altMac.arch === "x86_64" || altMac.arch === "aarch64") ? (
              <a href={altMac.href} className="text-muted underline hover:text-ink">
                {altMac.arch === "x86_64"
                  ? "Intel Mac? Download the Intel build"
                  : "Apple Silicon Mac? Download the Apple Silicon build"}
              </a>
            ) : (
              " "
            )}
          </span>
        )}
        <AllLauncherDownloadsLink />
      </div>
    </div>
  );
}

function AllLauncherDownloadsLink() {
  return (
    <a href={craftLauncherReleasePageUrl()} className="text-sm text-muted underline hover:text-ink">
      All launcher downloads (other architectures)
    </a>
  );
}

function linuxFormatPriority(fileName: string): number {
  if (fileName.endsWith(".flatpak")) return 1;
  if (fileName.endsWith(".AppImage")) return 2;
  if (fileName.endsWith(".deb")) return 3;
  if (fileName.endsWith(".rpm")) return 4;
  if (fileName.endsWith(".tar.gz")) return 5;
  return 6;
}

/**
 * Shown under the hero once the direct download is live, so visitors on
 * another machine, CPU or package format can still find their build.
 */
export function AppHeroOtherDownloadsLink() {
  const detected = useDetectedDesktop();
  if (!detected) return null;
  return (
    <a
      href="#get-it"
      className="hud-label flex items-center gap-1.5 text-muted hover:text-ink"
    >
      Other platforms and downloads
      <ArrowDownIcon aria-hidden className="h-3.5 w-3.5" />
    </a>
  );
}

export function useDetectedDesktop(): DetectedDesktop | null {
  const [detected, setDetected] = useState<DetectedDesktop | null>(null);
  useEffect(() => {
    let active = true;
    void detectDesktop().then((desktop) => {
      if (active) setDetected(desktop);
    });
    return () => {
      active = false;
    };
  }, []);
  return detected;
}

async function detectDesktop(): Promise<DetectedDesktop | null> {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(ua)) return null;
  const browser = navigator as Navigator & {
    oscpu?: string;
    userAgentData?: { platform?: string };
  };
  const system = [ua, browser.platform, browser.oscpu, browser.userAgentData?.platform].join(" ");
  if (/FreeBSD|GhostBSD/i.test(system)) {
    return { platform: "FreeBSD", arch: await detectArchitecture(system) };
  }
  if (/Windows/i.test(ua)) return { platform: "Windows" };
  if (/Macintosh|Mac OS X/i.test(ua)) {
    // iPadOS Safari reports itself as a Mac; touch support gives it away.
    if (navigator.maxTouchPoints > 1) return null;
    return { platform: "macOS", arch: await detectMacosArchitecture() };
  }
  if (/Linux/i.test(ua)) {
    return { platform: "Linux", arch: await detectArchitecture(ua) };
  }
  return null;
}

async function detectMacosArchitecture(): Promise<MacosArchitecture | undefined> {
  return resolveMacosArchitecture(await architectureClientHints(["architecture"]));
}

type DesktopArchitecture = "x86_64" | "aarch64" | "riscv64";

async function detectArchitecture(ua: string): Promise<DesktopArchitecture> {
  // Explicit non-x86 UAs remain useful even when hints are blocked.
  const explicit = nonX86Architecture(ua);
  if (explicit) return explicit;
  const hints = await architectureClientHints(["architecture", "bitness"]);
  const hinted = hints?.architecture ?? "";
  const architecture = hints?.bitness === "64" ? `${hinted}64` : hinted;
  return nonX86Architecture(architecture) ?? "x86_64";
}

function nonX86Architecture(value: string): DesktopArchitecture | undefined {
  if (/riscv64/i.test(value)) return "riscv64";
  if (/aarch64|arm64|armv8/i.test(value)) return "aarch64";
  return undefined;
}

async function architectureClientHints(
  hints: ("architecture" | "bitness")[],
): Promise<ArchitectureClientHints | undefined> {
  const clientHints = (navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues?: (hints: string[]) => Promise<ArchitectureClientHints>;
    };
  }).userAgentData;
  try {
    return await clientHints?.getHighEntropyValues?.(hints);
  } catch {
    // Browsers may reject hints. Alternate architecture links remain available.
    return undefined;
  }
}
