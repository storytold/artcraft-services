"use client";

import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { DiscordIcon, GitHubIcon, XSocialIcon } from "@/components/icons";
import type { StarCounts } from "@/lib/github-stars";
import {
  GITHUB_ORG_URL,
  LAUNCHER_REPO_NAME,
  SOCIAL_LINKS,
  STUDIO_REPO_NAME,
} from "@/lib/links";

// First path segment of the pages that sell ArtCraft Studio.
const STUDIO_SECTIONS = new Set([
  "studio",
  "download",
  "pricing",
  "minimax-h3",
  "seedance-2",
  "seedance2-5",
]);

const compactNumber = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Discord | X | GitHub stars. The stars follow the page's product: the app on
// /apps/<slug>, Studio on its own pages, ArtCraft Launcher everywhere else.
export default function SocialLinks({
  starCounts,
}: {
  starCounts: StarCounts;
}) {
  const repo = pageRepo(usePathname(), starCounts);
  const count = starCounts[repo];
  const stars = count === null ? null : compactNumber.format(count).toLowerCase();
  const links = [
    {
      href: SOCIAL_LINKS.DISCORD,
      label: "Join the ArtCraft Discord",
      icon: <DiscordIcon className="h-4 w-4" />,
    },
    {
      href: SOCIAL_LINKS.X,
      label: "Follow ArtCraft on X",
      icon: <XSocialIcon className="h-3.5 w-3.5" />,
    },
    {
      href: `${GITHUB_ORG_URL}/${repo}`,
      label: `Star ${repo} on GitHub${stars ? ` (${stars} stars)` : ""}`,
      icon: <GitHubIcon className="h-4 w-4" />,
      stars,
    },
  ];

  return links.map((link) => (
    <a
      key={link.label}
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={link.label}
      title={link.label}
      className={twMerge(
        "flex w-12 items-center justify-center gap-2 border-l border-line text-muted hover:bg-invert-bg hover:text-invert-fg",
        // One width for every count, so the nav holds still between pages.
        link.stars && "w-24",
      )}
    >
      {link.icon}
      {link.stars && (
        <span className="font-mono text-xs font-medium tabular-nums">{link.stars}</span>
      )}
    </a>
  ));
}

function pageRepo(pathname: string, starCounts: StarCounts): string {
  const [, section, slug] = pathname.split("/");
  if (section === "apps" && slug && Object.hasOwn(starCounts, slug)) return slug;
  return STUDIO_SECTIONS.has(section) ? STUDIO_REPO_NAME : LAUNCHER_REPO_NAME;
}
