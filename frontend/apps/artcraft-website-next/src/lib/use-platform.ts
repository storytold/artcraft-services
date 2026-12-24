"use client";

import { useEffect, useState } from "react";
import { useDetectedDesktop } from "@/components/apps/app-downloads";
import { DOWNLOAD_LINKS, DOWNLOAD_VERSIONS } from "./download-links";

export type Platform = "windows" | "macos";

export type DetectedPlatform = {
  platform: Platform;
  mobile: boolean;
  /** "Mac" | "Windows" for CTA labels. */
  short: string;
  downloadUrl: string;
  version: string;
};

// Platform detection runs after mount (there is no user agent on the
// server), so the first paint is the neutral, complete page and the
// "your system" affordances arrive with hydration. Ported from the Vite
// site's react-device-detect usage; null until hydrated.
export function useDetectedPlatform(): DetectedPlatform | null {
  const [state, setState] = useState<DetectedPlatform | null>(null);
  useEffect(() => {
    const ua = navigator.userAgent;
    const mac = /Macintosh|Mac OS X/i.test(ua);
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (mac && navigator.maxTouchPoints > 1);
    setState(
      mac
        ? {
            platform: "macos",
            mobile,
            short: "Mac",
            downloadUrl: DOWNLOAD_LINKS.MACOS,
            version: DOWNLOAD_VERSIONS.MACOS,
          }
        : {
            platform: "windows",
            mobile,
            short: "Windows",
            downloadUrl: DOWNLOAD_LINKS.WINDOWS,
            version: DOWNLOAD_VERSIONS.WINDOWS,
          },
    );
  }, []);
  const desktop = useDetectedDesktop();
  if (state?.platform === "macos" && DOWNLOAD_LINKS.MACOS !== DOWNLOAD_LINKS.MACOS_INTEL) {
    if (desktop?.arch === "x86_64") return { ...state, short: "Mac (Intel)", downloadUrl: DOWNLOAD_LINKS.MACOS_INTEL };
    if (desktop?.arch === "aarch64") return { ...state, short: "Mac (Apple silicon)" };
    return { ...state, downloadUrl: "/download#platforms" };
  }
  return state;
}

const DOWNLOAD_INITIATED_KEY = "artcraft_download_initiated";

// Flag read by the webapp's onboarding so it knows the visitor came in
// via a desktop download.
export function markDownloadInitiated(): void {
  try {
    localStorage.setItem(DOWNLOAD_INITIATED_KEY, "true");
  } catch {
    // Storage unavailable; nothing depends on the flag.
  }
}
