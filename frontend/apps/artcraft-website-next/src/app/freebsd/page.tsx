import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { TerminalBox } from "@/components/ui/terminal-box";
import { mediaUrl } from "@/lib/links";
import styles from "./page.module.css";
import RevealManager from "@/components/reveal-manager";
import { Accent, PageHeader } from "@/components/page/page-header";
import { SectionEyebrow, SectionShell } from "@/components/landing/section-shell";
import releases from "@/lib/craft-freebsd-assets.json";
import { craftAppName, getCraftApp } from "@/lib/crafting-apps";
import { freebsdReleaseUrl } from "@/lib/freebsd-repo.mjs";

export const metadata: Metadata = {
  title: "FreeBSD packages and downloads",
  description: "Install and update ArtCraft apps on FreeBSD and GhostBSD with pkg.",
  alternates: { canonical: "/freebsd" },
};

const setup = `mkdir -p /usr/local/etc/pkg/keys /usr/local/etc/pkg/repos
fetch -o /usr/local/etc/pkg/keys/artcraft.pub https://getartcraft.com/pkg/artcraft.pub &&
  fetch -o /usr/local/etc/pkg/repos/ArtCraft.conf https://getartcraft.com/freebsd-setup/ArtCraft.conf &&
  pkg update -r ArtCraft`;

export default function FreeBSDPage() {
  return (
    <>
      <RevealManager />
      <PageHeader id="freebsd" index="01" label="FreeBSD packages" annotation="amd64 · aarch64"
        title={<>Install on <Accent>FreeBSD</Accent>.</>}
        lede="Use pkg to install and update stable ArtCraft apps on FreeBSD 15.1 or newer."
        aside={
          <div data-reveal className="mt-8 flex items-center justify-center xl:mt-0 xl:shrink-0">
            {["light", "dark"].map((theme) => (
              // The Foundation provides separate full-color marks for light and dark backgrounds.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={theme} src={mediaUrl(theme === "light" ? "/images/freebsd-logo.png" : "/images/freebsd-logo-dark.png")}
                alt="FreeBSD logo" width={375} height={304} draggable={false}
                className={`h-36 w-auto object-contain sm:h-44 md:h-52 ${theme === "light" ? styles.light : styles.dark}`} />
            ))}
          </div>
        }
      />
      <SectionShell id="setup">
        <SectionEyebrow index="02" label="Repository setup" />
        <div className="flex flex-col gap-8 border-b border-line bg-bg p-6 md:p-10">
          <div>
            <p className="text-sm font-medium text-ink">Run these commands as root to add the ArtCraft signing key and repository. Keep your system package repository enabled for dependencies.</p>
            <TerminalBox command={setup} />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">List the available apps, then install one by its package name. Use <code>pkg upgrade</code> to get updates.</p>
            <TerminalBox command={`pkg rquery -r ArtCraft '%n'

# Example: install PhotoCraft
pkg install photocraft`} />
          </div>
        </div>
      </SectionShell>
      <SectionShell id="downloads">
        <SectionEyebrow index="03" label="Standalone downloads" />
        <div className="px-6 py-8 md:px-10">
          <p className="mb-6 text-muted">Choose a package for your architecture. Apps that only publish an archive are available as tarballs.</p>
          <ul className="divide-y divide-line">
            {Object.entries(releases).map(([key, files]) => {
              const [slug, tag] = key.split("@");
              const app = getCraftApp(slug);
              const name = app ? craftAppName(app) : slug === "stencilcraft" ? "StencilCraft" : "ArtCraft Launcher";
              return (
                <li key={key} className="grid gap-y-2 py-3 sm:grid-cols-[16rem_1fr] sm:items-center sm:gap-x-12">
                  <span className="font-medium">{name} · {tag}</span>
                  <div className="flex flex-wrap gap-2">
                    {["x86_64", "aarch64"].map((arch) => {
                      const builds = files.filter((file) => file.includes(`-freebsd-${arch}.`));
                      const file = builds.find((name) => name.endsWith(".pkg")) ?? builds[0];
                      const label = arch === "x86_64" ? "amd64" : arch;
                      return file && (
                        <Button key={arch} variant="secondary" size="sm"
                          href={freebsdReleaseUrl(slug, tag, file)}
                          aria-label={`Download ${name} for ${label}`}>
                          {label}
                        </Button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </SectionShell>
    </>
  );
}
