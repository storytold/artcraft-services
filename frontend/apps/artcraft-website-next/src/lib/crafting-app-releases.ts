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
  filmcraft: { tag: "v0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0", version: "0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877", version: "0.22.0-nightly.20261129.46222277850.1.ge4b673581877", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743", version: "0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86", version: "0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", version: "0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", version: "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", version: "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859", version: "0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.19.1-nightly.20261201.46596124955.1.g14112e713779", version: "0.19.1-nightly.20261201.46596124955.1.g14112e713779", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", version: "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab", version: "0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04", version: "0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", version: "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-03T18:19:19.315Z",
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
    "reconciledAt": "2026-12-03T18:19:20.825Z",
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
    "tag": "v0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0",
    "version": "0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0",
    "publishedAt": "2026-11-30T03:49:10Z",
    "reconciledAt": "2026-12-03T18:19:21.818Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage",
        "size": 110299656,
        "sha256": "ed5efbdbca5f6a01b719833c9b2b3c2049105b4b44541bc0c9d550c33f94363b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "41f05519a40fd4cd4f3126bd32c3fb0df4e2bff341b499081bb295aa0cc02a52"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.zsync",
        "size": 188843,
        "sha256": "77834bfa875f387a6d7620849810cc091350f45417a3f68876536999165a22dc"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4d0c50e3f846bc51041efd06b6f28ffbbdf4f005c2cce1aa57ad85c1f729c138"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.deb",
        "size": 119709104,
        "sha256": "a98218b0155f1aea2b814d3e231a53ce45fe602a35a88a032142a1335c7cc31d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6d9c1f7e1f8b76337ea1a936ac0139d011598218172958d07ab69fb3b448c765"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.flatpak",
        "size": 83037752,
        "sha256": "6b051d84d98a0305ba927d89d97d570fa4c6bbeb762a86e77cc1ba6596df5f16"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "03cabb9013006b2d29c573be9763b3483c8d4436fea4b317d74171740fa87abb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "52444aea388ac5861f280e75aae6a2f9e2a6d638832209706835c62bc7dd9eeb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "311e133b3702a98124c9f637bb77a58236c7e72709e40199b894556fb44d338c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.pkg.tar.zst",
        "size": 92546432,
        "sha256": "0f3bc0955f791ba4b8396479ab3f7294b7ff291938ad96fb43b5d2a2e3c754e7"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d8cd0cb4822c10b4856e105b6c93c7543c0bc8695779c10705df313fa9b8b0c2"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.rpm",
        "size": 118744683,
        "sha256": "09f25eaf775c5b5535e96bc8080f49eda569a310199be3aa2bffc32c0c447fe5"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "57dcf84d56d0fddb13e757df9c3ad7184a9c4ecd81d8fb84e2665bb3477d2bc4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64-nightly.tar.gz",
        "size": 71147821,
        "sha256": "a5efe08d82c1664df8c67c682f64ba5079e495f41b6c0f0a6efc800244b63a3e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "02e758cc6319ac61b3c82b63d9c44319ca84c48837863df9bf6d022a6d83fb5a"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage",
        "size": 114293240,
        "sha256": "11596ebc3e10fb9b5de4dd92076de36978ec3108155eee2599be49d41fa8d555"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f876d65d3441f0caf5f7d7a40e29591c3bbc320272875e15917fae93a9e57568"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.zsync",
        "size": 195666,
        "sha256": "497014a6f1c7bd65e6cf8fd9116d8acc3409fe649f153f84da9c71e232ff71f4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bae2ace693ae126ebb8e321776b4f7efb52206a7facb96e25e3ba34dfc3a12c0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.deb",
        "size": 122752772,
        "sha256": "65cca678ac05159b51ef380d366d8428fe8e2db7c1bfd6f2a7f197e9269b5ced"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "30cd85c4e68bcdb93a88803dcef665b45bb7794ea7cd65be85f20fccdd06e7af"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.flatpak",
        "size": 87884216,
        "sha256": "65ba5e6e7ce3a4b02d2f00180c71f583755b4c7484c39a4f17c6dcb5cbd4e5ce"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2392636bb7a2c107d73b1f695f8fa3a9d7c2c3e29f5da6612bf916cd5ebc9860"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a9310e0ebf761558e80f115db4e8a78bd4d2e8025168c0114ad8c9924d611869"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "0f5375b4f2defc23695e343047b920bcd560c6bce65f692bb3aa97a42a07115c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.pkg.tar.zst",
        "size": 95153034,
        "sha256": "859232397ba2a08067c57406d4d7f035e20997007eb43498b72883323e5c3a91"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0df2dbf54bfafe709e888b9431200d71e0e5a4a9d302a815ae0af2a6a3380637"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.rpm",
        "size": 121977476,
        "sha256": "5efa985b8c1406745b5d37ce8d9f777e74df844cbb1580691982894af8f2087c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "156c16d4bd89360ed6a464aa790ca5c731b1494f4daa6c9a3e3539ce9d7e292d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-macos-aarch64-nightly.zip",
        "size": 65797981,
        "sha256": "d839180024d804747fb178173a3edc4873c317a4f5d7c2fe29d5b593e5da926f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-windows-x86_64-nightly.zip",
        "size": 67887121,
        "sha256": "6b51a8e09379d4ce33cd89c263d6269b3c702fb4485b13c46831f591c1b1f531"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "e4739988bd5f4abd8a9c52fe7562bda2486ea0202dff69c4f2e55073bdbacb9a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "b3b09bfd1b881c6c5c2a9f1f51f4adda54abd3f595a85b8b2023ccbb3423b216"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "version": "0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "publishedAt": "2026-11-29T07:51:48Z",
    "reconciledAt": "2026-12-03T18:19:22.882Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage",
        "size": 118757896,
        "sha256": "91b80995629012b88c5c6fd0c5cf4768a99ed0c7d4a77210c649a7e460369c6f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "eaf5f13c2c91d3f59d83372116cb19e5e59216b6cacc1705e26f5c4a7f5b9641"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.zsync",
        "size": 203300,
        "sha256": "29d60dbb2a5a29e0dfe7fea757ddbf6274a4375fbcedf7da25b7dbb425671ddc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b1ef59ae89ccee46c332ecf80d2ec4dad59287e7a5cf04bd46645c3da3ce9eea"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.deb",
        "size": 129266978,
        "sha256": "9b827b6acb7794240ade0ea996e9dfd012f0342ca710539448d9ab3ed0c4a86b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a1b43ee678a0afe4841758306088fa8bb19c785fd796cdfada9df0d14723c505"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.flatpak",
        "size": 87907616,
        "sha256": "37b87044cf7a2c2c8ab3e3d71951db113d888a7342d635b6cda228d25a1b8d42"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e0b0e2c929df3df0cac0a68c37a74de544594ae1ed3f7438c4c21ba879e9e0f0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "65bbb639e6ff8181777ae79c451b7d96df31da52665919eb118c1fb936b65fd2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "209a906b1bbb30d490710f15050c2c1ade3fc9b20d0d527a98250d1a92d2874d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.pkg.tar.zst",
        "size": 97738653,
        "sha256": "5d60609f9d9dfdf6af7e94a122bb9d309948768c92c0446d1e52e788462b49e5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b21c489a5feb7e83f8e6e97b551dd3003744acea8293d598234b044c40e9805b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.rpm",
        "size": 128338859,
        "sha256": "92cbd7b08ac8fdaa0ae810a06c31ee56915773610a05761a9f9212126b5f29c9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "103f66e1adbe6e7f88fd5939a6bb85347d9c54e487ec35bd0326d858f38573b1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64-nightly.tar.gz",
        "size": 71251063,
        "sha256": "2bb72a20ec62d69b5e37f56e71b688c9c81c64c5126f6299d620994ebac1bcd0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a8c8be1f10fd4f071167814acb874368e361320de781bc5eaf3d12c8224e84fa"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage",
        "size": 124774904,
        "sha256": "247dbb9bb75cdae1d8a467a5ae2384c6ae733fe699544cb45b1adaab6a1eb66e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8a792d14cc71d88b710e39b6e5818f9bf2570a187efe4f014e5ddacec7ef64e9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.zsync",
        "size": 213581,
        "sha256": "6396906b918fc4ec9a7ef4b104d30de60ea5dcba1fa92f3294b87b4008257354"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d1855bbedaf14f6f1e193f5c706d00a83aaee0fa1608ade35ceda0f246aa1b5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.deb",
        "size": 134408926,
        "sha256": "4908d9e6f0c0487433face40728619c185134f67016e0ac209f78cf427723751"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c37e3eb4bfea44a0428b39eecc7c6ee4cd7a73746d9b3338f6f34513aef035ae"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.flatpak",
        "size": 93963280,
        "sha256": "8065d2f5f8037b342ce6f49f44fb46478db757142dfa1f2a9530ce83d39ce9f1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1ee44afaad0f00c454c23ada3c673a00fc271d221f18ab6c817246541531d589"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "01ba0402a44165fd868b98cd2c9bf30993485722ba6178b19009b97f87342587"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "55068425f2069dfb66adc71234657733b448085ec0e67bbbf8060466fb6f1be9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.pkg.tar.zst",
        "size": 101709195,
        "sha256": "6b9cd996e80babacb76ed75f55cf7b0f2897cf5ff5ffff82d674a5561041c317"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bfeca945596c1d1e51e4f106cc11934739b911870b08e002c275ec2262f36eaf"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.rpm",
        "size": 133634741,
        "sha256": "f7c1c9c792d54878f8cafa301da0a8aad0ac9594b61ba35a34a02d0c3249238e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "55f4fe16ee1ada02997441c20d7a84418326454b415a3c99112b714c5683f331"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-macos-aarch64-nightly.zip",
        "size": 66454114,
        "sha256": "f8cd70bf98437d5924183939070f02c1bdb25824fbf7ee4e31ff37eda0714e23"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-windows-x86_64-nightly.zip",
        "size": 66507201,
        "sha256": "3464f4a4908d2e9b4b2d6cfb7d46afc5ac5b7452320c0d21c84a124c379dbe39"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12565,
        "sha256": "1e7de92e81e0f72c2be176f06bf27f61fa80ff0e26ec689cff11bc0d7b2723bf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "f3c568ee37325e45314a6be712a8b2dd84431da097484dc4aa2d9eb09b04e9a4"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743",
    "version": "0.23.2-nightly.20261203.47064274612.1.g54d1d5ef4743",
    "publishedAt": "2026-12-03T11:06:43Z",
    "reconciledAt": "2026-12-03T18:19:24.348Z",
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
    "tag": "v0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86",
    "version": "0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86",
    "publishedAt": "2026-11-30T02:59:32Z",
    "reconciledAt": "2026-12-03T18:19:26.161Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage",
        "size": 86440456,
        "sha256": "180d153307894d070bb6b3d2f3359bc48f630525cb07848462423d9d5e7658be"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e30fe7147148f7ce533963dd65dc9b57695c9ea001bf86a95367eb34b27a45b0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.zsync",
        "size": 295799,
        "sha256": "d6855b4a762260f56851d102d02ef19ce68a0c57acfced839f9b68d67642b492"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1b3e09960652a45ce235d3975cd41bb27b1db8cf1340b0a7880c8973cb7d31da"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.deb",
        "size": 98651064,
        "sha256": "6809a5bac92de1aaccfcca7b3464b5d5a8d33362c20b4d0acf404b240db0ab30"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6efdb51762890ae101371ed5bb761ad6efb67ca22d7b4df1238e4a02b008032d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.flatpak",
        "size": 57056344,
        "sha256": "580226ab4a41d06df2e6994e00de538abbd902b3bd4e59d9825851a948f1b94d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a7c7c514a8ba4c5f280ed4c318e1d61d31b003c8a258242f1a730d69b55532e7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ffa3d98483c9a0a4d651bb397d7bd30fb2b0bc2489f83961b4b48dbd0d532405"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "f979ca9a7855e96315fb67f40acb13bebf1cb4d9261b384fe6b8d7816974b4a6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.pkg.tar.zst",
        "size": 66348745,
        "sha256": "3fe8121d233742126e0c28c258aade46c54132202ebf311c4d6d16e640cbc786"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6bc9c965f9daa34d2d3b0befb7734475a254b832be704bdcef7e556c54b3064a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.rpm",
        "size": 97614844,
        "sha256": "0778390c4f38bfeabc31d8df0cb1076af1e312df3686cc5c6e3b115ed2069dfa"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "62c2c779696944d52755a8335af1a586ed93ddd53e374a8057bd963d1752a908"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64-nightly.tar.gz",
        "size": 55105547,
        "sha256": "5e7275266f3403edd43ac6d118aaaaddabc9a5fa00c9b222f0f6aeb2ebf4083a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "87201805faf2cbfe11028b364757a228b2801699a61fb6e9b354dac409037b85"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage",
        "size": 92920312,
        "sha256": "332b3dcfe0814af0616a9cf4ccf81b62736fd63a59ed930f7e2216b5f3a2b5f0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e862348b143d064f5563ca7354c994fb975e6f22f76f35c82538cf8848d34e44"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.zsync",
        "size": 317945,
        "sha256": "5a9b245f34572c3cb861cb3007190b64080f55261f58089e5faea49b524f5afe"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3e743d07a636ea7a1cd4cbf7e4fde992b3c9b2d68e10a2942a512a4f4b67e65"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.deb",
        "size": 103553714,
        "sha256": "781b509de0fa623dd1adc01d509c8a6b78327e78ba2766b2f7a68b283c305b6b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9b63e19a5fa7ccf3817ad0001d0be9a9fc13d01d5bc9594950d785b89b039570"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.flatpak",
        "size": 65186048,
        "sha256": "0535463fd814cc164cb0707cd9ab10f2982078ddeeeee562afc141ecfb943242"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1001e4fd228dbd82381223fbca703956498dce786ff449fb3878c1251289881c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "74bcdbcd4536a987109bf4037557f33e9b749da010998dff4d3b606a42c5bfb8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "d970fdbee24969a201fdf9a6942b85206d699e4ff653f968097ca613b07560b8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.pkg.tar.zst",
        "size": 70837043,
        "sha256": "3446acd34678754333d754cb1ff108c5c260010ff8d9c1191af157e52b29bb39"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7150cb46e39380514ba5a913e01917241f015a1cb1ffd3371021008df37e53f2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.rpm",
        "size": 102841474,
        "sha256": "2afdb47fc9b98a46345e56abaaada918d77ef93c65f36daf4aef4e327136d892"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d15a3a3d9e4abdd1dc63a2bfb931d814181cbe093036c2bfb3e01227c312729d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-macos-aarch64-nightly.zip",
        "size": 47931336,
        "sha256": "f946bea3aeff946287eef62081ff82c8425f0ef212d9dd334ca1844f1588a674"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-windows-x86_64-nightly.zip",
        "size": 51361130,
        "sha256": "7ef00b758342670101dcfd7ad69f281b4a0cd1842c611515be8cda4c79598993"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12647,
        "sha256": "6695f53b07018aecf9173e6153893e26ab872aa11a6b98fc65ae35062420d6c5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "8c49ad06797ed7022f2190705a8883d34100811729144d55f5e74eab6a94832e"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9",
    "version": "0.3.0-nightly.20261202.46778526374.1.g0e1fa1937db9",
    "publishedAt": "2026-12-02T00:53:58Z",
    "reconciledAt": "2026-12-03T18:19:26.712Z",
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
    "reconciledAt": "2026-12-03T18:19:27.988Z",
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
    "reconciledAt": "2026-12-03T18:19:28.833Z",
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
    "reconciledAt": "2026-12-03T18:19:29.512Z",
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
    "tag": "v0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859",
    "version": "0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859",
    "publishedAt": "2026-11-30T05:16:16Z",
    "reconciledAt": "2026-12-03T18:19:30.099Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage",
        "size": 68704776,
        "sha256": "a95bd4c94b6c36bda7f153112a771d59878c9780cf072d424b67a1061b5e9012"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a20e506d1f60ec8895800f06915980cd0ae113ab2d434ffba3dda18c80e6dcf5"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.zsync",
        "size": 235181,
        "sha256": "090b0ea231aa44e19b250beae89e358282aa9e3520b7396688cace82d58106b7"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b63b687ea04321a3c0392ff5c053262b54a21d74df0626a5731eb36786b02dc2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.deb",
        "size": 72221360,
        "sha256": "b1b2cb6e1d418ae1b6f600af0b353727bbc421824a9381536f04a156a9c315d2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fd2c4357d8c66c4d6a0f4e58362f5c4d31e64af934cf425153f1d180a3af24d0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.flatpak",
        "size": 58967040,
        "sha256": "bad1d2b29010a9f57ec1b8f1a7b0a19fa395e4aa94efd1794a8a7ed2eff317fd"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "47b97ee8a09cd7685cc782ec5ea3631ec6751a62efcdb9cbb6c48e9a646612d6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c4679f89179946486e04f36ce93292390e51c602e171b9cfa9e9f19e3f7491a6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "80853778676729be898d17630ad7c3261f944da027e7b8ca25f8b7af6e6186b3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.pkg.tar.zst",
        "size": 62223231,
        "sha256": "80217d1b6e77d3bc6cca5cc94b672c6a961e849dd6501de8c53770a16181da56"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "25db9506343630c20da275830dd12e756e9cf7cc6c0cd1174e50b88b52ff6bc3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.rpm",
        "size": 71838932,
        "sha256": "3fa0f3dfa26dc7ed97903e7d94060e7302e97c0ccec4d0fa40365cf6f133e299"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "73078c7510804b9cfc6ae086e0ba156c36982000b02db4cfdfb3fffb64f90ebc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64-nightly.tar.gz",
        "size": 46007235,
        "sha256": "3b00bb1ceeb84d7e5d2bcfe304d82b6f5b8166dd31de5fad6583b8e83b9f101b"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7ea2a4851cf3b1106dd5b6ffd8f0f7c3a50e6fa7654c06713b702f64fff98297"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage",
        "size": 71125496,
        "sha256": "393b3c9c584959217b160ab2d6b1819683d7c4c26b9714308a16074e94a96d90"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4f6fafbc5bfb093f38ef9c11b9fdb2a4f8241732f56adfd64d1f2da1b503deb9"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.zsync",
        "size": 243453,
        "sha256": "07c454d6b21bbd9b094c8def6e81898cff1e21bc2cb3a176f5eb4ee6d3e7b2b8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9e992f02fee6df4d7d0d4aceec3f4d19312a481848574833fe7db866013967c0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.deb",
        "size": 74006578,
        "sha256": "f0fe729d88cdc264c86428ffb376f95fe697435620a2b8599ea8acd0f8779749"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e5a045952c5b78581755b6f83f64b13a7dccce50bc7c48944a9338fe56c2a45a"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.flatpak",
        "size": 61807312,
        "sha256": "78a0c8dd8078a987183f7c93a1bc90a9d5622d7e412194f102a7ccf504d959cc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8b09f79c218441a43343fa3c3ccd9517e88a6a7572a331f8571d93b6cac34aef"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "884f208be7ac455c6df6f06c5c9c5e6522b0e6c5203e3c768b28b15bd7497fc8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "ae2dc115b66a64ae1c001e022996c46ab16d704f564329a06a20751304641804"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.pkg.tar.zst",
        "size": 63761669,
        "sha256": "1bed4a6009033314e357d6a65c415f85498f9775383e3e16c5f16cc1efb614be"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "29a78fd838a80d64c12adf7bde607194f077c7ce575e7bd93634aef6f8479984"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.rpm",
        "size": 73748340,
        "sha256": "dd599702be788bfd5f89b96becde8351972bdce4aa2d9d70c32bb1ebbb5ddb9f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d4914ec2e1ce78c5f6fd6c8268cd62e4fd0c4a6b4431479092749802a70548f6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-macos-aarch64-nightly.zip",
        "size": 42275605,
        "sha256": "52dc73886707d4108c6637d69c7b72ccfb33e525ba2e9e029daf53ca8a7cdf87"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-windows-x86_64-nightly.zip",
        "size": 43630217,
        "sha256": "0e3e3e2030e548a4ff5372747eedbfcdc1e6d4ad649ad8592f45692d8c13e64b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "caf60b8def6c8457660b6c79a235536cec5611e80ce52c04acd2b2676bb6aa02"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "29cb07897a2a660ebce29baec951810c6b70688ae2c513b2d2614397abf746aa"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261201.46596124955.1.g14112e713779",
    "version": "0.19.1-nightly.20261201.46596124955.1.g14112e713779",
    "publishedAt": "2026-12-01T08:19:16Z",
    "reconciledAt": "2026-12-03T18:19:31.132Z",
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
    "reconciledAt": "2026-12-03T18:19:32.006Z",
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
    "tag": "v0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab",
    "version": "0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab",
    "publishedAt": "2026-12-02T02:06:59Z",
    "reconciledAt": "2026-12-03T18:19:32.908Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.AppImage",
        "size": 121416200,
        "sha256": "a948d6e01a3ed7078c5a7f2087d51b19d6112e6e0a2428af21eef71cf2d8cec5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "29d3f49d3b527137d9989f27f214f2fdbc15d4d1793ce8fb6f0e5e90b1b2c9b7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.AppImage.zsync",
        "size": 207841,
        "sha256": "5e9b7cf144b8aaa4dacf084fc9aed5c5c3f72838dbfbd355fd46613f845c48f0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cf4dff537a4824b85cab43ef6f01635919ec59e2c3020450bd3f049f5dc83c92"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.deb",
        "size": 133353364,
        "sha256": "3a2f2fa8c11699d994991ada5da3c77305fe4e0c9062633965afe956f6825bc1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5fa96df0c5bc247c5ce3c6468782e0afed337ba9d719cec0ed2eba5a00d09ed6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.flatpak",
        "size": 84439336,
        "sha256": "df82c98c26c3b62806251d89d38b569b6a81a9737997b267eb2746c1bd8e2e93"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "623d3653a44fe8f9de92b12f67e39cc6069264cfed9081f7068111b1e5f72778"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c584254e9aefc1bb5bcd3405269b32faa3356013555d9df9b3a91baa92797976"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "618c6d9c05ffb722ae694ffbe39f0d82da7bd884ee1da10893135aa35ae47c6d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.pkg.tar.zst",
        "size": 93409631,
        "sha256": "96abc1e91645353c938c047337481980771dac944799c2ad7cfb846a5fea1e07"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "ca81cedfb5ba1008c18e782a4ce551fb91890ccf3ebda6c7535dcca05ce4882f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.rpm",
        "size": 132591318,
        "sha256": "1fdbec8af1a94aa569bba5f44347b9e1e9d5a548454de30c26c855337acf89c4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9c662bb43fcd3c09bdcfbc34011c40c35457446b062996aeadce1961f8692950"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64-nightly.tar.gz",
        "size": 93444175,
        "sha256": "9390a09e2cdba83ae0401f27e8a4575515c1a183853ac6e46d79685b40f7f13a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "76d77aee151c2028f8913a0b03a3397825274a2bb090c5e007c6559afc6b9c2d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.AppImage",
        "size": 125741560,
        "sha256": "cd9292d3e455e68b2e589afe6e72431ad358fd41ca9ff44a1114e32914fbbf02"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b4ca307ea09675e2a88f6830ee2631aee70540a30cfedc7bebe998e1ec60106f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.AppImage.zsync",
        "size": 215231,
        "sha256": "28c6d22607383eac18c2fde7b014602722a086dbc89bb5861a9ae6a1018b4784"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "04e71faa19d93cc8ed29e38a813a5af77b7f03984e20bbc9f35e2966250adf7e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.deb",
        "size": 137583508,
        "sha256": "26b0c50f72e53e61da6eb35bdd55225441855763e226765bc438fc8db829d49f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b9b1bef44ce8528661a901fa4cd2399f8c7eaf115ac7fc1359c156106e97610e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.flatpak",
        "size": 89454336,
        "sha256": "f5fa16462aa514b808433db747612037b7e3150b200c9fcb44a451523252974f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fd2eb338e1e89d606e5273c33dcc4b1a4ec258c82599e702bf5017404a2de545"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "41d40a8463d693d2ec1039b3ac853d7c01ddb9f4b47a87c4a51954d5cbfe826e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "fd5fe5572201f24d197d78c3453a6d1497fbf81d56876265f10d760cabdf32eb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.pkg.tar.zst",
        "size": 96372245,
        "sha256": "207f817af9b55b5daed7944f24f68328d64cdf5ecdfeffca0843df428ba5bbaf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "89057ad9fcedd6bac0ebcbff7e5019ccb0bc575f458928f4180bb29fbcbc8c7a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.rpm",
        "size": 136968217,
        "sha256": "a119d78093a478d8b805689d30e8999b2620f4d109da267c8c510700b0c9d904"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bfd39d0da2210dd1bf671b4b6bc42d9e7aaef946180385744523b5da00b919f0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-macos-aarch64-nightly.zip",
        "size": 84696108,
        "sha256": "ea90588ad1d7e301892178e2fa865fc6d8d29800938ab83a5f04005a7093db8c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261202.46785711782.1.ge7b67fb029ab-windows-x86_64-nightly.zip",
        "size": 84634314,
        "sha256": "d2a84ef253b33e5c0b65a9e687b6bfb04d4fb86c7b670dd0d3cede7774be2fda"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "1194f1cf9bcf40630e862fd55159aed586d84aa51893b533898b608df037352c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "ca051eed6b896e3c143c4638e067e9cc119041a06bd188dc68d7394321bbb7ca"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04",
    "version": "0.21.0-nightly.20261202.46783602376.1.g5f751ee30d04",
    "publishedAt": "2026-12-02T01:42:39Z",
    "reconciledAt": "2026-12-03T18:19:33.945Z",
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
    "tag": "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "version": "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "publishedAt": "2026-11-29T04:07:09Z",
    "reconciledAt": "2026-12-03T18:19:34.697Z",
    "assets": [
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage",
        "size": 57608712,
        "sha256": "70233d749b9ef81219ae428acc8c01cce709d03886da54b760eedae1757fdde3"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "3c8b4db502aae94d98ee57da0a879a4d0e5cd1484e89427e43946d1f26582b07"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.zsync",
        "size": 197249,
        "sha256": "7e124d9469ba61da8e89c55b87c7c2add5afc48dd76fd78d0c3f6edc19f6d83a"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5f6726d93d3fe3da14d68ec73621288a49596be6c5976dfb13824b45c873c928"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.deb",
        "size": 62954386,
        "sha256": "6fc9ca7fe394e40aecd922c00726854cec2dd39761cc39a422c9084dd0fd9024"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "831abdace2c6649cc2e0de85278467847fa3231827c1a2de74017f620d11cd0a"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.flatpak",
        "size": 41897784,
        "sha256": "633402064ab24ed21691e1af870dfc369137e313effceafe85e9456e3a74f451"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "712b7edb4f880c4c5f7e8a25fad4095b7742e76eaf2d4c49c1ab4d4fbfb9afa4"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "2e59e775e1b8beda3b279d756d3858d2fced19c89e32018d2d4be99b9ec05ca8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.oci.sig",
        "size": 376,
        "sha256": "ac3b1c60a97811c24b9f4c65ed21002d1f37033da9f4faebdfe18d07801fd278"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.pkg.tar.zst",
        "size": 44877438,
        "sha256": "c247dcc87c1cad3dcfca37852f2d9c6f9303cdbfcdc3c1cd13ee47c0b25c9965"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "60efbacf1bc6ad6b084d1def1b664240caaf04413f7448374412101710b927a5"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.rpm",
        "size": 62455619,
        "sha256": "5335768cbe7baad4973fbe7e8f932b1143bd23b454d9b2e03b2061cc0a90b69d"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0e34d99cf99b166e197f861176cc31a60bd95c9a3e17d10688e7ec18008c3abd"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64-nightly.tar.gz",
        "size": 56263220,
        "sha256": "ea570e36110661d881f8b3fd5fc673a35c7c535bf6dcbc3770fa19e1f21da463"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6a429056f118411bd4c1730161956c1d2466c08f2100dc19694b14ee78d8e9b9"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage",
        "size": 60099064,
        "sha256": "5ecdc9e4916f16b4ef9391e87f59b582321a579562cf4db69317d6bebf866bc2"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "91e1c3ba25f2ce6a81a02551f67961c33d965ffc8920aa91d8d55c99bae3642f"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.zsync",
        "size": 205759,
        "sha256": "11d1d3e24b9c4b9bd4ee1f881adeebfa813c220974adc1a1a6ed7bf08e7293ec"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "85df69cf857f856858e822d21650093fe68e6f9165b3e6f81cc01cfaf0a7c5ea"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.deb",
        "size": 64755696,
        "sha256": "ff558399bb7fa9f6f630ed47a77f53c71bcbd98ef6c0288d737beb80eb18b86b"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "70e1b36dd2e5e4ce1beaeefc3237fd866c9b5df9dfb3e3e5ddd600ca61b16e76"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.flatpak",
        "size": 45035184,
        "sha256": "0b322eeed74a3184c40502b8153e02b984131d8051f6ad7906d67f27ebea40d9"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f2f8ce3bf079591cb110d3073d5d6c5becd8d2c0589718b5e0b72fbf3b7ddad8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f284fe139472ffa5a69531b4cc50f55a3230166163ead0d323108c1acb4e74b2"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "b42ddff14a196e9bf272deca9f417accaecb0f22153cc9b9acadc541686d199f"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.pkg.tar.zst",
        "size": 46501766,
        "sha256": "ef385e60a972fe390a8f02f628367703c2e018a5e2a7726bfba63504090cee43"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5834de7a75f35e944eb0f83e5d28f53b1a2718e9bd9b0884c0236c5bcb9ebea5"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.rpm",
        "size": 64380670,
        "sha256": "7ff65925754abedfa21d77ce90d5dd1184a9b5ca991c8348b8cd4e7ef73b99b8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fa329cbfe05d828d28d15becccb575875c8ba004397ae7427e1a9cd158bbba84"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-macos-aarch64-nightly.zip",
        "size": 51454808,
        "sha256": "a39efdacf856eed54f67f7d4c59e5e8b6c36da2492e32c04b6f0aafab38ad23c"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-windows-x86_64-nightly.zip",
        "size": 51369860,
        "sha256": "0ded1dc756fc8f6a2a9213a63f8fd9cb101fe4df8a6f94a896dfd331e9b9c8fe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12471,
        "sha256": "eff252a7c35b11d1cb0111ab52c5c15d510b34d26b94a58ff7f79010d63d6ea3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "98b5a130847e2b11e651f8af0bd229b58f67e7cf97a6de931267df9d2c6fd7c0"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1",
    "version": "0.6.1-nightly.20261201.46600519308.1.g5eb87e3054d1",
    "publishedAt": "2026-12-01T08:17:33Z",
    "reconciledAt": "2026-12-03T18:19:35.395Z",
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
    "reconciledAt": "2026-12-03T18:19:35.767Z",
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
