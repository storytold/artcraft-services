import { expect, test } from "@playwright/test";
import { craftReleaseDownloads, freebsdReleaseAssets, getCraftApp, releaseDownloads, type CraftDownload } from "../src/lib/crafting-apps";
import { craftLauncherDownloads } from "../src/lib/craft-launcher";
import splitMacosReleases from "../src/lib/craft-macos-split-releases.json";
import { CRAFT_APP_RELEASES, type CraftRelease } from "../src/lib/crafting-app-releases";
import {
  alternateMacosDownload,
  hasSplitMacosDownloads,
  orderedMacosPrimaryDownloads,
  pickDownload,
  resolveMacosArchitecture,
} from "../src/lib/macos-arch";

// Firefox on FreeBSD, reported at https://bugzilla.mozilla.org/show_bug.cgi?id=1876632
const FREEBSD_UA = "Mozilla/5.0 (X11; FreeBSD amd64; rv:122.0) Gecko/20100101 Firefox/122.0";
const MIXED_FREEBSD_UA = "Mozilla/5.0 (X11; FreeBSD amd64; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0";
// Synthetic fixture for browsers that explicitly identify GhostBSD.
const GHOSTBSD_UA = "Mozilla/5.0 (X11; GhostBSD amd64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36";
const LINUX_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36";
const MACOS_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

test("expands split Studio DMGs to the published architecture-specific names", () => {
  const release: CraftRelease = {
    version: "123.45.6",
    tag: "artcraft-v123.45.6",
    assets: [{
      group: "macOS", arch: "universal", file: "ArtCraft_{version}_universal.dmg",
      label: "Disk image (Universal)", description: "Both Mac architectures.", recommended: true,
    }],
  };
  const repo = "https://github.com/storytold/artcraft";
  const base = `${repo}/releases/download/${release.tag}`;
  const splitTags = splitMacosReleases as string[];
  expect(releaseDownloads(repo, "artcraft", release).map(({ href }) => href))
    .toEqual([`${base}/ArtCraft_123.45.6_universal.dmg`]);
  splitTags.push(`artcraft@${release.tag}`);
  try {
    expect(releaseDownloads(repo, "artcraft", release).map(({ arch, href }) => [arch, href])).toEqual([
      ["aarch64", `${base}/ArtCraft_123.45.6_aarch64.dmg`],
      ["x86_64", `${base}/ArtCraft_123.45.6_x64.dmg`],
    ]);
  } finally {
    splitTags.pop();
  }
});

for (const { name, userAgent, platform, arch } of [
  { name: "FreeBSD", userAgent: FREEBSD_UA, arch: "x86_64" },
  { name: "FreeBSD with a Linux compatibility token", userAgent: MIXED_FREEBSD_UA, arch: "x86_64" },
  { name: "GhostBSD", userAgent: GHOSTBSD_UA, arch: "x86_64" },
  { name: "GhostBSD with a Linux user agent", userAgent: LINUX_UA, platform: "FreeBSD aarch64", arch: "aarch64" },
]) {
  test.describe(`downloads for ${name}`, () => {
    test.use({ userAgent });

    test("offers FreeBSD launcher and standalone downloads", async ({ page }) => {
      if (platform) {
        await page.addInitScript((value) => Object.defineProperty(navigator, "platform", { value }), platform);
      }
      await page.goto("/apps/photocraft");
      const launcher = page.getByRole("link", { name: "Download Launcher" }).first();
      await expect(launcher).toHaveAttribute("href", new RegExp(`artcraft-launcher-.*-freebsd-${arch}\\.(?:pkg|tar\\.gz)$`));
      const card = page.locator("article").filter({ has: page.getByRole("heading", { name: "FreeBSD" }) });
      await expect(card.getByText("Your system")).toBeVisible();
      await expect(card.getByRole("link", { name: "Standalone for FreeBSD" }))
        .toHaveAttribute("href", new RegExp(`photocraft-.*-freebsd-${arch}\\.(?:pkg|tar\\.gz)$`));
    });
  });
}

test("prefers a FreeBSD package independently for each architecture", () => {
  const x64Archive = "example-1.0-freebsd-x86_64.tar.gz";
  const x64Package = "example-1.0-freebsd-x86_64.pkg";
  const armArchive = "example-1.0-freebsd-aarch64.tar.gz";
  const assets = freebsdReleaseAssets([x64Archive, armArchive, x64Package]);
  expect(assets.filter((asset) => asset.recommended).map((asset) => asset.file))
    .toEqual([x64Package, armArchive]);
  expect(assets.map((asset) => asset.file)).toContain(x64Archive);
});

test.describe("downloads for Linux", () => {
  test.use({ userAgent: LINUX_UA });

  test("continues to offer the Linux launcher", async ({ page }) => {
    await page.goto("/apps/photocraft");
    await expect(page.getByRole("link", { name: "Download Launcher" }).first())
      .toHaveAttribute("href", /artcraft-launcher-.*-linux-x86_64\.flatpak$/);
  });

  test("links to documentation on craft.wiki as the second option", async ({ page }) => {
    await page.goto("/apps/photocraft");
    const hero = page.locator("#photocraft");
    const docButton = hero.getByRole("link", { name: "Documentation" });
    await expect(docButton).toHaveAttribute("href", "https://craft.wiki/apps/photocraft/overview/");
    await expect(docButton).toHaveAttribute("target", "_blank");

    const launcherButton = hero.getByRole("link", { name: "Download Launcher" }).first();
    const discordButton = hero.getByRole("link", { name: "Join the ArtCraft Discord" });
    const docAfterLauncher = await launcherButton.evaluate((el, target) => {
      return (el.compareDocumentPosition(target!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }, await docButton.elementHandle());
    const discordAfterDoc = await docButton.evaluate((el, target) => {
      return (el.compareDocumentPosition(target!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }, await discordButton.elementHandle());
    expect(docAfterLauncher).toBe(true);
    expect(discordAfterDoc).toBe(true);
  });

  test("links to documentation on craft.wiki for figcraft as the second option", async ({ page }) => {
    await page.goto("/apps/figcraft");
    const hero = page.locator("#figcraft");
    const docButton = hero.getByRole("link", { name: "Documentation" });
    await expect(docButton).toHaveAttribute("href", "https://craft.wiki/apps/figcraft/overview/");
    await expect(docButton).toHaveAttribute("target", "_blank");

    const launcherButton = hero.getByRole("link", { name: "Download Launcher" }).first();
    const discordButton = hero.getByRole("link", { name: "Join the ArtCraft Discord" });
    const docAfterLauncher = await launcherButton.evaluate((el, target) => {
      return (el.compareDocumentPosition(target!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }, await docButton.elementHandle());
    const discordAfterDoc = await docButton.evaluate((el, target) => {
      return (el.compareDocumentPosition(target!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    }, await discordButton.elementHandle());
    expect(docAfterLauncher).toBe(true);
    expect(discordAfterDoc).toBe(true);
  });
});

for (const [path, repo] of [
  ["/", "craft-launcher"],
  ["/studio", "artcraft"],
  ["/apps/photocraft", "photocraft"],
  ["/apps/lightcraft", "lightcraft"],
]) {
  test(`nav and hero on ${path} link to Discord, X and the ${repo} repo`, async ({ page }) => {
    await page.goto(path);
    for (const links of [page.locator("#site-nav"), page.locator("main").getByRole("group", { name: "Community links" }).first()]) {
      await expect(links.getByRole("link", { name: "Discord" })).toHaveAttribute("href", "https://discord.gg/artcraft");
      await expect(links.getByRole("link", { name: "on X" })).toHaveAttribute("href", "https://x.com/get_artcraft");
      await expect(links.getByRole("link", { name: `Star ${repo} on GitHub` }))
        .toHaveAttribute("href", `https://github.com/storytold/${repo}`);
    }
  });
}

test.describe("macOS architecture detection and download selection", () => {
  const splitMacosDownloads: CraftDownload[] = [
    {
      group: "macOS",
      label: "Disk image (Apple Silicon)",
      description: "M1 and newer Macs.",
      arch: "aarch64",
      recommended: true,
      fileName: "photocraft-0.25.0-macos-aarch64.dmg",
      href: "https://example.invalid/photocraft-0.25.0-macos-aarch64.dmg",
    },
    {
      group: "macOS",
      label: "Disk image (Intel)",
      description: "Intel-based Macs.",
      arch: "x86_64",
      recommended: true,
      fileName: "photocraft-0.25.0-macos-x86_64.dmg",
      href: "https://example.invalid/photocraft-0.25.0-macos-x86_64.dmg",
    },
    {
      group: "macOS",
      label: "Command-line tool (Apple Silicon)",
      description: "Headless CLI for Apple Silicon.",
      arch: "aarch64",
      fileName: "photocraft-cli-0.25.0-macos-aarch64.zip",
      href: "https://example.invalid/photocraft-cli-0.25.0-macos-aarch64.zip",
    },
  ];

  const universalOnlyDownloads: CraftDownload[] = [
    {
      group: "macOS",
      label: "Disk image (Universal)",
      description: "Apple silicon and Intel Macs.",
      arch: "universal",
      recommended: true,
      fileName: "photocraft-0.24.1-macos-universal.dmg",
      href: "https://example.invalid/photocraft-0.24.1-macos-universal.dmg",
    },
  ];

  const linuxDownloads: CraftDownload[] = [
    {
      group: "Linux",
      label: "Flatpak (x86_64)",
      description: "Sandboxed.",
      arch: "x86_64",
      recommended: true,
      fileName: "photocraft-0.25.0-linux-x86_64.flatpak",
      href: "https://example.invalid/photocraft-0.25.0-linux-x86_64.flatpak",
    },
    {
      group: "Linux",
      label: "Flatpak (ARM64)",
      description: "Sandboxed on ARM64.",
      arch: "aarch64",
      recommended: true,
      fileName: "photocraft-0.25.0-linux-aarch64.flatpak",
      href: "https://example.invalid/photocraft-0.25.0-linux-aarch64.flatpak",
    },
  ];

  test("resolves client hints and leaves an unavailable or unrecognized CPU unknown", () => {
    expect(resolveMacosArchitecture({ architecture: "arm" })).toBe("aarch64");
    expect(resolveMacosArchitecture({ architecture: "arm64" })).toBe("aarch64");
    expect(resolveMacosArchitecture({ architecture: "x86" })).toBe("x86_64");
    expect(resolveMacosArchitecture({ architecture: "X86_64" })).toBe("x86_64");
    expect(resolveMacosArchitecture({ architecture: " x64 " })).toBe("x86_64");
    expect(resolveMacosArchitecture(undefined)).toBeUndefined();
    expect(resolveMacosArchitecture({})).toBeUndefined();
    expect(resolveMacosArchitecture({ architecture: "other" })).toBeUndefined();
    expect(resolveMacosArchitecture({ architecture: "" })).toBeUndefined();
  });

  test("selects native macOS build and surfaces the alternate architecture", () => {
    const armMain = pickDownload(splitMacosDownloads, { platform: "macOS", arch: "aarch64" });
    expect(armMain?.fileName).toBe("photocraft-0.25.0-macos-aarch64.dmg");
    expect(alternateMacosDownload(splitMacosDownloads, armMain)?.fileName)
      .toBe("photocraft-0.25.0-macos-x86_64.dmg");

    const intelMain = pickDownload(splitMacosDownloads, { platform: "macOS", arch: "x86_64" });
    expect(intelMain?.fileName).toBe("photocraft-0.25.0-macos-x86_64.dmg");
    expect(alternateMacosDownload(splitMacosDownloads, intelMain)?.fileName)
      .toBe("photocraft-0.25.0-macos-aarch64.dmg");

    const neutralMain = pickDownload(splitMacosDownloads, { platform: "macOS" });
    expect(neutralMain).toBeUndefined();

    // Card button order stays fixed (Apple Silicon first, Intel second) regardless of detected CPU.
    expect(orderedMacosPrimaryDownloads(splitMacosDownloads, armMain!).map((d) => d.arch))
      .toEqual(["aarch64", "x86_64"]);
    expect(orderedMacosPrimaryDownloads(splitMacosDownloads, intelMain!).map((d) => d.arch))
      .toEqual(["aarch64", "x86_64"]);
  });

  test("ignores universal DMGs and recommended CLI zips when picking the alternate macOS build", () => {
    const bridgeAndRecommendedCli: CraftDownload[] = [
      ...universalOnlyDownloads,
      splitMacosDownloads[0],
      {
        ...splitMacosDownloads[2],
        recommended: true,
      },
      splitMacosDownloads[1],
    ];
    const armMain = pickDownload(bridgeAndRecommendedCli, { platform: "macOS", arch: "aarch64" });
    expect(armMain?.fileName).toBe("photocraft-0.25.0-macos-aarch64.dmg");
    expect(alternateMacosDownload(bridgeAndRecommendedCli, armMain)?.fileName)
      .toBe("photocraft-0.25.0-macos-x86_64.dmg");

    const intelMain = pickDownload(bridgeAndRecommendedCli, { platform: "macOS", arch: "x86_64" });
    expect(intelMain?.fileName).toBe("photocraft-0.25.0-macos-x86_64.dmg");
    expect(alternateMacosDownload(bridgeAndRecommendedCli, intelMain)?.fileName)
      .toBe("photocraft-0.25.0-macos-aarch64.dmg");

    // Even before hydration (when neutral pick selects universal), keep the split pair stable.
    const neutralBridge = pickDownload(bridgeAndRecommendedCli, { platform: "macOS" });
    expect(orderedMacosPrimaryDownloads(bridgeAndRecommendedCli, neutralBridge!).map((d) => d.arch))
      .toEqual(["aarch64", "x86_64"]);
    expect(hasSplitMacosDownloads(bridgeAndRecommendedCli)).toBe(true);
    expect(hasSplitMacosDownloads(universalOnlyDownloads)).toBe(false);
  });

  test("falls back cleanly to universal builds without a duplicate alternate link", () => {
    const armFallback = pickDownload(universalOnlyDownloads, { platform: "macOS", arch: "aarch64" });
    const intelFallback = pickDownload(universalOnlyDownloads, { platform: "macOS", arch: "x86_64" });
    expect(armFallback?.fileName).toBe("photocraft-0.24.1-macos-universal.dmg");
    expect(intelFallback?.fileName).toBe("photocraft-0.24.1-macos-universal.dmg");
    expect(alternateMacosDownload(universalOnlyDownloads, armFallback)).toBeUndefined();
    expect(orderedMacosPrimaryDownloads(universalOnlyDownloads, armFallback!).map((d) => d.arch))
      .toEqual(["universal"]);
    expect(alternateMacosDownload(linuxDownloads, linuxDownloads[0])).toBeUndefined();
  });
});

for (const hintState of ["arm", "x86", "missing", "rejected"] as const) {
  test.describe(`downloads for macOS with ${hintState} client hints`, () => {
    test.use({ userAgent: MACOS_UA });

    test("queries architecture hints and offers macOS launcher and standalone downloads", async ({ page }) => {
      await page.addInitScript((state) => {
        const w = window as Window & { __requestedHints?: string[][] };
        w.__requestedHints = [];
        const value = state === "missing" ? undefined : {
          getHighEntropyValues: async (hints: string[]) => {
            w.__requestedHints?.push(hints);
            if (state === "rejected") throw new Error("Client hints unavailable");
            return { architecture: state };
          },
        };
        Object.defineProperty(navigator, "userAgentData", {
          configurable: true,
          value,
        });
      }, hintState);

      await page.goto("/apps/photocraft");
      const cpu = hintState === "arm" ? "aarch64" : hintState === "x86" ? "x86_64" : undefined;
      const hero = page.locator("#photocraft");
      const splitLauncher = hasSplitMacosDownloads(craftLauncherDownloads());
      if (splitLauncher && !cpu) {
        await expect(hero.getByRole("link", { name: "Download Launcher (Apple Silicon)", exact: true }))
          .toHaveAttribute("href", /artcraft-launcher-.*-macos-aarch64\.dmg$/);
        await expect(hero.getByRole("link", { name: "Download Launcher (Intel)", exact: true }))
          .toHaveAttribute("href", /artcraft-launcher-.*-macos-x86_64\.dmg$/);
      } else {
        const arch = splitLauncher ? cpu : "universal";
        await expect(hero.getByRole("link", { name: "Download Launcher", exact: true }))
          .toHaveAttribute("href", new RegExp(`artcraft-launcher-.*-macos-${arch}\\.dmg$`));
      }
      const card = page.locator("article").filter({ has: page.getByRole("heading", { name: "macOS", exact: true }) });
      const splitApp = hasSplitMacosDownloads(craftReleaseDownloads(getCraftApp("photocraft")!, CRAFT_APP_RELEASES.photocraft!));
      if (splitApp) {
        await expect(card.getByRole("link", { name: "Standalone for macOS (Apple Silicon)", exact: true }))
          .toHaveAttribute("href", /photocraft-.*-macos-aarch64\.dmg$/);
        await expect(card.getByRole("link", { name: "Standalone for macOS (Intel)", exact: true }))
          .toHaveAttribute("href", /photocraft-.*-macos-x86_64\.dmg$/);
      } else {
        await expect(card.getByRole("link", { name: "Standalone for macOS", exact: true }))
          .toHaveAttribute("href", /photocraft-.*-macos-universal\.dmg$/);
      }
      await expect(card.getByText("Your system")).toHaveCount(cpu || !splitApp ? 1 : 0);

      if (hintState !== "missing") {
        const requestedHints = await page.evaluate(
          () => (window as Window & { __requestedHints?: string[][] }).__requestedHints ?? [],
        );
        expect(requestedHints.some((hints) => hints.includes("architecture"))).toBe(true);
      }
    });
  });
}

test.describe("downloads for iPadOS masquerading as macOS", () => {
  test.use({ userAgent: MACOS_UA });

  test("keeps the neutral layout when touch points indicate iPadOS", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "maxTouchPoints", {
        configurable: true,
        value: 5,
      });
    });

    await page.goto("/apps/photocraft");
    const macCard = page.locator("article").filter({ has: page.getByRole("heading", { name: "macOS", exact: true }) });
    await expect(macCard.getByRole("link", { name: /^Standalone for macOS/ }).first()).toBeVisible();
    await expect(page.getByText("Your system")).toHaveCount(0);
  });
});
