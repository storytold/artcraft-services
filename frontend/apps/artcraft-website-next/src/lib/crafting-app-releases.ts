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
  wordcraft: craftRelease("0.19.1"),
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
  pdfcraft: { tag: "v0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743", version: "0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261204.47248409534.1.ged525612b7e0", version: "0.26.0-nightly.20261204.47248409534.1.ged525612b7e0", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", version: "0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", version: "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", version: "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261204.47273852971.1.g736c62544426", version: "0.4.1-nightly.20261204.47273852971.1.g736c62544426", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.19.1-nightly.20261201.46596124955.1.g14112e713779", version: "0.19.1-nightly.20261201.46596124955.1.g14112e713779", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", version: "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261204.47243404934.1.gc405f4005f61", version: "0.20.0-nightly.20261204.47243404934.1.gc405f4005f61", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04", version: "0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261204.47260098717.1.g623061303f43", version: "0.20.0-nightly.20261204.47260098717.1.g623061303f43", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1", version: "0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261130.46530128943.1.g0f6172591139", version: "0.1.0-nightly.20261130.46530128943.1.g0f6172591139", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-04T06:21:00.628Z",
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
    "reconciledAt": "2026-12-04T06:21:01.714Z",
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
    "reconciledAt": "2026-12-04T06:21:02.513Z",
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
    "reconciledAt": "2026-12-04T06:21:03.299Z",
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
    "tag": "v0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743",
    "version": "0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743",
    "publishedAt": "2026-12-03T11:06:43Z",
    "reconciledAt": "2026-12-04T06:21:04.821Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12395,
        "sha256": "aeeaca6af39a3c0a8d66b397a5967a49f534a61049a3a646273fcab9e1f84ac3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.AppImage",
        "size": 144976392,
        "sha256": "c0ac6b4103fc739c62b631a4c3a63897ca6a6095d327c295555db0ba3a3bbb43"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "47ca54ec4a549f482f21c77de2e0705aa1143fa524c864d204d91644b1132378"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.AppImage.zsync",
        "size": 248103,
        "sha256": "4c4e5d4095a9d5ea115dc42c4aab827adb124367c3ed91c3c0ee56eb4bc741a1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "834a292d342540524424b1abbddba972c1c4e99eae01b38c18509c9d429b2f70"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.deb",
        "size": 159922788,
        "sha256": "e3ef5ae7aaae91df958534fa9f8701d441dae7f28d894266953fbe74bde95b3f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8465d9fc3fab471728d39fde551aa712123a01754679023b826c8045d2b5e727"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.flatpak",
        "size": 104565984,
        "sha256": "a5b27f6e5f8e8aa7153090a5ac54a701c454defd7792ae370cf6560b6a2d7a88"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dd60634de35538a052a2a58d134ba46de817dad6ada3a2bf8799c7125944223c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "742819acee9a5a4fbc63f4779ccd4f52760ae94a2ac84df3dcae540f6a5f026d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.oci.sig",
        "size": 376,
        "sha256": "5909198dbf24aff18fac3285f3394819a99cd45a9939c148f0a59a0a19931fd6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.pkg.tar.zst",
        "size": 113923794,
        "sha256": "2e2ac61cddca96dd9e7de97dc907ceb5ef9ea9e2b27a387506ad096fddf2a625"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c44583a54d26ae2174b543aa9685def7b5d43d2d5d2ae70a649cbba9394ca044"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.rpm",
        "size": 158683368,
        "sha256": "93ea343fa9563fce114c3130c9f635d3a3bc744291636c2204ff62b582346273"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c2f8549a62c8b15fd4b95f6b75a83b8d6af425dd483e85c13295e2881ee3ca99"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64-nightly.tar.gz",
        "size": 103041514,
        "sha256": "ed539ddcca04e2bf82329570abfe73d1507e366d5c13a8a9c5af15723edf5c33"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fbce61ada81edbe7f9c8a4e2da69874d07d4e624590253e34507a573033300e4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.AppImage",
        "size": 151595512,
        "sha256": "a46ce3c8a0c3e06b65f60a3830fbbec2c461e406d9dadbf5c73d6229517191e0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f9f4d3b3214e6eb83f929aee7cd54f20699cee71819909e2208a5a3660111c94"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.AppImage.zsync",
        "size": 259413,
        "sha256": "89c39c165f082852a8f2dda2cec92f98e470d3d850be07ad29892df170cd99d5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "270ff4d6c8fca8ae2f13d93395b1c6ea19dc790986091e3d7d3e9f839263c315"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.deb",
        "size": 164653336,
        "sha256": "d2986bf6a4ef15d8f48c44dc4fad7e77414b2633ec0220d39324f27ea644eb98"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1e6f75f33396f414b38d5e4bd6e1af6c01ba1de025ba878b9b6f20d1d79d697b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.flatpak",
        "size": 111802736,
        "sha256": "66a1f69355a91efe4a84ba1bf9b07370da86b54485ff7fcea5412de547c04973"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "036bd9abda8a0ab939143923fa4e7150be3bdfbcc5101337080bd133d9b81c2f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "73522ae08f66b12490e4a9e524dca375d16a8c8293a44f9770e0055d0699f16b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "2095aa64852a88dc21594acad97092182dfa4d38cf8b04ed6d356ed4eecbf4bc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.pkg.tar.zst",
        "size": 117958123,
        "sha256": "083927c097186af42a3c180d098c6f32dababd780075ff4f4448d6a366f7689c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9c26bc8b8e02bad153f92495eadda7954209831afa09fe790b18f95ae579487a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.rpm",
        "size": 163746691,
        "sha256": "dbd1cfb0e785f3234ed96fce3b4fa412106eada3769a6cb87b9aacf730914e05"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7e9d6b632808fdc348588b3aa73b24ada75c5e41c67853a46d5d2f4ca765204c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-macos-aarch64-nightly.zip",
        "size": 95077007,
        "sha256": "67eaa685dd95b41f1ba9bda220f2a98fcc64062eb3ea29c2f29f4ea7f1377f3c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743-windows-x86_64-nightly.zip",
        "size": 98676900,
        "sha256": "188719a191e0cfb21558e5810f50e147d57c44a958d7e1dc7959b6d52752b629"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "6e11924d9b525195d80fca31ef229753be46a0f32d6062365b80ae09aea22c16"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261204.47248409534.1.ged525612b7e0",
    "version": "0.26.0-nightly.20261204.47248409534.1.ged525612b7e0",
    "publishedAt": "2026-12-04T02:59:56Z",
    "reconciledAt": "2026-12-04T06:21:06.126Z",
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
    "reconciledAt": "2026-12-04T06:21:06.606Z",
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
    "reconciledAt": "2026-12-04T06:21:07.648Z",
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
    "reconciledAt": "2026-12-04T06:21:08.545Z",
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
    "reconciledAt": "2026-12-04T06:21:09.120Z",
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
    "reconciledAt": "2026-12-04T06:21:09.729Z",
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
    "tag": "v0.19.1-nightly.20261201.46596124955.1.g14112e713779",
    "version": "0.19.1-nightly.20261201.46596124955.1.g14112e713779",
    "publishedAt": "2026-12-01T08:19:16Z",
    "reconciledAt": "2026-12-04T06:21:10.559Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12484,
        "sha256": "87d50eba8367b6aa5cb920a57cf6c9c350ea4274eb1ebc0d2b6415ffcf9cbd5e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "a475db8fe2344d79db524252db2c8e38548ad9ffbfaa2ac7c73c520fbb0343e4"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.AppImage",
        "size": 148793864,
        "sha256": "0e2627bfe5e08f5abc42d5385d80acf98a7bad1856d9c7bf5ccca019bf2e44cd"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "76d3f606876b3773dde1cbccebf79585d231d650e1432aa63ffcdd052f6d1c94"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.AppImage.zsync",
        "size": 254629,
        "sha256": "a0a8c38517428135c598bcd6982d979e50648e46399f2fb214d0effb2e97ac1b"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "53976382f4ee790d16539ae5a99b5ee4cf8a4ece125c18f099a7234fe55aadc3"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.deb",
        "size": 164336906,
        "sha256": "40379b91edc0ed237ad9e2bc44789e5794ef8e3ac3d33eac1fcd27e75bf9ddcf"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "47d29035d85ebc73a7a6394ccb6080931fc9d40622e3fe561b2b213d70dcaa4b"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.flatpak",
        "size": 101367488,
        "sha256": "52a9426f8853733b1553e7763dbcf9ad0afe491ed28f5efec7a8db00892ba657"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0d004adcfbb081176798e8c2b31a89a1a8a4b91ef39f4bbac5bc7f234ae6d588"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "bc27047081bdfe9d1cef43cddccb22dd5276b6ff8b8ab9cf9f6bc834c5603204"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "f716a341dfc1501dec716124048613a631473460479e74e76a95eb37ce004d92"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.pkg.tar.zst",
        "size": 112650958,
        "sha256": "c5ed5e859a172c5acff3892e880b73d8cd287a4df0c851c7dbb2395032e21cba"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "88aa3986768a1d61caa207a8710d535de531d54e2fcbf9576437f7596395fa55"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.rpm",
        "size": 163138510,
        "sha256": "32f8ebdb49db74158f06f7d82836876ce997a6591149b9b0281321b09ef798ed"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "d3c1d056680a9cbb33c1a72728ae66c0a80a4ab499536d8c673b43baaa9dcdcd"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64-nightly.tar.gz",
        "size": 116869783,
        "sha256": "37c9922783269352dbf51d5ba397b1aee95d015b860f4f60edef41457d22501e"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7b8be47463f35e380680587901db384fb2b0f58becd6094ff95d0aca33aabb57"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.AppImage",
        "size": 154737144,
        "sha256": "db73fffe3b99f7119ac892a0c76ba68b6bae74ae6ee690d9c976f4dc6b25c9b0"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "24f3a3a5ed853806397cc779c62f10453ad819354da7daa143cb553af369193a"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.AppImage.zsync",
        "size": 264784,
        "sha256": "cd410f6b8698665c629c32160781567c8ddf2c5f2ff0f29ec31ad99e42f65f71"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ed216312e886e2b8c928dda4e2ed1bec13efe57237f1f39d35f48058e3463f10"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.deb",
        "size": 169517612,
        "sha256": "c1fa0264d9331120760110524049a3b443b595efbf0ea83d102becb255f6f4ec"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "12e5c2b7977d9842f82a1b208d8de794a6883f8e9db1ad628a0cc0cf8b0ef08c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.flatpak",
        "size": 108446544,
        "sha256": "cb8a959dc3921d9fb665ac79d07d6041c15054bb2928c3e0ea99281dd56a0830"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "25d8b7cb84520ef2f843aac11b0c68464f5ef977a633bcb7ae2fb4c5bd23469c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "9bbbd4a92dc94eeccd9225476019033a6baf5c3c955ce3ecf8e7e33f197a2ccb"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "adf719f1dd2b2b869ed7f9abea1a6f7069c220a30862694283711fe6a0291555"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.pkg.tar.zst",
        "size": 116473141,
        "sha256": "9291d855285d3522ead6791312a798d783f2dfdd3f4982b539cd58e009705328"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5bc9b94a9f74be91dd96e0ca18b291bd2eb56b2ba387faea11777a8381ff0f47"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.rpm",
        "size": 168602387,
        "sha256": "73074aa9becc97ee32a5603eadf4fe297435022f9a6164de4a4ab2d230bc0a6f"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "75d83fa076f2df7b1fa576f915ae4a6aeece2f78d780eb15d1bb91b28397162f"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-macos-aarch64-nightly.zip",
        "size": 107128664,
        "sha256": "1a073d89e50664451a6630880300bbd7371eafb99c97eeaf2b98c7572747002c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261201.46596124955.1.g14112e713779-windows-x86_64-nightly.zip",
        "size": 106600315,
        "sha256": "720a0254a17758bb8fc61ae1322792d08f29242652d6c2a454591fab0e59576f"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "version": "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "publishedAt": "2026-11-30T06:01:22Z",
    "reconciledAt": "2026-12-04T06:21:11.370Z",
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
    "reconciledAt": "2026-12-04T06:21:12.341Z",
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
    "tag": "v0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04",
    "version": "0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04",
    "publishedAt": "2026-12-02T01:42:39Z",
    "reconciledAt": "2026-12-04T06:21:13.183Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.AppImage",
        "size": 82184712,
        "sha256": "7ba523cecb8b8d52a39a9b5013ff9206122a908ee517ff28672f4d24a2729c98"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "09e3b44a6e545fd362a33b01029392ffb09146ee9ba96125581fd798259cbfad"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.AppImage.zsync",
        "size": 281247,
        "sha256": "8e6b26e3be1baaa2ab008143d0a8631071f3d941bd41c6e6552ed07c880baf70"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "daa4ebc29c11cd00c935c614b30d3855d13b7e46b8838be1a062458d1aa6c0f6"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.deb",
        "size": 90498618,
        "sha256": "45801206bb25ddab31917235a1a86bf84e2044861155376f82bea1cf194c245f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c897caa715055facabfdeea6a9974ae5e96894675d4b513d5eeb48d33cbed25a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.flatpak",
        "size": 59176184,
        "sha256": "949cfc752eceb1b591f3f92e3444f2c155311e8119dd834a128edb8774cc7e47"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "47403c323c4e6acab04c89ba2660d8bab7ea44c358c2422a9582906e2a9bda0d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7450e2982299974980508cfd70b11d041a187d472af1949fda02fbe0509b7322"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "aa72efbcdbb465ce09a80514b19de87835212bc0f76c20b98028ef30e66fcbb8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.pkg.tar.zst",
        "size": 65714786,
        "sha256": "814b3ab66a8ea25001c4938d60a29c0e1c7ac0f1561a7cd0bfd598be1c92148b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "f782c068d450c880fc23d4d6a31fe7ff2718a47b178dafc3550fe19a40affafc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.rpm",
        "size": 89746094,
        "sha256": "81093d13cf963d89a462b31f4d33c777374f34353256203aed223844d24e4941"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a2299e40c520d8387ec9ad28cc561be02ff117e6ef36bdaa1fa904365f138d62"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64-nightly.tar.gz",
        "size": 60069505,
        "sha256": "de9ebf160953bda9d3ea11b4d682b06244d3efb275fc0ef8051a4fdb1a7b1184"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "afd93a537d5d2111a68956e8acd9efa278e2443289c901f86c9f83ef35666398"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.AppImage",
        "size": 86264312,
        "sha256": "1134b4c775b0b622fc52d541901f5d93702f80d066821e6f1366f799b5fe3529"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "76cb05867b5546cc9d27c4ba5d0f3c51919615b76c7262959607a1eee6ff22a1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.AppImage.zsync",
        "size": 295189,
        "sha256": "77e7325a0035c32c9ac7285afa9ec0a6d4fd442c5536107f7cee201963c6a560"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b8f6c7131c111d87e04eabd5c94f4e975e9b1bd603767ac87715609613e3518a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.deb",
        "size": 93598848,
        "sha256": "0265d8cbad6ca30bf813f903bce242ac09f8cc4cd7c367e8788ab461c7ff8e5d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "eed946cd3833f350020c95d6fc261b4b8d19272eb75e546a54c03a9e7ff68e5d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.flatpak",
        "size": 63991784,
        "sha256": "a7088e728fda3560c91631f280032d45ca508d0762c2b0248603d97d06854a2b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d352f646d84cbace315c962b638a438daf94b9936e2ff4fab9fab20b0c9ea2ae"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "a86733abb2ae068f183e8373131e449e56e134445cf9d2b1b671ae2cceb73e3e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "0a662df70e116d2990f54a30e676b423bd63f6cd9715acdf2725c5beacc6e2ef"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.pkg.tar.zst",
        "size": 68507608,
        "sha256": "616454eb8773b42aa5edd8b4c26c9835dfa86500dda839b88b8981958b0b8dd1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a3bb1d62fc0d2f1d6afaf86d76362e5f3dc9271d7ae6bf6bbba67efc84019115"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.rpm",
        "size": 93025393,
        "sha256": "f0a50c003638ea0818079286adc0b462606e6e82576a1912dabf91cd5ae29d5c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cffc1e98f38cd4ee8f9399d6d0dd08a8f604008d20fa000f0bb722223124930d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-macos-aarch64-nightly.zip",
        "size": 53776054,
        "sha256": "e60456144f86c7be6932544b498909db849f91a1b642d3788b6cd9012cb3c94f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04-windows-x86_64-nightly.zip",
        "size": 54037469,
        "sha256": "f78996ff5113c11367827710d21b96ac217a8f428eeaf514d33325d940f12785"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "ed39f8d04e3cb5ce573afab1129f5681e7717dbfbb4502b58a010e3d0db82cc6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "087c5e6d5bcf34c84158146c94eafc9f6a23f45b528f95fc592fab86b3fd145b"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261204.47260098717.1.g623061303f43",
    "version": "0.20.0-nightly.20261204.47260098717.1.g623061303f43",
    "publishedAt": "2026-12-04T04:08:22Z",
    "reconciledAt": "2026-12-04T06:21:14.075Z",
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
    "tag": "v0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1",
    "version": "0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1",
    "publishedAt": "2026-12-01T08:17:33Z",
    "reconciledAt": "2026-12-04T06:21:14.773Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.AppImage",
        "size": 66120200,
        "sha256": "d5192f4a32fb9a34f1bfc9a4552a70ffdb4b8f5a3d467f4976936ad022a849be"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "2e91c6574a04af8cae59ddd705ff150d09688eb3e8e85ac158749308d7b5eb2b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.AppImage.zsync",
        "size": 226349,
        "sha256": "bf4cf63c5cb40206e268e383811fc03d4c4a8e85e16c096e2e6345261f0ac8f8"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "40dabf6f13d650cc7530f7c522713a8fab052154567846e1ad35d5a175bcd356"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.deb",
        "size": 71759194,
        "sha256": "19e7c98f52d44d4e07181ea231835e1c1cdca1ac958c8f6f81fbddf2113a1a29"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "554015e13696a657ebb515486d48379e8b42ad758dba0a395cb5c3b9e6cc12f6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.flatpak",
        "size": 49474360,
        "sha256": "72cdc38081b662706b03051a1c8aee59662ee9f4488aa9e19a734dfdd8cbf0ee"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "41b5d30490bc35d94dce9ca6a725edc12dca5ea83dc0b8e61753851bd58a5cf7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4045a407946a7a3d3466409af64b079059893080fc7e48ff0df8df7f866a5393"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "9126a29a4065017bb4d61392cb2fc66b25ad4cbe8d078db3171ed27e7f1a3f4f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.pkg.tar.zst",
        "size": 54752037,
        "sha256": "3d55aa51d57485ae1ba241f51349b674eb010da9e1f9ed824a73a86aaaa6ed96"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ab8fd9af59e5efc5f0a83405c12cd6ad49b0669e1cc464fa9c8099888ffacb56"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.rpm",
        "size": 71063131,
        "sha256": "fc708108ea20a04cda102b5b5f1b49fe826497bf745a459970d75c453549e899"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f1505aff65a8a7af7cc79f02f60cce1d76186553010c97c25aa22d16ac52f268"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64-nightly.tar.gz",
        "size": 58262528,
        "sha256": "43fba3d5a7b7d1a396ddf134ae3086f2999fccc42b9836bba6ec2fd02d3e8a7a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "52b23dc24c7599ee4a9c16580e2aa736aa6a8498a0057505eed2bac25e4c285a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.AppImage",
        "size": 69331448,
        "sha256": "2cb4fbe1ade9bcb04e7a55ac2a628744985fd06cfae607a91a788de322d2cfef"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "bdc95745c658a1439b9d8a1d2edee7d2a6270e0ad06f950a6e7ea71c308c8bec"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.AppImage.zsync",
        "size": 237323,
        "sha256": "25f25360660e972e66e22b99c7f5b725b9290c7c7bbb470cdadd0e0e357662ad"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f7b87821f306a753a4d565d7781cd96e1f7c7a8e4a7429fbce4152b91a1488fb"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.deb",
        "size": 74319354,
        "sha256": "4cb4c388184070260970f0f93461b2f45d01569b483b8dcadf1120e3e046d03a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "95fb0ad755a5ea04bc81751cd76ba564aed8d754aaea1ba8a4131efcbdf12d82"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.flatpak",
        "size": 53250008,
        "sha256": "43956a5e996314328e1625da534d3a211186b1ab0166781de8eab39995748cb9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a3b1e49111f6869eea8c0ee36853e6d057291f614acaf777401476a25a7453d7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6d30e0990041564ac2698c5599749916dce585ee97e15754579be133d4d010a0"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "662f7e9a658d79f9aa3c19f82972bdfed11508121b8a3850af5cafb8edea0818"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.pkg.tar.zst",
        "size": 57274658,
        "sha256": "7cd353d0659b04fe4ce42e09ab8101e11a4b7f5a3bc6052a40330438fb411d68"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b4f5516da176ab8521a59e995ee3dbe28af4941014e5cdb89d8cd63fd75c3bd9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.rpm",
        "size": 73836834,
        "sha256": "bf956603fff75e6869abdc4ddf905ff6230ef1ea06b11e7e40da4889cf232286"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bff03b68817f6b9f02f5a52957e609e00e401b12f97b333e3e694f325c654565"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-macos-aarch64-nightly.zip",
        "size": 53810601,
        "sha256": "0a7672797e9185f91ddb055dc921e3a9847f34d3195935b3857e8544b0505284"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1-windows-x86_64-nightly.zip",
        "size": 55246600,
        "sha256": "77dc377e32fe41c7acfda523bc8f303a7c8a6c6205e14baac6dd2e8d93890f89"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "28ed4004b79ff0d57467f4eb527cccaea586d8a3703687a729a5d540b5938dc1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "b05d561c4c36f1a5107e0907b34e0132ff4fa01fbfbd1cc3767310d696148566"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261130.46530128943.1.g0f6172591139",
    "version": "0.1.0-nightly.20261130.46530128943.1.g0f6172591139",
    "publishedAt": "2026-11-30T23:39:52Z",
    "reconciledAt": "2026-12-04T06:21:15.067Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12668,
        "sha256": "c3458c119ba60abe9f58c8a691ca64a5c4b7a7acd8b5b059379295c774f93506"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "16493e45c2b5b388ff8bd85d4750bbfa2d7bb0905870a03c228424467d1035d7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage",
        "size": 135182856,
        "sha256": "4faa0e641770c379f965bf7df01cbc117075d4d17b0070b02c2463cf3bb2732b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "32e9569e62f9e1daa77a5971ec5d7181e80fb4d34f99a25b69efe7690cd106bf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.zsync",
        "size": 231372,
        "sha256": "7e358a682552bd4bf5f32d8e9e354e774d08affd1b8450aff9f77d8ee60b4b7f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "53950cb02909276ff821c9b5182ae5462d8ef6c9d3aa52efa58380b7f36e4352"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.deb",
        "size": 148408972,
        "sha256": "fef567bc99c485f197ec606edbb17cc8166fa718d6cb00dfeadfa0c116c9a445"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "28401cc35443c21bcd3818836e64e038e199de2b0c7ca6853d6a3914bb4dd2bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.flatpak",
        "size": 96551312,
        "sha256": "bb8776ab54ac8b00a373bcc73bdb330ca9441e9e663c736f841c0d921def61e3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ef3e9372d26a7dbf572c8715b143bdd3fa053a8d885490f44450daa00bbdca2b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "527c91a1bdff625d522065bf028e584c742363075e327086610f10ad49021fe4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "69be9d7543787b0d825f79a02b54b83724d26d9fd99ee8eb9a1576ce5e93f19b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.pkg.tar.zst",
        "size": 108278078,
        "sha256": "9b9870c646bad7476553253065cbfde69f3b9b6c61f0d9364c924669e2e81300"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "06b5f0f501f14def7dfa9f54c5fe3c4b01e83b2729e053604c430781208f2890"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.rpm",
        "size": 147179080,
        "sha256": "20e1ae36ae853d816e9db7886bcf35aaa3e3faac047754097b9ecb64468bb07b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9b43bf45707c2ac0344439312fae08dcde4becdaedf20b49e531d699c851ac9d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64-nightly.tar.gz",
        "size": 92838672,
        "sha256": "4b8517764532b522a3a0081f62a04b10c61e4eec5e2f8ef1cf2855cb4ec05304"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c99b91fd4d2b09ab7fa988befca53e1d45e77334b8aea63b5592a5a216339e51"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage",
        "size": 141793784,
        "sha256": "79cb0c522266a7866ad0065d007b7c679112a1b7203511520f6090866b7dab8a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "92eb7758ef2da30f5bc65691278333d8f8389b408a6904b5746bdaf292a9bb0d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.zsync",
        "size": 242668,
        "sha256": "7f172e31398cb93266540d8944626d3bac1c282e2dc9ff0213cf6bd4d4214146"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3524247e76228424a1268cc35869984a2aa22d8d55849202e045f7d25df7bd7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.deb",
        "size": 154264456,
        "sha256": "e368f5acb7a35a648e7d31f92aff244867ec060ae093b8910351405dbae7f05a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2e333e4d3c47fdc873a3940d585100ae954cfc7e385cecca67af2bcef3893516"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.flatpak",
        "size": 104201848,
        "sha256": "5604ca91214db12d545b79f9e59627b56a94f421cf7bc59b5ee30e8a7f4de55a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "669fa7225bc5afc55af032ba2295268e5845ff2e04da670071bf3a16498b19eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f8ab4f2b82439d96a9d2406617284dabf71fc7f670d12e8c536b0beef30cb454"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "5a0b85ae1fc2fe9bb13f832ed571992d6a748fcdfd9fd89da02ce2c9eefa2b04"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.pkg.tar.zst",
        "size": 113004672,
        "sha256": "9982f577223307ef0777fcc854d35c8e6bce7d107c9f9beaf3b4dc5a3ae01a69"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bb84fec41bbec371e33fc4e5686885cd0f919ead7ba260020fdf126ea08e4d54"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.rpm",
        "size": 153302538,
        "sha256": "4ce3dfc645cb31d148640685d751def8bd3dcd614e96cd339710cc2c2458fd57"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7d57b49152c0776128655ef5cac094f71e4b48e40597b238f02816abbba65fd6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-macos-aarch64-nightly.zip",
        "size": 83894832,
        "sha256": "f96d4e85c6958133fcc08438dfdd4ba0ae1629a19767342a2695adab43c15b02"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-windows-x86_64-nightly.zip",
        "size": 85397307,
        "sha256": "4fd1458c96eb23bf02956175781a474aace33d95221a2276125b93c763702d64"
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
