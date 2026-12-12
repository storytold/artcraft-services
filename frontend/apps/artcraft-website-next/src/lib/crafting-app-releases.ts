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
// The updater records published FreeBSD filenames per release in craft-freebsd-assets.json.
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
  "0.20.9",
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
  photocraft: craftRelease("0.24.6"),
  vectorcraft: craftRelease("0.25.3"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.20.0"),
  texturecraft: craftRelease("0.7.3"),
  materialcraft: craftRelease("0.5.0"),
  wordcraft: craftRelease("0.21.0"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.21.0"),
  gridcraft: craftRelease("0.20.0"),
  "craft-anything": craftRelease("0.7.0"),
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
  photocraft: { tag: "v0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5", version: "0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", version: "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7", version: "0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", version: "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10", version: "0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69", version: "0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", version: "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb", version: "0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261212.48920653442.1.gea519a03e261", version: "0.20.0-nightly.20261212.48920653442.1.gea519a03e261", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5", version: "0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261211.48714754269.1.g38ff0a800251", version: "0.5.0-nightly.20261211.48714754269.1.g38ff0a800251", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e", version: "0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261212.48936993878.1.g15329e9a8802", version: "0.21.0-nightly.20261212.48936993878.1.g15329e9a8802", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", version: "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5", version: "0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65", version: "0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde", version: "0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9", version: "0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea", version: "0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea", flatpak: true, appImage: true },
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
    "tag": "v0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5",
    "version": "0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5",
    "publishedAt": "2026-12-10T07:26:31Z",
    "reconciledAt": "2026-12-12T08:17:38.877Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16607,
        "sha256": "991c7e760e2f55ceb2bfdcd5d334dbdc94375eca41ba934b587ad457690f5567"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-aarch64.pkg",
        "size": 109177439,
        "sha256": "91e5f86be4baff508380a342b965e4199598290203cf358e07672b150f40938e"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ff42305896ba9011f5b4a936815d53c48343c9a637e51b882e60b764b941b711"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-aarch64.tar.gz",
        "size": 149596190,
        "sha256": "a5db4770d442fb5b21d825747ddb2ef49f14f3c193a5d5a9e14937f3639fb3ac"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f4ce7e154705e8a3914e757a184678c3a731c7fa4f9d057b7e8a3a681376f6ea"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-x86_64.pkg",
        "size": 112145818,
        "sha256": "a50505eb127bbfeec5abbbe6151c585ca4fb30f38bc7d91d7c9be15a6d488240"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ff992872db10ca6a298069d5903f4c54916649925def2ed710bbf99484bf7106"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-x86_64.tar.gz",
        "size": 153955208,
        "sha256": "572956aa506ef5268ed9862d2e74fd2b205bf4e7c375378b5e98b53473d9bbf2"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9c4dbec7845dbcb40a3dd99effa9edb96422f80a3becdd9e00768e5313aa22c2"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.AppImage",
        "size": 186731016,
        "sha256": "fa8ec1aa76601ca5a75fbdd429e16f90e6e2cb241896f52708d54a0b00d6d397"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "60d0d9293042f4ba72d21249d4efbb45f622e4e4bf4862a8f35f4e362935d713"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.AppImage.zsync",
        "size": 319465,
        "sha256": "86ab473558e31098657f2ed09233fa8b86c6bcfe708a4667e811144eda15eb74"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e3072004b258523f502e2d14eee0ea2bbda36fb0e8763953fc36f55ec231ad7e"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.deb",
        "size": 205709138,
        "sha256": "0171db839a77606322684904a974344ddd0ddc028b0a0fab4160af1194fcc43d"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "12ff6e45d14b962eb5a121e745db4ce7b2569b84979d61e630e826f6fe38607e"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.flatpak",
        "size": 133220824,
        "sha256": "6a033fbed7be39724a22a6bf37df5d2ac5f45c3987aaa4928426b1cd4d8c119a"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "aa742405d8156a4dfb0640ffaf1822ed86a3e594266268c6e713aa0507027e6f"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "eb2a7abe469fd7cab91447bbddc8a3093ab579527653d7eb2ecdf7c6199f2db7"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "5a09ebbf7f43c543ecb3cebc5a0fd5d8c9bd5d233764f232ece4d1bbf4100d97"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.pkg.tar.zst",
        "size": 148862201,
        "sha256": "61e3d9317b5da57bd43f5fde0c5a588cc4f4f383640bc8eb19e246b418feeb63"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3acf8a58c8d5d254baa6eadf137ce4ed46b512f30dc08998c414bfc322a1c12d"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.rpm",
        "size": 203802350,
        "sha256": "5770a27f8965b789375187ff9df81d98550b2e3be79ede2d137846e667e60c36"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f3d80b8051917a6471e08f28abb0c349ab0231262b1eb125e078d819d369b00d"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64-nightly.tar.gz",
        "size": 141983331,
        "sha256": "a8c681c19e0adb79379436b02405e57a08a4ebbe16430d58edc60b9793cf27d2"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3fdcef6c02496122b265057c5e5ca68905896a48f346864b9c8b4765eed70859"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.AppImage",
        "size": 193903096,
        "sha256": "930e95a85e14dd3072d8671b2bc70b01c8f30e9e6dcffc3f3cf9ec9a875b42e0"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ea9e2ff6700f79975a1b3d2f8528dd066b8759ef09b8ed68d8466a8dafde8d85"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.AppImage.zsync",
        "size": 331720,
        "sha256": "5e2eedff36c9a89111ac7ce9aab5ccb7b0df170f28434f417a2db23ccf6f95f3"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "32468224d657e3f4b4c4835d3ea45b863b21c2be867bdf5704fd058288f43ad6"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.deb",
        "size": 211464282,
        "sha256": "33a45077c64979b7d2eed1f363652c53787072478212642a65b1d5ec3a495b84"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "869b23e34d9ecd4bd260c319bf6396ffa216fa7e4b0b561c784a54aff4f9243b"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.flatpak",
        "size": 142536728,
        "sha256": "db5eac2785734e6cf6cec9c5d5156b7ebf7dcb700a98adfe6261302e6711dadf"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0530a9905bb077e9a09c91dc14b758d0c9260604c5b8c95d3ada856bfb219196"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "c1ec60d4956b77d8811b8030ab5d013babc1e6d3b851e60091539eb9272fd8ae"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "85a4468b041f4a61982dcd2e685585ecf525a95251fb2be377127ce5ee626821"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.pkg.tar.zst",
        "size": 153807032,
        "sha256": "f286feb342df453220b2789e66704c18eb8577d57a903310722f51a1912b6774"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "30ac85fc52a582af49998189fe00a69180b0ff9dc94ed0561243c012730a6fac"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.rpm",
        "size": 210040706,
        "sha256": "7041579fc522bcd85cab1d3bfca2903c862faee0d818a0e0403ef460decfc4ff"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1288bf560dcd05732d3a535d02dc8ab00b4de0fa602b940eac34d5b29aa03eb9"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-macos-aarch64-nightly.zip",
        "size": 130858475,
        "sha256": "575ee296545b087851fb91a9d1838c0853288a8c40efa44f75073f31748ddec6"
      },
      {
        "name": "photocraft-0.24.4-nightly.20261210.48476547521.1.g08e3be08bbe5-windows-x86_64-nightly.zip",
        "size": 137046918,
        "sha256": "871dfc051265218f578294fdc3159b51cc5d4d958c697ee04d91474fc760b180"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "10bf1035b04b2324f28db686c4222c7edccb393e64b26793aef71111ae193db3"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "version": "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "publishedAt": "2026-12-10T14:23:01Z",
    "reconciledAt": "2026-12-12T08:17:40.015Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16722,
        "sha256": "59237ca308a4d9d84ec59d9997d7cb6de7bca134ce261d520eb90207076bd0ab"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "102e32813b44d3e27ddb97ab4211a76b20b9e43bb486508110b70079a4628974"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.pkg",
        "size": 125327353,
        "sha256": "3b0c3695d5f9d4075cd0507fccfa9d15e836d6b6f3395ed84d2b5ab4de86739d"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "38d0c8fe01cb3818f2113b8ff1f193912f8463d56659639859839f14540617bf"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.tar.gz",
        "size": 173555614,
        "sha256": "c3bf0257bf97d10ede085e28b46e22809e49d916c8326cb3d01b3374e066259e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "39368436557b8a0221d30758c73113df907b6cbdfc927b778c56ee8af95654e1"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.pkg",
        "size": 132860750,
        "sha256": "87a4c12fe8c2ba56692f3e943ac6be5b93dd541a4e667c198af8809e82224d29"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4b92a12275d2774a0019dcefe966d0149ea41a78cab0f1158c9be719f0542a1e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.tar.gz",
        "size": 184249864,
        "sha256": "54a2981c63377be32c774da673076d31e093baf15f7468d4bb5b70115e061321"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c3a0d0c06043793a8285c0e3957290f527a322b7375afa2dbcfda91db73e7984"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage",
        "size": 234502664,
        "sha256": "81a829cf0522ef13ae49910f894ffbc5616fcf918925131a858214eefe2fb2d2"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c3a70b6aa5b82be59606b21033acf15182fa392eb2fe86e642e71ae7cafc88f1"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.zsync",
        "size": 401108,
        "sha256": "face253f1644467da9c5838a6af3f222e918a9691e3fb5043e459b40d8d5e335"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cb35b17f26cc920a5996b7f277a70bfaa5280250ffbf0dfa40eb879fedb90a48"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.deb",
        "size": 262723974,
        "sha256": "2413c02c9c12ff1d91ba052913dd88741a9093f9d6197960cc68a41261fee9ff"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ea3655e4222220587df32e4757e43032b4f41cb30c9d2029588576e5124a4ae4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.flatpak",
        "size": 160154296,
        "sha256": "b74e080fbbf2e76d69ca730aa3f716c812f4f36b871fbc9b69400e613bec75d7"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5ceb29f695b7c5514202a81f111589620d7b02c86be356b1c8f136590137d86f"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e3e3bed15dff14863b0d4fcef7b7a6b37dc84db4a503bdade2538e766122801c"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "4a85a2f91c344410323698a70db3b94244cb0d36595749cdbebd34e4d6b772c4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.pkg.tar.zst",
        "size": 180774950,
        "sha256": "33cf3e72d44070351f66fcb2eb68fbfbd8c0aae100ecd5ffe2136d5cc19c836c"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "928750cf338bfff9f4dca58e115c79b6a851ac71613021152644056bdc8d906a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.rpm",
        "size": 260337735,
        "sha256": "95e363ae26760e527203a50d01cc08840a35abe07c94e954ce5c5635d881b103"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7e14cbabd8c39cf433590ec6fe425a85d94add7e0e753e98a1ab06c85f863b35"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64-nightly.tar.gz",
        "size": 169521429,
        "sha256": "dc0fd6fc428f1e583aa57e805a632abed3e23842af323d0ac514a854c5d9cc0a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "52077e3423d750f7aa0e53e51cd3fa4df96fff3fb0c14be9878b8b0c904cb393"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage",
        "size": 245983736,
        "sha256": "6d6fd40212af2979e90eaee5ecd3f841e31c380624d2e1d2b71a026126538961"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0690d1acd30c6764e2a01c2a90f14582d781b364ef802efa8dc8fc8d8980db6e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.zsync",
        "size": 420727,
        "sha256": "23a49ffa69e8d395cb30ece198c9417e44537b1f72836a1ba668f50ed8ebe10a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d7a8ea7459db514753d8c4ff919eb44b5c85d9593d8a174fb08d019329734d8"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.deb",
        "size": 271491524,
        "sha256": "fd9b109135154626255385b5deae864cf1c135e1234920a50addf870ba571ae4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "10a2185b84157c3f6dcba8693c62ebfdb080b0898d103f03b5373ebb3ae03678"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.flatpak",
        "size": 174497344,
        "sha256": "083b91f95b1d0080f5a0ae8b7bb0505e5a8470eb02f620754ce0525c698d2cd0"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3f7008e23bf63e4da40a36e03b99975b98c11665a2f936b68a1bee9e7baa9405"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "efeec0c9fb3bcd5c77d8e0710d01ae7eab40714219f257ae4a71226f72bad252"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "ef890d1664844b45f5aa8fe8f3e4789d2943b1c07bf64f9b23f787a38b30869d"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.pkg.tar.zst",
        "size": 188740007,
        "sha256": "893586a49b9d7eab8bcf3f1df6af71a7c976200385bada337d3d61431893dbe5"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5d1d0b26023413f89efd3ac509b94113936e2e2104ec8e0f4cac939666d2071f"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.rpm",
        "size": 269731996,
        "sha256": "ff9afd48ccc96185a17f95d671f287f090a7eba515af3dd8900df30db2052af4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ffd9505c4ae4c28b97f4e9167d16be3c07f1d88fb6eea1b878bd0f8395d55b06"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-macos-aarch64-nightly.zip",
        "size": 177036108,
        "sha256": "f32406225e12bcf379b8ef5f1f9cec8bf9ac9bfdf1e98c62bebeee8e1dc7afa6"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-windows-x86_64-nightly.zip",
        "size": 175284943,
        "sha256": "14f08ac52176add05fd0598ceb4ca6235f1fb322344b075dbfe6eacb289b222d"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7",
    "version": "0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7",
    "publishedAt": "2026-12-11T04:56:47Z",
    "reconciledAt": "2026-12-12T08:17:41.841Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-aarch64.pkg",
        "size": 76375571,
        "sha256": "d7bb2dd395c9fb39b5f0a75e20979a12e39b9ccb43275b8beaf2bd72ee1391ec"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5e67895bf3f2016f35f52f3dbbaa963a10c082afc8fefef3bbb089e6abdddc81"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-aarch64.tar.gz",
        "size": 105053614,
        "sha256": "5e944659b76eb873b84abf71683f08761ff1c4a45362b81f2b743b759ddba313"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b80962a460e9735831783ea7a328b08bb4d80910e1a8fc0f0a9a4c90840ec144"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-x86_64.pkg",
        "size": 78142740,
        "sha256": "91a126f7dfeefcb8dd5cb87aed0767e90517f15288e855d51b4a56a189f1879c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d587585d994a871fa6e0fb1770053d97beaf593bfadf10942d39f800fe707fab"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-x86_64.tar.gz",
        "size": 107916339,
        "sha256": "732467da2db365682b01ebf0487d1ddc43c997b9ef105484609b8a5150d72f0f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "301c11bdb3c8b442703dee8b31275304f3afbad39ef71bf2c2a4eb16c4747eb4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.AppImage",
        "size": 136010248,
        "sha256": "6e2c792436f7b50a484c750c2581599151202ba7c1a872c08c6a04e790fb7831"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "fe74fcbc6271afb1b066617b5360e90b8b27d327f94ab7926e60f6349a110e04"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.AppImage.zsync",
        "size": 232782,
        "sha256": "dfeadd72ce68802bbb418ba594a987f3cf82b70fd973c1f25f5442099262e38c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "684bc8dddf140d1fdc82a08d2a5154c98485388da84cc3e722a3bb5eb6e8b1e7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.deb",
        "size": 149377514,
        "sha256": "626f123f74617d86ebcb8eb1271c483e5e4043f290d4892cad03c2e9a79fcfd8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22b8ee196bd4e7126f0404d8ff66c666250e299e16ced35a65ac1380ef6552d3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.flatpak",
        "size": 97082040,
        "sha256": "a856b58264e5fa0b0ea8537c713cd108f913e9fa496f80600229c7f4086ddaa8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "44d373e02b8348167fd05c8e9a69670096d20640bdb6376d199bb619c761d745"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "391696a94d6e6b88b30603a7e737117086c20e2ae2afa34886a40e55677543e9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "9bf4ba5e87d769b37084269db1a01c3ad992c430fee167383399f8b3d2a11fa5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.pkg.tar.zst",
        "size": 109263189,
        "sha256": "2e4b24ee0adcb63fc66a20954779ed6335c40b86748862f04e923959488e1f57"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "805fefdaf11b034097533b5ec86b7fd7997f9f1c0c37ffd655537b4ccecc6d77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.rpm",
        "size": 148095204,
        "sha256": "9b12e507eb2348e41b87ceb1b58e21c1f3e3da143497d6d2fcba5f21ddc11a8d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "842a958575018e54ef21df7e4a1bd66dea4694e49a5bd5a45bd5b0bbad5c4b52"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64-nightly.tar.gz",
        "size": 100789818,
        "sha256": "aac48b4732e2673c03fa3cc935601496f432796455b0b6c332c2277c50e2a9d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ed8d0ff834e9ba46cfb43983f9d430eba0808d34f0f92f8efa8a51381a2aeb4b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.AppImage",
        "size": 141179384,
        "sha256": "68973d612f7da8e4188749f789a9e8343a59d4dbe51f68692b6ef2786495927e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "591c97747ad770524bbe471ad086c6e3ac9dc3783c38e9e634d9c599d612f7bb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.AppImage.zsync",
        "size": 241614,
        "sha256": "11007fabe044b7fbfd80ffa6ac04d80cc696aca0cb3899f24fb7a4f0e22744cf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0f475ce278ae4a7e40be7a1b4d1cdad19555f905d08dba4f052e598d0339efb8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.deb",
        "size": 153478708,
        "sha256": "94ed4b437cc8d487c3a9404c05e4576206844a60838bcd3e79756e122f90a9e3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "97e48fea38a1a8fc160fc87de69d62c1b590d5560fd1f0123bc8799d3b3fcecd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.flatpak",
        "size": 103588120,
        "sha256": "fa42ef7b79172ffb4942cbb23dec9ad00964b9e8d83ea41647b93ca091853bc2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a0930dc00ae8e70d3a4faf260b3eff1c3d6f6695072f754b833a8dab4d981f36"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5a9a1080dacf58a09667b800c0989ae7f9bb13cf1c93c4a07b1ab794c867246c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "372f6fb7e62f3382d7a81d5e044028be58fc110e2d3f08ac3214e847a820704c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.pkg.tar.zst",
        "size": 112523219,
        "sha256": "963c65e148177371b9efeff7039132ab8e3ed08a6912bddf7b8ba330c5317e73"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c4aee84e7a1475edf6f86c2e01fdf9c35a2013805a1cd362fe7c01edb8b3fb5b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.rpm",
        "size": 152480762,
        "sha256": "894b8d4b5648115fb29e2bf89622ea05114d3a31971cac5db7036c88d9c2b223"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5848b1800f980dd61b187253bd6b4375f11980203f7584a84b9cfb0096b58816"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-macos-aarch64-nightly.zip",
        "size": 92215490,
        "sha256": "b276ee474d438c6383e3a828e464d9f290d77972bd8646eac78b24c5f6ebdd1f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7-windows-x86_64-nightly.zip",
        "size": 96098890,
        "sha256": "9526132f037c35fc9c10313632fab03518bedf6d2debb5156b84f217dc08759a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16487,
        "sha256": "121ce47ae1192fdd247fa1fdb71c2b11916217e15ce6678f485b50c7a16b1b35"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "827ffcdd4083d353f7352a8b7a752024a915642c833c98192d0a68cffc75e1a1"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "version": "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "publishedAt": "2026-12-11T06:18:56Z",
    "reconciledAt": "2026-12-12T08:17:43.034Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-aarch64.pkg",
        "size": 163642151,
        "sha256": "f8fc59a328a819f0efbb880bbb8c2597b7307b1d8e653afc7539869b4509d7a1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d983f89600ce740bcec215f88ff04af714a198955748e24f4daee82b03da5607"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-aarch64.tar.gz",
        "size": 229117162,
        "sha256": "48963bfe9e6b2fc567b02593be00fd63490f282f4a8863313267cda3b4d89f12"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1ebbcd9c43679ebcc8addb8ca8bcb73c760357ae4ca1b74cba3f7e625d772a7e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-x86_64.pkg",
        "size": 163324879,
        "sha256": "e08c3bb31de51f9272e401128845ae472d54726a142c69749b8f512c6ca618a3"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "462969def22701a4fecb045ff2430cb77878a50764fc6317928ba8dc6498f712"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-x86_64.tar.gz",
        "size": 229670693,
        "sha256": "e821d61a282cbf7e3ca86e6ed9c32a89f19d61c02a25e9aea4705d3d2e43aa5a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7687bf7b736ea7eb855aec5fb5a04455e58b0192a388d5c51fbc2897d445cf60"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.AppImage",
        "size": 140716552,
        "sha256": "afeb3004f3f0e81055c31b52681599d159a904cb0d569d9740b621d343c81e83"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e12385101f9afa33afd9ebc0c3f99df1794d9bec3cf07923097216d6fa4bbb85"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.AppImage.zsync",
        "size": 240827,
        "sha256": "147c9d9afba90f1fa5ac5774722108dcf943eb95474accef6b422245dacc270d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1d7a9eaa31c1f5578711639b1acd695e313d9fb99b493bfa67772fd4476885fd"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.deb",
        "size": 154576674,
        "sha256": "84219acdc1ab11db86fc652c3cf819c3a4796c80776f2d1379e4b4ff6d270aea"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "243dc3ab46357e76ce68c9ab0162fd5f5c21e615094de4e173dc75eb10efc6a6"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.flatpak",
        "size": 102007024,
        "sha256": "82dccc0c21c76cd33794180d9056fac4ec0b78dbdcf6d3947b83596732a8dfba"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9b9c0f419b9da4a9c69746725bd1e06e80c57a99b0092200035cb745b4cba1e7"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "04e5ef364a16d88d722bfa5ac1cc94fc0c3db0661bf0049d9b53c8c5400ab40d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "cbda907de7861fc39d4742c417ab9fa268732186e1f0a65f418477af1c817372"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.pkg.tar.zst",
        "size": 114048783,
        "sha256": "7f273a0f0a04dd88edf9cf4ac61b223a45f7cb96a507c7d273aaf647bd0d9c2e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d825e85d574b48e3017c3fdf18235a7e4c7cd004da89f3a23c51f202314dc230"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.rpm",
        "size": 153459374,
        "sha256": "f12e6a980d71b1d525ff176ae59abb425d5d7a797bb4dffac99d74d367a35cd4"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "de41aedfcf0603911527a73e279a0c35c568bdad09d26dd8e17ad7e09a0c9921"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64-nightly.tar.gz",
        "size": 86514022,
        "sha256": "b6a989ac07d49a85fce1d970260095286485c8ab5340bef7b09cc7a3ab8798a6"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "81dcf05ad55a2ee7a9014ddc92fa6774997e353f928750a1319b879dbed93f3c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.AppImage",
        "size": 148769272,
        "sha256": "ce6f00fc8cbdbb0fd42ec74c39c5f048fea2a36dcb7e91f0b5401762cf6fbafd"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "47e13ae6afcd046467178e3b2b7ab8d6b8ee69206d18af86fdc6198f222ad633"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.AppImage.zsync",
        "size": 254587,
        "sha256": "f0b3778f1cf3c0f9f654fe1cdc0ed74ae23ec694be265eab5cf40772680ff5be"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b81e1e124abc8b541c22339883a894a570d09686b6c9e89d7c6bf9112027d9cc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.deb",
        "size": 161761492,
        "sha256": "8306cbdfeb65c94881cd5ef74d486b1e390aee35b4638be854b3fcf8dceb65e1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "61d5588cea7bb0bc85c6d8add530475211717c94f59ddf3b8ed5f1606c51335e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.flatpak",
        "size": 109706168,
        "sha256": "a46d2b851aabf031f02eba6074059009d2f9681668c24a73f1be6723152df653"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "bac4b40dcd2923d6fd6479b2eede0f0f62b0141419bbccc2ac1e0f1129a7812c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "b6bfe06829dee826698cb8566b1fbb3d43c602da463bd3b4622435df24ccc9b3"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "61184af13417a12c69c6e15bbd5516d5fa7e80f48635420a4aa5f09e1a4f46ea"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.pkg.tar.zst",
        "size": 118993453,
        "sha256": "b33b19d87b199b30c3b6c31970f405f3ab49ee0d8f51ffa47452f39360ce068a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "267f9d524617e0b1bf0ecf9216dcade6bb515e73ee36c94e7ab6e52a49249e0e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.rpm",
        "size": 160860515,
        "sha256": "1f83ae61e2cf18c5d3de16cb5dd7b6ef62f6f9efe54847cf75f09ec6a7982018"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "eb1a60503e554411538d894ebec65f7dd68e470189d3349eca154f7585851bb5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-macos-aarch64-nightly.zip",
        "size": 80870084,
        "sha256": "f5f960acbe946930395b1c7588b5f45f16a55edfb5a1b57879fac933c0a3c4de"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f-windows-x86_64-nightly.zip",
        "size": 79100579,
        "sha256": "4c2bc21837c3155a9f0053f6ae9f09540b51e64bd99e27d750f3f8e648a1c16b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16604,
        "sha256": "2eaa41197a04db824752ce65cac37fe35618f8a8e4a92190698dae24dd346f11"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "11f33d4b9d4077801ea0956d4a405d57b0e246490d8d3836e9aa94ceb12e678f"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10",
    "version": "0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10",
    "publishedAt": "2026-12-10T10:10:33Z",
    "reconciledAt": "2026-12-12T08:17:44.204Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16373,
        "sha256": "053e6c95f4048d65adc9d4c24d2a0d3860818a110a5c08383a1cc2ebc50570d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-aarch64.pkg",
        "size": 75426990,
        "sha256": "a1e0840b144e700368f5e9b2c0a93bd8f862107dfd839778a8d552356ab0066f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7351e4e9c1c652f28dcc63ccd8db636fa07459be9e54e865d7979d64b8d4097d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-aarch64.tar.gz",
        "size": 109711964,
        "sha256": "baeb6e65acf8e4b03e6a5b7b87f2c9cafa4405d21a190ca3e5d02c40ed248630"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "607db4a573495fb7cc3d075fa38014ed90151549081ae7aea325185423342ec0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-x86_64.pkg",
        "size": 77612006,
        "sha256": "47b171c5d119a42f1d9bce50e7932c17a344f354d89780b3dc3db4080cff510e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "6d5d93f535d9c379cb49ef5ce9e88034e99084a5278ef313a9b15519e3e3a424"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-x86_64.tar.gz",
        "size": 113070836,
        "sha256": "2f9987256fff4acf73e7c15a5de80b4260ff922be42be124c52d9c34eb2760d5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7a9465bd6680b55f2e06d99ef5cd4e7c851343252a0d80bd08e63e49fd115cd2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.AppImage",
        "size": 146328072,
        "sha256": "53bede71c8b2e7b4f8c9021f99be3c80e090969f78352fcf8a57ee3410b64e65"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ca159e9a61d1e5b73f73b5fc6696f0549f236ffecb1eb77dd8e41c1fcbfa2b0d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.AppImage.zsync",
        "size": 250413,
        "sha256": "c7924fbd66585150025ef6a4eadb8d837132bcde3b5ca0411e6a2acc39de00ae"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b80305422dacf9bb116bf26ee0ad4239b39a4ae52876292cba2ad8992e404742"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.deb",
        "size": 161397608,
        "sha256": "44f073449917e99b072eb792f71d1b8bfaa0e4da19848ed3c617518b5316f0f2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d28f83de3f1d5ecf84cb65b1541157bc3fbf0ba74dc90b938990e0cab3769945"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.flatpak",
        "size": 105218336,
        "sha256": "a301147d50c212f2f40befea8d41fbf4aacb76e8295f9cc5fdf72513a3d256e5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "db53a5c1deba00225b5e987c4203190ed107aef353ef36d113fc11f8e56af795"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "39d1636ce9e815d69df075bbaed9bc8c710589a010a9b5138f11a96a8fb0f6e7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "6fd6e4a011c7d4f476dab15fd546d303b46da6eaea41fe0dd83c5c88c81592a1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.pkg.tar.zst",
        "size": 114681833,
        "sha256": "d7650240269393b93d7bd177e36351d5bb0d44d06a7f3aea3a4c642f9cc1aff4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8c26d650ccff0b8f6ca0f64f6518aa614ec021303dc70330c9a74bbcffb77b59"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.rpm",
        "size": 160151931,
        "sha256": "db41a4c14f087cf32280872b655d3bc55f418897c5e2f83bb334e05111ca5ce5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "95716bd4788c0c1cfdf173d317372471a07befa2cd4512321ce06aa31f42ecf9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64-nightly.tar.gz",
        "size": 104262566,
        "sha256": "ec0cbfbb775eae8df7356dc271275a9d3a1d4765c25d0972399b861e3ffdf1d8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "cf3c3b6412cc11d4832a9a8bf8389fca238cc8be62e67d0c18950e2f390a738c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.AppImage",
        "size": 152791544,
        "sha256": "814a50b1af8fffefba13c8d3135b8d1bff14b87568d5c530fd1e352525ebab1c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7be241649d2fa294b1f8a82c3481ccbae3b078e47005b9fef7899c54ca2b590f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.AppImage.zsync",
        "size": 261457,
        "sha256": "cf155c53165bcd0e0a20f38deb85d9845abd94a8e8516462f921c2b85062741b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ee2944022b3b1adca57cecd0b02af543564942c2471d3aff1f27aab350d9e64c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.deb",
        "size": 166231996,
        "sha256": "60326869f5f46b266f48af597e5369c0c420d8c30c407764cd20c34e76ccd9c2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "105034a233f8b7496f370de46ab0c0ace2bae1fc6171c21c9b0f5497a01af3d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.flatpak",
        "size": 112130968,
        "sha256": "4a5d917686179c13d90ba44f0f80ef4b5e0f47db1fb83190f36019c0ef60317d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "24de0d557b99685cfbcbd7c4cb49eb8f8a2ae87f27013b5f59ec26fea8ba54e5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "cd51ce19a409ef90f574b62bf757dda685c758da175f78edbfa5d89fbd33c387"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "3d6525fbec9b60de0c90bc362d97d24d370b698cbd90e6f8030b90ce898d0f68"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.pkg.tar.zst",
        "size": 118684047,
        "sha256": "5afc44c789233d57c0d7b59c16c2771d1195fa2d651321b30f4ab9f3829531f6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "77475fdcf6a6dcd21faf0cd9c06a0a5aa82afb9bea4cceaac2149771bec6c4ae"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.rpm",
        "size": 165328000,
        "sha256": "9b13dcc5ec3a9a19c558820e11326cc4c6869e762439178f40304ae55218ec0b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "199830b10b0b20ed6ae6c6d14ffcbf12961c2116cfaa360165a52d33e966c92c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-macos-aarch64-nightly.zip",
        "size": 96192986,
        "sha256": "a4cc1ac3b934f8b0bc7c814a5b8ac6a165497763892ec78a328dd60d39b465fc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261210.48502026417.1.gdeb20c391c10-windows-x86_64-nightly.zip",
        "size": 99753284,
        "sha256": "a4db9c00f2259cd3d1c7b2f970054a9bd02135ea69e1a722465d452b7cffe0a4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "4ddf45071c56297e89917976efee28fa148d07a87d7931aa3d90c01d4d66d394"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69",
    "version": "0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69",
    "publishedAt": "2026-12-12T03:28:21Z",
    "reconciledAt": "2026-12-12T08:17:45.346Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-aarch64.pkg",
        "size": 43076071,
        "sha256": "a81890226d95a4134ce28b1cb6459965ebf3411c475bc04d774f59bb510a955a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8c8b9f20ba8144d2db4f3a2433c2bae9dadcf4dabdd133baa8d8f74e61ae624a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-aarch64.tar.gz",
        "size": 61197318,
        "sha256": "40b625d73a28145ca5eb254326aa4c6d26e554d6cbb9b7a3be59c79135f34c1d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "312dbab20557e12f967bdcd16c9d17c1aaf00fa5d6f8b090ffd804ad60d4a5e1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-x86_64.pkg",
        "size": 45020230,
        "sha256": "ddba9fc888986d2c476cb64f35e56e2b26e1070d67435e34196fce1f9abdde8a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "85455c2f23d192a7d70f395ec0d012b880cf9de9bcbfe01afac3e6222789a6a8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-x86_64.tar.gz",
        "size": 63845917,
        "sha256": "d2b82fd0510d209d3ecef41ef277963e2ef3034a764c6671c701780538843fda"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8fc751e0d586eecbefa71bda4e3732b9cd205d636d45deed692d4b2bb2209c53"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.AppImage",
        "size": 90032648,
        "sha256": "e44ecdd0f50dbd6e4707ecfa3fdc10c5da301b4d224db150c51ce11df52dd018"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4fd811394760d49103ff7f4e83a436cd28e4288e7b8f3d73a063fd48bc111993"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.AppImage.zsync",
        "size": 308077,
        "sha256": "bb8231de644d189007589d0c1f2311a8e9f8cf3d8aea07c5f281e376c53ef764"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ae7bcc3c90e9310f75ec716266afe2c5da2cbb469dcd88fc30f694a3a72339c7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.deb",
        "size": 102983714,
        "sha256": "73213c2300648a5b4dd7a1ef8ba6cb3ae4ce44c7b90bd00b12fab50e735fefa0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22d541d51b05d1cfa8b10588cf63004eb833170a3a5beab0ed4778b66872fecd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.flatpak",
        "size": 59076536,
        "sha256": "99f1bdf43b8b01c2b79d96c6ad7a1a97026ed3a0ddfb7e278703036d0831161d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4941444b8af8962df86aed6984860be9062941f990b768e2c51edb1b2edacf00"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5cdcb480b072a000112ddeb5a0c6b824f276d62a8ee1634e3c69c116d95c459d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "5d6fbfe6bf2cfb074caf515812a47d492da87356248f54f7b1962cece1323674"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.pkg.tar.zst",
        "size": 68748004,
        "sha256": "957f0fb0eef44e8c38789e1094d77501e82cd67492f417b6312786dc5a8e1cb5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d7e8a1dcd830e2206563696f6cd34378d389933e3c6a563a75ad2dda4be43df0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.rpm",
        "size": 101874464,
        "sha256": "521e793688d03c803e88aaeeebeb7141c17479602f2ebf6d2c53f91a437d3c60"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7c8a05a2085db8038341781c91ecc04e9828eb23bbcdf403d04b8f101aa2903b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64-nightly.tar.gz",
        "size": 57539391,
        "sha256": "2adb027bd4f7619ee7e0d6799e250c64935be40d2f93331c2809e96b506fe3b3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b7b157154488828dc948e03448be88c0721696b7bcae4b90c008f10243c02fc0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.AppImage",
        "size": 96758264,
        "sha256": "ae32f93c64c4aa3d08265c35950ab57e840bb2790a67f1618e86b895e6a3e8f9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9b677fea36e10b7801c26fe32c5f536308c6610bcec231eaf8d00a0e8133f75e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.AppImage.zsync",
        "size": 331063,
        "sha256": "cba7b43ee79f7df3acf0267830437222c6ac2201c97838c1d6b7d3f70704cbb9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "04c1def608fc77fbc72e71595f5eed9607e28527183fe86a55da278712ff3f01"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.deb",
        "size": 108129190,
        "sha256": "9e37a760580a07e230f65368969435a9ae7d6d26cf3a69f9454103a08a8ac44a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ea57fd25883ffc80faef94f70894648fa9b91655e1ae8bca23fb539ecb16a38f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.flatpak",
        "size": 67461440,
        "sha256": "8c8a85f7636c757ba0d6bf4ad4fb07dc91ff45bb64050b4c24cee5f01a0f6fcb"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8298f655a98380b4b9f2ad4cebb5bc57de6c556d480f128c28511dca9a5ca37e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "680246a60a7e9ae88b1099131dda9301945dca490c474e2525f794cf4b715439"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "73ec77e6f89887e2fcba5883ce340456541dec490bdfd2fc83abed83aca7b64a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.pkg.tar.zst",
        "size": 73377979,
        "sha256": "eb8b963ae73dd0149225929b2da955c2ff1814bd030d1f2b21f12c8fca229110"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3448066f67af62d92939c0dd70e4e25e6b235038e3cfbcaf81cda12cf12ffa98"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.rpm",
        "size": 107383701,
        "sha256": "95697ac3532bb879cf5480fc66a2d842e9f3b165333e810e7b318a77e15aa105"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a1892201d9de2910c3fd4daf2c17ec47155e0d4eb039a931c5f81eeaf2198c55"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-macos-aarch64-nightly.zip",
        "size": 50176303,
        "sha256": "8633bd115091ed3fe87e00651cd3ab16b50da218398abafe05ef6a5f2055b483"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261212.48916655831.1.gc365cc90aa69-windows-x86_64-nightly.zip",
        "size": 53560655,
        "sha256": "bcfaee3b2e3d08c0e48fbe5dc50affedceecf893260c9f8ab5968a4e0334e1bb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "182017c42019130111df3d955a057347c490c060fcb04df6ee8cd73df179f27d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "7d8b334a121331cf2a57e0f3c904d46194b931cfae91ac4df3171cae9d6a6ab3"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "version": "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "publishedAt": "2026-12-10T01:18:55Z",
    "reconciledAt": "2026-12-12T08:17:45.755Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-aarch64.pkg",
        "size": 21136607,
        "sha256": "9930799e4e42b8574e5adb831aa5d69b16333d5be832670b8647530b9a4e7114"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f9177aeadf1e72c146958793ef0c44eb4d489dd441e5ebae39ec50195ca8169d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-aarch64.tar.gz",
        "size": 28480968,
        "sha256": "169438bde1759c121d461170de891de1825fdc021d22ee683a2bac2a4c95df67"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "be32f7653caf6aa00731932d5a06de86b33a24f16511cfdbc5512ff9f71e3add"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-x86_64.pkg",
        "size": 21985934,
        "sha256": "c412c1a75246cfc3c23f2bcf4974e642ff138cb64de7d029e3b2103b07fbad42"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4a8c7f62f42dcf8f4e4afda0af6a9887dfeeeafacff0eaf66f716155036c3d69"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-x86_64.tar.gz",
        "size": 29597472,
        "sha256": "aac691967b6ef4fcc992340d3d34ec2839a74e4c8d5b8543a6d40efa631c39c6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "80c3fdf01bed7f37498f387ee5b7ec7787e738c5a3a8d26a3754499b7f0163e2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.AppImage",
        "size": 34572808,
        "sha256": "7b9035461fe900ec18b7b6683710f7d1cb31adcb42310fb0247586ae09ad3302"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "774b986907ea4b2b32fb5547e81bb12689b90a444feb6b722f721a581d7e7964"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.AppImage.zsync",
        "size": 118509,
        "sha256": "5c30a6637241a3a60d30f9e0c4f7c36023fd51b03a415056d7f79df7a7d94a67"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2ad5163cf125d4599715b68219f8b876078aedae06e8f45812e4aebce1562f71"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.deb",
        "size": 38176422,
        "sha256": "790f659a926139785ae091ba7a667d3f502bf08545ac0aec903292b17e8bcc08"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "cf662262da3605bbd4b88408af5ce0c0972e33d624abb65a8c886420036045cd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.flatpak",
        "size": 24817344,
        "sha256": "671a4f1af5c63a8e6afd8b3624dbb44d658b98d741d81f3d9132399aba04e1ac"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5f15c121d082ea647382817aa83935e1cb20d312b9b4b740c2d0810cf200b377"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "27b87181445a8da73824c9f21dfff0fcaca67555431de7b14893d5a09cf3c6eb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "b1b581720db955f3527a9c3ff6482d58f198595dee15af09f27168bb3fe51cae"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.pkg.tar.zst",
        "size": 25645818,
        "sha256": "a5712c05e32124990426610877697f5118071069cb2dff9f9a10432e4c1e0012"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "454eaaea5ce66a15f6c52b49b788314d8d314fa6dd1a49dca87b480c6676da5d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.rpm",
        "size": 37764598,
        "sha256": "134f90ad88aff203bbdab06fef1c08607aef977ee788e45dd3a62678b3f2f7db"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0b47bb537ad5914f73c5151576c9b3211b7b86073cf0ed4d7f82f7c18b6d8ee1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64-nightly.tar.gz",
        "size": 25490087,
        "sha256": "b44d08a8d9be1cfac37241a2320f94279c4da119ddf8e1e28c72e1d3b4db08b4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f621e1b285d9e1556a712c1ada15bb20f1c0a582749766da3470020d020972da"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.AppImage",
        "size": 36829688,
        "sha256": "ad92fd206b826a5ba4cb7c393b647587cab33c2fbb0d03c166990b7e16dc00eb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "85eb81a9b4b91638678f938553246c2e439b3bd58940ca1ce4ccbee90b818852"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.AppImage.zsync",
        "size": 126221,
        "sha256": "bff031736965a8097486719a88b6f5e6f745a9d3ac81b3b574ddbcd57b814515"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d63e691db1b281b6bd14d4e992caa168a0d8dab1e95d882226e6f7ddcd72be5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.deb",
        "size": 39778690,
        "sha256": "4d399180108c9908146abde866d8a972a1a887ee4e5913192db44c01bd331f6c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "51a7c325826e0e47c0d68e58df3b3e51548b9d9604e1e94b593c700002c4c973"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.flatpak",
        "size": 27795904,
        "sha256": "0d5b7605eccdf5137efa261a21589056afdd8c230b70fc4fe00ed07f13032a33"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6318cc143d878b41bd4cfb6619c43077e264262e6cd397077e86c63df4711bcb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d93f2e77fb2012f7556b33c316506e09444629eae6d65011b90be3bfce102bde"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "ba952ab57eb23cea23937d6188c8297b5bf7587ba59997f5866508ba7527364a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.pkg.tar.zst",
        "size": 29566171,
        "sha256": "bc9efd3a661c88db4d892e620964899fbe1791e461654a8c5508b8879f40e00b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e6e2c68cf9bb8a692d59faf1138821474e91fb2329733b2900b185efa2892589"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.rpm",
        "size": 39496530,
        "sha256": "c2237a9d725d33bc49f86e57961f67ca40a31e212ca45ff34b9518904de256f3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac5578df95153d9cac015e5cde0974db5f1b0270a1cb5c48959344ec25c6781c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-macos-aarch64-nightly.zip",
        "size": 23427522,
        "sha256": "799fb7250ab5219de637adb1f50c456687b1b1fd37acdbc2b8f4634e3a818434"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3-windows-x86_64-nightly.zip",
        "size": 24767806,
        "sha256": "e173a807f228c4550e2fd5f460473bfb49ebd3e50ef9881514583f0d33b99def"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16263,
        "sha256": "82b62146ff71b31d0fbf8d853ea08ed7ab1aae1ff658e5c89acb649d8dd0bb43"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6143,
        "sha256": "4b258174ae6e267344c5653588d2ed358a6232d51ebad9e42c9734fb5ae56959"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb",
    "version": "0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb",
    "publishedAt": "2026-12-12T03:19:18Z",
    "reconciledAt": "2026-12-12T08:17:46.891Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-aarch64.pkg",
        "size": 73986083,
        "sha256": "39d5bb62f07e1fcd67de38d171582618ce973750f968e542e8b93bac950d92cb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c088c47427df8b06af44e9d52173c5ec41beb6265c1dbd00f94b2666016e348e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-aarch64.tar.gz",
        "size": 104079340,
        "sha256": "315599c8f600a52dec9c92721ad499a98f758b8ea380a037809c0a6715dab975"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bf6f36bcecd0ff1333e105014c3dc40c0d389336442de8a61f34bbe66e3d63e6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-x86_64.pkg",
        "size": 75507335,
        "sha256": "add7f914eaae152ff06eae8fe385f60925577519b104163a3d31e3493b8c9f4d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ff1ae8434e6ea6b3c500d327995fe90e5502f9fd7836de565b4e4e59726e5b22"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-x86_64.tar.gz",
        "size": 106640177,
        "sha256": "c745d7981bf0a3230277bddb0f1146cb604cae4e100315289ff4855498cc4254"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4ad7e145636cb58f31676eac1dc6450fed50a10be21ce6729623729313aca04a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.AppImage",
        "size": 153229832,
        "sha256": "cac89669f1466203a78198a5298a946c2e059f0be55adb12b06050ff17b57b7a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f6bec214d11d168ec3f44712ddc7862b4cb85f4c7508985d5c52e1d1b441a000"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.AppImage.zsync",
        "size": 262214,
        "sha256": "eba6834f4f466ef6cf1b2b4c77becc29c91ec418eac11fcd3edd2ff9bb4fec9c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "47d76b65656e570e39bef1c69961e3707274ae8ce4b86ad7ed2f28859736f534"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.deb",
        "size": 168091892,
        "sha256": "2ddc2fe4513926666ff454afad121a5ff868ada480791b6a4408ae34273c4877"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "92ef6d7f9ff463356cdbd50f47bc1271f6b948e86f5583a078f25aa332b83aa9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.flatpak",
        "size": 102754584,
        "sha256": "851005e10dbeff185d2e5e50e4a7e2c4302d58614d3531f7d3e0e90e9f800be0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0f5bf54f473cd354bfc08a3885d962ec1118a11e6518e94d5b55ba38122448aa"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b991eee6866fd40e5367ff198e1e0874d4c883ba3467d8d81275967c7a975ab3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "412ec872a07aa85e0c681516dc18a52f27a4c41689a982609ee6e7f002d79f27"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.pkg.tar.zst",
        "size": 114674839,
        "sha256": "fe178fe88c6128a9c6d7c12c260bb61b17f6d864415131268b92cceaa6168b7f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "56e9208fcd193bbefe4cd179876a6625b30371c9f11e386e5e130d5e85894ee9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.rpm",
        "size": 166794380,
        "sha256": "c1ca3ef8e9acd0cc5ba263ba664bc7a86626d0740afd2bb1aed88f246c100f30"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "645705a44e748e141e16bb71101914cb5cba4850c99277385d07c64a2e50c896"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64-nightly.tar.gz",
        "size": 106494310,
        "sha256": "551136c6cff88cf8dc328032e4551f7ebdaf4ac5cb02f0ea488dcd63b330a1c7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "493e739ac30595098971b46d4e1b2582ca36deafa24b18a078e39d857118dbfc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.AppImage",
        "size": 158734840,
        "sha256": "d7453c933260a4ed058d37914dca7d62f47e179f2fe17053a82dcec41afdce5b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2d904fbd8896612a164467d8e4ff69fd5cf27d236e3eea37b85ed11e86ad07b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.AppImage.zsync",
        "size": 271620,
        "sha256": "1ca8a21a7472d3107209ba3a3cc9a2ca2ff959cebca75b7b9e190c98cbd08db4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b138a8b7309dbb0de7a534fdc20b7df0d1d4e48cf56ec9a043a6442f74749bde"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.deb",
        "size": 172380400,
        "sha256": "09de36d68d171fcfd17053b9603b25f0012d51882a5aafbf9a92d55543cbde32"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ad57f641425b7af8803dc175062c850429d932ecc2fe449ee071ffe2ce3d94cc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.flatpak",
        "size": 109457728,
        "sha256": "1d0f21156f644dc86d1559a4432dc517dcfc1b55ec53883f5f835de0be6a375a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9173ac33a3f8b0fef2358d0336ce064c2d641366136cfd8a7181c1ef7516cb34"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "bf115cf3e8fd57768f06f8c089e1fe186aea2c1b3dc6a9f6ae80677283b35bf8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "907614ea0cdff0a927819c90a68731bde9e18f6f9597bec8275c78c9dc668811"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.pkg.tar.zst",
        "size": 118225981,
        "sha256": "25a06901ac60e7586c7ccb9b47cc2e8781e882bf07158e0d1fc6bb736fefd337"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2bc76a236e9c9251c8ea49f8738830394c18fdfc7cb41dbadf3da8ea3cd6c509"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.rpm",
        "size": 171306574,
        "sha256": "3be3ad74557ca253991e5a069612c930d6911e8af6fbe67842e66357af85845e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bb1003e272f59e978fce4bb20d398663713806a078b31e8c3ab784f201caf06c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-macos-aarch64-nightly.zip",
        "size": 100068861,
        "sha256": "0fd1489df49d1b45abd7b8b9579e4e59009d2952b693a3fd2c7fe8b436fe89e3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261212.48914581591.1.g3352c3c78dcb-windows-x86_64-nightly.zip",
        "size": 98068102,
        "sha256": "f8749a27a64502fd5df93b28d3b7530376ac5c1fdbeb6f59e02420cdbd2aeb00"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16719,
        "sha256": "5fdd5df10932b3b644e5f15bcb5021de64b22c8a199ebac923efbf0ff482e166"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "2cfbd8568b02f7540ac0c1a4616dab22fcbfd233f865e44be29588535e883c0a"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261212.48920653442.1.gea519a03e261",
    "version": "0.20.0-nightly.20261212.48920653442.1.gea519a03e261",
    "publishedAt": "2026-12-12T04:13:54Z",
    "reconciledAt": "2026-12-12T08:17:47.574Z",
    "assets": [
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-aarch64.pkg",
        "size": 63404102,
        "sha256": "ecc559f1905bf373b52c807489a5988e2bed063e5a99f6b71f1cafbaddbc30cf"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f10d02126600063687c35dea451d1997f0d9772505f93b747d6e9f096bd05a34"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-aarch64.tar.gz",
        "size": 85679838,
        "sha256": "5f841c0695eb336e55d2ca22915ac1f087873120d39800ad295b3dd51528598d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ad37bdcdb7121ab66d2c0c04e339f1fdeb16e0fa4460aa907d47a2ed651d0076"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-x86_64.pkg",
        "size": 65571300,
        "sha256": "93c2eb09efa1be67c3f5028dbb9ecba166a1efad362097e4a2e4625afb53608d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ede856f4936844e66bc6f0d4c82451e02e558a1b3af6a9272a8d64a1b1ad6ab6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-x86_64.tar.gz",
        "size": 88601125,
        "sha256": "34b67073c04f6f950610d792d238c1ac753dcdc95cf15e13949e2b2d05c649fd"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e89031dfba79ac52d91da12d107aa58a6bf172aae7a0e5c83124bf970ad860a6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.AppImage",
        "size": 125921800,
        "sha256": "72340b3f5c570490dc703c5c8e88717eb389137f949880fcb7cf204cbbffa83e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7db45b8b13c353fde4328221d12c673254109a5e16b32070778dd95034d9099a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.AppImage.zsync",
        "size": 215539,
        "sha256": "a2aa1006fa928c423af01b5663f6f2cd4ec16bc1fa6d57789197b5ada12faa5e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "149ad5ccd87f36e27db3e35da9f9a84f4399766fccfb4d9c03e156e54ba4c1e5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.deb",
        "size": 139136854,
        "sha256": "7503fef78dd3507409b962105b88cd34c92c04b0b99940558c3c6f7df1223d38"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9a3c2133af42be2653881e37701ca3f4b581cb8a4de0f1c5e25777411a5dfeba"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.flatpak",
        "size": 51916552,
        "sha256": "aa86108411a11fe65b3e3179ca00c5eecfd8628619d3593668a02fa6e0dd1268"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1eec1e598cb3b0cd72709196cea94cd5abd2cbc16105d367e61f97e0734f2b3b"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "3cd3a0b6d5f772f531c5745695157ed146da8919cb11ddcc36a94ef270a66bea"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "438cb901613a4cc6350251f36c4c8144a2e96d67c9a06ce218a66de1469bf2bc"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.pkg.tar.zst",
        "size": 100829413,
        "sha256": "c2941680bb46700d26afd7c683d3c7e0fc0b9f57ddce634f115cf60d46f41251"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6b4a96f382c820c9d7a674c47b22d03e1a26fc7d6faa3a2ab5b86290d5f6eaa4"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.rpm",
        "size": 138077508,
        "sha256": "a772c1606cc1de83734e9b3865ffc0e7abc236deb9c878fb12c83ae6e14bbe8f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "76d4c6c4bdd344a11b95a3f724e2fd9ac4144b49ad6cb6e7a5eecaa73646157b"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64-nightly.tar.gz",
        "size": 86620793,
        "sha256": "e49d5b2511709175fc0f497caf90f6250168e32f0360ce639216dc15e4ee36c7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d5eddf48be5513572e9bac2acc15a1c388027dc9ca5bce2b1a384330f441f2af"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.AppImage",
        "size": 132225528,
        "sha256": "5111f54927e72a0a2bbea7994b7c9117e3b62d6e8dbc7a704fd939754e6258a9"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "307ad1befae691669b12d0a6bfa7d68dadf8de459332d5542363c9e27e809fe0"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.AppImage.zsync",
        "size": 226310,
        "sha256": "f8e4b97292c3450f13cc27d97749fdbdbb31a49675370ecdfe5d7be70ccecc41"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e4e0d2c8a6795cc3e193255dbb27e76a7e4025a02e29e269f5cf17833a510da5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.deb",
        "size": 144275894,
        "sha256": "bab76c060637a1e4c2de9abc98a7e46370236659f1f098583de269584ec86c4c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7c03eefa1e20e4abb7fbc0049a97a8a8158fd96a7766047c073815ccbb97e98f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.flatpak",
        "size": 56473072,
        "sha256": "d0d875616f3c1585ddeb74d4669854e0281244c8b2043ec4b5802050949ddd70"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "57ee67fefafcdc77d645481a0a74867272668bfb47e19088dee3b458f675a18c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6562950a4ea76936541bef3b0f96e1f800dc5f1ac4f2b11da7d5e6d57c0068b5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "daf2791c9af81e670f8a7f57bbb548bb0adee7a98635e57b044aff3e7fad0b14"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.pkg.tar.zst",
        "size": 105479244,
        "sha256": "710007b5df5c126e852d30c6715dac1fb01fab6618e63e88d0b2b28a556d4fbc"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c289dcb43bd2fe60a72ddbcc1ed98248ccdb18194d059d5d3b52e0aa3470c5bb"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.rpm",
        "size": 143457250,
        "sha256": "8e8ae3b4cb342dd378f687ea945136bd2508735c28564dfaada65d5e42bacc70"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "093943c30d7e972fc28c79a71b26f40371003ad6250a82540044b86700acbcb5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-macos-aarch64-nightly.zip",
        "size": 79549552,
        "sha256": "a248d099d29f886f70fd0ef323212f846e88f7b9cfcfb279c8ed05c31ab53264"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261212.48920653442.1.gea519a03e261-windows-x86_64-nightly.zip",
        "size": 80854995,
        "sha256": "30d89027f3f985cc6f7ab13d99f78a50685b4114ae431df4314905ad4e9f9974"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16368,
        "sha256": "6bbe2f4aee11fab8e6fce9ed8f5b0e729ebe75f692b1e791b67cf08f1009a770"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "29968b91e02b4d755026eda5b8314e8f28923fec56b4ad0abede7bdaa04406a2"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5",
    "version": "0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5",
    "publishedAt": "2026-12-12T07:18:31Z",
    "reconciledAt": "2026-12-12T08:17:48.255Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16723,
        "sha256": "9997ef3764d0707e524dce9f2474bd8b9a7de1d2e302fa4a96b54f29e0d65266"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "b5e9be4cf53c8aaf8034c39e8ef698afaa36059e336ab7566d04857a21c1f6da"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-aarch64.pkg",
        "size": 46529741,
        "sha256": "5db76c9dff207ad564082b8749aded80204300c5d5a71921314a0788b05a3ca5"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6ed24c07b761be3b4bd477959d8ec5a56c5f4cde8eec343b7d64056568aea936"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-aarch64.tar.gz",
        "size": 60622730,
        "sha256": "bc0fdf480de32ea8f2b6903e60b7667358c6c3a585164a182eaa8d940333d6bc"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ee73218155b07aed9ccfde038e0e920c3c5029bb7a6400f19fc0bf5b94ea8247"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-x86_64.pkg",
        "size": 47663099,
        "sha256": "66a87d0deecce91c2773162f57a23eebfa5e8f04df20b59f0fb47500c23fce35"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "87fa03157d65ea75842e7c38332836b18c9c969d7bc9ce9f64c374e911138b69"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-x86_64.tar.gz",
        "size": 62262908,
        "sha256": "d866bf6bf9e03c9bdd0dfedb577061fdb9f6f7667d20fd468d48141a3cd7f80e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "90e0fa64937cdeb8d47f6c9af7e3346630e8c245737619d486c585d8e42f6f55"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.AppImage",
        "size": 51505672,
        "sha256": "86e8733f71a2c746dc4d56f108fea8f338e3e71d2c79be640b177488b412ebb7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e0155bfcf6122e25cd1c620177fd5064b63f0f71b139a8223018ccbad25bbdc2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.AppImage.zsync",
        "size": 176393,
        "sha256": "27c5986ccc76bd8ab5268af633aeadcb719f43f5259434d2b13384fe8c8b10b6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2d738199066e36dee9bff6b0bf8d86665267941ef66e23bdd3863d91f0bf1566"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.deb",
        "size": 56007384,
        "sha256": "f924f2e0d458a2c71ab91bbb00c2ffe4eec87f9a0ea95d83638373e94d2bdb01"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "63a7f9a405d95c901af1fdc1f7c9e4b563fc7185015f9c23880f6f9d7474da1c"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.flatpak",
        "size": 36688504,
        "sha256": "ed57032d51765317bd77651b056fac0165c48dfa4bc3aece84c45dac02a0db1b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0dbdde3b9d6c85e4996ddee3950efa8991f9495dd366099340a8612e4fb097d3"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "b3fe9c1b91ee9767d2d4e15c8a168a5e87a19dc46851bbd4c3d61c6753e5754e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "982ed007b7a30b0f96c01978e641f25737cb680e98f5b87f8543422358f87ee2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.pkg.tar.zst",
        "size": 41596703,
        "sha256": "874f3b61703012b62917f7ed53ee4f25fd9d64d2c70c0a4533876758f6c7fc95"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0c7529fc48d7bbd6fb47b4ff9ca66fea6a17434df49e4557d0375af7045e0ca9"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.rpm",
        "size": 55486862,
        "sha256": "29497b510d81c4db3216d5fdf5bda51e9957a5c6cc087f528843b1670ed104f9"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "162891c7a4c1ace860fdaed477442915bde1278f1fb0aee6b322bc9bb1163b83"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64-nightly.tar.gz",
        "size": 58748876,
        "sha256": "2e054db8e02eee48a3776ba65751db6c951f8af6fc635444e1bf2dd467e79908"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e9772700bd4dc690abae105eb55db9fe544e4fe279097b4924ed65b6e2fbcecf"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.AppImage",
        "size": 53611000,
        "sha256": "3ee3f8701ee78a4a02baad74d83d092afc7c75731c5ffe184f95a30e0fbb3321"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "44f24ac5e0b695e4e2cea68557fe5a70a080a52f9ae9554b8fee1edd3f1aeeb9"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.AppImage.zsync",
        "size": 183587,
        "sha256": "3ae814edde0a4c5c9b890661c66406d62bfbedc5bcab20db3800ef1f68c0bf80"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "08834a07c3da280fd0c239858ee9eda2ce3b5ab277983633d0dbc4a6a1ef7acf"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.deb",
        "size": 57491614,
        "sha256": "9cb89d68973689a08ec8e297d6b64952c6cc16543cccedc4413cf55dea59002e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "56889f10d750dabfd54783704da52d448e2fb7069452f6dda1d1fe343e3fcdda"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.flatpak",
        "size": 39481024,
        "sha256": "2e0f12a4c0441342585a3f88980ae6d515ecdb1ec9cb4a905542a1ded6201d86"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3ce7243516e5c7330cbed84f59a5ba3c4856e5487d25141ae3e639173de27392"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b1d059c3e5ad70c39a436e6f3cba820fec33980822d98bc753538b4df8ae1f8e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "6a53ee6ad84acbbfbab38694a4391c1acaa171a4aa6a45441bac230d3f8af31f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.pkg.tar.zst",
        "size": 42933016,
        "sha256": "72b4b71884d227e751a2b23df341ba2e423c8021ebf78270ec810b0811f195c7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6f31b79fe0f6ff399d58aed5c052e6d19de6e537ce1da21525a3f2fe21de0f5a"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.rpm",
        "size": 57096574,
        "sha256": "54d979d69db04e37720b29d3a9bff7131cac02f3f990557bc949357d67f2455e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1afd6c6b77e5dc5d46699f5588c2f071b16d7296c58fa02aea2fa10571b85607"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-macos-aarch64-nightly.zip",
        "size": 53110600,
        "sha256": "13dac9abda0fb6472188d2eda1739cb1906cc36b732959709b8b021f2bf163a8"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261212.48939843384.1.g9db7c11ba5a5-windows-x86_64-nightly.zip",
        "size": 55774799,
        "sha256": "e46ef812e0b7ec906e4c304af220afb99366a1230c7e2e361ac093b3788fb66f"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261211.48714754269.1.g38ff0a800251",
    "version": "0.5.0-nightly.20261211.48714754269.1.g38ff0a800251",
    "publishedAt": "2026-12-11T05:43:30Z",
    "reconciledAt": "2026-12-12T08:17:48.748Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-aarch64.pkg",
        "size": 51059259,
        "sha256": "20e08f0b855524693da20545edd29a492c6315887f2d824f5ab1bde0b36e1e72"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "28424611145bd430a43fe3f5971c030f817b601ef8a896ddb8ea98464c7c5d8b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-aarch64.tar.gz",
        "size": 65908243,
        "sha256": "4fddb79b2c5c586c16168562c8ee6e0b7716b25c4948272442dbd229e0700232"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c7936e051eca6766d40f17224a0734cc5980be75a530266be1e0ac52ee03cb00"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-x86_64.pkg",
        "size": 52127027,
        "sha256": "8628f980cf8c72c8c9bbe36ab604c6bf5da0ca9c506f3793668aac9a0023e1e4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "3c1b5be3f2a553143c54fbf28eaf222c256df092c9e08826e6904cadbd4bfa51"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-x86_64.tar.gz",
        "size": 67556697,
        "sha256": "861f58321865e5f3d67163b194768473a87284b2e8a13d269795c7250f15f4e6"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "297041a3d535e9cfe47bbecea0ecaa0621be1e358615ff50f1394416d026220a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.AppImage",
        "size": 81852936,
        "sha256": "fd8dcae1efe0be46c0a4e7aa078fed5fa4b843ad905149141f4903a75d21afaa"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9202620802b6428499e9a2bbf499615187534c0f455fb8115e98aae971ac7b3e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.AppImage.zsync",
        "size": 280121,
        "sha256": "205c5da21b7efccf7fd67a7a76c56cf9118cba61c317062f0628d676fdd888bf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ee1caada30a10111972da481b90d538c947f131fe7d3db1fde9fb93edd2bbfb3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.deb",
        "size": 87363780,
        "sha256": "fb500b7146f9de1ce64a3719428402e63b9d95b6e1f35f36f68d5893b093c977"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "74b8545d4f1d6d51ec50abedd69b7bca4960307b18461a448c2ef048476549e5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.flatpak",
        "size": 65853952,
        "sha256": "a332abf4916ae1c3f17f210b3e64fd4eef253aebc005e05cc1b406a50bd744a1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "767d1896843bb9dce16a99d7f1a7b18305729e02bc8c5ad2884e07f17b3e59b1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4b371860207d9fb6949448eaa1ee3a553f6e224d17f9e700470bc0fac8023c5e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "c4c8512065ad7e48ab1405564e40df0b2023a09edaed86dcdaace70c14ca0026"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.pkg.tar.zst",
        "size": 70514942,
        "sha256": "c9641ebfb449a20412b560d06cd281f359fedbb6f105f07e2234749dc622f7a7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "63f2aa47378e0cd0ad741c557072b5fa4b26fb548bde28c84101b4c38244a343"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.rpm",
        "size": 86838821,
        "sha256": "1797df47b0858c7fbaf01bd74429407ca2eb43596d5be1f4533280a8ca7dd2fe"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5865d9db9478575a94d7963b0d0271e65e014b51d3b6f8503ceeb60524c1aa7e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64-nightly.tar.gz",
        "size": 61868897,
        "sha256": "29fbafb5d7f731f843e4df928925c088324542cdab468491a0b7727ed91a7a99"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8ce8a48badf3693e77a40d35ed4e4fb693487819c558630dbaa714895f209b91"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.AppImage",
        "size": 84781560,
        "sha256": "47f2a2316cd1d62c296213e8e0e6964667085006beacc4cd450da2acbfe83e0a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "de55bf7145ccb9bb0d2d523db0858955bf4f4b53490d3f984eb8986f77f3a35a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.AppImage.zsync",
        "size": 290129,
        "sha256": "dab44b0c90d97b15c2ffd246d98dd2b9b7022f77c040dc3bd9351c735d18e3df"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "34ae42b54d5b353a661d90079105b03a98bc41ebc437310a771ec783ce5b5413"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.deb",
        "size": 89575936,
        "sha256": "44b211c1f269417d1a987fa0bfca753575d56bb72ef425edfe03c42795c7706a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "92163bd4444925b575ebbcd5c28cce53ede74fa12ec305b91b6cbc9eccd49c5d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.flatpak",
        "size": 69435448,
        "sha256": "e58a556ca98e77b0284047b8bf595d0cc63bfdb4dea3c4a6c73a33cbafa711c5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "47c75a9eb0747ef06aee42d1071b63ed3c97743aa71ad1ae35f94a14c13465bf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7631b2224905080a9e8c51e7b6b2051676cb90cd5c36d8d3b30e00ccc5fafa66"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "de34ba9a67651ee969fdc93d53448cbbea6c1fa5710a95cb99a59d41078a39c7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.pkg.tar.zst",
        "size": 72320357,
        "sha256": "fbb04e0b350c61c83d09f0c64a75f6ea81374d3314e1109b2603db54d70a8a23"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "981c2c966db20da3563158024383d1c64331a324d34cfee98f61ee975e9b5f0c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.rpm",
        "size": 89220740,
        "sha256": "f8b3039e8f86ff254aa5a7e3440fb5782031fbb781d21463909dfce41ff053cf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8fbc0b94063589d1725ddf8728665a3928f442e04cc8145d0d467f3e5111fff0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-macos-aarch64-nightly.zip",
        "size": 56812399,
        "sha256": "a18c18b0f59671e5bf79f44a5035f2c52ae0df4099f8540349ea3e3610e88865"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261211.48714754269.1.g38ff0a800251-windows-x86_64-nightly.zip",
        "size": 58527010,
        "sha256": "3a6b48574a350a2073e3d99626a75107b54ea37cffb79fe40045f313e5a4943e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16838,
        "sha256": "4be8f103410b3d3db99e0b806a58b395dfdc1678115427e68c9a4b833fa422fe"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6343,
        "sha256": "fde9a66a1a4284484db830ca9d3f52a8002892530e730621a2ad4ca3131e219d"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e",
    "version": "0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e",
    "publishedAt": "2026-12-10T08:56:15Z",
    "reconciledAt": "2026-12-12T08:17:50.084Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "e79ba80f9a19591640aba48e0b79fd5be66c3adde4eae8c6a159727342e94f2c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "dc4eb0dab883ccfddc5a10d29ed90ce39c0d33c822312aaff58b186f4216f4dc"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-aarch64.pkg",
        "size": 83438746,
        "sha256": "646caf5a8d50ec2a61f6bcbeab4c4c1efe9451fac59cbad0a3f934a3be4c4747"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f6e540180d058f71a109b4b64d35f2c5dbb22e5a53f3c6303387d467374787c7"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-aarch64.tar.gz",
        "size": 120016652,
        "sha256": "f618731c1e252d16807de167788f19fdab2123c25092481a1149e1ddfb1ef11a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a3778a03a103a381a6fed64bcdfa39679c5cff15fb844256d06bc366d2ef963e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-x86_64.pkg",
        "size": 86727483,
        "sha256": "8be0f48abdf430cf3df5a12c6164b4639aa0df106923ddc1c3a1948ed25a7d9a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d450ba82a61e86180d92e3a0b1f1ed9b385beadae0212686178ad42dcd3a84d4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-x86_64.tar.gz",
        "size": 122934956,
        "sha256": "6e783b6a807322a88eae5eff7334bca8e69de1a27e2c48f03b1547c94b29bb39"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8e3f6730c1edbe0887f35593a2955b879b4c221bbf18e34b5edbdc3d5a0dfaf3"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.AppImage",
        "size": 155609608,
        "sha256": "adaf0b87a55397ea302b6f2df9f59d6bc7627a46926ff34adf17cba9968ea48f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "18e8175ef5884bafa62a753f7a6c5ea1eac9ca9088e3949fc1bd0668aa868538"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.AppImage.zsync",
        "size": 266277,
        "sha256": "5603a298ddd0631e5639b5d8c9f9b0d5c2c4e863b3d96715ecb7682346771838"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d286dc6be7673488a660374d249f5c7ed83f835565bd9e91119fdd2b75a7a26"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.deb",
        "size": 172343766,
        "sha256": "dc8ebe52ea457524f6cf0d62ce66a921740d8750198afe80c2f13c02a4546ec6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9a5ea0de04080a9b395a66ce9a7c17b9e148c2fe80bf19d72d170603867f9854"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.flatpak",
        "size": 105568896,
        "sha256": "80fb17eb40edc7a0827f5bce60aa70b215ec9a697c5b9e9c652da2c28fa39a22"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0d7c5e8e27e7050df02cb44b6198d214621c6e03c0850f7f0d4e3b0e7e82c783"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b41421e1be9d2f226011b9e925609cb951f5102cda5c087ce72ff9dd0cfc5df1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "67f702a876673e0e0b6d68950b8c818924634bf025182eb483377ca960ca742e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.pkg.tar.zst",
        "size": 117302805,
        "sha256": "21b2760f4a588e7b34c843655407f9b322c32ca4a0f8b04a11b9c4a0c07cb8d1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fadbbe03175f75794706ef51cc413ae1aa76fd4c29bf95aa3225928df75c68d9"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.rpm",
        "size": 171070335,
        "sha256": "067570391fa6886234b2f755e67de1208597b53eac52deafaf181372b431638c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2df9fdd8de3f2edfeb1896b8867e2b1b35b544fe06f9a33463916af9dd060362"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64-nightly.tar.gz",
        "size": 122838008,
        "sha256": "19ee5c2dce26a5313e33316747b1d5eab6d4ae115c043133208444c0cdf11f96"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a33e29952c952673958704e9e0f508f27bbee801cd63bb643b00c960dad583b1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.AppImage",
        "size": 161622520,
        "sha256": "0d55f78d2a86083372ce403160062820ddab4b1745d3df9c6898dbd8f9e4e594"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e20270616812421d2566deab03b51464c873a434680cd08c64d018a185b3de23"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.AppImage.zsync",
        "size": 276551,
        "sha256": "80c58dbc37e0ca69f573344d00e0d6ae3259cc8a4b9388c9d82538ba11232330"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "790421d688bd4707d7aeaa34a229245d57a2531e3a84c7194510b2fa5e91cb71"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.deb",
        "size": 176969674,
        "sha256": "310f856dd83509c9c121450cc21348cd3ec0d5912a9e1b53fd8fdd478a98f42d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "214a986254c085deb48905ef35517de8260af29beb4e894716b6dce61c662572"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.flatpak",
        "size": 112666560,
        "sha256": "a9ee84f30407b017113fddfd0ae41ad15e251b710ff3c4b6ee84211296fef73d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "88dc4d3fe651f22cb9a549533e41236d9a495bf84ac7541b5c7293150d775e10"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1bfbe9188862ab14726fb66a041ab4be1b551ac7bb06968e667ad36b71446d3e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "a50768850a5ebb8cb342f54c936bc1b08a30a45a7880e48da776532a39a3bf95"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.pkg.tar.zst",
        "size": 121282572,
        "sha256": "972fa1be85e07fc1aef07f55b0843523286a29172761a93524df3591860b8165"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "87a65c36bb03d9c2cabc92a82992a7fcf2ea5080b71c57d5b8bac788aa8bac4c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.rpm",
        "size": 175976950,
        "sha256": "bf1619f75841531a5cd94646643174455d94fbe9adf08b60b92249a8eb5e9085"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e0ab4f9762f0a2b0ed1b578e26816404eb5e7c4f24373d388dfd095297386a5a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-macos-aarch64-nightly.zip",
        "size": 113316793,
        "sha256": "525ed1a439870a652d41b5f9defb0a03901eb0ca9a33509387f67d209847553e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e-windows-x86_64-nightly.zip",
        "size": 111180487,
        "sha256": "655dc23ab3580f5247fe4e627cf9bc8a7c11bcac6c3ec8341dbff987f8d3fd3c"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261212.48936993878.1.g15329e9a8802",
    "version": "0.21.0-nightly.20261212.48936993878.1.g15329e9a8802",
    "publishedAt": "2026-12-12T06:23:09Z",
    "reconciledAt": "2026-12-12T08:17:50.863Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "cea49fb614c4fbac0d42fc363a68821373e4e8b20d914fabb85267bfd9b8ee76"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "8d735d2a8192a2032d0e9527965374a039f85a41463e62c75fafb9af9cb5a998"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-aarch64.pkg",
        "size": 21454430,
        "sha256": "bd09bf4b5eccade1030c7e3b5fa7386c827e3c98520750fffae6970bc7fdaa37"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d8fd19463c3568f709818a0ea2b3e9aba59e93947f83e3f5913a31d6666b0ad2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-aarch64.tar.gz",
        "size": 29961791,
        "sha256": "b92b4498f692418966f54eabfe53f3686316593ed22695c9b25ee0f99376e9ca"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "49e11103ed1d221a41a1d31cab6488537a42aa9f98374ba60e612125e2a37ed6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-x86_64.pkg",
        "size": 22184832,
        "sha256": "b937ca165ff85ddc7fe45715c2bdcbe981f940dd722c19a1385837658fb7cc9e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f34b22911cea2c79143d6e516b27b0efe8b583b92fd9274e162f3015a84083ee"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-x86_64.tar.gz",
        "size": 31021241,
        "sha256": "4c038e2482f4faa13e6d3bb2fd0bbb03c70579a2dc8c7ffb0fd772734c0e2f07"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "136b6c572432e6102805ef24c4b7bdfd52e260dde314010b4725e081fbdc1054"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.AppImage",
        "size": 29465096,
        "sha256": "6998d0d1509acbcb7690b70dbd7df7e88cc0cae613b98439434d42ae6e8be2dc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5b39f0977b9f35a80436daeaf53ba006ce9583ddba604ec48aea5182dc881665"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.AppImage.zsync",
        "size": 101057,
        "sha256": "2bd845520c7d1c37dab2896fb7f95494a9b0c6e0ce2133a510fa9dd30aa8299f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "63686229f65d539d61c1f5c69e24d8a35c757f1e449f65c976ff7e4bf53b9a8e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.deb",
        "size": 32966622,
        "sha256": "b27e0c1fd1e97dae08379647e687850cf0e825eded46c9c7aa421db4609cc8d8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f9055585ee0b078d17610c19e74b392a52d6f42adde3dfd3e8b3fe7b2972bf50"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.flatpak",
        "size": 19153648,
        "sha256": "c49d61d94b9c7d619dc9803a2e8933baf12b7759fff33cea2c3ec777f9a62286"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "712501dfba3bca89fb24204d25f5ec015009cab61c8af0fce25a0d018ef0031a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4bcd5e215a6ae63737b88a31477657ee9df1f31079a6abbf131afbd26ca01900"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "7fcd1e8444eaef0270526bfaccb6c4f93023eb605bd2bb0d3652ccfe47245341"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.pkg.tar.zst",
        "size": 21221487,
        "sha256": "0fd68e71b4c4db2c8fdc48ce641088904809a7595e98d42c244f8f28624f1fef"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7012ce2783ed42fca8733f4c9895e5250ed215c024dbfbe71fff0baae45c5ae3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.rpm",
        "size": 32633790,
        "sha256": "b7e45a594c97a6ab55a7912d459f02190e0648a69b19c1490f6ea9119530c3ee"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ecad171a68d7bc8f54a14e56d25c149c0e175737e647f31ed06f49f4a5acb3c9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64-nightly.tar.gz",
        "size": 31228066,
        "sha256": "081913f7548db891efa10d735d5714fa2aaa8b2abbfccf1b74e23e5f888a99bf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c8598dd6bca916819b7d3454f9fe36e9126246c29ced2601e09208d3411a9719"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.AppImage",
        "size": 31582712,
        "sha256": "ad19fa5fb0b32b929e71dd95241a77f950d0660ae948b76f2d670edc3a2dc4f8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ad2f4e86a65c80ad7d0c2177ba8e28cc2253bb42393ba63d9b21b81901961ea1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.AppImage.zsync",
        "size": 108293,
        "sha256": "df24555ccbf97aad4a52570e2b72496f39d74adaff7210cdef16b1db3d189de9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6b1da75f993e4e711bd5594d3897e1a6b34a7363735b8e6ddc492f252a89d725"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.deb",
        "size": 34616972,
        "sha256": "5068d29780d37c49d831a3a5a76f2acedc98c1c47f2ee66cad60d542f74ea291"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c7924a0ae4c831c2e61e57dec3086e48bb17edd7f969ae2eb3383001606d7971"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.flatpak",
        "size": 21764120,
        "sha256": "68134812c9f54fd23d44e5ef2784405496f55ba93c7c4f1948390c5e4dc2d136"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1db3f686d08cd67a22ceb9639bcc191ebf5f6fac8ef0191df089cabf8c0f7bcb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f26eea66c3085d88cb7bbd9e8b61d6b357aab32209eab29b68d28eed3f2a2126"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "5f10aaae95ecdaad32b6ceaf873f7dd5eb6fc42652d419ae16124bb28e09ea14"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.pkg.tar.zst",
        "size": 21795152,
        "sha256": "f181092a99b4f1be9f04dcb72c34890674d4b7549477b1ad4f3264488099ac8f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "92ec2aa16e74d309745bf3fae6491e75c936c2fb80e37d00387000208c9712bc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.rpm",
        "size": 34368252,
        "sha256": "67267bdb8c26a662b04661c4a99c1ee050a63250c2218b6f8f08407b476c3d99"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5d80abe7f8222fb1a6a32513468a64711dea094008a6d331c64d3374fc49c4c9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-macos-aarch64-nightly.zip",
        "size": 25695000,
        "sha256": "13cb90e87d976e7c2ac493f5683f6545b36f9515e248677b29b668947a4bacc7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261212.48936993878.1.g15329e9a8802-windows-x86_64-nightly.zip",
        "size": 25254494,
        "sha256": "8313d80d81a9f09f0a6ad889e28dcf184efdd3d103deff38f3181bf1325a9644"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "version": "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "publishedAt": "2026-12-12T02:48:49Z",
    "reconciledAt": "2026-12-12T08:17:51.845Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-aarch64.pkg",
        "size": 65363282,
        "sha256": "ab4fbe6f653787d37fe7e62b69bf67209240e502f71096dd6d1309596d70aa79"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "9b0c97628c7b8fb5d820a954f483633ce335d535e2c3dd6c3ed5ade474f24984"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-aarch64.tar.gz",
        "size": 91886074,
        "sha256": "8bf9722256df6d93d55bf9a07f33c826edbd048688fbd11227ff49b882697c4d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4d9e15838884b8cf940918ae6b1cfc370efd94daba49f4046f2c1bf901aea583"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-x86_64.pkg",
        "size": 67042494,
        "sha256": "557ca82681e6908cc395957da49fafcd4ae91dee886e264f31d840d277481c89"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b3d2ff615669aeeb1c2ca524b9a142480a3384a9600225039de1200951d6e6b6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-x86_64.tar.gz",
        "size": 95483618,
        "sha256": "9665ef45ebaab9a2d4594e1ccb4d4607591545f5ece3b7767fb4d5a9aff49211"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e7f7e1148ebc3f9a83bf191fffea5057c89024f34b6824d5717ee442b1afbfcb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.AppImage",
        "size": 122771976,
        "sha256": "6d2e8a497777692971802efdf3e538411bb75aae6c378a0aa18872b7964f5cc1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "be985121dcc933060604edd380da3ef1311129cd15d6ecbdf570a348b28bca3c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.AppImage.zsync",
        "size": 210158,
        "sha256": "ba278d7a5a81a7e49e8141bcfd46d0cb386dac97269288dd842859ff305e00bf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d63044672130eaaebe1755b50b2f53b20771ad13e83f821ca80beefcdcf2cf61"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.deb",
        "size": 134956140,
        "sha256": "0909a2e030f5ef417474cf8b6e6b9eca627e862a2f314af699c9cf61cc852ba0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "73e5bdb1afa4b042f5af870ed247c09b41cfb235156ae45590dd7ff384ec6ee9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.flatpak",
        "size": 85055960,
        "sha256": "ae36b832cedae2a37ac35e5475853ca6232602136b196b4d62316037abe02f0e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2f170188560a6e3a98d8ed6c6ac8c0903ec6b028ee9ed9727dfe0b32c4191c9b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a5bbdee7c79c79caf24d3ed3da942131b1d6a2133eb431f74dabfc41e0ea58bb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "1ba39d4e084b6a1184bf7a7b4b225f8d3c98405d9fece7e32086ae9e36963278"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.pkg.tar.zst",
        "size": 94140307,
        "sha256": "fa993245b8e5bad755dc357a84732f04bdaeb0bdec9444ddecaebb8e23034aeb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "af238c2844e97fd6d35ecc55973bee1fe61c4e345a41650c9c8e52a215c9bd36"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.rpm",
        "size": 134179686,
        "sha256": "8c46ce1be2b81f2d8517a681f57675b60ca692f7fe83b106cd80f126372a2a67"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "caed13925e6b48dd39b5484f26299a1b0aa2adc97e7443a75a683306e2c07443"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64-nightly.tar.gz",
        "size": 94883878,
        "sha256": "e946a5d3fee617e7c83f5b3a4dc910e11f5fe17d744248bfa6c5dbfb5f99b47d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d141e25882931f90b4c9df5805752b168068aa3715abb6a994998854dcffd6c6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.AppImage",
        "size": 127244792,
        "sha256": "61c910caf290c12b9950beeee12778675c5f6f5878d8b52e9bbc1b1d19afac4f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "31d8444d4d22f214ec7d13321335102a31056cf9bed34defed8124c963f14415"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.AppImage.zsync",
        "size": 217800,
        "sha256": "5f9440289ddfeeef8888bdebe313f463d269adc1c255c6b0a5915beed219f2cd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c1cce9ad6290b784b93b7055e68e5d0cd6efdfaa9670cee81fb3186e17324e38"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.deb",
        "size": 139279790,
        "sha256": "a84a8b72fb23910e8fce3fff868a5ce0ecfd728ad7e52ff99b802e1dc4a736ea"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "14c7c10f4d04fa47101acc3bdaeef1896e423281942fda2845db30258972f0b2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.flatpak",
        "size": 90023264,
        "sha256": "068ffd32d6e46e9ef35790689a80c85cb4661b49efc7d895a818d9d9678efb28"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ebfecfd321ea5c0d0228851993f66ed6ca166999e5695312139a682ea6d3e444"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3260c6ad2b40953377f2cb0a43a0f36aa178901f9787dbb3baae21feddb7534f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "c1636ff4ce5dc949ed257330724620d5067d9c90550c3c1ff9d37a206d5cffb7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.pkg.tar.zst",
        "size": 96997335,
        "sha256": "3187120658841f4ebe1b623201604c35b59fe766fd747984912d831e79ce6303"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b16d81ab15f5a9d4cf6837fc269dd863f557edfa5267f0960467b249b20e387e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.rpm",
        "size": 138662117,
        "sha256": "bc2ccae3b1309a76730c1d6d2a76181f96ac8dc19ada39d0070aef0acb7b2f41"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "20467972f90b39496542387a1e30f1f9818ffcfb2029396c08508e3a4c1742f4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-macos-aarch64-nightly.zip",
        "size": 86024167,
        "sha256": "f7997188bda7aa78337860883172550c75522aab0b486ae166e70735450b6a11"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261212.48910772078.1.g720c81d951b5-windows-x86_64-nightly.zip",
        "size": 85848972,
        "sha256": "159dbf8cdab7eb12c046a55850e3bf7e533f2441d547d8d2d4cecd9dbf046e6e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "8b25c6434fc17d8ec541c91540869d3c1d9e771593a850fd96f5371eec465efc"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "fdc53d84da75d2de16e1eadca95ef9e267386399b45c71f49a40bd0f62c8e014"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5",
    "version": "0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5",
    "publishedAt": "2026-12-12T01:58:39Z",
    "reconciledAt": "2026-12-12T08:17:52.976Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-aarch64.pkg",
        "size": 43164060,
        "sha256": "a70c403eb60bac3cd8c88a60e0089e6b7df9db26ebd2703ee62e5385bf0bb9ea"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a3bb3480a2bd80a38face332b80391510c7db49f118ab97a8bad1c9052d22093"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-aarch64.tar.gz",
        "size": 58163525,
        "sha256": "1a67fdf938cbd8b18d966026c8700a1f13ac90ef3d1bae951daf7b56f2807212"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "536b55113dd1475bf720837fa791031f9c4e17a4862a3845a18be2083a03a60f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-x86_64.pkg",
        "size": 47966234,
        "sha256": "b6f0c5fdfe6f2904d6f764d62d4b2a68179fd0cb550c12182dc310efb684f018"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "552a465744f771f8dbbda73bacd5a24b2d1cccee93c0319efdb12254cccfd09a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-x86_64.tar.gz",
        "size": 64704771,
        "sha256": "b2af9497c705fdc5c98a982b9a6149570257e47a026d03061d93b65af182d6cb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "cedb9b6a7dbf871b24b5576dee011cc1db16c18e969f42d016349e9eecf5a769"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.AppImage",
        "size": 86780424,
        "sha256": "4a098571e6efde838263979720656867a239709b348b08ab623dd63f22f10ed3"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8bd92b37968cba80fcfaf1721bb64f85af184de2a647c70352479db91a68d393"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.AppImage.zsync",
        "size": 296955,
        "sha256": "198e85432bc1a88520ce5685df771a55c80e9d4a3456fa62b602614ace25dabd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b9955adbce4bc15b3ddb646909f9089734e145deb939ea13945d9966c5fe9d8f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.deb",
        "size": 95566258,
        "sha256": "425058de7804ef39784d44d5ac8ec0778bcb9261bb8382cf60ec9b493af125a0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "88065d6e0b234294c3bce66a2b7aa13ba20ed6b968daa9339ddf41ff2316438a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.flatpak",
        "size": 61728040,
        "sha256": "beb0652bdc91f2f5cd399027fcc9678adb64cae84242eef11ee4e3a22f7bffcf"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "75eea1583e1e1e7029176d1231573c76f742f746931ba863bb4d45a8c1f4c4a0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4eb726863cc35527fd893ed4ce4de237a4db6b8ca6d9c607f0a06c0974c5091a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "0ef17fd54da3fe8389137192f7d105c9c84827928ec368556145116f0a0ee5b5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.pkg.tar.zst",
        "size": 68755499,
        "sha256": "e7c55462bccdd32c766d17c27ec94dd5983e2b07bc9962c245dd69fcaadd39f0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bc6c08d05e661742d5f2a6fd886619e671303a2e0f4dbe12343e13daf911effb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.rpm",
        "size": 94759214,
        "sha256": "10c420579648a8e739d8015e0e39d5aecd6b91fb4f9879b87164c8619c027b1d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "06fd93ab7cda7aa9845d6156c4513f11573d636c47c0b73acf685c3b408e5643"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64-nightly.tar.gz",
        "size": 64592638,
        "sha256": "3bebe020b6428db7b7fad84ff61191c4e21c005edb11d68e7b3bf256296403b0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1d6b355f85db2fc8bbec31fdbb070851440ec7c80721a5cfb03f7bcfb8aeed7b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.AppImage",
        "size": 91040248,
        "sha256": "1f5a02eeff5830b5d24a2c3c9336e912a1dbec653d40661911785e6ad9f4479b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "04a257568306acabe02e8754d948b6bb02b329215e9dd0cbcf4e30c5c9ca1582"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.AppImage.zsync",
        "size": 311513,
        "sha256": "2ce68b681bb21ceed9b372de4c888fe8936e81f1740b191d7e5d9e25a05dc5ff"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8ed1c94cf49f0d0642eb08ae4d96593138bb1903798405b4ef65cae93141bd32"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.deb",
        "size": 98791450,
        "sha256": "96f5f3541b3ac15dd2864f92e6dc4068a44814a2d8becd0f69861d5994ee6126"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c2ca25fa2bc4ce61cd04df241bdd490d417a2ded1725aa217f5ffa36b95810cb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.flatpak",
        "size": 66959904,
        "sha256": "6f21b5c11e34095e8e79aca92a63a3cd335694b5223426c5dc1004c2bf57bfd5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "93e7abd841f19d33f219f1265f589a750f3b0e0724bd505af37ba3e70fcd87c9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "2e35a0e86740cd38a7d5e56c45e39434360e1c9097086a3d41e0e82b2b22682a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "0ab942559dac0156937249150daf21e86e7de6c18b7e5620958293a0b882ca5c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.pkg.tar.zst",
        "size": 71830285,
        "sha256": "ee4cb8e6f8d4828cf41102f7dde8d4e8922c7d08153af8b6a71a08127945c5ee"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8b5ed7731956c553cbb5ac1f8a0efdf7fcd4a6c1098aa26e4555718e8b45cb79"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.rpm",
        "size": 98173258,
        "sha256": "8b9760cf47c00b461264aa7df17b5a6d70e267ef24e1bff739b517ef18f87adb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "92fa77b1b0ae193fc584656d7cef02f593471a1157b89f77b8624d7bbf28dabc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-macos-aarch64-nightly.zip",
        "size": 57880235,
        "sha256": "aa27a5551442635a23d7a77d62aed46a11a22d2eb8073bf2a2580a479ac93369"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261212.48909035299.1.g47d9d01f98f5-windows-x86_64-nightly.zip",
        "size": 57674948,
        "sha256": "08e045ba0497dc74d09acdf4ce7baf994527612c9044906341eade4acd457cc5"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "89af227f09d5003a7e135a348db9b644d6980cf00d6bb47e915700c1e252eaa2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "8d445e64c958113a9fc0ffc7ef7805600b09815d786ca47406d7708a0e2c975a"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65",
    "version": "0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65",
    "publishedAt": "2026-12-12T04:43:41Z",
    "reconciledAt": "2026-12-12T08:17:54.750Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-aarch64.pkg",
        "size": 42803184,
        "sha256": "900f0e1794c75359fc5c013734558dd81136a8f407c92904ba622fd0706c74bc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a05db9b69f8f07fb5eefeff09831cf2e6d46185d6d29d68d6ed6688dadc373a4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-aarch64.tar.gz",
        "size": 57438433,
        "sha256": "d0f38610a634bc66009c0b943af4301b63f6ef2783b6e4698167cc964045301a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "d77a37ec83fe12187de141ce45676ba86b1d86e3e0e7dc97c9136c0cd922745a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-x86_64.pkg",
        "size": 43756884,
        "sha256": "1b57e053cb870efac425af4e954e3a9ec0a7dd29141a392243fa0484fa75634a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7c4d82c906a475e5ff5f8a23e7de60d371ae6441b3b3fe68fd0cc197b377ed6b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-x86_64.tar.gz",
        "size": 58518495,
        "sha256": "3f517f7618ab38814098bd30d3d856eac4d8209346de73e2bb29ff8b588ff3ff"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7cdb28290b501493aa3286b10eda2c03e52d1adf67221ea628bedc9adf7c5de1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.AppImage",
        "size": 59783688,
        "sha256": "a416c10dd5f726f811bd520fbd153913b598849f24f73bff578f5aca69923068"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0fb3c9ede015274bfdc3897c09761cf85c01b119bfbceba28bc86bdbcee02d77"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.AppImage.zsync",
        "size": 204683,
        "sha256": "c8a0f06432b0d81d9480f4a69f76d21c6bbcc90c109a53feea1a54104c897945"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ff9b78a4c994ea8895a3e73ed9165bedd2075b3347b94d62e4fb1b6b5e818b3d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.deb",
        "size": 65550336,
        "sha256": "f2c77ed17173734fa15d12eb82a7d58717e22610a5c2a9c92cbfebe0130830ed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4d65097d6f1300e2ebe6f5a272b3c3967465f250f906a7f5db4ffa69749098f8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.flatpak",
        "size": 43266888,
        "sha256": "483e5c30d0e0fe7a6398047dbb93292560a96bf5a31017c350ad708c47005a88"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "61a8e4bbb9d7c393771db979d29aa4725abf3c918405f18e4db049e3a7e5e4de"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e21da2ad23215c3aac1a153ad396eaf50540cc0c34c1c003dcb9c5772e3017b4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "bac12419e1f02c92d5d73f440fdf601f4ee181080b44bd9aeddf5ec0cabd5826"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.pkg.tar.zst",
        "size": 46084912,
        "sha256": "1da87de312b89bffecd016767821e9db4d3864658c771a50e885282c765dcc4f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c1b22cbf66fb6db90f70bb484da2967a82f947c00f90b0d5d067111b8cd517b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.rpm",
        "size": 65024183,
        "sha256": "ed7f3cb82b646e8bb0cf2f4d90ea4b89bcb40217b55d0868bfb7bdf2f0f04a80"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7dc367b9d3eabb380e0bdea0f11278508b76f07134733065aa03d65c742e1c3a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64-nightly.tar.gz",
        "size": 58616684,
        "sha256": "c59c5270d6eeb17bf503c9dd4592b8e13b6b1b5b47423a90858a09c59500c09b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7bc4d88d05047d3df92a2a2fceeb86d45a9495f98e812ace402ed57a5e286aa6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.AppImage",
        "size": 62347768,
        "sha256": "486ae7e6e82bde81a51c5ab3fa24e0669f89505242d3e25ecbbc0c734365ff74"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2598fa21a1fe030b447138ea4de6282307e08733a14c52bbe2003b55ff90fbb0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.AppImage.zsync",
        "size": 213445,
        "sha256": "6ddc377ce25e8b97f1f1622c3bc93dc17cb2a12e9eeb7701ef1c155df90e4c1b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "32bdbc22ce1fb97fbf5fa845ae2739940928fb79660d36c044698797566d6ff4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.deb",
        "size": 67430188,
        "sha256": "5dde026cf2167074a392204a2ecc63c138ad1958ea1a13ad33536fb37d50b535"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "cf19aac29d9bae8cca6b8faae749b18248fdddb80e1f61814e11347ae8432ede"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.flatpak",
        "size": 46527672,
        "sha256": "c1ecbc149aa03e96cbd2b35dfae5201bdfbdddf5a03b472e915746a21c730861"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cd3167ebae961265f9208b9c58c07d7b119f9bb16535022a8b6985d25d7d75fe"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ec384451bc15a1cdeba896fc31471d544eeb5fa6dd901033b5a95d92d59fb868"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "d6b40c5731f3a402c7e094f44668007b19e9b8f702b301cb81973d1980474eae"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.pkg.tar.zst",
        "size": 48056874,
        "sha256": "2c7539edfb67b8ff59c5335c8325c8cde1d9f616d71ce00711fb1e57d79a0670"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e0b863422dcc7a883768f9bb7f6a6124bf7f556ef1b81ee0bc06e72e1c51831a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.rpm",
        "size": 67033360,
        "sha256": "d343ff65b24fa971a433146e4030e96d1f6d5b275f6730f36af153623fa8deeb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c2b2178a2214a9b7fdccf6cfbc21606b9443df18eb1d6a811bbdc7efbe633c83"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-macos-aarch64-nightly.zip",
        "size": 53689555,
        "sha256": "5aeb32e93e38e29b00e1a6b531bd408f56d21d99ab978fa18086d099f82ad9c6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261212.48926191686.1.ga13d6261ae65-windows-x86_64-nightly.zip",
        "size": 53377848,
        "sha256": "a4854d0a1e9e44195c64b7e4a2497fd91ad62edf0490202b901d122413ed0b3a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "f9551ea670a053279c7ee690b11980f3861fa3a9d820a014af9d8a8d8e01db68"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "684a30ce166531cea367c98464fd4a5e1e4fd6b8a20370cc8da5d6a5c59ff39b"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde",
    "version": "0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde",
    "publishedAt": "2026-12-10T08:49:33Z",
    "reconciledAt": "2026-12-12T08:17:55.409Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-aarch64.pkg",
        "size": 47552070,
        "sha256": "0739aa9ebae872a639efc09a2d36b11f02276df15a836dddc19fc7e142bfbfbe"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "121e87a98b553b35cda4d315eb14308a9f034c48f54482a2353abb1a332e2d25"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-aarch64.tar.gz",
        "size": 59799573,
        "sha256": "c00f46f5ccc651f51cfa9f0afb7b5679480afa05d84f4c1fdf108911cd662875"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "06f56ecad031150a9b29f4b5ea8beb06955bd8e74cf645cf20746b9b65d3b0a2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-x86_64.pkg",
        "size": 48481030,
        "sha256": "d508a1f8579c0cb1a94255deb7ae796b78bf83241105373dd620662effffea00"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "88203dfafab50ee2a2e9ab1b7f79a52c4839186ee821016e4f1c5e474c1c6c58"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-x86_64.tar.gz",
        "size": 61032623,
        "sha256": "fb92167f663bf56bd6a0822dd5157c7aa998844d40ad67aef6df796207b5419b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6c232a8e635c9f2ec8eb6d00e026518823fb3b0b2a918a60f97ba9272b5a9ce3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.AppImage",
        "size": 67934728,
        "sha256": "d33f61d08f8cd02b8e079b04362721b82cf34a0c3af4222c91e711c53656f690"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a70ad3b5f5eabccf50aa2602975048a8b0f09e40c6d4488478d65fc016339143"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.AppImage.zsync",
        "size": 232551,
        "sha256": "498205c1c6758d008b19531ccf17f305940edb699d935e28a7f24874bbaeb4c9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4b8e90c6956f0e8c217197037bcf70cff4b6a66bf63b3860d16010ad2d122d3e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.deb",
        "size": 73717566,
        "sha256": "27fa55caf358ecbf94e4c8459244cbbfefc6824e28d723be78b4b1da7da8e2ad"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "482bb49ef1e9910bfc0c1171b93e54a17dbe60fb00eea10c01f1f14c8f3d9898"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.flatpak",
        "size": 50925664,
        "sha256": "18ec0c14e6604322345448b19e4d2a8f707efe11849436ce7f0a52a55c7a2233"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c8784a765998627705d2a897738b83d93c01fb50790957a0141865cc6333eed6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "18ab7dbd5d049a7c27e4611daeac643d5f188027ef967b923891b50f24858c0c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "6d26801203ca8fcf4d4892f7b1ec91cd4680087b148759f9156da54aa60fb8b0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.pkg.tar.zst",
        "size": 56368918,
        "sha256": "f06e570e5090fd690bbbce74f96e786b068cf3302d95b1bfcf2c9b1f5dffd303"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c93a2264f764bfee94d8826a42fc2e54b78d4ba16d05f40e7087350d37bfc449"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.rpm",
        "size": 73005395,
        "sha256": "265b4ef7740919f8626db0f36e6a3bee1fbb744d06564b09fadc26e34dc16708"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "91e93930bd1421a94e98a18f8a740b42c3ffd0078eff2e5f57836e0ccc0ac476"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64-nightly.tar.gz",
        "size": 59988807,
        "sha256": "0c1da97078d5801a97b9d7350de27d0330352fd3eda3a677e83f7035a5451715"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "caef44cc52531b809b2ed999f24154480f15caa4cc3b713f9f5f7ced2469978b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.AppImage",
        "size": 71137784,
        "sha256": "c880f1c42e8d26a2ffa7299ca29b559859304baa2714a383d41b434429c7d72f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c7f6e1bddeaee51992ad04c0d7a30776e3c80145f46feaef572edb78d9ff4c7e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.AppImage.zsync",
        "size": 243497,
        "sha256": "162a53b266d8f0eb84748be3192689a22e843df3f85f50064fd75cf7211a5d5b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fba3cb723130bbee95bfc14094ec27a9fa033242cd5fa6e7e8ac8543107576c0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.deb",
        "size": 76354574,
        "sha256": "fa64e2046a93d3c2b5b695808b2faa7b435901d148fad96fd5e533ca1dcff75c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8b9920115d9a09fc1f494a9376dadbc1651b69b218201e1560ef7b9ec7616852"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.flatpak",
        "size": 54826624,
        "sha256": "c3ab2add95049a5ed8a3390b789adcf3b61f0d1b812ec9d1f6b2625c7fffed93"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6c02ebc8f0b4c8b25cb21406ac628be47437562e51d6f5539e3f2986bc8f8afd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "0f85c966d639fffc0bfe1c8b729271309556dfa85a962a1382ef7fb9992ac3e4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "a8a0462e895b4fff184017676b1cb61ecf6fc43313100bd46951619d2ddcac80"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.pkg.tar.zst",
        "size": 58959177,
        "sha256": "b06245eebd0243ff3f3012c35efce046050e6f65112165e4d1933d15971553c3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "016606de1da96221f631edb86426b79f6ea83da1794d26ecd6b9df27ae3ae8f5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.rpm",
        "size": 75856595,
        "sha256": "b0ce5c6aa11ff5f566408400ffaa295659b4e1893b005324f251060f26fac1a3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a4239c2d002510be684debe046f6d9183ac770f6f01ded1ddce8901ae47a361e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-macos-aarch64-nightly.zip",
        "size": 55561527,
        "sha256": "44a319f23b22a582bfe20d3b93c83826834f8fe050c52b577c2c152a0195e62d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde-windows-x86_64-nightly.zip",
        "size": 57099062,
        "sha256": "078aec4300191684181400feba1784ec2060e6d294eee5ca099aaa96cbd36946"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16953,
        "sha256": "ba97c9e356668007fb24d318f980c869e0d9dc48dfbbb127067c9003144de197"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6383,
        "sha256": "9bbb944046c6a9b9379ddeac02467641b34464c322f19091f0cd9841e4d3b21e"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9",
    "version": "0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9",
    "publishedAt": "2026-12-11T10:17:23Z",
    "reconciledAt": "2026-12-12T08:17:55.752Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16732,
        "sha256": "e476d39c8357b3d65d6b90ec83e5827f4c3b43661ffa390ca7279a90b806ba35"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "0edd4a264ba3a46e2c0b930afa33aead469058f63087a05776e51293423ea6ba"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-aarch64.pkg",
        "size": 67974069,
        "sha256": "2f10203931dd51262a5c503b2c4c0567a536870ea737444f19bc0c4ea1c7ad3d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "96012ac8dcd6efb5e5a01a141dffaf6bac895500b9d8b1708611ae9bafd3bf9a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-aarch64.tar.gz",
        "size": 92151088,
        "sha256": "048146802037d76f4d7601119663d22627511e5a3a4a0af02b27fa4e774056e3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0f1dd0e85866ee08c55209600b902d2a1da22ae7bca932b0bfd03edd2c099953"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-x86_64.pkg",
        "size": 69861061,
        "sha256": "9bbb72f321f70d1d1eb011b8f3c85615f2296c787550e9f67ea37edc3eb1e850"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0004987984ebbdb19d46f1856bc4bf8b63ee687f1a3922382d426d88080e367d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-x86_64.tar.gz",
        "size": 94794251,
        "sha256": "dd33cbace115588b6e95be652c8fd1dad638fd5f45eeea9b3a34a338e6ffcd1b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "87ed58436b5a21cdd7318e4a8ceac282f157eb9b4a3303e2d78416b81da74a53"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.AppImage",
        "size": 135420424,
        "sha256": "0037952d3eab8368b5c131d0062d8f86acab65e4e043931710cec8e0889e8d98"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4f9567ef048cd5a2161996ef65a63cdd2ac2a3957120339c141fad6bb59d7ac7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.AppImage.zsync",
        "size": 231778,
        "sha256": "2928dbf02f625c63df7cf8b8d8baa75fa66a332e5f9b3a642812248810f3b487"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb75b7c493eef0f2ff60ac73eca09d4e617d6176da7e811854b6b60f53519ed2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.deb",
        "size": 148760066,
        "sha256": "6a6ecd4a5dec3634fce1d619e5fc93973d2b03c433f2d56477d12455ce49692f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0befbb8678061c0f44f54a43b9aee2b4992ef3d8a6ca49058ae7c4468cde700e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.flatpak",
        "size": 96833336,
        "sha256": "c9071e4daacde95e3c5a245d2465057d95082736dfe2dac836565f83b20fb9ba"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2852a8a46253084cbbf9f691097cde8dd6e10f01ce9eead49a8c4bcb0929054e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "4e556e353f016b44a20f276ca422e7882cdbb78eb26726e8778a33c678fc69f6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "1823d852f158471d5ae64d43f527fb7df50c80bd3b3a7644e2e13778f3d2c473"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.pkg.tar.zst",
        "size": 108597903,
        "sha256": "adbafb1088af7a964c7280170d10f9d5b2c63e2875d60f97f53480905c338ed7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b6cdaa5b53988a8198849cd300f4decf3c01ea211e8b74579a2ae51fb17a44c8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.rpm",
        "size": 147502369,
        "sha256": "05a4296bc4b7aae4f7111a0a2113a0ff87ba9953512783b5f8337b6cc979c0eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c6908d943d8a412b55d099481f2e17f9abad9c8373a8dc30544db3d8e4e5aec9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64-nightly.tar.gz",
        "size": 92426605,
        "sha256": "15f0c699ae680b3ba5218d06014c90d2d482a41e3bf2225376a3c7dddd9c34d7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1d0a2d00e0662a7e0572ca6d444427221fc226b756d78d6d43bd0d3e8c1f9455"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.AppImage",
        "size": 141863416,
        "sha256": "9af7b0607616310d88bfb97abd7c11919d8970b7a86d1c2d834738258c5d0c1a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e72faecb8c20bb815b84a33057ed9bbae8954c1a39ce340176baaa48930cb8d5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.AppImage.zsync",
        "size": 242787,
        "sha256": "2d3271c3cd18c94bf80fc28f64b9234057eb7d3a5e6c7cb71d2aff5227d1faec"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9da171e98210014ae904bd6e8821e00cb8cf08c370c9c1a62fd3720d15f083cd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.deb",
        "size": 153984610,
        "sha256": "c4148ac1d11330e3123f8b098482818016edc04433e7fc55cde4f4e52e9cb8a2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7939e9096198483839a8792c3e95c80c4070e19b6a448de8b1f8923eb4227a13"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.flatpak",
        "size": 104436936,
        "sha256": "d70ca5ecdbf66a44def424f5de77351b3e60493c123cab6d52509d2e8ffaad4a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "529d5810ce41a9c3827825c4f67626b0c3579a62296cb47757e0e1d12cc6e23d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ef826509c7b1a9f4274f6c53ea270a2ffaa8c98d42c40ff0093d19acc3432e4e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "250aea797f4897b69006524dee62f14466924c17ed2f2403af470f72c26f5166"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.pkg.tar.zst",
        "size": 113257324,
        "sha256": "ac7c998a7c042f677775a422f95a98ef736d5e7f455b7c67956223e23ad8204a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "763883c21e8a4fb922a59cc031173e0fb2a16efabd98903cb07cc24704505ffc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.rpm",
        "size": 153029346,
        "sha256": "b1496397969685b73e00d53fc9808be8cedacfc2d2de3a2e921c602205e779cf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "40c0dc4c6cf151d768851b3f0cb72a67f26f72eed4ba848750d42eb0c3d3f7e4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-macos-aarch64-nightly.zip",
        "size": 84288663,
        "sha256": "8e93a749b961fc15088a66082875ea4ab16cb0b98b8dfb9e98bc1c9a20d2602d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261211.48747231914.1.g5ff0d05bfcd9-windows-x86_64-nightly.zip",
        "size": 84973762,
        "sha256": "7cd3831c843fcd901359542bc019a41c5c7c1d81016972350cd43819d4e38be8"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea",
    "version": "0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea",
    "publishedAt": "2026-12-12T07:07:53Z",
    "reconciledAt": "2026-12-12T08:17:56.021Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-aarch64.pkg",
        "size": 28519701,
        "sha256": "f5566a7c15ecdc0e3c0f84d9b8c59f5d6779b95b73de5b2190b47f69d12c8e4f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "094a09ab2c6c0ac3cee5b290425e54a4b08283747dd025e2bdc56bc602aa3d21"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-aarch64.tar.gz",
        "size": 35034448,
        "sha256": "a016ea23ff0ed8e145cf8546810693abe84637683a1f43b70d5d891435896369"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "682649d294789955ee06ebe42ee7d1a82053bdd84e79033eada904890b891017"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-x86_64.pkg",
        "size": 28985707,
        "sha256": "7f985c2d46c50e6581eb044b6ec74ae9c77a30358f901a74752f961c606b74cd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0bc3b41c8c314fc9870339766e22c16075ed23a6996722d04a3232029fda59bb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-x86_64.tar.gz",
        "size": 35657967,
        "sha256": "f086dec4aa2f98ac0a42b8c043b790992e5caaffc53715e5f7023c522c74d871"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "44c75a5cda5db4384b2b011f5d5210f0d96129749eab5276e314057e6233d582"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.AppImage",
        "size": 34712072,
        "sha256": "960aa493335cdb675a974026a95f73d60e47e1d364ceea523f8a2a503a67cd00"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7bce596cc258a61d2dca4694808b5b236e3d8568ef7b1288193ddc688114da1e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.AppImage.zsync",
        "size": 118987,
        "sha256": "0987fda3fcdd045bca40540ff1f62403cbfafa5578c4c34683bddb3ad383ac6d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9e8128cdc0612e1ac60d297185db935a275cd456204206e691731a28d7106e78"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.deb",
        "size": 36801130,
        "sha256": "1d97bb9a5fbef1627eb102809b8a2c69c7f0f85fb22606f1b04f51158795b199"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f2bc7fdcf1f7a9b90652b3f95a51491a4c6e50bb90f5df9b41685ae6c7ae5e51"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.flatpak",
        "size": 26417192,
        "sha256": "10e61c4230f5f0e5ede39957ca6522d36f64ec34e159e874611afec32a2b8a8a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a45f2c8eac00266aff2cdf093bdf9f04e035fd6ca51ebf2c5f60e0e821d8c817"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1d484c53f3a87b371ec3a555b5dd358bd7cfdf81509fd9962d6b5161480cf46f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "86e0ef149ea4e8c02360585fd637bc9d1e17861547d1d8f2308984bd9df7fb7a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.pkg.tar.zst",
        "size": 29507700,
        "sha256": "0a88e060be951e596242068cd3a25f57e4ef41aa3b647d8f20b66215898af14f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e5ddcedf6a1ffbb99b790f398a15e887216c68e15e4197f106f2272c5fa83464"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.rpm",
        "size": 36503664,
        "sha256": "99b4332027f2092b3c4d340c49a58baf41824c9ecfecf00364e75377c47db72d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "26c9e9c3f9046d2a6e09bdce5d6f048c4703c69a960cf31ebabe243384c7a512"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64-nightly.tar.gz",
        "size": 34193847,
        "sha256": "dbf0fcb5b55c91460f80f696f4eb9b8819dc25391c1be61eeb988e234986cb6d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "65b65ffa27cdb1ae56759e02fb9f77c40a08009e0b756d8a3d46e7b422d2482f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.AppImage",
        "size": 35973624,
        "sha256": "ce96779ed8620f708c398141c0868431f215296dfcebeb9e0b6f5f6795c6aca1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0e36bd893890fbb2e938330c77e332c4e10e5e682da0b9d863c24d2f578f62a9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.AppImage.zsync",
        "size": 123297,
        "sha256": "19d6d90c0715d4e9af2c0065cc6c36a4700f13332ac000d9413e6ff2ed65c2d4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c78d8c9762365836d26774a65298a88c967b86edea591d15bec8fbb637703b49"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.deb",
        "size": 37821402,
        "sha256": "1a37b15e6b3fc49fa4ed97d3c800176d682b368ca58a1b2f0d6706525ac2f364"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "558277f07c29d9fe1a39f9e883de008648480fc190e7e6a121d143947fb31445"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.flatpak",
        "size": 28021496,
        "sha256": "4ac0923c5b746df5042bd3b58eee4fa55df9809d8ca95d124e81bb37ca40d2c0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3b44f6dab1e6f90274f5da02a760c259452bae25ab745776ca10fee244c80932"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "89865dbed458d3dc7301c3709652b00ff2a12bffd7f09048631262c5e174700f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "5d39bf7378dc1dd32e0410fb0e9050eedd32362a994f1bf3b67adde687d2e8dd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.pkg.tar.zst",
        "size": 28330540,
        "sha256": "07924aef6ccdeaf08a2e22b4da128fbf5b10f3b1b63c1e0ab438c28e85e8ed2a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "69701252198a2f3728f7427acdc27e42bf31cdc373520d4c8c3f0a9cbaa57113"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.rpm",
        "size": 37594348,
        "sha256": "48bb6cd71b046f6d269c116fe1b8416b5f1c7bf4dc7f703221372347a3d72535"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2bd1b9e0b1669c746a314a3b6e49f153ec4694cfa07cf23efbd68527a2638bd3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-macos-aarch64-nightly.zip",
        "size": 31728179,
        "sha256": "659670f80f60564031743fd56bc0a4df8f5f4ca854f4d5e1190be8f249daa65f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261212.48941924449.1.gecb7062f08ea-windows-x86_64-nightly.zip",
        "size": 31842040,
        "sha256": "0f787062db91370e16c2ebe57cacab053aab1b84ed1577d4259bb787472e54e9"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "b88976618d06a92e9e715c6ebde047d489e9b23ac525f1230bf5825cf0aa6437"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "3f807c19a4556872766a29a388a57c8da72b67c3203ca70e24519f3b5c41da3e"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.62.0", version: "0.62.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.62.0-nightly.20261212.210.1", version: "0.62.0-nightly.20261212.210.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.17.1", version: "0.17.1" } },
};
