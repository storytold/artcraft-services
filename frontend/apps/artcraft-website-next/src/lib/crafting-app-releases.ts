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
  effectcraft: { tag: "v0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2", version: "0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", version: "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc", version: "0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f", version: "0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc", version: "0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261211.48714754269.1.g38ff0a800251", version: "0.5.0-nightly.20261211.48714754269.1.g38ff0a800251", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e", version: "0.21.0-nightly.20261210.48492548675.1.gebefe3d4831e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8", version: "0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261210.48446054534.1.ga198beff6d15", version: "0.20.0-nightly.20261210.48446054534.1.ga198beff6d15", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261211.48685452966.1.g451f8477974a", version: "0.21.0-nightly.20261211.48685452966.1.g451f8477974a", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f", version: "0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde", version: "0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936", version: "0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261211.48729202124.1.g97ed422dda02", version: "0.1.1-nightly.20261211.48729202124.1.g97ed422dda02", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-11T09:16:31.755Z",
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
    "reconciledAt": "2026-12-11T09:16:33.265Z",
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
    "reconciledAt": "2026-12-11T09:16:34.656Z",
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
    "reconciledAt": "2026-12-11T09:16:35.858Z",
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
    "reconciledAt": "2026-12-11T09:16:37.488Z",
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
    "tag": "v0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2",
    "version": "0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2",
    "publishedAt": "2026-12-11T03:39:27Z",
    "reconciledAt": "2026-12-11T09:16:39.100Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-aarch64.pkg",
        "size": 43073576,
        "sha256": "485ded8db6720046391106e79444f4242a650833d0443cf81c40a1cc2165997b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6f0d69c64cd6dc729fe8f0e48ebce74d239185c6a8cf796c5630d5f316446a52"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-aarch64.tar.gz",
        "size": 61169558,
        "sha256": "8dfd7f6aec567c72f493ea41713f46e621c48677037d3b2bb81961afa9da76c8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "15eae683afcc253dcfbdf351252fbe719e28332ba58d0861e6a9d1f42de2d8c6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-x86_64.pkg",
        "size": 45017397,
        "sha256": "31f73b6c6c8c393a3d3473015222338cc89e275b76c8bb48fe2c17c4fa4e754f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7a66c0161546e7d410dd211db56df059920c7bedde7ac9a859b64c813a87868a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-x86_64.tar.gz",
        "size": 63833340,
        "sha256": "d4bd4a05271a03514b24da721899e3c307fd7c5f73acf5cb429ab5eba78b644c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "674f828b833c953a5e74fe63ffde21d53ffe105625cd7dd420db7d3706f510b7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.AppImage",
        "size": 90032648,
        "sha256": "6b8574229b4bbf9efbcb51ec06a81934dbfddb4ac3e7f98bd277bd087d1719c9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "81bcdc326e56a67b4b4883285541933197443508604905db19ef76677c74c6e9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.AppImage.zsync",
        "size": 308077,
        "sha256": "7da59d49497f4ca3aea5375394b8bb41961a95501489e07f5eb3ac84db2a6cf4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4aeff649437f019000d86f9df09d21d09e7279a009eee25b7b493199506fb34f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.deb",
        "size": 102982518,
        "sha256": "50cdaaf83af6aa00665168d42b1b4e6bf95fd46d4674c1172ecfe4b90f8ae831"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "859d605b64ae93360b32435409ab91d2d0f11e67d34219a99fdb43804dbd534e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.flatpak",
        "size": 59087528,
        "sha256": "0f1d6c1efcdc7132b2111a86b9bcba27cab4f94662cdd5b25ae03f94583996d3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fb1abb4108e33718825df01fc207f6389043290a410ca98bd659672a89691d1d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "19bb7b63fb03f246a82f172a5a85f8048dea07e216029c56a4a40de8a52fb3b8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "0e425924ba69dfabbc799f9a8ab9cef4b401a1c5cc746efa3e1ad47071092c29"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.pkg.tar.zst",
        "size": 68732235,
        "sha256": "9daa034e20f513afb43f0e96284a41a74339286ca9fae6232cf8d563c8138d82"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "11d9c539dec135ee1c2a5fddf7ae723f3240dada299130702df23f62dc691177"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.rpm",
        "size": 101887438,
        "sha256": "2b956dc0b7292aa3555f8f2ea5f55c4931744ff2a054d7150a6b05a17b4959b3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e8371a666d09580cf9530aa0fd2508f1936146303aa27826e9acd83369b452e1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64-nightly.tar.gz",
        "size": 57534290,
        "sha256": "0d4e3712fb7dbc3a6b4a344d7a01daed9c4326ddf07b63cbb45afb41f58079b4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a046915b2a276b897a8687977b11e5e53f7fe01a75fad9644371468b8876741d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.AppImage",
        "size": 96864760,
        "sha256": "2e9633a938fb5e0a6c82e2093b046b1d785840287dfbffdd3aa9331357843401"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7dd536cfe9f74056acf3e41654b97902021786e61cbccbf2d6fbf4431f8e6bc0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.AppImage.zsync",
        "size": 331427,
        "sha256": "e463dbaccba626b29016b8ac7390608a529e6ad9dd80d44928d99a652a2eb3f1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ddb9ea5cedd453d6bf36bc376bc3e75cc8e03ff3eba7a9bf291a06650356d191"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.deb",
        "size": 108082352,
        "sha256": "151b2d0dd889fac566095696e7e4bf199d811b2a2d9a95143fa1e950b2c43796"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c270065a805061842ad8a7c77f70f1653547261e3a6472fe5679aa962fec06de"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.flatpak",
        "size": 67439288,
        "sha256": "f0e2a1d369f42cbfee7277c4af4e089e82f04a592951a7aa4936a2ce9bdd2a72"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2631b18231e1ae1c02bb11aa1b6dcdddae485d4f62af52e6338a91a800deeeb7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "070181644b6b9b94bd7ad1fdd30acc8f8dfb7828e3cebeffdc8e2741c3caa397"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "9f65ce4eda056d947c5b1d754aeadcdb4607c78e18cbe461ea9cc20733d03a71"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.pkg.tar.zst",
        "size": 73308444,
        "sha256": "950eeb33cff96b993c3ec08ff80281c7bb3b09a519fc4b28268dd197877fb26a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "252ee3e2d15c79049f382a8103b85ceb75825234f62cbaeb501fbff930b71f36"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.rpm",
        "size": 107330255,
        "sha256": "b4d87675f0f116faae1af7f666107e1f187b3f80147321f3821a514f16aab533"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0f6e4f924ea90483aa9e1420377823b924c973932b73c861a24f1851e7257a9d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-macos-aarch64-nightly.zip",
        "size": 50160787,
        "sha256": "02befcdbdf29cdd63ccb9ab48fbb53fe5bc40bbe9b56c0e2adfa8243a960526f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261211.48694922363.1.g92b60146a0c2-windows-x86_64-nightly.zip",
        "size": 53551223,
        "sha256": "052adabb1f69177fc63a9b7a967ae536b58182415bee7bac24085e6310e734a8"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "c37561a9528d07a86842111b7ecf518587ca8ff4d624c091dd9048b4dcfb7222"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "d9497c321652d91304dfbbf68bef01bfa43ede218b0171ed7c74768d6677d847"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "version": "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "publishedAt": "2026-12-10T01:18:55Z",
    "reconciledAt": "2026-12-11T09:16:39.799Z",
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
    "tag": "v0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc",
    "version": "0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc",
    "publishedAt": "2026-12-10T03:17:47Z",
    "reconciledAt": "2026-12-11T09:16:41.217Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-aarch64.pkg",
        "size": 71169654,
        "sha256": "60931c32f54cb501dc37dd7a0536965dff42f2bc2ac1137ac79e38fe4a3db8b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "68be7bd9b1373d4f02d51a16ff34f27a5fbc54948c33123a5574820fc8e4cbdb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-aarch64.tar.gz",
        "size": 96573580,
        "sha256": "fba1b496cb65facd525f0daa41e8bbcf20c7c6df7918bc17f18fe5ce179fa71a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "79c315bd850795c1672c9489727d2d0f710b7656c98d36fc733af7c99fde3ed9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-x86_64.pkg",
        "size": 72586762,
        "sha256": "57ed47c1ba61ad984a2fa36914ab60b9f227f0d32f4590781a51050b9d174103"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "08db4c81c7c10686f22d3121f648675523bb5900822b10b276004f6f51380bfa"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-x86_64.tar.gz",
        "size": 99937234,
        "sha256": "ad9e6a748c59b26a49f1956defc776b9166912909ce5e6b2db1eb482b91edc90"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c34e1aeefabb8e3ae28b6a4f7a66c8035f9a63e8078dbf158ef6e85e93e99f2e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.AppImage",
        "size": 140265992,
        "sha256": "84a2cc2399eb33cb7450089528b375f4c9f839b31b776c8c902af8bc808fa6e2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "53f75637abe2ed9e51448787fd2929a88075acf760da2f6fca41f3f0d1ee2b76"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.AppImage.zsync",
        "size": 240059,
        "sha256": "655203cf2c01bdb9f379ce2757cece1577d1b59fce602e08c09c66f026a428a1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9c3358ba5bff7649ec88963c631e548288cf7422485e37f6fb4f24a9124d5d18"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.deb",
        "size": 153873306,
        "sha256": "aca5e4f89184512a9c1c4aa95ad6fa89ef3ecb96e2bf1b190fbe9d8ceacb2397"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "77cb63eaa3a1efc637ac25b6d48d8246cf98f4f773be7a7be5a105305b036df0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.flatpak",
        "size": 98712008,
        "sha256": "1054e71f8ae2caf019759ec18ba4f7ea33f2249c1c953d61dcbd5f33455d1c62"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7aaa3d0468de238a456179ddb24af959b9278571691db3d9df928c1542882827"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b12019dde0a97e65a80bf16ebc4d21b4e2a9319567ccc45d88fbf7e8089e6657"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "a13a68258121cd9d1c4c703ebccd93203599262f1a1d790419d114c3830b88ea"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.pkg.tar.zst",
        "size": 109706575,
        "sha256": "8f1da9fe435151f0a68ec8d225638837edf9456cf25ef90446cf132bb606f665"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "28aa8b1a81432c91be0b777b22033ca86d8a5d30629b463f859ba4d6b08aa6be"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.rpm",
        "size": 152802332,
        "sha256": "c8409b5325cc71c4d17e9e1ad4b2ae3514661cd0fac5671196bfbe4a22425db8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "207f99f5a1bf03a0f7199049501ff506e336283204dbe6f94e60acf3e11af31a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64-nightly.tar.gz",
        "size": 99813687,
        "sha256": "bcb936e3ea2b0353b0c29bd6c7ce1d0cd851b66d522dcfcd3f947c1203d38083"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "413a4b8612efd3cf8e34363cb8792492ad44a44e8c781572d90e1f7e1bf9b240"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.AppImage",
        "size": 146127352,
        "sha256": "0ae7c4de7129bbc30fb1ba9f1ab940b8c8b85e9669e4a1fe292009ed09bd6eee"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "51d64d510a55da46b4db875e1fbe9b4b34344947c12e40b56d1938d938e55af7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.AppImage.zsync",
        "size": 250074,
        "sha256": "64b7175090d3678b901a5267a7451f3ef3656daf52713cc902c308d5002cc70c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3f51d2b57e93628dcfc7e5d260da46614522d6d3968dd2eb0d538a22995c5350"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.deb",
        "size": 159005828,
        "sha256": "559f6d49f4ab29d91a042e359beb79b50d6dbd7521c6d86709dbcf401ec0720d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2e12b47fc394998b56589cfaf9de59c4f329c82e3afdd28c17433414242b21c6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.flatpak",
        "size": 105326960,
        "sha256": "08236fcc407c81d16bde9df6d5479c6e41683e98f2f30613add4f63986038ba2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0e55a04eb733be452bdd2214b0d682b0f1cbaef4dc957b5e4d7764ef4040bead"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "b19dbcc54f15dde28e385a1876b6f0709f0553be618b066da372f6bff6b45b2c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "c398beba123f5c3517609c3c36d3fdc31b4a77c1591945db97268c04d6751e94"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.pkg.tar.zst",
        "size": 113253108,
        "sha256": "1190cf8211e1fb4d8e38849422c10d2f527192045ca12e153fdd0245cca41885"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ab6a0075ebdd5872f4e4d2f46d24d02c87d19f5c453d1c2cfd8b5c5d5a467197"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.rpm",
        "size": 158116164,
        "sha256": "7080b037c36935b354044e3e7f898ac2aff6e7ec6c573061f2f76295a6adc25e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5f139e60d1b73997cbd759e1f3ac6c5420a6d286272be6821b53cc061a06ba41"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-macos-aarch64-nightly.zip",
        "size": 92743732,
        "sha256": "4c3f7f27a0677b44ea38d1b51ee6f057a9634bfd93cfe3d21736fd16b04a748b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261210.48450933249.1.g8e8663e577fc-windows-x86_64-nightly.zip",
        "size": 91504107,
        "sha256": "aa0c901186c3db8f47418a5997f17bfadc8455f88bb7cd512dbb29f1a0fbdb1e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16714,
        "sha256": "6ec7c3dfa69591e28fe1ef855a6ea4823077ffe5ab8429371bcd3312d95bd896"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "fe0007ed84263e2b8e96dafdfeba65f819faedde556481e0ad1aabd90846bebd"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f",
    "version": "0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f",
    "publishedAt": "2026-12-10T04:00:59Z",
    "reconciledAt": "2026-12-11T09:16:42.089Z",
    "assets": [
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-aarch64.pkg",
        "size": 58952784,
        "sha256": "6a3179cad31c9b61a7f12933c1b3099b097a91653b152e1de719dd508240d4f0"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ba29bdaa122754b3798694118c9acccaa02f968a22d93e040dc72c299775b4a9"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-aarch64.tar.gz",
        "size": 79429822,
        "sha256": "e31f817cc8b305a3cf3ec425660c508b1a9e854b018e0bbf098b30391ef38dc7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "95d66fc48bee8adcaf11d7773df091cf1e5279e75876c3e6ec85a116a590855e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-x86_64.pkg",
        "size": 61054138,
        "sha256": "c1cf6b9d4388656dd4a891e8ac60f7668dfa988d7fe751e665634467afe51f79"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "66ed503dc29bf166b0ff3826894c65e5112d94d4008733fbc7e555a99e126b6c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-x86_64.tar.gz",
        "size": 82123880,
        "sha256": "107dd885b5f2e0d25f8aee29be5662b5205c470cd174f3708227efb63eaae471"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "904a8a0953ba51f6658634021b3c3e64460ff72e08e35aac0dca076a9694a9e7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.AppImage",
        "size": 115644936,
        "sha256": "87627f82d6ef2ce7c72da654958378d276cbe4d77a51f0c4ec6038d060df96be"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c0f802fd94c27625d264fad7ae8274ba11d453287a8dcae8af0e905387d3c350"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.AppImage.zsync",
        "size": 197976,
        "sha256": "50ccf6f77087e985caadf4836a8f433553bf44bea52bab05309c252b160322f4"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2803233e524a83efc7abe95df8741142aac08e8b5eb3e61a798e3494e777a3fe"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.deb",
        "size": 127625704,
        "sha256": "38d5f60e35890d2915d85cad7a6967d1cc8af4940181280b6d059cc824e4077c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7bb3801001a6dc835d1ce0caae4d4b03780a5f014c1c9830b1c552980336906b"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.flatpak",
        "size": 48380808,
        "sha256": "511fe46141dac30606c6ec3d1bb5a6813732bafaec56f60dab522690a78ff8b3"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "89838f7de969c370f331299a7dfd28e9711394526196ec226e3468bb6fb37266"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c9da981a8817cedbc40995b04427d9aa2ba62d00bdbf0fe1d355ffe0d7b9ac5a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "9485b1835f3de70f8961bbab4daec95697c0c9bf83448684e3b17e5d36636635"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.pkg.tar.zst",
        "size": 93312532,
        "sha256": "0b8a3d86c499f438ba85f576ec0cdbcbe7502f56f4a61f49f526379fcdef2833"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0b0bdc23ce9036833d83a1b0f533d803065f43bf055c1a322b2a02e4c2fbfd8a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.rpm",
        "size": 126671048,
        "sha256": "6b934b0d079a4c92bf74dece9c5e008939a08da79c4d343b3f31f1253814bc6a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3b7036260c1a81761c33e34bdc3a88cdf17ccab3a9d274360acba2146a6279eb"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64-nightly.tar.gz",
        "size": 80245462,
        "sha256": "42ca8e3ee913e8c3ccbbe48d05a2abf76eb2661191cd49ccd8a0110751013765"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bd516a082f7ed3c990b2efe9dd361d06c558c36a9f627893e34ffb5f341fedd5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.AppImage",
        "size": 121563640,
        "sha256": "9604ebd1863c41176a50a1205c46640f234180ee2b0d129e5bd39761d85693bd"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "959486c8426143a9e0c0dcbf75101e47705e1b0b9ea8f03d889c835416d0fde4"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.AppImage.zsync",
        "size": 208089,
        "sha256": "381da847d5f39b726e4949426a8005a62d3654db1ccbf1e9cc6508de2472aa73"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d7e2130b5ce6e50cd6aee662639b9f170f0af375bccae8c88643c5b4bfb9cd56"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.deb",
        "size": 132418326,
        "sha256": "af1a5e372f103e7d9a163a96a945cafc72e596c98bf3af3f9ae0b524f8fb6f6e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "aae27ae578a24d99955459f666cb756ce732bcb193096072461a89926a01b9eb"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.flatpak",
        "size": 52640864,
        "sha256": "f416bf3ebadf0a883750298aaab8f12b8adf27a6522f440789bca1c6fcbc91c2"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "b5dc61073baec92daaf5c445fa803977c53e17a79e4b36f04f2f909715880239"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d47890778434967b00e2467384b28ca8795fc5ef754b15d74145cc7c4fa2a655"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "83e2fb59e7d1a6298a730d480c3043b2b4e6dd0ff91c66e4dfb83db14db121fe"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.pkg.tar.zst",
        "size": 97590219,
        "sha256": "06357c11cb5d558dfa5c498c21e25bfe59683759d58f96cfd3af12091e23276e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9cb304ebb25691cbf8f0c73a98892755955f796be0a60c06e2d93f2871d75cba"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.rpm",
        "size": 131707417,
        "sha256": "77b99c0c908a181753b95cb11ab170afb5eb9846ca72d3937c7f1340e65cf83f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac18a426554a93321f02f2b5f665ee85414ee0ad75ac88dff31ae7eec6e78ccf"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-macos-aarch64-nightly.zip",
        "size": 73473056,
        "sha256": "3343cb0a0e628e7ff9a1b6b7564edd95658b2813ecaeb44a84c8ccc790be0fb1"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261210.48458593591.1.gc54a0b446f2f-windows-x86_64-nightly.zip",
        "size": 74739460,
        "sha256": "a9687614cc044adae9c998d664ca86eb754687e49fce10e7c54560b20e1c9686"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16366,
        "sha256": "917a00838b6c318498fdea9e4b71f6f3386057579c4e6efa85285c9f00b884c8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "24c684473ea666d5ddf727d299af9aaf125f0bce4620585722e49d33bc029644"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc",
    "version": "0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc",
    "publishedAt": "2026-12-11T07:28:47Z",
    "reconciledAt": "2026-12-11T09:16:42.834Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16723,
        "sha256": "475091795719b46a47b3c4911e2a81616d3aaa25d1e69ca7b6c03c499b12a7e6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "e1b4b0d7b80ebc5840951149c6d95fedda619b3b54cbbe65c504d55847eaf090"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-aarch64.pkg",
        "size": 46499469,
        "sha256": "16082d91e2626b37aebb900428e618bb5c73c80601227b41a0871175e8a9ed8e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a2e5dab02cc146d2ebfaa5df3b7bd1b48d6a82bbfc8425f7ac59793508e11378"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-aarch64.tar.gz",
        "size": 60611704,
        "sha256": "b1fd18aaf073ffefb3b20fe7e2e274fed9ee0729271c9ab2c8db1b651248a97a"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "7deeaf66f69c2fce0da79dca0c6b2d8cbbd472cbd786765ed0790bb6090d4df8"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-x86_64.pkg",
        "size": 47698522,
        "sha256": "6611a5954bfcf9cad12b7a75ee83aa8c03deb2a7d48238231de505cb403cc1be"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "56dbcc4792a4a8b736b8f5850336a7e37b94fe8261185ab935e21bbf33056ffd"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-x86_64.tar.gz",
        "size": 62280846,
        "sha256": "a0a4a4624e2c1eb6969f4233456f1e1f9a9e451ceb823223cca6d779c8c42f7c"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f83b53c89c7f64b6815e67f0130b248689418f1ffb9fd4b9958349bb4c78f675"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.AppImage",
        "size": 51522056,
        "sha256": "f1cef3fe8a7f7bad33780fdf127358722af5f3fd42f6fab29bbe988fd22fcd2f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "624ed95c1e2af137e43cdd98c95a77709295736af4e4264f1a89f302e1a90df2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.AppImage.zsync",
        "size": 176449,
        "sha256": "706ddfc95980191a762101c168d2e3023d10565d8e3e8dc03b26e17598bf8388"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "97baed7f5353e6aa483ac49ae47d9ead4947daec581025895e56a00559d6a437"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.deb",
        "size": 55994314,
        "sha256": "d0d22de68bd82e44c83fde5fc7288ac27ac7180775918cd45e2112d5a082029e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "aa9a7a0877ebf513c56346e30cd700ad00e40fd45b27ca24d6c610f5df637d62"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.flatpak",
        "size": 36690928,
        "sha256": "d2599b7fcea5a4e68bf4c8cf81b958522f0463ac1804c6ca60d780590802ba03"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "316dbeaf9f0fd96963054c407ab4295b548b62493596e0d583163ba3e123da70"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7028489769b45dc191d3704ce63dd4199bc8b7c36a2ff6aac05d6d94db494ae2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "4418b6559ec9af70d99c1e25cb8a30686db94a0cac7ea08cde41af0e853e0b97"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.pkg.tar.zst",
        "size": 41601279,
        "sha256": "6acef036adf1dc0f28fb529087d02c0ed3afb5d8573f1676b670e16fd3a75110"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9f04fd9f73d8f6470e627ace610d64b7d50d6dd2d058c4be2c8de4f361aa544f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.rpm",
        "size": 55474498,
        "sha256": "8b83d643cea9951f12040be630a6d8718e9679333e15f96bda289bca0bfa75e0"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "4c94148833bb88a1392eb61e17e748a4e6bd034e28c514dff339685fc8bf4766"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64-nightly.tar.gz",
        "size": 58754623,
        "sha256": "bea4312872b72fb9d5871c1ecf8533f6ed6b37a952d1c025a389404649c13fb3"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6ae701df9ec6bc53aeae3155b56b0c0bfabed486b814b30d5fc1225f1a4b8ada"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.AppImage",
        "size": 53615096,
        "sha256": "8e3deb345253eae56900203ec1eab06057194ba91a184dfd50bdfaa9f108fe09"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "971936d85051ad6311ad2a0c4255eb05f490f17615768053634ba61bdba26c88"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.AppImage.zsync",
        "size": 183601,
        "sha256": "0493ca5010f37823c653e7b741e0bdc5cdb9f432f7d58b17ca220fc93134f56a"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f1c3669fc00cb6bf52f5b05149f0f96097bb01a1c3d8d5ab0197f5d693ca5eb7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.deb",
        "size": 57488824,
        "sha256": "58021c3389bf341f713b6cdc7eb5259b40d91d550980a7fa11c674280287c131"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "afb71393210d53ff1a2ff3e40b9b7314d6be11918c56282f02e55bf32a65793e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.flatpak",
        "size": 39480712,
        "sha256": "abb83fbb2885899954bb93dac27472a5372ea42aa815f5724ac6eec6e390b578"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ad1bcc166612c1d10aea5dbdd5121c98a3949fe9882a84bf618fdb341283217b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "66604258cbd1806230e483e2f513923cb01862f1ec99fdc992e7e07abfe83624"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "a6c89441649a17e58e5423d855326226fb14a3185e0c21492c99c20e5da57a2b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.pkg.tar.zst",
        "size": 42931186,
        "sha256": "bf1b330da0f47640f5bd2c2bb4209932f14a3d92f2f58d2438eba5b99347a10a"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "66fd0d0129884192be5906e05e007b74edc07d8e8a40401e2d21ab382cd2dbef"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.rpm",
        "size": 57094934,
        "sha256": "d653e3c8d03909aff1bfd65ea674a04cf1bfb1d413cfdc4da51c3bcdc8d04965"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "46aab779cad0af2f53cbd9ce9b8532769818b92def55b5402a97751fd435f007"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-macos-aarch64-nightly.zip",
        "size": 53106273,
        "sha256": "746c6e61050c4c701f412f85071eee45d84037a987d5c3604bc81e880b631aba"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261211.48725974332.1.gbd8a710986dc-windows-x86_64-nightly.zip",
        "size": 55760936,
        "sha256": "c62cc932a7099a84cf183c1205b822a0c6fca70d2d0c616c6878e723e0019ce4"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261211.48714754269.1.g38ff0a800251",
    "version": "0.5.0-nightly.20261211.48714754269.1.g38ff0a800251",
    "publishedAt": "2026-12-11T05:43:30Z",
    "reconciledAt": "2026-12-11T09:16:43.628Z",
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
    "reconciledAt": "2026-12-11T09:16:45.164Z",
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
    "tag": "v0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8",
    "version": "0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8",
    "publishedAt": "2026-12-11T06:31:16Z",
    "reconciledAt": "2026-12-11T09:16:46.151Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "25dd4824020ad771a100f44bd1f6d8a462da67c8b6dab4ff27f560b5fcb1ca8a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "89d7be168a1430fb3c993518bb96d84dbcd08f4ba2c02af9c441c6e3c4720c3a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-aarch64.pkg",
        "size": 21329978,
        "sha256": "c2bd4bbb30dc49e3146460fee84fd9487caefd3c5199547d7de4c0673bce5888"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "549a8521829cab49de7574f6d1a39d44b6806e8c91f2761c28bf15b510608446"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-aarch64.tar.gz",
        "size": 29796679,
        "sha256": "9471d704da53b78c239119e0e2433dd0669c051d1b9496090cb175c9c46d6bcc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f4e76276d601e114d6526c25cf2d324014ca03159cd4af571bdd09f9fbaa0c34"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-x86_64.pkg",
        "size": 22064665,
        "sha256": "264226162e82096025f3e87e6b4c2287eabeb74dd8e70179bdc5300cd18ec5c7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b93db9c13464f24deb39a0192a1286b72915abe0a5c338743bc1ba277fec2ef8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-x86_64.tar.gz",
        "size": 30844700,
        "sha256": "8af323cbb2e4a46f975e34f343472abd299eddf61017a5ec9e5870b334e6a004"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3a63231fae67e27d9e4da21f31f5e700fe36f72a517592476357da5fe1a00e2c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.AppImage",
        "size": 29260296,
        "sha256": "e67eac42ecddbc48e058712d48a9646b1094ec5858338d0cf8d7e7f5ad35e258"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "35347fc3c9d616ac6dd97b86dbe239884019e821a54a3e01b653f19bb1c76c5e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.AppImage.zsync",
        "size": 100357,
        "sha256": "44e1005f23bbff33b65ceb7d770b908d54ed518de9bf70e9d3d34ae9f179c0e0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "15fcdb07988a148164954fa46148b8617a896742098a20dff84585bd77860934"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.deb",
        "size": 32745694,
        "sha256": "088d2c9e41a3fe88941d80e6d6dcb4ae6a75031cff6e70addcf953a286b1d7d6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d7a150c750c4de6aabe6a92f3e57c711554ca3fd49a62647ae21a4bd6f54c915"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.flatpak",
        "size": 19040360,
        "sha256": "cde047e4b764bf2132b0b42f76715b32074a4d2afddd900dbea3970428faeb3b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5b47bd9a6395e56be697ea6f32ca2f231552b4ce125b10c88b33b739631c4764"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "902c3bda9bef2208160a2e381619fe225e4c53ab3b0ef819f50bde332eb88148"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "d05baf13d5e47f68f37b5446fa244315beb9f4d394d28b55db7c762d9b44c0e6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.pkg.tar.zst",
        "size": 21085115,
        "sha256": "da8c475dbfad0ba9f4efdeee6e6d14970d93ca59a06c058ce310f94f2b85df87"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9ee8032d08013b468563567698320f2aa6539e5c95150c962e3ff273755be3a2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.rpm",
        "size": 32412824,
        "sha256": "a8575b55a77ea805d2363dcfde73841df083faf7b00c8f5f28a4b84272df6bfd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "44275e729b7268644d5c82dafcac60a61f150d47552092a977f293b4c60e666d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64-nightly.tar.gz",
        "size": 31067648,
        "sha256": "9fd0d8e1ae2eeaa947f5a2b8212aef6388eb31678e585fd950bb6315f3fba4dc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "617bd75257031e92f1bdb8eb73956fe99a20a27019a2307f710a0afc6d67df28"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.AppImage",
        "size": 31377912,
        "sha256": "d05b4e6c04709bf1a82e71033d6dcbd745e969c0ec27067d98348f2b03136585"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e9b6fb436648efc46ff11fa81d1bbfe3efda7bd1253b1f8e375c39c24144d44d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.AppImage.zsync",
        "size": 107593,
        "sha256": "ae4f6978d688fb128756d6f48ffdf75a3ffc4a9aca283c0b22bedc2587eeea1e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c79b184f695906a660c02ee28b0163a1942061f0f05d13d50e932b091f272210"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.deb",
        "size": 34370794,
        "sha256": "d004e240bbad3b21e4a89fe3c0e6eb4915f7be15de75dd1c79da0f92b1754cb5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4463b365cbf31b7330e221af617f531eeab424f82f2e7a27452b634021a30c27"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.flatpak",
        "size": 21606752,
        "sha256": "b68e5a74e05eb73482ddecfdeb1fb0abe0af66795ed8d5207f509319b848059d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fc1fa8e8a293d64ed45d6e50234428196c204bc4a90ebaf40cf920987a04d124"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "479b2269e9d9d0ff61c1ebbb2cabc150632e83a9f96602dde4e9ccbf9dfc8e5e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "3e709f0c09c636ac6307ba91ad1dca5ed9f7a561eff8558e8a14e225c2f38d70"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.pkg.tar.zst",
        "size": 21659536,
        "sha256": "39b6927518555c1c4dd9df0ebd2d47f9bd7b0a8647b01790226f3485a47c78d7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "495e324e55674a8ab78e72a83c38e945bce2ff1ea42a5ebf09fe47a7a1ee43fd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.rpm",
        "size": 34130629,
        "sha256": "abc59dc26ba153da719ccf6958ca710c20fe3e1e6e95bd4749641f7a5f0cbd11"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "faae8535d63c11ac7a2882c71c0622501e01be551d579adbb7b6d126afdc0ffb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-macos-aarch64-nightly.zip",
        "size": 25582222,
        "sha256": "b165cfa7c49f25348f47a8ff24134d7df488a32a2aeda90757cfde2f8b18aecc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261211.48721963318.1.g3d5944aa7cd8-windows-x86_64-nightly.zip",
        "size": 25041509,
        "sha256": "42eac1c2c8651509bdbf0246c98b331601ab0d375bfd08eb1c9c8d0036eefd02"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261210.48446054534.1.ga198beff6d15",
    "version": "0.20.0-nightly.20261210.48446054534.1.ga198beff6d15",
    "publishedAt": "2026-12-10T02:42:03Z",
    "reconciledAt": "2026-12-11T09:16:47.513Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-aarch64.pkg",
        "size": 65323067,
        "sha256": "89fa63a002e3e7c277e31cbf4b92d7114d7bf109003eba898b463ee023bc1b8b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f248e054a9d59d07d2114e1b3849b4840a528ff4c3f9e4d90e74de17f2cce04f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-aarch64.tar.gz",
        "size": 91880589,
        "sha256": "caa9795946494257ec7dc9ca8b30a34b3c5910e81b05e679ebb38762064d6eb6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "98f50b629f5fdd2e295935e17494901bafb5e09e7540d3ab5ead7a84a46a3e1c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-x86_64.pkg",
        "size": 67056915,
        "sha256": "1a2fd99a26b3d541f6792786a26da1f1e4dba03f4aa4fe81ff68e361c9b8093e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "bbabafdbbd3e0350d4ba531408a8b2246513dc8b3c294dd3a3d41bb06c8c0497"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-x86_64.tar.gz",
        "size": 95496413,
        "sha256": "c7755fdd33d5297e7158cbd994384f0ffc18160bcd914905d507696cc167ae25"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9124046d6c3e35e2cde3174d0a00af55601f6c33f3bd9cdebf78e06062a8e4c5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.AppImage",
        "size": 122776072,
        "sha256": "42a8d89743badbc6298f7a1cdf225d2156cd3cef5517f728cbef482937948e44"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d14dbcbd0919c2e16aa4dfd0f5ce8685821d7c0f0dcc8a2968ea0e3efd3ab3f1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.AppImage.zsync",
        "size": 210165,
        "sha256": "7654d841a318e81b786b75c5d9a53020c167ba63eda0150a4978dcca17757958"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "86be9fbc5cda7508bef0ad58cd67825e5319b9a8f9714a316242d9597d9c54a3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.deb",
        "size": 134956444,
        "sha256": "fab54a92b91304ddedc0b03d3b16e49d0bfb53ea664a01723bcf0dffe1ff678d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8f3dd46cb1813383ec6c90b700418f59072510c09eb426de0722dca374c0796b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.flatpak",
        "size": 85057224,
        "sha256": "d259f86c31dfafe459d224194fb06c6f719e1251863e1a7cbf91890718378cc1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "77b5b9515112f1fc12028827fd6dfa828a05f89ddc97cd98efe7a3b5a4b41615"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "786954c767fd90bb736b0f2b9985071b3c4d6029136de3714699268d45683488"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "4ff37ec92d064b7a87e5f50446e9aaa2ab5ff11386128e0c4f431a78ed34b969"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.pkg.tar.zst",
        "size": 94158029,
        "sha256": "dfc569a233416c13de825395c406f6f201cf8deb18e82bc3435e75fce38fc6ec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "38b7e35d5e39074abdfd305f655343222d8d6a789d03a658489d0984af9370a5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.rpm",
        "size": 134174458,
        "sha256": "c8e19bd16fa0bef9ef3c9b526f29c35ae412aa768d17f05ce6a5b516da31cb4c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f0bdc27e0aa78ab273888e5ca23f242d81fd340baf38d26d55f07dd921c5bf78"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64-nightly.tar.gz",
        "size": 94934996,
        "sha256": "c9e00881ff9b0d7978d5295edd7aee131337a02ebd23f905fb66c6bae05dcd78"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ccf70f98707e079c61094e268e4cad06fb33770d93650286cfac1799dcbbe381"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.AppImage",
        "size": 127269368,
        "sha256": "be3438ef06b3afff1be0fd976a5b37bfbdb7dc517b6896a55fef1bfef79573ed"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7aadb39c5da29fbcde628ff979d304cb136d77fde3debc42f44b8d5fa52e01f2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.AppImage.zsync",
        "size": 217842,
        "sha256": "d2e4e685ab916cf9575c8df7584d3c5b5a370bb061b1f6178a6454059f3fc70e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ed89b54d3e301ef2656f6bfeabdc1e950064001c53f37e12b582db03c1e5ad09"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.deb",
        "size": 139294912,
        "sha256": "fa5cd965f1fa2db3c7779350c98f72548a8a70330868f345dfb89fc1c266ea45"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "959a1c0508ab0919f7f921b2a9d9bb52fae1acdea3d6c5d8f31d747d0e2d418e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.flatpak",
        "size": 90044136,
        "sha256": "ce4c41c6a3b008ba665756516fffe77173fb7c705ed11e654fd27441c96c17d9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "051d46da508942c5812705cb35829fefa0b588187d9675ee770e13f3ab4c6f24"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "c4197c90a5ff2edd1d635e9158d4dddfcc2ad6e0cebf425cc922547ddc141b40"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "c42f6f03721ed808e62f79d755a83acea285dc28362875c215a1e82927e11148"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.pkg.tar.zst",
        "size": 97003558,
        "sha256": "4ff54df7d3341e9df9325ad1503f66afe062343bb99f422a896221022799e4c4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "65a9606e66be431476210e2b2c0a47e1aa5bba4ce3b6bb2246c1b70e0b658dfd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.rpm",
        "size": 138680043,
        "sha256": "a43ba791399d12b6394f69d93aff51d2d39e6ae50f401a0ba78ce4284d61f5d2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "12c59c59ae4c99a2c6ff1f7f62cf6c3f43ba78e10f677f2b73917394c1c26652"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-macos-aarch64-nightly.zip",
        "size": 86000271,
        "sha256": "9ca81b8d265fa6aed02a24a265a9e62af78e2498a683e38a5011c567d6d9c8ef"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261210.48446054534.1.ga198beff6d15-windows-x86_64-nightly.zip",
        "size": 85842102,
        "sha256": "ebdf6ee60af602db0b5653e3f03fc35bcd2afeda79a752f04be53232a745f7c3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "ab197071108cff1abfcc9496a6beffb2db420e2af07230697630d49cfd1593d9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "465901e391cb85997341bff5a792e80c42742fb4755d256adc158e803471545a"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261211.48685452966.1.g451f8477974a",
    "version": "0.21.0-nightly.20261211.48685452966.1.g451f8477974a",
    "publishedAt": "2026-12-11T02:05:56Z",
    "reconciledAt": "2026-12-11T09:16:48.934Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-aarch64.pkg",
        "size": 42816872,
        "sha256": "4062733d01365f2ea06f111f00387fccbadd0ac70051b8d85b37d3ac243f7a2e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2fb5c9b71b31003dd0aebdc729abd0ce17e8d4e52f375bbdf45955c46b4b0540"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-aarch64.tar.gz",
        "size": 56881243,
        "sha256": "f6945c76373152875cbc5761c18af25034db915559622366d1b7986f3d272cd9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b396c72f65492f720660fba28bc83810b289da0b1ab631b0891ad68996be4f6e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-x86_64.pkg",
        "size": 47511918,
        "sha256": "b1ed654953ca36485f491c3738f7c5c76f40dff961737dd525db8b1dec3fa345"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "9717bd456a9cd1b57e42d980e2ea9eb31c9cb333216b89d3dc0fc8ce1a98f4db"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-x86_64.tar.gz",
        "size": 63318785,
        "sha256": "eb0fbb6587391354c6b8902378a99d492e6550e977957179bdb19ae72ce96461"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "fe7f68f3815cfe58753bc974b23dc1af0d5913b3c3171b142619f01320594239"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.AppImage",
        "size": 85846536,
        "sha256": "992adc362c4d85ef794e4c8c1a882fad97c918dbd77f234e00674ca1c074376d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "18f6567e096d930a2883cf2c9e101ab25d3db86b9e6c7edcdcf858298dff1f0b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.AppImage.zsync",
        "size": 293763,
        "sha256": "68c3e443db370bfcb624ce1c627d9936a3773dc39936ab8bcbc114a9f1dbbb63"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9867bec12c8c5b04e4b1ea7a76c551c41cd9c54ca9bd4db9549c87ba867855d9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.deb",
        "size": 94441792,
        "sha256": "070ebba11cb61745d3c5b9acb962e53151ed7b1b41219fd0f69c815aabcf1525"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0ab247c55546bb260274739c50474bcd73545a456599349701cd9e19b6c68e28"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.flatpak",
        "size": 61562424,
        "sha256": "894c2bf7a8368899695a5d3b0116c815c2d969ae481b095f50726b741e16b1d4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ab42d9f667637167a613f4e168d7a5b9e86f2b329d2929e15d830a548e266d2a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "62ae06425cb08d1158ae03b60dc9f4562e06db889984752d929a9f3db2d70b4d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "3583b57206fab33bfeb6369889a4664c6414e98cc1c0cb2fbd71eace0a89f20f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.pkg.tar.zst",
        "size": 68476070,
        "sha256": "1d13b1b6df2a9488b053a0e7cea0abda8db4a0d8bf13d18284a0a21708d9efcd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7607530b26dfeb6ddfdf9e84c28f7a977fc8bf2e8bb412d6c51867c5c97dbfe1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.rpm",
        "size": 93648511,
        "sha256": "58b7663008915ea4abc20c61b218badb485261c31d3bcbf7e515f68f71f31ed9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e4c034e263e93a6f4c89f6b151121f37c11b9b721cd6af264b07c78fc7119b14"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64-nightly.tar.gz",
        "size": 63424150,
        "sha256": "b748400c14ffcb8184a28d5818c73f907739c770f5d2be36a383372dd4c2372c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "93bc7e4331feef3b841fd9e53bc7dbfe9449c82a97b68ffc5a813261c660536f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.AppImage",
        "size": 90024440,
        "sha256": "cfcb75dcf0921e2938e996b47e3b94e4a792e2d74687824ea273fdc30bee6b46"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "45c219488ac2ff2905002d205d29d7b458601e52b9694214623bcdeed7479475"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.AppImage.zsync",
        "size": 308041,
        "sha256": "0312668fa357c11cf9ba038008804ba28b0fcf627ba56e885269d89e3ccc6cdd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1d12523d91b2e88adec373c8eb33d31b61504489a502d51d51bafc28e54a7e1e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.deb",
        "size": 97636778,
        "sha256": "52d04d4b8dfe69bcddc85a26b82e2971d579cb1e371c3aedda61ed58ae91aabd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "27c0956e055711ff1121f4b93fffce458060f2a9e30b28b2f8fcbd731970cb5b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.flatpak",
        "size": 66752440,
        "sha256": "ed45555b60c7ccfe2a2ce0e6ade243ef403e2e49ec5b19ee1961e3c534ff2d46"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "59b4633cb34706c0d48c494b11badb374394ecb338743f00e48892f719a5e941"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "800224b2e0b11fa7cfd3e587d284d245efbbe2de721ca93cbd148983b50c284b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "351bfdf246e2dd0fcf0a52db5b003058ed9c68b1fea247c594a9b0a44552bea9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.pkg.tar.zst",
        "size": 71530415,
        "sha256": "ad35c1eb3a0f1d84e1f1783a65dd620b1fc28a00af9246e93a1014237072f952"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7a92aab3b5cfa59da60a1b1d6fc62b0351be9ade1be339a7d1e3af779bdd2ba3"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.rpm",
        "size": 97033551,
        "sha256": "1ed43be3c617e1dff894ec99fc725e65f67dedfff3c2bae30d60b3a2bb852b79"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "33d7c8a3503b637780b0f7c59b9fed304687e9338ef35a114953a59c057616fa"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-macos-aarch64-nightly.zip",
        "size": 56753991,
        "sha256": "5935bc4e88e22fbb9c875e4271ad7a9c62dbc6d873431fbbd6c164d947ebb4c5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261211.48685452966.1.g451f8477974a-windows-x86_64-nightly.zip",
        "size": 56713907,
        "sha256": "255d25492a0bf0d6b705425c353efd6e0c55e98c6a3a214ecc86892a50d8f2f5"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "72dc8e07fdb4104ac4c99a2f941b5667aa8f01055e9da822d3976f6c64751177"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "fd5979cb49593e3378e6eb5eeb449c3662d910136ef903fd7c5cc01ac035ef99"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f",
    "version": "0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f",
    "publishedAt": "2026-12-11T04:45:35Z",
    "reconciledAt": "2026-12-11T09:16:50.341Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-aarch64.pkg",
        "size": 42799384,
        "sha256": "1a413b47eabefa689fc28d611c2c4ec0f91d4294d6df1edad41aa176f2b968c9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "9cb3a62917e7471755b2c9419429e8581a341a846b92328c2c8c5a017fdf1c48"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-aarch64.tar.gz",
        "size": 57424957,
        "sha256": "e70dd2ac32e9227ec525f4b72b8cb93740433600ec3195f61e09f8893fd0241d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "820be6fcfdd1fa86abaa197850254db74e4fd7ce6b6f27d4d1517da41ea125fc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-x86_64.pkg",
        "size": 43729320,
        "sha256": "8ed35997eae855c4de2078de706fdb98516dd57814d3a7afffb23dea107457ea"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "59144154867b2ba6b288aea0e36c71c946d333213786ba0216c2fe2afc059d8b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-x86_64.tar.gz",
        "size": 58520076,
        "sha256": "cf95da7f990ddde27f0d2cb2206e0abc482fad5c4f587db35b7b62e0ebe98f7b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e9ba68fa5a2b35b84662789e70fffdb01daf27b36d7b5c26af49d2833fac75ec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.AppImage",
        "size": 59800072,
        "sha256": "df425c20646e2334fc2b1ee11b137cc65f9484b7207555dddce4eaf444036b2c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "282963dbc33a166ff6bcc8b496168518dcd21d1757f9ff3c3c4eb371cd27491e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.AppImage.zsync",
        "size": 204739,
        "sha256": "3f5dddff89beaf25db95eee7b8068bafa894102d07b5ede70f368783939b0646"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7193dba8a73b4af665d7168ae53942638b0c4c935da859d5ee6227e25a7b2140"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.deb",
        "size": 65538804,
        "sha256": "5ac8cb631fd6c5e8c01d2bfc1ad107dc0d4d398a378802b8f604caf3787e73b4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "575dc638780e76ab5ce62e47c6de1e61c99b15f6d6e12fe3a08ebca5dc92923a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.flatpak",
        "size": 43260552,
        "sha256": "ddb3fe87cc66563704750429ca7ad4847c97a05b45298d529c91525ce92caceb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "becb374fe4260799e6ee0c5c73e060e2813c250c96c50d8dcc5704807221ab20"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "628090b8cdeaedaff74f94fb08469339f65e812301d158e7fd8949f8eb114ada"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "d108810fc4940d53c31e0d68adcdcfcadf879fef135d383310713965b47a4d08"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.pkg.tar.zst",
        "size": 46079916,
        "sha256": "e49e24fc771906f637909ed2cbaaa7e4f69361bd4d890d4519dd13a1f02fbfea"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7ef7486ab6e1c31f7251027029f0afaed695f2f5164042e84c0593843c9bb9d0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.rpm",
        "size": 65023288,
        "sha256": "5e076ba4dbc40484a57629f7ff958d1287894c01d2d81f9804b9bc2aa0d4f7e3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c91518b0f9156b3b2b7c29e2fcb489b22f2d3f6b75ca5adaebf546295cb6d3ff"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64-nightly.tar.gz",
        "size": 58621397,
        "sha256": "6d8b4d2e22b27c06ff9059e6d8ee1aab47ee5dd896fc6f4eaf688555fa4f7a9c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3d29e4af5721f6b238428a28fb162fac67b683ac4a0950912d10c5bd41653280"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.AppImage",
        "size": 62315000,
        "sha256": "8571040e541ac295b72549c23adff701d19ecce07fd202e6ab8315c2bc43bcd8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a4c38c153a983160c6c7bd1c68bfccffaf17c13438f07eef9adfbc1594994a1e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.AppImage.zsync",
        "size": 213333,
        "sha256": "e682677b4fe7887147971f663a42f89103c02aa35135a2476cf89e3b5b4ff237"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2d00e4f4331c739eadb2cac58fc4bd60d95c86354c7b7fd3cd48ddbd0662b720"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.deb",
        "size": 67430994,
        "sha256": "e391334ff0b82c157fab0b8e5b69f0032b2744a0b0d223a82c5b03763c5836c9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4c0fc59035c1cbf261ca35bcd30683fa13a00dba9621dea4ba30a0dca1b34f8f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.flatpak",
        "size": 46188128,
        "sha256": "cdecb9d86e10280a643b8069d133bb102c60f36ea0f1f6af50186fdbf6c82d2f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2b4dab9ec974fc15ec000aef4d4e80e4b2054db885ff58eb43ec88343169b9be"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "be7a8cbcbdf33bdfb132ecc9193d947967318e0b8ae762544ebea196a4b43e90"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "5057bc114a5bbc768d3f61108f45bba187b66ee44b71d00ef603c998f6b0ce45"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.pkg.tar.zst",
        "size": 48058134,
        "sha256": "7a470de3636f73c380571714170970b0d37358e92bce365fdc800593354f11a3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e083fa070cd231dc46ae66486cc4d23ab530df628e318d46ca619f3fa007104c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.rpm",
        "size": 67034701,
        "sha256": "247718ed76e291cd55bf7705fa596a7b15b149d8beeb9ebee375868d2dcc2c1c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "26e4f3ae87a2582567252c4b77bca568633204d11a09da8c3516ed257892f2f9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-macos-aarch64-nightly.zip",
        "size": 53687331,
        "sha256": "8bf2563dc6f0fad29f76f879a3e6fd2c5b3334d18e3f307d9932115765b1ea85"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261211.48707393111.1.g2acbe102f47f-windows-x86_64-nightly.zip",
        "size": 53372142,
        "sha256": "a76ce4a62bd5cb9107b12f984dc28b141bc03ca279418f2e1c2b4fd9f3580ee4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "75cc1f9bba5b60638660b421bc8d06ae1d20189b3de6f468fa1fd4873ee39e69"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "b94f0c86a8b25680b4913d6309c92c0ba66026ef200528942c30c3bd574f9b93"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde",
    "version": "0.7.0-nightly.20261210.48497353607.1.gc4412fce8bde",
    "publishedAt": "2026-12-10T08:49:33Z",
    "reconciledAt": "2026-12-11T09:16:51.188Z",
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
    "tag": "v0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936",
    "version": "0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936",
    "publishedAt": "2026-12-10T10:11:37Z",
    "reconciledAt": "2026-12-11T09:16:51.585Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16732,
        "sha256": "75de5b35a6cd451f282f43eecef86e8e18f24d0149d5a7bbbcab831b95ca0189"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "b90d49097d56a37aa39421aafed024c90645e89893e70588c1d5c4d63b18b325"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-aarch64.pkg",
        "size": 67895675,
        "sha256": "232a6c72caca5e671bfcc86fbb8936e1c713aa479fd8a30eeddfdb83e7451b19"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7feb76fcf147aee4699dc2ec081ceadabda4361f9dffb01679a2ee65549b44f5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-aarch64.tar.gz",
        "size": 92154550,
        "sha256": "3aabfef15adaa61880c2280e128f1bdb7a6ad9f035635353198b61858eb169eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "176ef75d5d741072dab7ac4938b1e15758560370b225000f40a789e1fd13e74d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-x86_64.pkg",
        "size": 69840374,
        "sha256": "0799f47bf7a0422c85a761f0cc89ce6c1ce2a3c28397407164d314dfb58103b1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7999881ceb6136daddb9cfe9426bdf3b08aed5e5e6d4b54ebe79824605057d7e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-x86_64.tar.gz",
        "size": 94819675,
        "sha256": "9169ec1452f6dbeeaea4d76a8cb1d8e994c06a0dc800afe3ba30ae1bb9103de1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "08f5245f8f77723e09b7d7a493cf3dde14e9efb8c47c065aae4ee6867a308800"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.AppImage",
        "size": 135342600,
        "sha256": "27f93f1ac2d9dbf85074527bc51e224bba450a9194920318ce5907452e899a28"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "baa710a4e4494d0645a897b2072fe67d3b020cad4b1a93228cce8d99294f66ad"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.AppImage.zsync",
        "size": 231645,
        "sha256": "a9ad2e72893d80fe14b378dfc2d90bb3cd2ab682cbf79d1f415a3a13f5ac5eac"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ca7a1e76592a9b4ca52eb140774e05f19f157774a8874132f6e63e895f4d903d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.deb",
        "size": 148620812,
        "sha256": "9416f9823e32cc4b9a1ecf46a79f669b0d03f5e71c61c36892e7f7767320ae1d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8755a92d3e1e51fd978ba0a39ed52b20e9fc0bba3ec37de087e3c30d1ed5396f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.flatpak",
        "size": 96760664,
        "sha256": "97c0fe3604d31b9619a21c7cb6a012c01bdeaeb97bffb24a19aaf3f3511fcb22"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "61590ab283e0d3987b38b17e8ceadaf3e3cee71fc845c7bf9780f6f746a455e4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6ea1458bdbacb9e4eaa3c2ef97b21d65b929c37772c734cf972e800ac1df00f7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "071adc823dd9aa21053adc0ba7d2fd48ac001432b7c1a0f9361008dfe4368f39"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.pkg.tar.zst",
        "size": 108524472,
        "sha256": "6ab892ff91cb05c1819e4c7a035a0b587768b26984f18ca9b4fa3d33ad848895"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cf37c19bbbab96bc3ccd0a0d9f6ffe9fbd436cbbe9fc35c139c1e52f7a270b34"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.rpm",
        "size": 147370220,
        "sha256": "bebc7408ffcf4dc8ad962482119a303771cc3ca941300206a43569e02381ce70"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "77f9e8eabfd05588a8e4d79994e9282ae081b72af35e489c53fa58ea8610efb9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64-nightly.tar.gz",
        "size": 92431306,
        "sha256": "728e8aa65331db51a12e05faabe6da6e42c94d3da16ed38add33b50a2237f887"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e577407bd87026b18a6cfc9880bec39a268077454ec49bb589b427f17514c012"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.AppImage",
        "size": 141974008,
        "sha256": "f8638f06e4124f9dd9d39559246141e58ce3dacb3fe8db21925d2e071effa5ad"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "bd374ea5fdaf268ee6c54d5b4cdecc33d2236ddcf4c53fad78d525cc1f98edf4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.AppImage.zsync",
        "size": 242976,
        "sha256": "50f4dc2508b8cbf4362031b45d26438bcf615e2c0df34a4bd52ce66d81e72736"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7db1b33a3e23d060c2f5e89a3070bdeac26c8cefcd55d6d1b6264d5fb3e85830"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.deb",
        "size": 153957116,
        "sha256": "fccda83b69bda38d9ee2c962cad24d70548931d480702321d552965f711d68d8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3f6b6ac434469db2add98a2504e362659dec70a2121717b372f421b8ac9acd11"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.flatpak",
        "size": 104429112,
        "sha256": "7445e056e89788ad54f55e25e47812c08e19b9099b36529c9f65e9fdee7050fe"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "197a514b11ad14a071353c758494f3354823ececbe106333ebe3ca974c136b61"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8a452e61e1d1e8afa3bedc0cce7a4188fe1f0672056a29728dc847500bff8a0c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "3f33e0cc5ddb7ce5a316b0d119e54e71a44f56aa760252096d18c309bfcbd69b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.pkg.tar.zst",
        "size": 113239712,
        "sha256": "b9bd1945816123477dbc602c6c62536ffa1f987b2f7a77bf581ec8ec422755d0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "eb4eb993affe20270ee7432dbdbf4694b22aa91d9f46fc0f2da6e26c05d3a552"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.rpm",
        "size": 152997252,
        "sha256": "51e4d8f9f2a8a771f37edcac5a45f9eb8abd009912372cc3fbc274af936039ea"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "134fcdb9027f1f0c410a331de5b8c7ef96d68cc09e4c9d372bd1002f91c10f5d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-macos-aarch64-nightly.zip",
        "size": 84287094,
        "sha256": "8730400c05ebd88b685c6cc130330fa6a2cd4ec0f8c6968b9b2e91f6dffdcd23"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261210.48507504262.1.g5954e6aa4936-windows-x86_64-nightly.zip",
        "size": 84961461,
        "sha256": "0f0a46d69d50bfa64d1dbde9228fd5d345f612aec2f5584f77b62dff76cece9d"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261211.48729202124.1.g97ed422dda02",
    "version": "0.1.1-nightly.20261211.48729202124.1.g97ed422dda02",
    "publishedAt": "2026-12-11T07:11:03Z",
    "reconciledAt": "2026-12-11T09:16:51.953Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-aarch64.pkg",
        "size": 28518791,
        "sha256": "83614850285c8a8735985d7d2f765218786c5fac9fa63024e80a271bd73beac5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "19c99ad21fcc46901714648c78bebedb5e110ff33d9ffdfb1fad58ef330adb2f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-aarch64.tar.gz",
        "size": 35036827,
        "sha256": "9780c9820583e07aed456141624710e8ffa39388863a2df5ade6b7a7c24edf54"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "07295a11e7920511a6a6e4f5141e4cda5313cc797a8dda27b846e1735dd8bab2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-x86_64.pkg",
        "size": 28987302,
        "sha256": "4c591780144dae6baac548e588135d890073c33a2b810de84605b3ed0fcd347b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "90f564981d67f54a67cd6dd66fb5818313e1504940f58c6276cec5697d57e48f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-x86_64.tar.gz",
        "size": 35657657,
        "sha256": "25bf32f108364554b086ec93f54cc77145ff9fbb7b88c0fcff1d58c2f572b2f3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3acd24eaacddc49eaaaa39eb8622c3a1f85e6224829e599308bb3560b9041ef8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.AppImage",
        "size": 34716168,
        "sha256": "50917b2522b333302494e6dab3e4481b83d5488e53af9c8b5dc700c6e2d9e45f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "82204d1e8e80593361f23c8962f9b886dca39c3c2743b46f1aebee8da3b85407"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.AppImage.zsync",
        "size": 119001,
        "sha256": "70862aeebc98cff29b9a58e6744b8972306a5764600ecc9038ee31ac185a2d84"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "524f8b8dd5273253c1c76988ce5890745e55cbeedb746c420da1304175c3dcc5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.deb",
        "size": 36800974,
        "sha256": "29e4a989d28d3feac45a84525f53dfe00c834b60a281126eb1008808c73d752c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a75e2cdf8b96346d219a428ebe9e609788a778201160e70824256cc9cef130ed"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.flatpak",
        "size": 26419848,
        "sha256": "3ca387e8183eaac3c99ae5892a4b92e3cfbedb22951befde893d52d28ea2d050"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ef9643ffefb3284c9c6e29ebeb59f41262b7c77ed0ef44b1e5d4df4bcb330a07"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e05070be1813884eb44cfcb566d6721c28d8b1da4e431faac819babddfb88138"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "2ed1699cee415ae1197cabcbc221dd07485ca70950ccaa852387b2b68015006e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.pkg.tar.zst",
        "size": 29510287,
        "sha256": "5c71c3fc79d082e734f2520d6a157d4c70eec7a0f2d8f677295810a1eff87037"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4457c8bd45050d8e7d26d71c15a99dea89de419248211a52f8cb875bd581a350"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.rpm",
        "size": 36503909,
        "sha256": "22a9b15716a290e6e4092f053456fc333d3d2f3d6994552e7fabe0421d876a9e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "240eeeb0b4a2ffba78de2670d9bb9e9137075c7214f50a0e737fcc1a20d31878"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64-nightly.tar.gz",
        "size": 34193418,
        "sha256": "98e9fba7c8b50d21cc307346bbde085b9162dc1aed15c64d338f9b289e978e4b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9e4b211ecd1e26e8e2afa291cf4e02f826e11562b72ac17cde1d33f5701c67a4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.AppImage",
        "size": 35977720,
        "sha256": "3d7bcfd920547d82c48bdddc922a9513a8fbd6b25f0de057af50a99dad73c72e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6a49d18f56ddd86d090b5d0ab1bf7e46bb7bc36e4bcb5a070a8b763731066530"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.AppImage.zsync",
        "size": 123311,
        "sha256": "72e70cfa5fec0fed331d49c3e118053396c6364bda98af245179deea81528ca1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "481fde3a04e0967367539245e020649240714529a2fe4d2fdecd91607fd1f99f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.deb",
        "size": 37821070,
        "sha256": "c67b854238babcd070a06fe6e52cd44ace6e82fdfccc2d3274b6afb233f18c44"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f12d177404e807f612aa85c3b7250ec73e9938d223ceb4898070ac6fa9195658"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.flatpak",
        "size": 28020848,
        "sha256": "07c8572213ee8406ef2aed270eb0a1c2f52419e1507bb34fc4564c2cd4d65a9e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "add900bef2c26e7d1d81763caf70803402b5af0f07f25b67de9a57ea9fb33814"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f250c201a65e26a598fd3ed391c78f95bf3b60dd6493c06cc63a82e756c3e494"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "7f08d1d4d6be7e0c8c28a37f2759033f1818b46ad62caa1e970d26f3ac4760cd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.pkg.tar.zst",
        "size": 28335243,
        "sha256": "7f9e682009e4d48d6e5478297301d1b8ada7bb02bf073a57e5785ef254f26b05"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "32cbe38b476e663df00bc7db629943857e5e39d60f723c595588f831a63fa6aa"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.rpm",
        "size": 37593889,
        "sha256": "b3f1e56e70ca9048466f1976dde82170447fda36bcc8461aa98803179fae48c4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "027d4277221102a934e64249ac944867866c9c2fbdf7a3f407b5d0145c462365"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-macos-aarch64-nightly.zip",
        "size": 31728065,
        "sha256": "d9a0de7d1c9323726bf98b310e727a1b103a14d53d2266fcb6096296908af4f6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261211.48729202124.1.g97ed422dda02-windows-x86_64-nightly.zip",
        "size": 31841743,
        "sha256": "bb285d6fd5bb3c0c23384906d39e7cc94c1be398679c8250505826870d5bcdcc"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "c193b7d1fe6d4df228ac41e322218fd9472499f52254ed3b891d23ae9da97ced"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "d53eddb4dfed9fc9760f1c79c60a5b3c5f1f469fe96e10488cea58e944379b01"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.61.0", version: "0.61.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.61.0-nightly.20261211.208.1", version: "0.61.0-nightly.20261211.208.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.17.1", version: "0.17.1" } },
};
