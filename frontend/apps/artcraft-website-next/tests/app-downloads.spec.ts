import { expect, test } from "@playwright/test";
import { freebsdReleaseAssets } from "../src/lib/crafting-apps";

// Firefox on FreeBSD, reported at https://bugzilla.mozilla.org/show_bug.cgi?id=1876632
const FREEBSD_UA = "Mozilla/5.0 (X11; FreeBSD amd64; rv:122.0) Gecko/20100101 Firefox/122.0";
const MIXED_FREEBSD_UA = "Mozilla/5.0 (X11; FreeBSD amd64; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0";
// Synthetic fixture for browsers that explicitly identify GhostBSD.
const GHOSTBSD_UA = "Mozilla/5.0 (X11; GhostBSD amd64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36";
const LINUX_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36";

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
    const discordButton = hero.getByRole("link", { name: "Join the Discord" });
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
    const discordButton = hero.getByRole("link", { name: "Join the Discord" });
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
