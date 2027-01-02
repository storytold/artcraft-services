"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownToLineIcon,
  FilesIcon,
  MemoryStickIcon,
  MonitorIcon,
  AppleIcon,
} from "lucide-react";
import { LinuxIcon, WindowsIcon } from "@/components/icons";
import { SectionShell, SectionEyebrow } from "@/components/landing/section-shell";
import { Accent, PageHeader } from "@/components/page/page-header";
import { Button } from "@/components/ui";
import {
  DOWNLOAD_LINKS,
  DOWNLOAD_VERSIONS,
  DOWNLOADS_ENABLED,
} from "@/lib/download-links";
import { mediaUrl, webappUrl } from "@/lib/links";
import {
  markDownloadInitiated,
  useDetectedPlatform,
  type Platform,
} from "@/lib/use-platform";
import DownloadModal from "./download-modal";
import { ARTCRAFT_STUDIO_RELEASE, artcraftStudioDownloads } from "@/lib/artcraft-studio";
import { DownloadRow, useDetectedDesktop } from "@/components/apps/app-downloads";

type System = {
  id: Platform | "linux";
  os: string;
  short: string;
  icon: ReactNode;
  link: string;
  version: string;
  requirements: { icon: ReactNode; text: string }[];
};

const DEFAULT_LINUX_DOWNLOAD = artcraftStudioDownloads().find(
  (asset) => asset.recommended && asset.arch === "x86_64",
)!;

const SYSTEMS: System[] = [
  {
    id: "windows",
    os: "Windows",
    short: "Windows",
    icon: <WindowsIcon className="h-5 w-5" />,
    link: DOWNLOAD_LINKS.WINDOWS,
    version: DOWNLOAD_VERSIONS.WINDOWS,
    requirements: [
      { icon: <MonitorIcon aria-hidden className="h-4 w-4" />, text: "Windows 10 (64-bit) or newer" },
      { icon: <MemoryStickIcon aria-hidden className="h-4 w-4" />, text: "8 GB RAM recommended" },
      { icon: <FilesIcon aria-hidden className="h-4 w-4" />, text: "2 GB available storage" },
    ],
  },
  {
    id: "macos",
    os: "macOS",
    short: "Mac",
    icon: <AppleIcon aria-hidden className="h-5 w-5" />,
    link: DOWNLOAD_LINKS.MACOS,
    version: DOWNLOAD_VERSIONS.MACOS,
    requirements: [
      { icon: <MonitorIcon aria-hidden className="h-4 w-4" />, text: "macOS 12.0 or newer" },
      { icon: <MemoryStickIcon aria-hidden className="h-4 w-4" />, text: "8 GB RAM recommended" },
      { icon: <FilesIcon aria-hidden className="h-4 w-4" />, text: "2 GB available storage" },
    ],
  },
  {
    id: "linux",
    os: "Linux",
    short: "Linux",
    icon: <LinuxIcon className="h-5 w-5" />,
    link: DEFAULT_LINUX_DOWNLOAD.href,
    version: ARTCRAFT_STUDIO_RELEASE.version,
    requirements: [
      { icon: <MonitorIcon aria-hidden className="h-4 w-4" />, text: "x86_64, ARM64 or RISC-V (glibc 2.35+)" },
      { icon: <MemoryStickIcon aria-hidden className="h-4 w-4" />, text: "8 GB RAM recommended" },
      { icon: <FilesIcon aria-hidden className="h-4 w-4" />, text: "2 GB available storage" },
    ],
  },
];

const STEPS = [
  { title: "Download", description: "Grab the installer for your platform." },
  { title: "Install & sign in", description: "Create a free account or log in." },
  { title: "Create", description: "Start generating artwork immediately." },
];

// `aside` sits beside the header (the Crafting Apps signpost), rendered on
// the server and passed in.
export default function DownloadPage({ aside }: { aside?: ReactNode }) {
  const detected = useDetectedPlatform();
  const desktop = useDetectedDesktop();
  const [modalOpen, setModalOpen] = useState(false);

  const studioLinuxDownloads = artcraftStudioDownloads().filter(
    (asset) => asset.group === "Linux",
  );
  const linuxDownload = desktop?.platform === "Linux"
    ? studioLinuxDownloads.find((asset) => asset.recommended && asset.arch === desktop.arch)
    : undefined;
  const splitMac = DOWNLOAD_LINKS.MACOS !== DOWNLOAD_LINKS.MACOS_INTEL;
  const intelMac = desktop?.platform === "macOS" && desktop.arch === "x86_64";
  const systems = SYSTEMS.map((system) =>
    system.id === "linux" && linuxDownload
      ? { ...system, link: linuxDownload.href }
      : system.id === "macos" && splitMac
        ? { ...system, short: intelMac ? "Mac (Intel)" : "Mac (Apple silicon)", link: intelMac ? DOWNLOAD_LINKS.MACOS_INTEL : DOWNLOAD_LINKS.MACOS }
        : system,
  );
  const detectedSystemId: System["id"] | undefined = linuxDownload
    ? "linux"
    : detected?.platform;
  const detectedSystem: System =
    systems.find((s) => s.id === detectedSystemId) ?? systems[0];
  const isMobile = detected?.mobile ?? false;
  const activeLinuxMain = linuxDownload ?? DEFAULT_LINUX_DOWNLOAD;
  const otherLinuxDownloads = studioLinuxDownloads.filter(
    (download) => download.href !== activeLinuxMain.href,
  );

  // Downloads start natively via the anchor; the modal only invites the
  // visitor to create an account while the installer arrives.
  const onDownloadClick = () => {
    setModalOpen(true);
    markDownloadInitiated();
  };

  return (
    <>
      <PageHeader
        id="download"
        index="01"
        label="Download"
        annotation="ArtCraft Studio · macOS · Windows · Linux · Web"
        title={
          <>
            Download ArtCraft <Accent>Studio</Accent>.
          </>
        }
        lede="The generative AI studio for images and video. Edit on the canvas, compose 3D scenes and render them with the latest models, right on your desktop."
        aside={aside}
      >
        <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
          {detectedSystem.id === "macos" && detected?.downloadUrl === "/download#platforms" && !isMobile && DOWNLOADS_ENABLED ? (
            <Button href="#platforms" size="lg">Choose a Mac download</Button>
          ) : (
            <PrimaryDownloadButton system={detectedSystem} isMobile={isMobile} onClick={onDownloadClick} />
          )}
          <Button href={webappUrl("/")} variant="secondary" size="lg">
            Use on web
          </Button>
        </div>
        <p data-reveal className="hud-label mt-5 text-faint">
          Free · Open source · v{detectedSystem.version}
        </p>
      </PageHeader>

      <SectionShell className="z-[2]">
        <figure>
          <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-2 md:px-10">
            <figcaption className="hud-label text-faint">
              Viewport — 3D scene editor
            </figcaption>
            <p className="hud-label text-faint">Desktop app</p>
          </div>
          <div className="relative w-full overflow-hidden bg-bg-sunken">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mediaUrl("/images/3d-interface-preview.jpg")}
              alt="ArtCraft interface preview"
              width={1920}
              height={945}
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full"
            />
            <span aria-hidden className="tick top-2 left-2 opacity-60" />
            <span aria-hidden className="tick top-2 right-2 opacity-60" />
            <span aria-hidden className="tick bottom-2 left-2 opacity-60" />
            <span aria-hidden className="tick bottom-2 right-2 opacity-60" />
          </div>
        </figure>
      </SectionShell>

      <SectionShell id="platforms">
        <SectionEyebrow index="02" label="Platforms" annotation="macOS · x64 Windows · Linux" />
        <div className="grid gap-px bg-line md:grid-cols-3">
          {systems.map((system, i) => {
            const isDetected = detectedSystemId === system.id && !isMobile;
            return (
              <article key={system.id} className="flex flex-col bg-bg">
                <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-2.5 md:px-8">
                  <p className="hud-label text-muted">
                    {isDetected ? (
                      <span className="text-accent-ink">Your system</span>
                    ) : (
                      "Platform"
                    )}
                  </p>
                  <p className="hud-label text-faint">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center border border-line text-ink">
                      {system.icon}
                    </span>
                    <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink-strong">
                      {system.os}
                    </h2>
                  </div>
                  <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                    {system.requirements.map((req) => (
                      <li key={req.text} className="flex items-center gap-2.5 text-sm text-muted">
                        <span className="text-faint">{req.icon}</span>
                        {req.text}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    {isMobile ? (
                      <Button disabled className="w-full">
                        Desktop only
                      </Button>
                    ) : DOWNLOADS_ENABLED ? (
                      <Button
                        href={system.link}
                        onClick={onDownloadClick}
                        variant={isDetected ? "primary" : "secondary"}
                        className="w-full"
                      >
                        <ArrowDownToLineIcon aria-hidden className="h-4 w-4" />
                        Download for {system.short}
                      </Button>
                    ) : (
                      <Button disabled className="w-full">
                        Temporarily unavailable
                      </Button>
                    )}
                  </div>
                  {system.id === "macos" && splitMac && DOWNLOADS_ENABLED && !isMobile && (
                    <Button href={intelMac ? DOWNLOAD_LINKS.MACOS : DOWNLOAD_LINKS.MACOS_INTEL} variant="secondary" onClick={onDownloadClick}>
                      Download for Mac ({intelMac ? "Apple silicon" : "Intel"})
                    </Button>
                  )}
                  {system.id === "linux" && (
                    <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4">
                      <Link
                        href="/linux"
                        className="hud-label inline-flex items-center gap-1.5 text-muted hover:text-ink"
                      >
                        Package repositories (Flatpak, APT, RPM & Pacman) →
                      </Link>
                      <details className="group">
                        <summary className="hud-label cursor-pointer list-none text-faint hover:text-ink">
                          Other Linux formats & architectures ({otherLinuxDownloads.length}) ▾
                        </summary>
                        <ul className="mt-3 border-t border-line">
                          {otherLinuxDownloads.map((download) => (
                            <li key={download.href} className="border-b border-line">
                              <DownloadRow download={download} />
                            </li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </SectionShell>

      <SectionShell id="quick-start">
        <SectionEyebrow index="03" label="Quick start" annotation="Minutes, not hours" />
        <ol className="grid gap-px bg-line md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="bg-bg p-6 md:p-8">
              <p className="hud-label text-faint">Step {i + 1}</p>
              <h3 className="mt-6 font-display text-2xl font-medium tracking-[-0.02em] text-ink-strong">
                {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </SectionShell>

      <DownloadModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

function PrimaryDownloadButton({
  system,
  isMobile,
  onClick,
}: {
  system: System;
  isMobile: boolean;
  onClick: () => void;
}) {
  if (isMobile) {
    return (
      <Button size="lg" disabled>
        Download on a desktop
      </Button>
    );
  }
  if (!DOWNLOADS_ENABLED) {
    return (
      <Button size="lg" disabled>
        Downloads temporarily unavailable
      </Button>
    );
  }
  return (
    <Button href={system.link} size="lg" onClick={onClick}>
      {system.icon}
      Download for {system.short}
    </Button>
  );
}
