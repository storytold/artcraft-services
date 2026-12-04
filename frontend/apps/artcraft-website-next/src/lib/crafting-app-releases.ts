import type { CraftAppSlug } from "./crafting-apps";

// GitHub releases for the Crafting Apps, which drive every download button on
// the /apps pages.
//
// To bump an app: change its version in CRAFT_APP_RELEASES (each app has its
// own, e.g. `craftRelease("0.4.0")`).
// To hide an app's downloads (Discord waitlist instead): set it to null.
// If a release renames, adds or drops files, edit CRAFT_RELEASE_ASSETS, or
// pass a custom list as craftRelease's second argument for a single app.
//
// Release tags are `v<version>` and live at github.com/storytold/<slug>.

export type CraftDesktopPlatform = "macOS" | "Windows" | "Linux" | "FreeBSD";

/** Order of the per-platform download buttons. */
export const CRAFT_DESKTOP_PLATFORMS: CraftDesktopPlatform[] = ["macOS", "Windows", "Linux", "FreeBSD"];

export type CraftReleaseAsset = {
  /** Asset filename; `{slug}` and `{version}` are filled in per app. */
  file: string;
  /** Group in the full file list. "Other" holds the web build and checksums. */
  group: CraftDesktopPlatform | "Other";
  /** Short name, e.g. "Installer (x64)". */
  label: string;
  /** One line on who should pick this file. */
  description: string;
  /** CPU architecture, used to choose between recommended Linux builds. */
  arch?: "universal" | "x64" | "x86_64" | "aarch64" | "riscv64";
  /**
   * Offered as a platform's main download button. The first recommended
   * asset in a group is the default; a later one wins only when its `arch`
   * matches the visitor's detected CPU.
   */
  recommended?: boolean;
};

export type CraftRelease = {
  /** Version without the leading "v", e.g. "0.2.0". */
  version: string;
  /** Git tag. Defaults to `v<version>`. */
  tag?: string;
  /** Fills `{slug}` in filenames. Defaults to the app's slug; a release from before a rename keeps the old one. */
  fileSlug?: string;
  assets: readonly CraftReleaseAsset[];
};

// The file set every Crafting App publishes, in display order within each group.
// Windows builds are x64 and ARM64 only; 32-bit Windows is no longer shipped.
export const CRAFT_RELEASE_ASSETS: readonly CraftReleaseAsset[] = [
  {
    file: "{slug}-{version}-macos-universal.dmg",
    group: "macOS",
    label: "Disk image (Universal)",
    description: "Apple silicon and Intel Macs.",
    arch: "universal",
    recommended: true,
  },
  {
    file: "{slug}-cli-{version}-macos-universal.zip",
    group: "macOS",
    label: "Command-line tool (Universal)",
    description: "The headless CLI for scripts and agents.",
    arch: "universal",
  },
  {
    file: "{slug}-{version}-windows-x64.msi",
    group: "Windows",
    label: "Installer (64-bit)",
    description: "Most Windows 10 and 11 PCs.",
    arch: "x64",
    recommended: true,
  },
  {
    file: "{slug}-{version}-windows-x64-portable.zip",
    group: "Windows",
    label: "Portable (64-bit)",
    description: "Unzip and run, no install.",
    arch: "x64",
  },
  {
    file: "{slug}-{version}-windows-arm64.msi",
    group: "Windows",
    label: "Installer (ARM64)",
    description: "Windows 11 on ARM laptops.",
    arch: "aarch64",
  },
  {
    file: "{slug}-{version}-windows-arm64-portable.zip",
    group: "Windows",
    label: "Portable (ARM64)",
    description: "Unzip and run on Windows on ARM.",
    arch: "aarch64",
  },
  {
    file: "{slug}-{version}-linux-x86_64.flatpak",
    group: "Linux",
    label: "Flatpak (x86_64)",
    description: "Sandboxed. Install with flatpak install --user.",
    arch: "x86_64",
    recommended: true,
  },
  {
    file: "{slug}-{version}-linux-x86_64.AppImage",
    group: "Linux",
    label: "AppImage (x86_64)",
    description: "Any distro. Mark it executable and run.",
    arch: "x86_64",
  },
  {
    file: "{slug}-{version}-linux-x86_64.deb",
    group: "Linux",
    label: "Debian package (x86_64)",
    description: "Debian, Ubuntu and derivatives.",
    arch: "x86_64",
  },
  {
    file: "{slug}-{version}-linux-x86_64.rpm",
    group: "Linux",
    label: "RPM package (x86_64)",
    description: "Fedora, RHEL and openSUSE.",
    arch: "x86_64",
  },
  {
    file: "{slug}-{version}-linux-x86_64.tar.gz",
    group: "Linux",
    label: "Tarball (x86_64)",
    description: "Plain binaries to unpack anywhere.",
    arch: "x86_64",
  },
  {
    file: "{slug}-{version}-linux-aarch64.flatpak",
    group: "Linux",
    label: "Flatpak (ARM64)",
    description: "Sandboxed, on 64-bit ARM.",
    arch: "aarch64",
    recommended: true,
  },
  {
    file: "{slug}-{version}-linux-aarch64.AppImage",
    group: "Linux",
    label: "AppImage (ARM64)",
    description: "Any distro on 64-bit ARM.",
    arch: "aarch64",
  },
  {
    file: "{slug}-{version}-linux-aarch64.deb",
    group: "Linux",
    label: "Debian package (ARM64)",
    description: "Debian, Ubuntu and derivatives on ARM.",
    arch: "aarch64",
  },
  {
    file: "{slug}-{version}-linux-aarch64.rpm",
    group: "Linux",
    label: "RPM package (ARM64)",
    description: "Fedora, RHEL and openSUSE on ARM.",
    arch: "aarch64",
  },
  {
    file: "{slug}-{version}-linux-aarch64.tar.gz",
    group: "Linux",
    label: "Tarball (ARM64)",
    description: "Plain binaries for 64-bit ARM.",
    arch: "aarch64",
  },
  // Keep literal filenames here: the release updater extracts them from this array.
  ...[
    { file: "{slug}-{version}-linux-riscv64.tar.gz", label: "Tarball", description: "Plain binaries for 64-bit RISC-V.", recommended: true },
    { file: "{slug}-{version}-linux-riscv64.deb", label: "Debian package", description: "Debian and derivatives on 64-bit RISC-V." },
    { file: "{slug}-{version}-linux-riscv64.rpm", label: "RPM package", description: "RPM-based distributions on 64-bit RISC-V." },
  ].map(({ file, label, description, recommended }): CraftReleaseAsset => ({
    file,
    group: "Linux",
    label: `${label} (RISC-V 64)`,
    description,
    arch: "riscv64",
    recommended,
  })),
  {
    file: "{slug}-{version}-linux-x86_64.pkg.tar.zst",
    group: "Linux",
    label: "Arch package (x86_64)",
    description: "Arch Linux, Manjaro, and derivatives.",
    arch: "x86_64",
  },
  {
    file: "{slug}-{version}-linux-aarch64.pkg.tar.zst",
    group: "Linux",
    label: "Arch package (ARM64)",
    description: "Arch Linux ARM and derivatives on 64-bit ARM.",
    arch: "aarch64",
  },
  {
    file: "{slug}-web-{version}.zip",
    group: "Other",
    label: "Web build",
    description: "The WebAssembly app, to host yourself.",
  },
  {
    file: "SHA256SUMS.txt",
    group: "Other",
    label: "SHA-256 checksums",
    description: "Verify any download above.",
  },
  {
    file: "{slug}-{version}-freebsd-x86_64.tar.gz",
    group: "FreeBSD",
    label: "FreeBSD (x86_64)",
    description: "Plain binaries for FreeBSD 15.1.",
    arch: "x86_64",
    recommended: true,
  },
];

export function craftRelease(
  version: string,
  assets: readonly CraftReleaseAsset[] = CRAFT_RELEASE_ASSETS,
): CraftRelease {
  return { version, assets };
}

// ArtCraft Launcher (github.com/storytold/craft-launcher) installs and updates
// every app above, and the /apps pages recommend it first. Its releases ship
// the same file set minus the macOS CLI, named artcraft-launcher-*.
export const CRAFT_LAUNCHER_RELEASE: CraftRelease | null = craftRelease(
  "0.20.7",
  CRAFT_RELEASE_ASSETS
    .filter((asset) => !asset.file.startsWith("{slug}-cli-"))
    // The launcher's RISC-V binary needs glibc 2.39, including in its tarball.
    // Keep this launcher-specific; the other apps have their own release floors.
    .map((asset) => asset.arch === "riscv64"
      ? { ...asset, description: `${asset.description} Requires glibc 2.39 or newer.` }
      : asset),
);

// Every app must be listed, so a new slug fails the type check until it is.
export const CRAFT_APP_RELEASES: Record<CraftAppSlug, CraftRelease | null> = {
  photocraft: craftRelease("0.23.1"),
  vectorcraft: craftRelease("0.25.2"),
  filmcraft: craftRelease("0.21.0"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.19.0"),
  texturecraft: craftRelease("0.6.1"),
  materialcraft: craftRelease("0.4.1"),
  wordcraft: craftRelease("0.20.0"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.21.0"),
  gridcraft: craftRelease("0.20.0"),
  "craft-anything": craftRelease("0.6.1"),
};

export type CraftNightlyRelease = {
  /** Exact GitHub release tag of the latest nightly prerelease (any tag format). */
  tag: string;
  /** Package version used in the `-nightly-<version>-linux-<arch>` filenames. */
  version: string;
  /** True when the nightly prerelease publishes Flatpak OCI images (`nightly-<arch>`). */
  flatpak?: boolean;
  /** True when the nightly prerelease publishes AppImage binaries (`-nightly-<version>-linux-<arch>.AppImage`). */
  appImage?: boolean;
};

// Updated automatically by `.github/workflows/update-craft-release-versions.yml` from the
// newest published nightly prerelease per repository, regardless of its tag name.
export const CRAFT_NIGHTLY_RELEASES: Partial<
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "stencilcraft" | "loopcraft", CraftNightlyRelease>
> = {
  photocraft: { tag: "v0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322", version: "0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.1-nightly.20261201.46594001454.1.g84335645dabd", version: "0.25.1-nightly.20261201.46594001454.1.g84335645dabd", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57", version: "0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1", version: "0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151", version: "0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261204.47248409534.1.ged525612b7e0", version: "0.26.0-nightly.20261204.47248409534.1.ged525612b7e0", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", version: "0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", version: "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", version: "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261204.47273852971.1.g736c62544426", version: "0.4.1-nightly.20261204.47273852971.1.g736c62544426", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b", version: "0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", version: "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261204.47243404934.1.gc405f4005f61", version: "0.20.0-nightly.20261204.47243404934.1.gc405f4005f61", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6", version: "0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261204.47260098717.1.g623061303f43", version: "0.20.0-nightly.20261204.47260098717.1.g623061303f43", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261204.47284095854.1.g43e0021289ee", version: "0.6.1-nightly.20261204.47284095854.1.g43e0021289ee", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93", version: "0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93", flatpak: true, appImage: true },
};

/** Published immutable developer release; asset metadata is captured from the exact GitHub release. */
export type CraftDeveloperRelease = {
  tag: string;
  version: string;
  publishedAt: string;
  /** When the updater successfully enumerated releases from GitHub. */
  reconciledAt: string;
  assets: { name: string; size: number; sha256?: string }[];
};

// Unlike CRAFT_NIGHTLY_RELEASES (which tracks distro packages), this also tracks portable
// Windows, macOS and Linux builds. Updated by the same release reconciliation.
export const CRAFT_DEVELOPER_RELEASES: Partial<
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "stencilcraft" | "loopcraft", CraftDeveloperRelease>
> = {
  "photocraft": {
    "tag": "v0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322",
    "version": "0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322",
    "publishedAt": "2026-12-01T17:15:37Z",
    "reconciledAt": "2026-12-04T19:10:22.329Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12571,
        "sha256": "99464d455af2a76c9c33951704f09db5bd73953a980220ca792aa5a49a7380a8"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.AppImage",
        "size": 173795848,
        "sha256": "e1b9014876d964df149cec008e1360c1b6b2647bcb7299cad4f9474561cce11e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "035d17dd1024695a0906d05dd38fb32fe4de0b4e0fc1000799d125dda3d99c4e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.AppImage.zsync",
        "size": 297359,
        "sha256": "20d7619dfced84c1528abc063ce75545da1ae2e4c2a29f2a5d8e4a14fcba288e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f2fdd0935a6a06e5f47fa569deec498984d0fc654eac865cb9b2b8481abe292b"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.deb",
        "size": 191432476,
        "sha256": "ea7186cbc4e0aff4fe1c39994f9adc0a09073c3b523a57f3c14955c09053b46a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "547072d6cde8323291fa4c61b88812846a33e1ee99aad1f270c39602cba817cb"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.flatpak",
        "size": 123479728,
        "sha256": "d682bf1a95f8fd535e3668bff7b330f15e6378d5204195c8a0ff3b17f883e8fb"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "144fbc747c44710eed02c58eb420f701b808001fcabf4e18a2c76e8a30b3bb2c"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "37bbf5170be7820c2fe98b807701a9c8710fa1f0f44a3290fb1c929c9f2d06d3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "9b2a1b402e6abf76bcae5126678cab854192095276f9985194019f3c40dc859a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.pkg.tar.zst",
        "size": 137832062,
        "sha256": "2b5d8593cb26bef7b760e05f592c2730d1bd199e2a732c9b8c3a2b025588faee"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "af85efdd562c4dd3cc8d131e2424c1f26ba724b8686a52202c7c058c807e3103"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.rpm",
        "size": 189639549,
        "sha256": "001ac1d75fbed1416eb1e194ce83558a9b7f240633dc66e037df6b1e2869c5d6"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "11f008d12d99a9f9d852bfcd7c57c0cf7644e4fcf3bee3d67e5c3655fc0f427c"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64-nightly.tar.gz",
        "size": 130963894,
        "sha256": "d2287c69ff766495a41ec0864d212ebbfbf479b64d81e8a007f5d2e2074e02ab"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7645c6ea87ff50662858639275789aaac215d6dd441541420fa571c5f3850381"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.AppImage",
        "size": 181070328,
        "sha256": "9a1c742d95f2fe44eb95089da47f0a36f97c9e8d55d3914defc8e8c3e859e3a8"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d8430d41ff149ff62bc614dc385d64a5631044bd6b5539b3bf07db2c2f50de9e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.AppImage.zsync",
        "size": 309789,
        "sha256": "97bc8b293af43b044edd585dcace1fc4e44799a26a18e388dccbe659ec8fbde9"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "85e3f079d9b16284632c63a48b0df4f36d935658b0261aeaa7d5931fafe36bbb"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.deb",
        "size": 196869864,
        "sha256": "3fb2595a962f16ead8e2ad6a41851184915404d0444bf4e043a717d7bc12a81f"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "532021ff180dc20512b7ed5f98df7a061701af672ab2f8b1fe932f668d187fee"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.flatpak",
        "size": 132519800,
        "sha256": "7aa0bc8e7d882f29ee2bf49431300af099c8ba6b22a474bcb857ed2dce405bb7"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2d70159c68dd756ac65ef2c3fe22397c70b66e7acfe169609d410b054051ba16"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d21a7b51550e2c9499f9f5375653e4424b5ac4637d2d658ba2556da767ae92e1"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "1e0e51f9df568b69c873c44b98555650991b47bbb8b09e7d306f9aba73a8a10f"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.pkg.tar.zst",
        "size": 142908442,
        "sha256": "fffe1b5322c5a69cc8d9378c79dbdbbf64ea06f2bc5b036b51f38ab2eb5076bd"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ed976a669465b3f097d6fb6bce199c20447613b274d9db01619f985439abedd3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.rpm",
        "size": 195529249,
        "sha256": "a25f6396d5e834ae5ea56e7c564556c72c0861fca87fdb9e996000897897eda6"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3d3517fef5efac4a60ff6046cc99e251d2fd61d905ea5d4c30ad479904bff330"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-macos-aarch64-nightly.zip",
        "size": 120990061,
        "sha256": "379825d6974b5b19f64b4699be72a856a16da44ea2bbd85e893da85e7b55de93"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261201.46676378520.1.g45b61cd7f322-windows-x86_64-nightly.zip",
        "size": 125044616,
        "sha256": "18f6ff04d3216441bcde48dd1458b54ea81a7eaad5c7193aa57bfaa7f055ce24"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "de6f09b63481694367c22d7c4aff9f2bdd9cc030566c37cfcfd1105484df2bbb"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.25.1-nightly.20261201.46594001454.1.g84335645dabd",
    "version": "0.25.1-nightly.20261201.46594001454.1.g84335645dabd",
    "publishedAt": "2026-12-01T09:52:08Z",
    "reconciledAt": "2026-12-04T19:10:23.843Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12658,
        "sha256": "fedc06bb834bcc74150dbbd8f4e8167663619981671738aea3341b646bf336b4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "95e113cb6ec4691cc4c9aedd87b6ed2897660e31517e12534bceb96439e0f6f4"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage",
        "size": 204237320,
        "sha256": "dca5e9cea6e02b93e504b88e89f4de8c594b51c0bcc988d3ce45f7605134c292"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e753e89d8c0d09cc3a29a83a2d468e6216017d0cf218b8eaa6b2de8ec6b54264"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.zsync",
        "size": 349385,
        "sha256": "a767565a035a238aba27751beee657196510ba3675d1795875d548749034c7f2"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c757e76733c8d39d9e26ef51b62cade866fb44ee3188e2f0a329f3a371ee2b11"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.deb",
        "size": 227092432,
        "sha256": "274cc9e4a90949347a191095749514513b380b9bd9b813251ee7f0f4e734cf54"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f21c370acaa83bf87cf8ff4cf4505db4ba67855290a925524a009070816b69c0"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.flatpak",
        "size": 139630864,
        "sha256": "0416e179b6cbfaf1f9a8366efca1357ba41609155a1fcc8d2b196bcbfcdec6bb"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e62a5e50334963cd87cab52b0729e657a61f711013c121da0ec9fe7852d76b61"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7d25ab85fb24ac44a061e4da3673daa5863b7f5dd1d8bc71e9b8b185a3a17882"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "2dbf92a37f04a5b778da519283fef992347265cf8dfa93bfc584100255cda8f7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.pkg.tar.zst",
        "size": 157105974,
        "sha256": "0fa81bc8b978265d968522125ec9b4dc99920e8975a100e07596ec82b43ac6f7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1f244118b13bb7260c5ce28a665450bbc8d35ef9ac0aa0aab1d240c4b8b7948c"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.rpm",
        "size": 224688684,
        "sha256": "2f404b45788c7b83bc05db13f48fdc027243fdbd730a9dd9af2f959e889950cf"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "557fc21e037eeae82b80f65897fce4f6dfbf736c6f83435405e720380bf75013"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64-nightly.tar.gz",
        "size": 155202165,
        "sha256": "e6262b4f17f4f5a98eaece772e59d672b47752eef284274a150bfe3c70cba4bd"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1715f602cb1da3cd52cad011e7fb55e38c0c7a0eb53850e16cfe667b0e1a289e"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage",
        "size": 214759928,
        "sha256": "50c6a8370b1f2dd483aa3c569ccde5f80c5fd3a3f20f3984dd48d808fbec9952"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a49c7f1faa0ebe880716187cb745c8ad0c2a121e0acf19f131791bea89ddb9e7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.zsync",
        "size": 367366,
        "sha256": "abc6f5d54ee71ea00ce48bc30ad88655b555da6235c08cd46587701085eae9b3"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a4118f45e8595ff2a8551f6498440050711501dfbd6ce8129305bd86a01bb665"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.deb",
        "size": 234861798,
        "sha256": "2290cf9e4b80b2e95a34fa5d7f34910a650331c1bfafdf0e5f4b2623d8949862"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8edbb63e5a7a16209fd0bf0e1fcda92e7f71c68166aa379b973d8c886c38e04e"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.flatpak",
        "size": 153042504,
        "sha256": "0fb76e4de4bc738b4dc19392de0bb5fd75c45e2fc5935c528891adbe0321ab59"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5c23d55eb16df90b5f0b7e19074afde73a5d4599bee30463becb90ddef6e9d3b"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a44f135ee62cdbba27659b0d4bf2833f726df6aebdf9058aa75faa534c6da7dd"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "1595bfb84032f7838ddf3a1d001395c98e831ae45ac90b07201f096a42ae1667"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.pkg.tar.zst",
        "size": 164307773,
        "sha256": "500445324d548a888a2336907753b72b882d8d35fda82a1e60e91cc43e057f93"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2bb4894e17b09c976c96585049b710578a51793239e08f6cf1e624d8f215d0c7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.rpm",
        "size": 233148695,
        "sha256": "0c573204fe2f53ae2369d3801ac69127fec9b5bf16ecf017ddd0e93c600fefae"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b65b93cbece1c6a970ab9995de0550f7c70d0b55bfaa2edf4280892c9a4cdeb7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-macos-aarch64-nightly.zip",
        "size": 143543001,
        "sha256": "130d518c9ec45676f374d32181106c23abb1e04d4c0adfbcefc2f4b29e75ef00"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-windows-x86_64-nightly.zip",
        "size": 154291297,
        "sha256": "01422ae9c69a69d4a8ccffca26dc6a3aadf8f8a631bb9c6a512b6c6230691c93"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57",
    "version": "0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57",
    "publishedAt": "2026-12-04T03:54:58Z",
    "reconciledAt": "2026-12-04T19:10:24.784Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.AppImage",
        "size": 110602760,
        "sha256": "a10f1f8adabc3f05b4accfc6b29d9d8b11462a4026224729dfcd04e713f13a97"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "6354cc864e6839a4870fa1998c7698ce74cd44f6058a415958e4d28754707372"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.AppImage.zsync",
        "size": 189361,
        "sha256": "3fb100b5cc715de7572576ca3f5b431064d08f9a6308713d974c251102223438"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d9c5e4c73438f12a5d8d37232da1b300ed083ac115b0c0b9a2f0797f61a4ac0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.deb",
        "size": 120018900,
        "sha256": "997bd3d7b1a5d7fc4ce365350fbee8a06715ca791cba9538710bf92ffef58845"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "11e6dfd4d3204dedbbc466813a75aef134d8ceec900d8695e183ec96afe9f40d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.flatpak",
        "size": 83237840,
        "sha256": "8c0bb8d39e15441907cb52ccd753bea59cf53f6150a37cf0080b207d99a4a723"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5e907d11c0673884690cdb71250bf63227b9e329d1ab637ee8b5559c90de6ef8"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ec75737cffab071b9d66553002cc5ddb6da3bd20ec3db2a1f61b4dd3a12bf695"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "7cae57efa57bd235f7eea7af5143e0b6f8765cfcb6f74d0460a35dfe14f140c3"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.pkg.tar.zst",
        "size": 92766909,
        "sha256": "ec2dbd9a94de38e84cc6d151e1f8814f17112ef2ddedc29a8a447a0c2fd3b108"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a0188b1871f731fffd42245ad31254978eea7f207a8b9386f2ad67dda4acbcdf"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.rpm",
        "size": 119060707,
        "sha256": "e4eda8bb58de40b1f7bc0ca89a33832cd038cb7f37d6b2209cc6e1af3524d14b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "30f65721de0c315ae4116267caf358c7781fa42e3d5e1100e18d93526be46f6f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64-nightly.tar.gz",
        "size": 71385603,
        "sha256": "e92c4652fa79ba8deda4f9c9d6018357be8c635f4697149edea3d5a7dd0036e6"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5caf18203b99c51ffabb013119a4543b4d72f6d3cc85dfd262e2056f60dcd988"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.AppImage",
        "size": 114674168,
        "sha256": "d9392dc0f70d1a2116bc79e5c20710428908c3e15d4b7b4ad0acfd70bd022d49"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8117683ad0cdd404c3d8ea3e926873d1a1678f47de85968d6299460bac241972"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.AppImage.zsync",
        "size": 196317,
        "sha256": "37d2aa0669e76a14d1ed6fa82127180e06acfdf943087919aeb4a05ba987e284"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "574c5e449a69b9b286e8487887b72ff62f132604351c630429453758b0d6dbbb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.deb",
        "size": 123069436,
        "sha256": "6e5f38a50bc9ecc05c214e5194ac81003d518020e4bcb47af8b6009e271ee175"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2ec43ab5e83aa8e04c43071f1f4ccd6dfa69be6c75c153882fc289e48ab9501d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.flatpak",
        "size": 88087728,
        "sha256": "09169758e789569152d6f95e0dabfc8a63266878c4b34bc24c72358fb747dbab"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "93f951a23ae7b51e91ca688db888bf7030560fd9747fce3b904e67b9fffb5bfb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d3fa647814b9462803740aa76fcbc18301a25a550bdb66c66208c150b3789cb1"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "5dfd2d870f167d13e1155bf29b985ed6ca9352b7a21cd903463e0b96f99e12d9"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.pkg.tar.zst",
        "size": 95374177,
        "sha256": "f48807e8d40880ad6a7dff50f8304bd54c54fbfe0bbccab22e65e94c0972eefb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ca658044628cbb113af22a38ea373269228bdf71f15e9cebd6521675be5940c5"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.rpm",
        "size": 122287187,
        "sha256": "bdee27c6f915561cb01938920ebbd3b76fe77d4ad1ec01fa65585e80322f9a7a"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "57a0a0b33b25ecf38f17bf16b0db02a99b690e71247e3aff6e32c87284a5a86f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-macos-aarch64-nightly.zip",
        "size": 66014246,
        "sha256": "c738c046188c36e3aef6e0f09d4e0ad52f2df662ca528bc5bcfbdaebfbe41766"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261204.47256696636.1.g98d72eb35e57-windows-x86_64-nightly.zip",
        "size": 68139185,
        "sha256": "0723b71864b3aae9587b9cd46f459971de641d074b6d4c2b54fc0bd63a6c45e7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "c9dc2f5f5351545fa050abf77522396fafcdee051787f0cc052974f7521c458c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "631403b6cad658e52cfdea102ab45a4e5eaa1b14fb13f2dd62d4e6e2f9ced0aa"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1",
    "version": "0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1",
    "publishedAt": "2026-12-04T05:11:52Z",
    "reconciledAt": "2026-12-04T19:10:25.996Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.AppImage",
        "size": 137431560,
        "sha256": "4b09b3951658e394d46dc1981e62bed8c0856aaa5495ddbcbb7d7075c0771679"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "db890fe60d7600095330592ba6c96444ccd605119e52b138fcfb494e923b4ec0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.AppImage.zsync",
        "size": 235213,
        "sha256": "0798c8d37a4ff93f776b9648d0c185db4943c4da7ee33490f38ab7bc5df63b0d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "839fc993162db690c797d25f7a6e45755ba31c30d8aa3c9c5736eb100aa57eb1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.deb",
        "size": 150771738,
        "sha256": "ab7735c5c4a132ad95fd58f2424dc52004ffc70e1044eb0e96768abf58ed6beb"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2094c840af1118aa02275edb256c670bc92df03b3d06b123b481786f2d00c004"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.flatpak",
        "size": 99943904,
        "sha256": "f99a6c462c74607e0120b45fccfafddd44fa88e2aaf2324797f0f5a7e1ae7a81"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a5c0a5aacb3c524b3be4cf259f02d379d6df9abc565384ead0045c62183d568f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "d43ac86cee474c42c309eeaf1f29e48de11352ec35e785fd8b5f0430a450dc30"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "bab710c5bcd90b6f0696e938547851de02dcda607ca297ebb6dd906884252393"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.pkg.tar.zst",
        "size": 111697084,
        "sha256": "0016bd7da384df910051f7c0735ccf2866dae77688dc4d2d544a0d9a0b7b9643"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "36d6843391fe67d1c71cbff31b988bbc57e0ffd778e7fd20f76679bcf17de6e8"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.rpm",
        "size": 149698859,
        "sha256": "454a1ea4f3998ed3942e6f9564c1b9d1c287d59b4556f5146cf9bf1edc95e088"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "dbfbbc82df45cbd7a690e93231dea1b26c48aa231c1fdd639930c22c8c1921a0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64-nightly.tar.gz",
        "size": 84420731,
        "sha256": "6b589523b30a3196283eb935ec600fc76629af946884254788e4648c93a367a9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a15bfc9fb56ed14972d608a0c866d3a1ebeac506c141b9a9b29f65caff5df5db"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.AppImage",
        "size": 145488376,
        "sha256": "ea77f63a17cde564d47b80d860a9b17b328fecfab4daef95eea2f19696bcb0e4"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c71ea815c67c459aecd249ca80e20b2fe43fcdd7bd51e58daedefb651d115534"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.AppImage.zsync",
        "size": 248980,
        "sha256": "adb7645335b77a6effc8f8195e0c23ac1683332912224ae2c60007f23898a431"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e78131c9b211d5c3c66065eff1842c9d526ddb2ed10874752a28fbb9226f7284"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.deb",
        "size": 157904174,
        "sha256": "6c7859c63d612ceddfc68743f1bfa91d8b8628895e51e235f9e2399092d29ce5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1ff69de6ba763604b3fc4bb82b3d68cf2294d44dc65853bf7459a00eb9530a2a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.flatpak",
        "size": 108042904,
        "sha256": "636441065d4e7ab870c8b9bc089fd9c2a4f1f421f67144ab71d6a48c478b8663"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "21d3a69d075bd612b1f276faaad36e3e642e4dec017f8f502d2b90d137491783"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3e267d045a6c22ecc40ce8e0565aaa80824a263bad7127ab9c5a1f7a09802a09"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "843f6ce95e3be31e7d27ad4bb9ceb72610cf1a1302810e8c36617a2011750489"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.pkg.tar.zst",
        "size": 117171282,
        "sha256": "11967913be3359c58b7f3a04d14422ee528cffa2eb5836b06ed22841be72f00a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "df778ed112189a21548b494ba4a56e03b28bb932e0c44baa9980a0f1e43b0587"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.rpm",
        "size": 157001446,
        "sha256": "5a10fb7dd21ea2bc287d31b4d3fe3db2a187ecb5d5225c7616e70ceb7a57562f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ebee0ce383cd22f8ac7f150f6215cd836a6100a2295543a2af39e7b0b5357412"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-macos-aarch64-nightly.zip",
        "size": 78884394,
        "sha256": "baac1ff7347f6ac25c8aab3229d85f743de1462f69d74fe10b31a31aeb5c7b39"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261204.47264821922.1.g4a05b54c16b1-windows-x86_64-nightly.zip",
        "size": 77385998,
        "sha256": "3cbdf5839c32be2120edb0d515608c22f80291e77507a35e3591842166c769bc"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12567,
        "sha256": "c5ebb4b8df528fe93669274b4144e003a33b2f47c73ee01960603a9210455c3d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "1e696fb4b52f9ad76d0e94f7e24006bd55c725f860f32d62955804ec78890529"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151",
    "version": "0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151",
    "publishedAt": "2026-12-04T09:32:25Z",
    "reconciledAt": "2026-12-04T19:10:27.425Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12395,
        "sha256": "0b7a227b7a83f4068dae1429c69096af25655bbe472dc6ab9e1b47b0867aa07a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage",
        "size": 145046024,
        "sha256": "077f59cfe1fddb5b96dea8d0c647989ebc803a0e42a8600916cd766cc968b5c4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d8ca857122ec888c597b39796eaf6f8750c35dbb593c8cdfa1dc36ffc592beab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.zsync",
        "size": 248222,
        "sha256": "8fb94351bd658b8958a3992a90f42ed74d01eef87c2678472316eac11f104fa2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8a0b3c8770968e9145cf23d704d855be4e2ac676988374119c8bbf8800bd8475"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.deb",
        "size": 159968304,
        "sha256": "be83cbcb0d1996bbcf943218fdabe4e15a7664e768d757c0e3ae72e7bfe247b8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b25b42b65595cfe09f1fe37a509f72e385a53f029edce20f6ec45b40409c70ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.flatpak",
        "size": 104266576,
        "sha256": "3e876ef10c3815a06b20639994c0624ea289e6faa32e4855ffcff7530087f131"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b21c1805c1c777b134775601646fe1e9301cbdfed9836764d10e0acec7e39cda"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e8f39718f865e1252d5cee0a7bae489028c476449d04ccf4beb95ab08b6639df"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "875dcbddb0906ed515fb946d49fd3837992c6dcc4c1ca50e6b0ae7c9a306e96d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.pkg.tar.zst",
        "size": 113953369,
        "sha256": "f94d291b87147f7116c922045ab1ac3f04118bab800ea86438a370a1645abdf1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e178da310ab21699cb5d55713a6e6f09478d84b25bb5f03642cc932d6c4a99ce"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.rpm",
        "size": 158700630,
        "sha256": "d482e18040b7eccf5b0ff377bed9146bfd7d6c06435bdff47c737b10ddcca49c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f5d526924d970018f855fb4a3721e006920524b5e213177c57c9d46437126cf9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64-nightly.tar.gz",
        "size": 103057087,
        "sha256": "4198997113a6277cf9f0c82aeba92285cba9d9ad966539e65b56a4ddaf26d6d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "40b552745b4bcc3e6c1b24f6230dcd655d931e68329f93bdac80c88810039ab2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage",
        "size": 151579128,
        "sha256": "a34d2ebf4f82e4ebad2f667f345e97782c5c8ebcce42a8fbd267141d090765d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "031bb4459d3c260d3c1bfe6e84b64272d631b0dc2b57b61de895f9b26848e280"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.zsync",
        "size": 259385,
        "sha256": "ced639da1dccde01e9aad4b79dae531b96e9b9174c35d042d6063d00adfd3124"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f6ec50be8eedff359d27fa1006b68f7316b059c9fe7b8c7096d271e5dd15ea4b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.deb",
        "size": 164691292,
        "sha256": "238dcce701817abed7ca3ff66b5659db9407fe8fd58f743dd2d5d91c30919517"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6b9e3d62c3a6930a45bc48404333835812149c97abf861f863859c29f48f77b1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.flatpak",
        "size": 111822792,
        "sha256": "458faefb28faf3143a894429ad56807522b3c3d7884a625d30fbe81c6aa65300"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "67c0b556be8d1613e52b3f8ea003fe97a97483f43a683a977728c37fad65a163"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8036d3a857b51a23a58affddd715871e9f175da26cc2d273bc149684ffb4a772"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "aca20d807bf38c9ab026cf4a52645f0cfc4e62d91e4ee89f1d78c5e70b02019d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.pkg.tar.zst",
        "size": 117990042,
        "sha256": "a8cd2e665539477cf61185c1acd8605d18f288d4ea4bbc54e58c5bd05d8bf7e4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b2b8d4348d518c62d41b3dddb6a9ff60370245224fca5553d97205280ab2bcb7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.rpm",
        "size": 163782834,
        "sha256": "417126c328b1f0928b77f8a7d76bc0647dac05325b0f1678137195e5285300c8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "43e75683220b53034d84c82d2853fab57723162d7a59d3d9b51000607f937009"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-macos-aarch64-nightly.zip",
        "size": 95101822,
        "sha256": "d6601da568d10010a886145184da792cdbd7f0617aca003dd092408f1ddcf635"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-windows-x86_64-nightly.zip",
        "size": 98704213,
        "sha256": "63c200b3103d8c116c5251541a10eae11852aca44e8da44471204ee37a21d71f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "b45540aa90ca883a47d0c970dc1c4f39300c157aebc93090c09be8855512de92"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261204.47248409534.1.ged525612b7e0",
    "version": "0.26.0-nightly.20261204.47248409534.1.ged525612b7e0",
    "publishedAt": "2026-12-04T02:59:56Z",
    "reconciledAt": "2026-12-04T19:10:28.485Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.AppImage",
        "size": 86702600,
        "sha256": "9a31ae314cfe5509db638a362419779fb0b1525d12992fff21dd4f3a8ec2d82a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "24dd25f18fe688645d6e9e565c80c26603e6d78d61e6b895fab5c423d1d65e6e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.AppImage.zsync",
        "size": 296695,
        "sha256": "223ca6c51c4a5a3d1b0f70fd9c03ecd672fa63cedc888db02a331992e3201103"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f2bb20be707f1f81e19ec044cd758338f1b413e2658c504732af56aebde6720c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.deb",
        "size": 98964714,
        "sha256": "6158e6b56ab68ff202a1544cc094d70c995367cbde503ad1aeabf8a8bfa52122"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0c02ce332ce701c6fc212a307336598f6bc8eae7fa027bed1353ceecdba0806a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.flatpak",
        "size": 57260488,
        "sha256": "29073e6c9143a55e1fab5706f634d31cddeb9bb75dc232328fdbe1ad9845136c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5f925807474da49f6edb1904c5d5c27102df22a98d3be200a306752650fcb3d0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a5828b0d2b8fac0fe58baf1adb5cde92073fcd1b9f693a3cbdb613afd8b7607f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "4cd3a5897539be4295979e3bc90fbe82ba7f70dac9a68563336f58ab60c8a1e0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.pkg.tar.zst",
        "size": 66582174,
        "sha256": "3609b56e4be1fda98012f3c60f9831c1d604a8a225e70849c5cdf49fe27e6379"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8f5ff8fa0cefb9d487c654a963791132ec787106989aec145a86c2a1f3842585"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.rpm",
        "size": 97914506,
        "sha256": "5695fa803c22dd440bfc53fc482d38d97b979db698567b1685689fd40262dae2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "aeac7c8834724bbda572f7aa340dd60af3e427b3775836f7add385e24db21a60"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64-nightly.tar.gz",
        "size": 55272617,
        "sha256": "fd86b54af2ed3b968c77ec152d60502682d011ea7eb9d4a24adf4599712d36df"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9e2fe7e2530097db192988bfc2a625ac9269464c6ab795c0cb4c403d5dbe8c28"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.AppImage",
        "size": 93231608,
        "sha256": "385bb581e6dd22f878277e79112d2a6581e339139cc205f7b2426b8e14a95fe5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e41bc49eb7aa0fb233b7654ae8deb2118035ab7e7fc6f1df8542bf6097c2a0eb"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.AppImage.zsync",
        "size": 319009,
        "sha256": "be54e32865be5eeab7e58596571754d66d9d0a4430fa75aef044b48091b6dcad"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9594ac02e29d0b08729e287fc0a14a214fb8967afad6a558eb0d1eb871eb96ee"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.deb",
        "size": 103904656,
        "sha256": "d569190972711341670b2ebab10d8d25bb5a195560af7ec537f1d3e287a90c35"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1d169af7adf430c447d1e41ec13d5a0d5c601c83d2cb5c163a70b96d29e03844"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.flatpak",
        "size": 65412928,
        "sha256": "07e43d7d10196f4b461f44341d5c84cedee57d22e286e2d93b3d199bbf83aaa1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3c83ad302c9ae517f21562dbc072671504961abeb2683d660dd592395588c4d9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5207862fe674e4350882f8da7c366580988e0cfa66eb2ae64d504bc8d915b441"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "f1611b726dc172c24640f9c7d998b0540e5689f1e23341d58e145018d76ef75e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.pkg.tar.zst",
        "size": 71097009,
        "sha256": "0e223b7bab91552bda4675346420e9c39a8e7650cde59b14e31ed39a5c6c09f0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e4973fb41350473fc4441b23ee3fd62bfe9831ba423de30e17d416ee2b8fbc90"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.rpm",
        "size": 103178419,
        "sha256": "cdd085919665da21885161047de6af8509c9316f6b63142fe785447ae4e2d03e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d299889829ffd26cb64e685771495867fd3c591331b4dfe9783a45191058c82e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-macos-aarch64-nightly.zip",
        "size": 48083359,
        "sha256": "43ef36a719fd5ce67b217b1f759e1ceac334729c8da362faef7ca8d07251731a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261204.47248409534.1.ged525612b7e0-windows-x86_64-nightly.zip",
        "size": 51547492,
        "sha256": "114b1016d283bc86e0a6a8c1264bbd6e582e7b9687a9ff111ecc62334f13f312"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12647,
        "sha256": "30760d065d889373ea827cb0228cb607af938b2f4dce9c44091dc31d52ff811d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "f7a2b106775a1e748b48dffab9a2d7ba1e7a59ae36b9ef90da94270dcd4c9d93"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9",
    "version": "0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9",
    "publishedAt": "2026-12-02T00:53:58Z",
    "reconciledAt": "2026-12-04T19:10:29.015Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.AppImage",
        "size": 32193032,
        "sha256": "2058a9e093838bd1b883a57c350bbc403819189542dda42d3cc21ab55e4e988f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f63343ff1764c6374a4773993a1a002938d58322804b545a259008e87b268bbb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.AppImage.zsync",
        "size": 110375,
        "sha256": "265840b558f7fd60509e5c476a8bb992d80eb0a0599e046be6110057e8ff7e28"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "260778033089433a835ba8cdc640b72ea7d9019d55f3af388b1e8c8468e351e0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.deb",
        "size": 35476950,
        "sha256": "ec2acd8cdfa02a1e6a31246838c4ff8b2307c3c40f86c6c7892c2c811484d4c4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22043984efd3611fc8d791c998a013d6032478c32f8cc77440c2cc3ab84c3229"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.flatpak",
        "size": 23135720,
        "sha256": "089258c36095e0c2ce315cd05bddb0e5353fcdeccbe947696e593340d2556999"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "56e48a053cd2cc738adb7d5fbd9c272f2636c560f65689330d4635927a277b55"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ad95865c37b694eacf24050c04f0c61b6966317f799de019aa0137c915818519"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "0f9126614a2ef343f890e27ba89cbd5cf19aabc49cd416b60325fbb201a2dd85"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.pkg.tar.zst",
        "size": 23873568,
        "sha256": "51d850ef65635f8df89126b483873f4bf9f874d7debc3de80077005a0d873348"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9642d1534baab69c10c7acfe3484ea709f9da8744731022469ba6191148fe35d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.rpm",
        "size": 35087961,
        "sha256": "5f56ae40fbe65a952b45bffb31c3867a95bb4d35fe7508555b3866b689024b28"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e92ff279b3b619878fe25fbe742e34e9407a5d92452769ca05fa71e1825bb2e4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64-nightly.tar.gz",
        "size": 23681222,
        "sha256": "8272cdbdecbb18509c93af2db51cc24b5b3a6f7b1950f6688b7180158d644b7a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d9dc0fe876c570a423ce3cf3eda992d1d381ca4af99a5da783f206f3f6b840a7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.AppImage",
        "size": 34232824,
        "sha256": "f7d3f862511b8ee94a9a63f3b476e33eaddea2f8aa0a1c9adfdfbbbd86e87c8a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e7dd626d66921aeee6a095528ca1dbeac88bae7007e242a02507078217a5ec50"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.AppImage.zsync",
        "size": 117345,
        "sha256": "822b1b3b336e10d02831a10e4faa38ebd33b56fe391e84f61cae50ebc4d58a26"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f206d472730c106370fdacbb1fd769d8aa8c54e9dad7331325874387a2ea93de"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.deb",
        "size": 36906638,
        "sha256": "e9e03b9e29ce9f4f1eb7866ede3aa40cd9dbb5526367f684c85ce31565ea4d68"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a6fb160a57fcf72438042490969a3a2d3ab2384cc401ead0d2444bb9f458cc5c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.flatpak",
        "size": 25883312,
        "sha256": "2894462bc74ea303e3ca6d14d4ea5b95aecc02671e32053f8c097d3ef8c44239"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5121c204bafc9aac44ee0051d7f42357ebfc659b2e991d7d6fde3880654e77ee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "639400d59ba4bdeb8c6ca7ff178baac6edb2a590d798dadc91b7940483be414e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "a951d24011b4e203e21b6d43a7b48e77e0a3e6b9286baf7daeeef77e26993801"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.pkg.tar.zst",
        "size": 27458459,
        "sha256": "35790ac392a1af9882bc5e435885e8fc91b6f2fb3ca867a50e201beca8c5317f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1d613134ba4a2ed624d0aa8d4af195cb047c0d2a337f27d29757fd436fac7e38"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.rpm",
        "size": 36637692,
        "sha256": "3cdf81f249d8c3cb6e7c8938abdeeb5edc5802c6c0c7b239cb0346fc521ff99d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "03d919317c4b73f865da1fcc99397eacced4509cb4b7ce32736b924599b538f9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-macos-aarch64-nightly.zip",
        "size": 21780183,
        "sha256": "3107b8d030a6bfd04008cce9b81793b113d49c186fd503dea771650b97088576"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9-windows-x86_64-nightly.zip",
        "size": 22779651,
        "sha256": "1ed015b39acf3622133ab1ca30b057404ab1a6ae9e87139f91766b68d7b394b4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12311,
        "sha256": "e859d380e3355eb371de84dcdcd5f8380fa78a4a70fbb9389f171e016a54328a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4943,
        "sha256": "0b993bb40f1e6d415202522834e573a233f662c66ed27843b8a6b70f3aeba87b"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537",
    "version": "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537",
    "publishedAt": "2026-12-01T02:43:09Z",
    "reconciledAt": "2026-12-04T19:10:30.163Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage",
        "size": 137579016,
        "sha256": "4a76ba7b2bdec84e1f11871c15eff4fd89f8309ba1780d5f93b29aaa8f06eacf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9c236a3b546be41b4cd65b8806426a6e5a3ebae42ffe9d1cfcd696268bebf2f3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.zsync",
        "size": 235467,
        "sha256": "f48b7c707fb0d9eefc95c00f8560bffcdbf548a04e1488ed1921bcc9fb46d2ca"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d1dab1f24e62be147a96df83ea553058c02a5a74ca5f2f0891d70b3edd7d3e5b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.deb",
        "size": 150518366,
        "sha256": "c20c49e6960394713a1c8e01c838eb8bd869b493ae93ae8c1c328d569aee49a4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "43f433872b5f30866e69b45d023f50a8c280c3a18aa32cde5e9441cea5f2d3ae"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.flatpak",
        "size": 96927744,
        "sha256": "9aa6b2d479ccf8a7f97a9537e23c51ca6f8d284e60903312f6bd650026bcfd26"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c17e7b40bffd5a3f824c9baa7a32157197d42ccde30450aece410eac38a44d8b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ef68e1e076ea2e316027e20fedb2d2e3ee558d04f91856a3d5ee22e30ac52ec4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "9eebdc6ef697af2e275dc4ead32000221f696aa014fe390b6cd5151ecf6bc72e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.pkg.tar.zst",
        "size": 107619442,
        "sha256": "c479c9ab13ba53c135a652f7c83097a3ce0396c79f4abfa5900d8c2a86db3045"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0bcea53b573f24ae01284733cebf2a2a2fddf16c3f8e3a98eef61c43849e57be"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.rpm",
        "size": 149460483,
        "sha256": "7c77394318377f25298e5975609fed666455374832d752ce97dbc85a6e383737"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cb1999d38d6e21058ed21af79b1ba5345e556194514a4703ba78d7bb15237462"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64-nightly.tar.gz",
        "size": 97192434,
        "sha256": "4d5abd045c4fb8ad0f467b8cba33203229a9b5ccbde10d657eb6dbd34880239b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "07d88fef70b81e2cf9079bbe6632da5d81a182d06b879737d3787d8c14c736e7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage",
        "size": 143239672,
        "sha256": "35b54ac90bbda454b35b54c7d173b1cabc9f1b422d8625f5fb4d784545baa7a9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6bd6378437e8ae8ddad91a337ca2a4567873ce5a35609cc87790afcdf1347541"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.zsync",
        "size": 245139,
        "sha256": "ac59826a0cba9751a2d0b242385b981c9f3c0a7a47aa904898fe769b8d12662f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44f5e594e692a4ef3478ece0925d8c19b0567582818a821cb8dfff820c4d1da8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.deb",
        "size": 155539276,
        "sha256": "c53c39b263efaa9bafec068f5d9099190208d42a4db98a7a5103bf6c1ba005b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a7e35b1433a2f447acfd4812ded9acbe59df32e806afe5549efa972299d4e814"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.flatpak",
        "size": 103682512,
        "sha256": "73f8269bb700b70e6b7185c3049476ca9c3d2ce764eae7feb4df9494ee65cfce"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3eacc949a30368031d8117fdd249db8dbb145892fe1ab1ec38f8e26fdfa0c62c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "350fc9fc326ff52f72d92007829921820a129b1080d9b1a9b9ddf2dbee3f2ec4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "d72daedb68fdcf89d87bf3665f3245a42c4c6a1bf6122503be5f4db6547e0779"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.pkg.tar.zst",
        "size": 111459843,
        "sha256": "e32f86cbb2bae637553ceaf290d8495d5b836dbc04636accca7177d478c22c8e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e033fcd11ef8fd930eaf4c109e26ae0df0f185d70dfaba366c9cf5dec8612372"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.rpm",
        "size": 154663021,
        "sha256": "3a92b240f53be7c4f15346e38834f8e74a34254b108344e1e7ed077249dccc59"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e4713ae156316ebd1c780440def421fafb7e93d1ccdba3d4576d108331179c5b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-macos-aarch64-nightly.zip",
        "size": 90339979,
        "sha256": "b3226466cb42be077813ad9fed3de1dc97f13db6f2d673cb28ea2780fdca7846"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-windows-x86_64-nightly.zip",
        "size": 89655849,
        "sha256": "c17a1c50517346288cbe603b649f53dc152361feed4acb8cfa68a7daad7dd32c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12654,
        "sha256": "ee79c6984310179a20d60c80e3d8c56d3bb2197305a57c308169d39237829eb1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "5ce16c57abef09ab6d244af96316e059beadec1ed9b69258db1795666ca37f8d"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "version": "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "publishedAt": "2026-11-30T03:20:14Z",
    "reconciledAt": "2026-12-04T19:10:30.958Z",
    "assets": [
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage",
        "size": 105359880,
        "sha256": "17999e46e0c3e82cd9c68fcf33c3ba63485aec0dd6ac6fdd9984e0665ae362fa"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d7f080eae65adb9280a14e922c242f53a532b6741baa149da238b7b64a68c7d4"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.zsync",
        "size": 180399,
        "sha256": "47fa3be39a481db2b6f1295a2cc9953bcca3345b4f325732e9e1025efb30a9fc"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4cb3396ad13f9d724aac732bae64626651c7ba7b9ab7ad7f1b34852f2678c7ed"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.deb",
        "size": 115622938,
        "sha256": "d3f42d69681b3dc8046951766bc9e75c056067f7a62a7e5c2328b49a640dab60"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e177b55a7d7196cf205dd68dcf06a4361c52227a014bfef92ed1813b56289981"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.flatpak",
        "size": 43980536,
        "sha256": "0a87eb4a7a27adcd491de7cf67705d72fdef2d51e783f96d6dc06dde8d6caf86"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "edb2ec0d4be94b490f0f63959014631ab68725abbc7b6dd260f5ad37b6b0f36d"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7180d8d1c3f66a05a8973a4a86718df4cbdb012709b339b4eadfa5ffaa935e06"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "3faeedf0d9881fd383f492cae0b3a40aa03be2037dc4d8ee4dc1d9e6e186491f"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.pkg.tar.zst",
        "size": 85342671,
        "sha256": "6270abe25b2d9be16be94204ac91e8a357ed6c19457498eb2e4c5f4b11700711"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "91b338740a1b4b43ca620fc1881a0d851edc320defbe4fda3ef3bc221b1968d3"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.rpm",
        "size": 114804387,
        "sha256": "d04428b767a99311c721241022ede3834743afad9f19405f91507442baab3245"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "487d93a765ff8d271dcc46ad3e69694e83b59dd37d8dfe542a69708bc3b51945"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64-nightly.tar.gz",
        "size": 70961217,
        "sha256": "b29620bedd2af450c7dbb9d88b6ae17a48bc6ad751a2ce54d9984c82a1477567"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a214686693a92ea12b56ee766d580f463a81e2bcff498f77ba2369e8c53be060"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage",
        "size": 110201336,
        "sha256": "e810ced5e8cc5c5982bb0e44d7c4cb64760367c90707de5d90f8c381ee06e01e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "aa18115ddffd0bd61f3941b7459dc6302d296abe142ba3f023d2f15eb328677e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.zsync",
        "size": 188671,
        "sha256": "8c4dae0324ec7d5cbef37c1bf4b1daa66e1612ef00b9dc27cd31d2a9d2e728a2"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4015fb8cbf6641195e1888aafbfd9e24e38336f3c236d19d3204ccbbd8a3fa9d"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.deb",
        "size": 119457248,
        "sha256": "93ad7bd583b18c935c69fd0d4cc6e657c3ab899b9191d769b0b741eedbc63d5a"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "adc289fd4ce3b664774dd0ab27cd90101b45987a99cfe9bce72d98384caaf933"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.flatpak",
        "size": 47480160,
        "sha256": "5b8e8204fb85199d836320db6319f1638e768518fc1b57b65c0442949734d437"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "819f6c977bb55d1bbf68de2625b220f2de50332ef5346470bf23f9276d6eb874"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "73e235c86dd35635c7b37bac562d0a43c67fe1809b0c770c43d78145fb02a743"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "487e18a3ec6f28464545cc30a4d5fcaf3fa9780d7d08ac740c573e4fc902d566"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.pkg.tar.zst",
        "size": 88854105,
        "sha256": "67003f39ace395ab6d6cc8ea1a8bfc4ec18727cd0a513b83ca15941aa1ef5686"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "10236e1dc738b606618a0c5c9c23fae76888db65a33e7b0e13ad9ed0a22b1e04"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.rpm",
        "size": 118845356,
        "sha256": "0086808bf8f19621652e87b199aed9004e421b00de5164226b2553ef6608a827"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8d8f9ba56577a9ed7942b27aa7118ec915504239807b7acd6ac1793df5883cee"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-macos-aarch64-nightly.zip",
        "size": 65053495,
        "sha256": "d947e7b743d00faf1c208b2d3a1f319d12cb56017cc827879d43b537c8a689e0"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-windows-x86_64-nightly.zip",
        "size": 66190916,
        "sha256": "d4b10519794a06b74bcd4fa692e4935712cfb53872b96dc71b384faf8070ffa4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12390,
        "sha256": "9461fcc949cf6e455cd8fd1c48895dd6c5fb6f79b57a5b6ef9b7cb1923d10312"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "72dc00449b779a1d67f3168abd6b91fbac081d39fad874697f2142ff50a8d51c"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "version": "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "publishedAt": "2026-11-30T06:52:33Z",
    "reconciledAt": "2026-12-04T19:10:31.571Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12659,
        "sha256": "032d64f07c7509df7a8303cc217ea65228200a026d019bad5a74f1a9f620e146"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "ae737de68cc44d16401e75761975efe5a9dc87837a559d5008beaf03dbc359f2"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage",
        "size": 46840328,
        "sha256": "daa9d78161b94b735b1a6aa9783cbe6ff25e7ce9e29e7f63df891d1cedc58a22"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "620dc715e3e7d11d83bdb40df919215b2a59fe57413ef121bf6c336fa5887363"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.zsync",
        "size": 160447,
        "sha256": "44bc9c4bd8eb1765448d1e86943bf5bf7b010c15dc8aa26106a71b5805e1a757"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ec9e9de3274264b24e75519d7c42500fd12ccd854622f8c6fbf8b7d98985026d"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.deb",
        "size": 50761924,
        "sha256": "7b53f823ba2caa5301a9593684aba1be37c6c9780f95d9be539a1161968c57ee"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "684cf03036d7b12ac868d9e4e0e85b752dda6cd8e7aedaeddcd15247f32a9129"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.flatpak",
        "size": 34010168,
        "sha256": "59d31c71c5faf4670333b4a06dc36dbbbefe1c60aae0a1de83a4a9ad1d3aeea1"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "eb5d87e0a7f478ef96e40845e1ddac98140b800031481b81d0e1ee497c3eaaa5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5c0dc0c78e5a17098fb51c68aff011697fe4c8b3ad360ed75fe2a1a205d0e322"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "649b681b509997f0df660e466c817774d2399b70fa290c47374fb5e444d5486e"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.pkg.tar.zst",
        "size": 38378510,
        "sha256": "93351bd4643d2865aab951cc6b5a86671b7dd28dbc67b767122d3abe330913b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8fe1cb00c797a575ecacd122d98464cb42643f88fc258a9dceb84302d13cb268"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.rpm",
        "size": 50300244,
        "sha256": "7c464acae7136d77a7c62c6e5c02ef097c71ffec1c075168d2be855afb3fa2b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "63c079a1f7f6356194505959533c5afe57a655f0b0443b75e6f8ab91cbdfa66b"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64-nightly.tar.gz",
        "size": 53138151,
        "sha256": "30c198c90760cff0481e78352dd43f80a9b1fba665352d7cdcceb1de0ba85763"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3e11c1f633bd155961f12e824602837d4eddadb903711e8936199eb493bb5fe1"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage",
        "size": 48744952,
        "sha256": "4221974b8d2bc0091c36f55341f18649f7ba5aa45b16abd3e4a56ec2de7ddcfa"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a5d82ec4f6f0386778ed8b09a5681edc76e0017a48c27d82b678d82d3e426b10"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.zsync",
        "size": 166955,
        "sha256": "12410d6aea88ad4d34b53d86372f4aa3120be3892a029152ca1b40f49eea8434"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d6d31a7dff571d87157584849ef3931b402adc2057116325787791e4f25833b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.deb",
        "size": 52193346,
        "sha256": "c55cd35d0b97e5894d90ecdab9e1969599ecb988123dd102734b03ddb2b10074"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7ab8e88104e8abc494b96c4783fd3cc856a80869e1c589a6daba938a65281557"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.flatpak",
        "size": 36529208,
        "sha256": "769fb8f39581ae3bbdb946729aa6a31663144c884c9d42ea902c1e8165eac199"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "05ed8e47ba24e4a873d02d6d96c2956a1a523f969021c0c21d4812cbd46a92fb"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3022b9c07af820ebf967aba99632ffc493d35438a0edcad24d183def1aeb7d68"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "2f60a00cc9051e01102444ca18035f29a43d4ab061abf26347bf78d93018a6ee"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.pkg.tar.zst",
        "size": 39693592,
        "sha256": "113154f5cdc71a3179c29b870b06b58ea44d2ac79babd58b7a904df053347eba"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8ed37485101184c89c9190e79f2cd8d52ab79270b5ac05ada6596fbcfb67bebe"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.rpm",
        "size": 51845347,
        "sha256": "0e1ec406174aadb258d3b546bc76c990c1ac3463dd13446befd9c70e25400412"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "87cf923463544f8c2af36c9470b24b39c259ce68bb6b80d91dc6c6bda63dd20c"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-macos-aarch64-nightly.zip",
        "size": 48050838,
        "sha256": "d02b5f5b0d079e492c073dd8734c613339453aff2695a365b1acfbfa4f13dc42"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-windows-x86_64-nightly.zip",
        "size": 50543252,
        "sha256": "d6780f3e2203d8325eb490f754b5d433e854390041ba75c52c64ffc96816770a"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.4.1-nightly.20261204.47273852971.1.g736c62544426",
    "version": "0.4.1-nightly.20261204.47273852971.1.g736c62544426",
    "publishedAt": "2026-12-04T06:08:28Z",
    "reconciledAt": "2026-12-04T19:10:32.200Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage",
        "size": 71051784,
        "sha256": "61d404429938bfbe32159254d9c22494d17227e7dcdbdef611a1fb09afd77f2d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8b35abe2ad6514ebf770a94f15d06ff64f536865f580735c1450a785bab4417c"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.zsync",
        "size": 243203,
        "sha256": "601759b04395e051259b90290cb46902f1204b81e3c7591b4446add75cacc990"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "38b98f9ce83367d33a9ef63d379a25cef559e27fd8304ddbcb513812aa651c44"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.deb",
        "size": 75005956,
        "sha256": "c3ea1442adffad9ee53b5c6debab18489acd1f2955ede2315c3e72e95eb3b4df"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "29069dd0ac88aa40b7493c750230e8788c67031a34ad2b8e7a465bd0b3a10072"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.flatpak",
        "size": 60142280,
        "sha256": "752b4b475ee86a02d0d9505358ec2996dec0b2090c6e558bd9d2954898495ba8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0d503b53c7f6dc1525c0b2a5f63cd12ab806ae5980f5f8ccfa724428db29c0a9"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "17efee09e0c8466713303a15cf4b6c52810970df65a7a4e91942ccc99423892f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "36a7c6df70417e2303ab05ba9963fdccd0b14bb6db72e95464895238fc0776e1"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.pkg.tar.zst",
        "size": 63609922,
        "sha256": "771a6455e846257ffd0df363a8f7facc46adcbeffbe3e84c510ded04f9322d82"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "67dd80f0e7d91d04e9de96f1bef4dd60ab17cf232cffbc1c2c1a761cf1c01368"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.rpm",
        "size": 74594958,
        "sha256": "ca8b7945dc5346792cc09263f10e9300be87dbeb9d28311457b3e5c1d465e089"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a6784f6fd5595ab2c93ff8ad30f66eaa862ee9248f8861ec8ee81d46ef424e98"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64-nightly.tar.gz",
        "size": 48635477,
        "sha256": "73d8f1a58132372a8ea09025f81643d2250ff097ebcd62cf14a8312a3d23a88e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6a512d6b110de77f8f69e5646a3347a62536a5ffd99808b6f319afa679dbe2fa"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage",
        "size": 73603576,
        "sha256": "df41c184b51183b849ee0f50f71a31db550af27b9d10d0cb4f90f2c747691b8e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a5d06d0955bd10fcc14a27c9317cd577709762156c3dd2dad7c5efe0f7b231bc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.zsync",
        "size": 251923,
        "sha256": "31396d886bc55705f6112fff3bdbad355b2cbcb085ff34d2a2514b4413a435f6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2c2811d85a839a6aff58347fad0b8bcbfc683f91988bb29b119900d5350ccc63"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.deb",
        "size": 76881270,
        "sha256": "55577a0cb7ee620be620d936c79be13e0bf6fe92330ad54f5be9195188257622"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f7e6d0303b484d733355cb020b98fc6e2cde8f8ca565a48d6f78f4f52eeff218"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.flatpak",
        "size": 63110544,
        "sha256": "7d480e5b835fec3ebf9a462b3264fb792075f86b61ee9009bc89db7108ca7f69"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3267317065d80f6e82f769b37aadc5e6501d5a6b17d55d9bc6fdada1d91fca03"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7e8854290ecda70a582f719a1a49157a91b8f9f206831e36266764c3acb695a7"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.oci.sig",
        "size": 391,
        "sha256": "5c1492097b467bf48676f2a1bd6cf3cc4279b12bc7bb50da9cd6e63081b68aa6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.pkg.tar.zst",
        "size": 65205084,
        "sha256": "13e555e9e807d112a02479fdd201d6a7023f9450b5aa3d4140eefda37696f9a2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fa44ffc6b4389d1eb1e19258c204dd9bc08dc0cbe64f5e4f10376d9748c53d3c"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.rpm",
        "size": 76600991,
        "sha256": "12423e2f07cc7d8dae7fa6efb19173084cac223300b0d54da064fcdedbbf4912"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b93bea50482e1e98d8c4c8b51588d7ef410b20f660f7bc58ef5677d2a640c17d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-macos-aarch64-nightly.zip",
        "size": 44658862,
        "sha256": "19e62c9730838be173ec9fac6eacb5e492edd9c97976e289c0d89ec49bc8b9ca"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-windows-x86_64-nightly.zip",
        "size": 46080218,
        "sha256": "03b5f824edc91099e744db465c482e1b9af591ee22a8cddff5b3d34cf65dab57"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "1c68b4ba4e63570750313978d9e2576f5205de8584b06365bd6fc568d67b7482"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "5e88021dd3b65085f199c962baa599f66bd0f56c696104e67488a4cfe23d2cae"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b",
    "version": "0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b",
    "publishedAt": "2026-12-04T08:10:58Z",
    "reconciledAt": "2026-12-04T19:10:33.043Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12484,
        "sha256": "34f05bd66039b64d1182a0fc213e45838990427eb76536cbd3a0f211a35eda72"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "f1d2364db230bfc7852e0725c06cdb03053db651549a5029546e3fa293ff8ac2"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.AppImage",
        "size": 150055432,
        "sha256": "756da08e03075e4252bba52951938f9b820972c9bd9711d1f0d5e53287e1442c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "488e4a683bcc2c89f3528eb813987fcaa8161c2edcd916f7d716ba1a31d83266"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.AppImage.zsync",
        "size": 256785,
        "sha256": "b3ccacf3fa972be7d11677bb204e35de5a734211babcb8457d681fb7f242f714"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ed1f9923b9bb3b3f3f514202ee847952e95e5ae8e91d8779f39d21737560fa8e"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.deb",
        "size": 165800060,
        "sha256": "6323a93350a2e15fe038c36671904ffa5cb8f5ce385bda50886f1e57fb581e72"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "aa302dc1800126d8e5b1fa49f73d1f71eb2bf9ccd94892f1f79e649831ffb6cb"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.flatpak",
        "size": 102534312,
        "sha256": "1d03a8e9d5cc9cde0b5736b7f4d7f44dd4442eb2c6fa030c61f7922de6641484"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a1e0054949705d358d9a8a1024066419c2c5ba93290d4609617e1fb783f15025"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "d56086926c4fce08c46475d017296bf67454fcf7ec583f3bdb4ba7a382a28500"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "7b1271357746ef8fc6fff01c5830b37a5a2fd6bf080d5a58e544b31cd709d3c5"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.pkg.tar.zst",
        "size": 114033438,
        "sha256": "da3861828f75cc539cc85fea4dc013ecb04f65559e24533645703f2e7defaac0"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d1a37267852d5a93410a8317a096b2bd53f81682d8fde3a0e0e13d525af0e251"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.rpm",
        "size": 164574592,
        "sha256": "1d6ac07ea54f3fa1d1b33c2db57ec67ffd83a1213932342713901efc85b4130e"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "db9d0fb8b9216fa4df1592b8c8bdf3300768d66f235809fe6275415e84488dcc"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64-nightly.tar.gz",
        "size": 116907334,
        "sha256": "3b88663dcc75a03181e7da5064cf4a6f3d9d388f16f83b9ddd760f503bb510f6"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0a59c1f3b730045fdd20e2d08b6788a6d4873f30fc7041c4ea954a563bdb3917"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.AppImage",
        "size": 155646456,
        "sha256": "cb027cb0dab3065f184b8649b47f8dd5eeca7de8ea68b9ce4eb524b7a4044834"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "05a3d2ca973859bb6be8706dd5115659dac4181ffca4abec7071fb52b3b0ad4b"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.AppImage.zsync",
        "size": 266338,
        "sha256": "7e8f5e826469035f86d5f16ab659e8bd3590e59a996daed7e0a882f12a9d8137"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "09cc1202a8427546a0ca708515b0d9cf707e190d0d361fcfe139b92a00e1de1c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.deb",
        "size": 169965190,
        "sha256": "81d5baa18b6eedcf3bc6b1d8a7e65289f5fab9c5c3f96027a4c99cecffa6cb1a"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c3d2cc53fafb28abeb4ba8339d4642a6184cd415bdeb3db1c5b3331303f84eb3"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.flatpak",
        "size": 109344376,
        "sha256": "cb7c2987caa31083a2ed61b48499a3d750e5425380f187f2112404b275401031"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "01e1da3139d7b341a413fe174669851931e46e36dc1485377fb6e77f98dc383d"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "dbc077456a967e12895702036057c11346d203375d01a7de492686e56ff43592"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.oci.sig",
        "size": 378,
        "sha256": "89f416b079ed4ec73e7887801dbfd94c37f4aea4772ccbf95aa33792192eeb6d"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.pkg.tar.zst",
        "size": 117576374,
        "sha256": "bf78e92ce82274b916a6ab117bbff11beef600356e61df98b509bf0965ae8711"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a13abde578262d06dc3b82582fec4d47ebe63369c6f2abde3d10e60b9adbc4de"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.rpm",
        "size": 168994899,
        "sha256": "fb62d1e08249a8d7178f67869c761711fd5af342894446e80d68ffb690cedbcf"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "51d81b0b6ef9fda6b01c9aa90aa2baa96c99f6719da0b8b893902dd5336d1730"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-macos-aarch64-nightly.zip",
        "size": 107996333,
        "sha256": "e9191d0e52d9719d22c0744b16c9a3bbfa8ead466638087c4c899f3b1ae8586a"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261204.47285989651.1.g2d9790c3743b-windows-x86_64-nightly.zip",
        "size": 105366658,
        "sha256": "46d596e3355f902b42dc10b0f24c1bb9b64c55bc4c22e869e9621d15d23ca560"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "version": "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "publishedAt": "2026-11-30T06:01:22Z",
    "reconciledAt": "2026-12-04T19:10:33.809Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12558,
        "sha256": "0816754d22a5829505b0c91265325ad6e35e84b2a7596ce8151ddcf86af19c7a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "6ea20f6afa03e651da16836bf660f8b1a1ef8f38ec1e26cd9073c74c5a06f669"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage",
        "size": 25672200,
        "sha256": "585192398a28b4ca08abd5e12bed57047accbd3e25fc4a8bd17c7ffcabbf1430"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e280bb5cd1d1852ac2afc34525f94b13ce1bd5344faa6cedb73088cab01ba553"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.zsync",
        "size": 88093,
        "sha256": "743c52eeaee8e05c57a4b79d85a91a3462348fba51e6fd3677c38d5dd1ef5663"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b47ce21a2a632c52cc8b40fe9c23966e42964888273205a125b2cc21b1f5cd1a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.deb",
        "size": 28731554,
        "sha256": "bd0a771694d2c6e0406845ec9c7c8c46f8df0f37bd55c3e7bc7b3f4c8ca2202e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9490399cd988d05cc0e4bba191cb506e65ab93a90663820b4de12d9fffe2cc69"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.flatpak",
        "size": 17176600,
        "sha256": "8b4dbd9149830878ee84d8ff81800b69aa9d8953a7e2bef046cb6422da38bbbb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5ff3ad7d06d7c95bd2c856d47fd605d09bff677cf8b73a20085dd32ff7584840"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "6ed4864b254a3289725b8db3ebb2d281e8d2039897169bf9151e0c5f54c1793b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "c19d50683397a6142d46b26d85dc3cf0b0a15a2557c71d146be9b45ac69bf420"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.pkg.tar.zst",
        "size": 18846757,
        "sha256": "95c2be992468bfa111e04e43113f0e4e04476264d9f07f45633e0fb95b7718ef"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ce5383bd6232da148034aadf234591ddf4f4803c607640b3144ae7c3c64b3f9a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.rpm",
        "size": 28429565,
        "sha256": "1c8e1c6d7a208f1a40fba0aa89ed85a190fefc46949e0919e49a54668840e1e9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "de5abf05bcc5c71c8d4a7f9046dea599d485d383b6ac1475b9015e2e963eb65d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64-nightly.tar.gz",
        "size": 27125160,
        "sha256": "f413409fae8641796a8a58643a2f7a2347533b2d0e389825ef7f605019f7f7a7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "70ea91ad1e6f83c0906ed60dc5fafa01ac6e64f20b0621bb0c8fe8bb2c8f2526"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage",
        "size": 27675128,
        "sha256": "2570b974a43d26b8684f763d528390965fffb68510d92f68a230b62114c517e6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8cda7ae9bed57bf70b5560ccdab77d591f97d00e2c88bf7040bc8e4c97864af4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.zsync",
        "size": 94937,
        "sha256": "11125e554202e307632981260ff80306959581c3e5e9e7ebb7461d26d2d7059b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e04876e57ab0161440108a8b63bf8914a6d2f1bc050ada56e6b397232ecdc288"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.deb",
        "size": 30300460,
        "sha256": "4fdba575242703a366cede6d6e25c93510b50b2b28386e0b31ca42cb4fe2a5d7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9ec9c3a9c05604fb8724900bdaec73b175f34c544907146f0b3d4b9e10b3bc10"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.flatpak",
        "size": 19483128,
        "sha256": "b0cdece7de336144203eebb7ae1dadd21ba74f9d058f61e74ee9f3ff61c1bcf9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5925a174fa950ee94e909af0dd8e6e9c43d745f589894226d82ac73eaa45e304"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "1f1a8bde50c2b370e198e30004fb7e92602b9db65b961bd8e20b57d0b0f40d5a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "aea5bccbe92d1966f45072bd8f781f010d18ac88821de9815d86683f53360db2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.pkg.tar.zst",
        "size": 19374527,
        "sha256": "39fb6fcb27f7efe58071ba606ad9e674150630566150804faabcd9236589d27f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e69057639d52f6c121728230fcf2ff590b0da5a2a231b96d63d3f4cfb1071692"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.rpm",
        "size": 30088091,
        "sha256": "6818d563860037f2c0d7a16cdd19d6798fb34aab569bf128c0d7d2f507ff9b6d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fe8877591235ad21586e51c9f25d91772f657de9396f0472f7fa75fa1fb3f904"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-macos-aarch64-nightly.zip",
        "size": 21861463,
        "sha256": "5e8d16c9c7e4ef2516b40c27211ec3977d80b47eb6860765077f0a29f205ec73"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-windows-x86_64-nightly.zip",
        "size": 21881724,
        "sha256": "4b64d759f10d80dc7a75fd2d6493b8f31c155d2834c13ff2e78a0dbf42c72e21"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261204.47243404934.1.gc405f4005f61",
    "version": "0.20.0-nightly.20261204.47243404934.1.gc405f4005f61",
    "publishedAt": "2026-12-04T02:25:51Z",
    "reconciledAt": "2026-12-04T19:10:34.714Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.AppImage",
        "size": 121444872,
        "sha256": "a180ea2ddb2cd388561066d5b65e7166da763609b21fa27bb00d2aa6aee41b92"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9e03ce1bedbf3bb9247e10e01d667f98b82b30a107beb67c3c32dbe9a2bb92ec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.AppImage.zsync",
        "size": 207890,
        "sha256": "0da6af2a463853279d95915cc671cb0ca5211f81fc0df2e810ef0c647bd5dc83"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d21095fe932eccd3c1facf4cb755ecb916edebef496e473de7db65d0a31c350c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.deb",
        "size": 133367916,
        "sha256": "35399cd5932f771ad79efc461193091e2b24b22933a31321810c52b063ae16a0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bfdcc5e1cefa92b1847f4d85ea5e9b595a3ca41b2fa1e2093707134531a3a5a4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.flatpak",
        "size": 84440528,
        "sha256": "133dfa11b95be57bf812af3637a1870c0cb621b5894bcafcbd23109c7f101eae"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ec886fa19b27f1d7b10daf0fdf566019299dd70fb472b6442fd007ec883a138e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "59258121e26f40a19ac10b0968fb0ea67ee4b589030f76bbb39b1542d69031bf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "ada40c3af9da60bf0206a1ff1c2d6443e01b1bb8ff803d45dea537033963f48a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.pkg.tar.zst",
        "size": 93410089,
        "sha256": "986a0440ef88efb8b155bd29e1bba0df4b2e2f4226bcf8547614348ccd218c55"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d95ca8d0f3a7a97f771392009c5520901224d8e6921c53b7df94efe819503202"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.rpm",
        "size": 132600657,
        "sha256": "37e917970a99df14e2a4121477e0b747a0531cf6dce60ee2ed7165411b7e1080"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "46ae9e767f9f0d4b5236fb69c1a8a6534ce801aace3249dbc3cc801ecdd912a7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64-nightly.tar.gz",
        "size": 93451179,
        "sha256": "8f6eb0eb68535e1428559c4c78554ddece37fc904056581acfd71ce217dd7752"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2f488c3e94b8010f05fc0621a19a898d50a78b461965aadf55994cc549fc6dde"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.AppImage",
        "size": 125753848,
        "sha256": "4090e4778d767c117212b8737262e6e84d38ae89e7f12e239ec6dea77d64e0df"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "72a383259c4cc4b305db6ea21f41cdcb7830a3d29c8f469154ad1dde838b62e6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.AppImage.zsync",
        "size": 215252,
        "sha256": "9ae0692f8bca71c5a4a4e326abdff6a40e505de737451f409226df8d133c552d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2398a7b970627be6d56fe7dde4e4a65fd986c2a8472e5a3c97ccf2aec90422cc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.deb",
        "size": 137597592,
        "sha256": "25ae208c52d31b5cbdb16283ebdcb4389e0f09930fcce498adbb72e9fe32cc7c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "94530b7e41a85e1a3dd428754dc4a58f1d661ac4506770828a07858e1afbfdc6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.flatpak",
        "size": 89460928,
        "sha256": "e314b9ce88ee41e2d2b15b016246b7171ddeba8c77eda1d32d433d8540badc8a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0077df32af15a9b2b2af0c85acbed5c400b7f39ef67123a4fb7ee33d59063157"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e2b9866b71416ddb75e54f0fe301c1fad7cfc099a472de4d92a75ffac829f742"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "6513088f904dbec6a3b0acb909ba5a25604b23b4886e327dbfee2fd377ed78d0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.pkg.tar.zst",
        "size": 96372229,
        "sha256": "2665865a67ca5e36f154eb5d0c8657fb727f9881c079974499bec18e979b8b3f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0234cbceffd257ef6db170b3e3512ee228383f28929bb6d000a253c1c6ffc868"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.rpm",
        "size": 136979620,
        "sha256": "bbb30fb5e73b820d7fd8fcd71b2cf1c3b3555bb12d9846f60a49666fa9b14c4c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "df66e0ee04100ec91f92567a02d0b1db7b5770027ee32a0fd9553d305fdce4a7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-macos-aarch64-nightly.zip",
        "size": 84688854,
        "sha256": "77d7650494da32df7b3c886b6ae4bfb2fdbf3dd6840ebc97dcc667b6f01ec394"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261204.47243404934.1.gc405f4005f61-windows-x86_64-nightly.zip",
        "size": 84654953,
        "sha256": "1fba20a21625c2d3a38532151cd328008bc79989fe96e0c3e39ca018a0777755"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "2c8c51706bc8534fb7dbb2b60daf7f70b232dcac7c2fcc9063b0f51da1de293e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "3e3db2aa56005440a9ff7d80d46418cdb20e2fc5cd46d9077d96bf68067e9eae"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6",
    "version": "0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6",
    "publishedAt": "2026-12-04T10:00:43Z",
    "reconciledAt": "2026-12-04T19:10:35.613Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.AppImage",
        "size": 85522952,
        "sha256": "4a1798d1a6d14178897eef77448fcc2ad51592644056d2d4dff32819f2a679a2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "107952ddc5f4e052779246cb4e87e0cc0c3b75ce99a3e1ac62c99ca97ce47e80"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.AppImage.zsync",
        "size": 292657,
        "sha256": "6e43e9277d445cc4217b204b73895e6d44c820b83b51dfb1ca86015a4cf1c547"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7eb58fcae85a638e3a16ab8e1c7a3e7d26ee4983352892128f413d4e6741fe23"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.deb",
        "size": 94058066,
        "sha256": "4221f6f7e70e7c84cfd7354c5058b4912961423f626e787b099a458b38abe5ac"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "83faff8413b94dafefded50d7e2a00537b75e23295f16ea205d8562716f8f89c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.flatpak",
        "size": 61297320,
        "sha256": "033439c6d98fd8f6fcbb7b1471eb5fa4901f6a672c4240da8384d05dbee9d1f1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c8cce556d3db6f190f6366cd50ccada3cf5dd1f040301be4c411948ab08ca5f1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f4549a4ec5cdd66bcfccc0d0e33dfb95e693aab74b9affb27c042750e0df0cbb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "3300adf64d2d3c4d8a3e0b615ca9f6ee90316f0fe0b9ac3c7174b11a25192b9f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.pkg.tar.zst",
        "size": 68171501,
        "sha256": "676c3c1323c7c07b6500b7eeed76bbcf49b8c4cb902593283ddfea6cb34accd2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "418727ff90268d2657ce8cbdacfb5228948c68685e2d5bac04591c4f946bb1cb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.rpm",
        "size": 93267816,
        "sha256": "a690fbd59bf9d75c510257bf5d87578d6c29465b3eb33b9ca2d5f321ac6502a1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "360441619395a7f25273e38134d22b84132362505a568f1f58e31d4927a13818"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64-nightly.tar.gz",
        "size": 63117525,
        "sha256": "1fd45b589c1446c7ecb93707e2d4535adbf96f22c9d5576b790a049c1d14011c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "dc6591ba9c04669dd1b3e7bd120c060330b3330d879d2a7c2025d1f5b1c70e1b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.AppImage",
        "size": 89528824,
        "sha256": "224c29cf23ef15a0a6975f18c17ac384655526cd8d615716fea51e70916730fd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9d79058ee6af59ca272bfa750239682e77428377b9187259d32822dc47f129aa"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.AppImage.zsync",
        "size": 306347,
        "sha256": "8c75740bfb08e2c05ce97c6d424145a94de306f3e85c524cdee8cc1d499ed332"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5fc9f9a15fbc701016067d2dd4d18ccc6ffc8f48f630cf79edeb16792172caa8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.deb",
        "size": 97138022,
        "sha256": "7588f4be06b85e854e1d6f702f2306f5587dc8bd0f6c49e299fea1acab9f8120"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3716f94cf619e61fc55c534b41d343c2544055f69211be50bd3bc535bad1622a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.flatpak",
        "size": 66419048,
        "sha256": "26b80a88632302b525bc50a004b03b3885c789ef907c62ce1e220856136eb6ea"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d128169e05a0e8a12b8ee05e637bf2d5583572de7a88e01327b8e53c5f1c4e67"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "a05113ce2babe606e777349013d261703de9d026d12c33b89ef693d9db6dd637"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "62b70c9173282e6f22fe0397ea69a48c24269b78c0620225bef466dfb97125c0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.pkg.tar.zst",
        "size": 71163891,
        "sha256": "024e44e434da42be4145817a5b208bd5bce737fafb46d2d7296b17711d243636"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ada389012d9a03c7e8b2520d02a3b7b05af709da0a133847c7999a69ec88a46f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.rpm",
        "size": 96526645,
        "sha256": "d11e4bddac3a31581905f0905668c9254c2ea59648b6fb1297ff6a187712a68b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cd5a5a0c13e36ae0e44fb4b34c0726f9287229fdff43154c9d1f35f586963cdb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-macos-aarch64-nightly.zip",
        "size": 56592055,
        "sha256": "47d1b11d5e3543153fdaa18fd22255325d0a9c35173c48a6df556ec76e351c4f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261204.47284584254.1.ge3feeacabbe6-windows-x86_64-nightly.zip",
        "size": 56455651,
        "sha256": "e682b014bf64f6be83e559c7a9c6c3ffa1ae3f21611232eb96ea85e9790512b9"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "372f4f308d24403ac91547a65a0cbb2333c4cf521631cad488d0dd6ae260df04"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "431e8e6babd06be7e251a90fe66090c7709259b8a5c30b90598f1a0993bc3370"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261204.47260098717.1.g623061303f43",
    "version": "0.20.0-nightly.20261204.47260098717.1.g623061303f43",
    "publishedAt": "2026-12-04T04:08:22Z",
    "reconciledAt": "2026-12-04T19:10:36.552Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.AppImage",
        "size": 57866760,
        "sha256": "9cdd47c740b12e4f93cb4d63d392a02ca49cebaa6ae6f33eec2cc3e77be8f237"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d6eb087fb3feca6328357233b7cf24decf9d913f1e5654526e0426cf43295482"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.AppImage.zsync",
        "size": 198131,
        "sha256": "a4c17fe268162e7120e767a9826175895f68c5a0eea59e4c9d95f8b21defb100"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c4fa22ffda278ae21cf1268ae436731e839a30d31146d56321e60ca69fa3f772"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.deb",
        "size": 63243270,
        "sha256": "e16f156b3e90dbf5696a792a819513bcbc970078ea7f7d3913258684282b8b25"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a5407707030f0bf37a4d375d6d3cb875901e79888a01df717012161d2dba7a02"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.flatpak",
        "size": 42059496,
        "sha256": "62e5ebcdd0cd17f26e53ddb4370f3c943268816ed6d45ca368abaa159cdea348"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "52240da91105a112dc14e9063b6ae458982c71bd36609f67b1b94a3d20ffe405"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4d4afde782b85bdcb945227dff6c652bb8cd81923c134ec8154f27ea7cf1a0ba"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "7de95294c0947367bec65ead99d594fc9b20c5635cda19408e6b7a2779329614"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.pkg.tar.zst",
        "size": 45061775,
        "sha256": "9781f255b2f38587a2a05e70e1d8c25bf0a96ca0bae1e360d16ef5d75b111fba"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ad55be4405c9f70c54387b0d8947a192ffe1f80c960aa1bb517e7902b8eb65e8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.rpm",
        "size": 62738152,
        "sha256": "c585837c821bc5e4e1dfcd6735eeb70b54af402c27598461f811c5c649a12d2d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b19f7ac25da63f3efb44d26c66b1d638d717470d2a8134070e861c14279ced8f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64-nightly.tar.gz",
        "size": 56451486,
        "sha256": "de505553d499dc2486126957dfba0503f4f66b073638bcc5044a4eb2d9fafb53"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ed771da4d704f53f33e446d06c228d994e967b9e96b7c7f04b6a414e5fe9d334"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.AppImage",
        "size": 60312056,
        "sha256": "4b32ed7d08fc5d89eee4332e2ee0e5be5da1a0ce958d1dc3b8c04fedd0fef745"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "712cef161aebbccc85aef64d749efa92b04a52beb36bc132854a6418a0a0dd4a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.AppImage.zsync",
        "size": 206487,
        "sha256": "751768310f249b934e09d1dd43080a83bdcca1cac14f9252c05e025100b82f41"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1c79804a46abe1ecb5e1544bf17613885a42fd1de13dc11c140fdb243561b15b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.deb",
        "size": 65031858,
        "sha256": "57f793725d5911a65e89676595f7d161b25dfb8142eee6b7133f39b33045f44a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "81a6a05d315bbcf054c7b56c662144a36d880c7672de769c9f4351e6e82c56b2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.flatpak",
        "size": 45551600,
        "sha256": "c385e292e765c099d26c5d3df965642c58e8bf3b202cfbfca6425653e7f54c41"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "60fdb9e13735ac5742bda6b8ffbb0144c7c0a80095fee4666984311ceb7bce68"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "81a1f3ebf08c94e34e91b73bedad192c9248fd7df3a79dff31948d7c6e7dd125"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "082904786cc4db7f47535456cef91dd1d2524f325c139881ec242970cce8960e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.pkg.tar.zst",
        "size": 46970261,
        "sha256": "97d4500c62709ed43eadb5199e4375cf7ccc89e7ea7a1cf1caa934d2efe6757f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d44272f3eff96807fd15dec9f9730eabf4d56134e32ec2ed34b94270bd5bfc6b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.rpm",
        "size": 64668615,
        "sha256": "6572f9fdb6ef966f40d739545aef647e3e2519dfc0c6fb495d2a33fdc3908f99"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ea171d46ccf1d7df63f9b3ccf9c41910da317fced94827503d3e3a2de5b0c5e1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-macos-aarch64-nightly.zip",
        "size": 51588516,
        "sha256": "e51db4c1c7d13ec66543b199a7cca89514a84dfe0d9412ae224dab7986fb0902"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261204.47260098717.1.g623061303f43-windows-x86_64-nightly.zip",
        "size": 51567658,
        "sha256": "2b2cfa6147b80e8c86e4b9246a467991382a837b5f8779021497441e94a283d2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12471,
        "sha256": "b738da5f9fbd9f3192fbdd32d62d84cb970d73b2b6f86b4785ff73ea1e9be965"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "418e3076eed55d9dd81b473c0486ee14d75360aa28d824c9d5166b7dd1bc5fd6"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261204.47284095854.1.g43e0021289ee",
    "version": "0.6.1-nightly.20261204.47284095854.1.g43e0021289ee",
    "publishedAt": "2026-12-04T07:21:42Z",
    "reconciledAt": "2026-12-04T19:10:37.276Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.AppImage",
        "size": 66136584,
        "sha256": "2f82b3271574614bb8c21491a2d0b1808ca562fd3efc7e8bf354c5a0a4a185f4"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d74208fecd6fb0efc70398ddfbbec05488c4dd8d57a83ab9cf0ce0de96b845f5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.AppImage.zsync",
        "size": 226405,
        "sha256": "7d382696c487354aae00b666e2f340d1bc09376c69b810aaa939337cdd5bcb0b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f28a5af043ba2e7f90167531f3a5d6cf298614925d4d9e7efbdccfb9b64d5653"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.deb",
        "size": 71771048,
        "sha256": "38f1ccbe9ff5c9fe9b7e20ac2c0e62b1f0fa3e7ba26e20fbb2d9d5b805e03a59"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0870597b6cbb595311b25a70c6f0a6dcaa06f974054d4b7b19e59a01bfdfed52"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.flatpak",
        "size": 49478192,
        "sha256": "ebd953a2e8976dfe45ab0613a9fa1114c03d1067b5c7caddcd04446e753a677e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3defc196d11a4a7fcae23e3399165758e14cb5351640ce5f7acc88b239209799"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c6a73f45bb97889c66f97a3ae1d56374fead060fdd84ca2f207fe63b9ce0e724"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "0db2e98d4b613ac8a48810e564ba496c815209dc33dcb11a648ea0827dba250b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.pkg.tar.zst",
        "size": 54763986,
        "sha256": "1dfff7c26c9e729952acfeb0e97bb715a8f2a102f00e613b61082ddf5d524737"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1c79039e123be49e79535239618cc3ff331c77c9e840435352a55c18240cc9c7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.rpm",
        "size": 71079892,
        "sha256": "c7bab97248abde288caa42d25085d1ed07dad5a6fd6857fd418d1f426dfc6e6b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a1e58abb35384ff0a18811bac1939777b46f306176e123c3f734c05b992961dc"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64-nightly.tar.gz",
        "size": 58268272,
        "sha256": "276e0b84f4593e0ee838d3db8aa81871943b87784c29689bb74639cacd403f50"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3ff28537cc5ee6c1208e4960a98e9633b41cd75109cc90894c5ba85ac571b52c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.AppImage",
        "size": 69323256,
        "sha256": "33bfd2e03bc4d26a72a03bc9130d9f5ac518d7b33810344ad721cf07b73fcf73"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4dfa8e2fc61bf6f21dfedec2be3b7564938d39b75933077ccc2d974644c53c2b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.AppImage.zsync",
        "size": 237295,
        "sha256": "80599f234489190c9b29f439a6b19585036313e62be4611959f5d3436cf13c81"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d32f1b39db556f777c5e4d3ff80d9839abc75ccdcc89840681254fe42bab30a7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.deb",
        "size": 74332678,
        "sha256": "560ef113a1e78d81854c77ddd29f91de43d2c468d522a6327b2eb76d51ef43c7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8bdb64f83723c6d696158c85a38f7dbb35807a0bab73f40c2f2333ea5dbcffad"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.flatpak",
        "size": 53265280,
        "sha256": "c2a0dd096d4523e5f7de79b598e893db5804a5261dd59cd5d8812cd35b3422c6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5485ea01658337de896eef7162cf9f3a38cdffaa2725ac30d7252842c29aed07"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "60d5363d657038a06957e29f32aaab6d8bd3adfea588532833b636de48e72982"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "5e6a7b2952d48c0b7420bad7104a7e3a81805c7c8a1b1782d6637fe321eaf7c4"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.pkg.tar.zst",
        "size": 57287404,
        "sha256": "1969dde6bec6a8c97798083db324f7db20014e7fcdd925d3b5f4c37af2fbc3b4"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "00d1521679e2c82745bc235171700baa0fef66a0887e4cab395c6ae3eec213bf"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.rpm",
        "size": 73845506,
        "sha256": "3bd78d42613742d759713cf3ac038e2ec05f2d60ea19f52af9341aebda617157"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b348cff658d1f54a737f075d2f17f6d83f0bcaceb39cdd084f5c6d31a3e62ce6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-macos-aarch64-nightly.zip",
        "size": 53816680,
        "sha256": "23ee9bd963a1e6431721209778393026adc0af26ed67a0d9efdd1d6a255bc10a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261204.47284095854.1.g43e0021289ee-windows-x86_64-nightly.zip",
        "size": 55266766,
        "sha256": "7d500ec28e3e68ac94971326dd5d4b35c8bf925b87eed0d47c0a97a4691f4a76"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "607a233912baf110574d00143b510a7c5fe3d9043c601a1b28993a9054fede29"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "ac69db19b6801fbfbab0b6d565ba414ff64fe253619b3c4c33e22f0ab45c3954"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "version": "0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "publishedAt": "2026-12-04T07:50:33Z",
    "reconciledAt": "2026-12-04T19:10:37.561Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12668,
        "sha256": "ecdbb2c9730c7c03cf152d599656a1edd3fb600a2244b1527bae4e291cbf400a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "2d9f3cab761779cc5e8ae8c9733b71b94aacdc6f18a3ea552fe3dc9298b40fbb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage",
        "size": 135584264,
        "sha256": "9f2cb789690dd0348cd0359193849fcd02fc12f11f1ebca78de992dcb457b07a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f8ccbcf30b53dc9a407b38486756b2e1fea33db58017bf467d9ebe161a3fdfeb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.zsync",
        "size": 232058,
        "sha256": "a78f344d315e77e5e088ef8d57b045ddf00eeb29a38bdf74cf0a9de58bf6e430"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "05fba1bba32ff433c9b9605cd2b3cba3d34ca82c051d078763f7c4e505e91bcb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.deb",
        "size": 148811184,
        "sha256": "4fe3d3b18803d93ecdd476498230c8229d62bba6a9cdee4944c581a4cc38ff3f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22916a1580c72934f87a9f3b24623714c5e51bb3618823d64f8b1bd62ee61f5c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.flatpak",
        "size": 96793872,
        "sha256": "398f6cf762be4a5c858d5daa86f609c6942ecc66d180c197bbb770896ad3d1cd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e999441e1b43b065988f01bcf0a73d9c6e864751b92f95bc90a171e993883fc0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ef07322d76fd40effeed801aaf0504a7b4587c80700ed14f7c09fb494085ef7c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "3991fc9d874e0a89b7406a24915afc065ebc4399fdc3b22ef7d5c2f7ec8a27dc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.pkg.tar.zst",
        "size": 108556418,
        "sha256": "3cc6e2f27513eb2857f3b163e42617e1b8d5e45bb643924adfb2980f6d77c355"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fc093e3afd292866f0cbaaee87d907c74cf11d0542aab3cf66392179de32c648"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.rpm",
        "size": 147564907,
        "sha256": "b889184fee04e0fcfa9856572d7d43c4d9b249f7790c58020d29506f0efc6778"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e4bcd425dad45d1432d11f6ece8ae02db5b028a367bab1430d8be12a82823f5c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64-nightly.tar.gz",
        "size": 93398681,
        "sha256": "2be898800aae2c4abd9800f909aca06614ec974714933981e6f190ea24207fb0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "036d1613cc3310968ec01f85e7c8d18ebd22ff1c118d399093790927cc65d3fa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage",
        "size": 142223864,
        "sha256": "b05aa30428f368a9a47d6a81cb8174a7d9b918a402b0d5d1ccddf018bdb74eb8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "93c03c7d801a485b2e9370e129e8760c10bf6ecb1455470c044b11210702eed8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.zsync",
        "size": 243403,
        "sha256": "f53ced26d6bc036f8c4c59a2a6f8b3200ca30c7d11ea8a5cb4599a7d1d6dc6bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1c123d02b790c60be012fa7c7915de929a31a02ad52ee75e6dbb68bc52796e0e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.deb",
        "size": 154763876,
        "sha256": "b5f9bd7bdb4df6429b87324aab28d7fab5b12c3530a54f5c99a56ce6284e6f9c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "09fb1eae5320c5a19db4929d5a48625bf989b362d394050d98732d477c905704"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.flatpak",
        "size": 104520448,
        "sha256": "cbdf795f5ad73c1742503723e28283ee61deae1e0dcaa459ca105126cbda8b98"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1a1872753e2dedabccc7baa0562246ebc370cc754be1b516140bdfa376a269c4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4f1b64fb0aad2c5e176e213a3a6655db86ffb6a539569df3c6986c9a0b56f558"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "5cd8c82e3a60780ca0e089983e0a426f3ed9354f497f211747d0ceeab8624bca"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.pkg.tar.zst",
        "size": 113371211,
        "sha256": "f847e0bf13944164ffe07b4b779dff277b37f61af7afeb5bfd212d59779cec4b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ccdbbf4c1151cea559ed4a8122d0c65f62ded65f9357b0500296ea66f28ab14d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.rpm",
        "size": 153791168,
        "sha256": "39de72e234c8ec2e90a741b2c06b7a4798754302f9670407126aa9db8136ebad"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "dc0ec1449e502cb88d98d6cfdf492f4e85530626b0311d37c0a2e12eca9a97da"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-macos-aarch64-nightly.zip",
        "size": 84427844,
        "sha256": "6b0a28c2baf8e41831ab55e87b4d09f02cc73ed70b1a00726b952f3a3999c157"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-windows-x86_64-nightly.zip",
        "size": 86108035,
        "sha256": "0feeb7eb60897f204fe89f83b51b3f3e7ea840e248a58fbf6477ad71141b2ad8"
      }
    ]
  }
};

export type CraftChannelRelease = {
  /** Exact GitHub release tag (e.g. "v0.24.0-rc.1" or "v0.23.1"). */
  tag: string;
  /** Version without the leading "v" (e.g. "0.24.0-rc.1" or "0.23.1"). */
  version: string;
};

// Highest-version non-nightly beta/RC prerelease per repository, updated automatically by
// `.github/workflows/update-craft-release-versions.yml`.
export const CRAFT_PRERELEASE_RELEASES: Partial<
  Record<CraftAppSlug | "artcraft-launcher", CraftChannelRelease>
> = {
  photocraft: { tag: "v0.1.1-rc.5", version: "0.1.1-rc.5" },
};

export type CraftCommunityAppReleases = {
  /** GitHub repository (`owner/repo`), matching the craft-launcher-assets catalog. */
  repo: string;
  stable?: CraftChannelRelease;
  prerelease?: CraftChannelRelease;
  nightly?: CraftChannelRelease;
};

// Community apps listed in the craft-launcher-assets catalog, updated automatically by
// `.github/workflows/update-craft-release-versions.yml`.
export const CRAFT_COMMUNITY_RELEASES: Record<string, CraftCommunityAppReleases> = {
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.54.1", version: "0.54.1" }, prerelease: { tag: "v0.54.0", version: "0.54.0" }, nightly: { tag: "v0.54.0-nightly.20261203.187.1", version: "0.54.0-nightly.20261203.187.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
