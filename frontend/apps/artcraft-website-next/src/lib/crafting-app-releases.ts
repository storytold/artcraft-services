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
  "0.21.0",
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
  lightcraft: craftRelease("0.23.0"),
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
  filmcraft: { tag: "v0.21.1-nightly.20261214.49203249390.1.ge94427b2837c", version: "0.21.1-nightly.20261214.49203249390.1.ge94427b2837c", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", version: "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", version: "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf", version: "0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", version: "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e", version: "0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", version: "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", version: "0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f", version: "0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f", version: "0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", version: "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261215.49433105014.1.g878e47f17826", version: "0.21.0-nightly.20261215.49433105014.1.g878e47f17826", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b", version: "0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261214.49237897745.1.g44e20e77260c", version: "0.7.0-nightly.20261214.49237897745.1.g44e20e77260c", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261212.48953542615.1.gde655a65dd66", version: "0.1.0-nightly.20261212.48953542615.1.gde655a65dd66", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261214.49229209906.1.g85dd66a75516", version: "0.1.1-nightly.20261214.49229209906.1.g85dd66a75516", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-15T02:20:48.483Z",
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
    "reconciledAt": "2026-12-15T02:20:49.929Z",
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
    "tag": "v0.21.1-nightly.20261214.49203249390.1.ge94427b2837c",
    "version": "0.21.1-nightly.20261214.49203249390.1.ge94427b2837c",
    "publishedAt": "2026-12-14T05:07:24Z",
    "reconciledAt": "2026-12-15T02:20:51.186Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-aarch64.pkg",
        "size": 80402476,
        "sha256": "4e03589b8d63fd61411daea6c7a270dd70104b79405e7893cd4bf703897462d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "75450c7509b804f3dec72c9f1131f0febece76e6de502961f6b9aee0d71bdb26"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-aarch64.tar.gz",
        "size": 110411587,
        "sha256": "9f70404248c02545ba47330737c2f09b3967fbb7065f6bb0da9ee79c8a6137f1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4816a90828a8eea4ebfda62dc71a3a52daa6e5ab891b32dda47242546c09bc3f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-x86_64.pkg",
        "size": 82251856,
        "sha256": "219a28b46b8f6aa8ff21fb04a6ae98d6eab9a5935a6ffa7aadd0fd4282838dcb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b9e9bf91b8f56bb8428b87768f437ac6ee01321b7e1459dad9597c0808c9f9a3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-x86_64.tar.gz",
        "size": 113445484,
        "sha256": "b4459101d923e963e5b87b0a9734d58a675ade3a44dc35933b78271c4823826a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8bd5bbdf2c51ffe08651302d1c47ebff93dcd66ca3c8822076442bcca2dd0ba0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.AppImage",
        "size": 144185864,
        "sha256": "186d5e9657d2547712a0768510dd1e44412c36830f3de4123c71b553719029f8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "17b475c3743293d5163583c7770a0373acc539cc68f97e83c830e70d10b4d394"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.AppImage.zsync",
        "size": 246754,
        "sha256": "4e71fc2d2c0a2f97b18d17b85760dce8058b74e81dfde32e60682ac02322f5fd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "57d955a08cdfce450eccc641495e2d95112cbab98d12865e0b2740c65674cfe2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.deb",
        "size": 158545276,
        "sha256": "c8eee2669368b662014332b7890764a777dc941de8affb09ab1deeba8b7a8ad6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e6ae800fd54986afbcbdfc44557449c1a6335907847736bcb5216cd87de8f55d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.flatpak",
        "size": 102657928,
        "sha256": "6a91ad7ada414d440eee2521ae031d26c4e6158811c00181493dcde57f59eacf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "85382faf8cf48cc15099e97377bbf77391504e063197839d417443d16132843f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b14dccebaa0e164acad5b410d89e6aaa23d4665b8561652f60a5ef5300925642"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "2186bcd34d28695c63e679e387fb40df340685f0b5bbca6cd895c43dc064756e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.pkg.tar.zst",
        "size": 115855176,
        "sha256": "8985575f650031ec881ba90dc6a1c2dc8a9f9376a8344804f1641921e09eabf5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0c28e5e54f903ef54ece91eb3f2eb4a854348977934f36d6a6879bced4fcee90"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.rpm",
        "size": 157134281,
        "sha256": "9396a10d8670b5905cd0c941a4709af350c04ecab3adbed65eba1efbab63216d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "26f1dec13c8e6ba1834d6d36f1896c6fcb79d44393045e726aaeb8c0f8e8d44c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64-nightly.tar.gz",
        "size": 106104754,
        "sha256": "ebfc6c3e54b6108c379cf2399dc33e5271fc01761c63aecb4f84f3fea444af50"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d84253e159623c2559160abd84b5ac2cc1972681924e65732a2b2d2b922f8242"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.AppImage",
        "size": 149862904,
        "sha256": "93e07873042a486baf8754f0ece3f9c39f8bf326a75ab5dc0fd6a034b394809f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "77b80e56216c4f9f7a6868cf3aa1bff5909c342464d42bfa6490deebac02fd92"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.AppImage.zsync",
        "size": 256454,
        "sha256": "ac19324b5d5b0b6f9306733b2cba70ca67740deb2c6ede7e7cb928705465dc6b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "487a709bff7ee7fec73517a69baf930b3c23776db1be7f3c2829be2c5986227f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.deb",
        "size": 162837412,
        "sha256": "8a4e0f68900bbf5fc78e0d26bcb0bdcbf9a94b60c0ca235936085d684ce2dfc6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "eb052d08b6fd380814556d1c14b0606c78e62f8a28d39f02aa3d93bc7e224a92"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.flatpak",
        "size": 109672064,
        "sha256": "3d366c1e055253a6c5fb674e7d9a9fd5e4442a5bd2a208b22e01688ead5f6f41"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5e5080e051d8ceadeab0b8685e217f74f4bd51f36e683dd30b4a60ad85409089"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e2d648f878c08227e8e193e104040e9a28c1f7ef549ec283ad069efb60de06d3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "c1ecc0e9d8d684c5bfac3e95394b0611b8d0e0f77db16d0ad84ddd2b94e347ef"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.pkg.tar.zst",
        "size": 119364714,
        "sha256": "e27ffd04bb827ef3dcb6eaf74ea9a66320e901edd51df5c397dc82ebfbf710f7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cb9129ec9158e395d49375a5ae69c61a17cc145750d89fece37ff350fab141af"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.rpm",
        "size": 161778442,
        "sha256": "a9ff3976b387176d787d1436b83fb74adc88592b8e3906966116279277836d05"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f1e517a681fcb4e5b18a773219d4f97a3b0dfaa5c9020c8dfea839eda24451ae"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-macos-aarch64-nightly.zip",
        "size": 97032824,
        "sha256": "0976772197c892861c59b78851f89fc536954c790439c519062e7142693fc11e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261214.49203249390.1.ge94427b2837c-windows-x86_64-nightly.zip",
        "size": 101039180,
        "sha256": "2443169ba6adc9d7b2f55deb07dbe7e6a22de2c81aaadf2fd92740f32f3584cb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16489,
        "sha256": "2f63f8bc6f318022bb865f02964f8e89ded3466d63969ddfa6c56aef60df75cd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "1d9f2debe25105c4634d4e20a8f79ed60affadd41e4f1d6cf0be7d4050f32b69"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "version": "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "publishedAt": "2026-12-11T06:18:56Z",
    "reconciledAt": "2026-12-15T02:20:52.353Z",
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
    "tag": "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60",
    "version": "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60",
    "publishedAt": "2026-12-14T09:53:20Z",
    "reconciledAt": "2026-12-15T02:20:53.729Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16375,
        "sha256": "7969f0c9aba20d63d552842acab5b02ab76ee8750e96d1fbb044bec0628e8c9e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.pkg",
        "size": 75674668,
        "sha256": "a069f513b6fed0aecd177ddb44b8c1bad2744a1b47d332dabc9cc5bb5560bbdf"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6bbcdbf7bba8ebc82f49dab1ece5a7a82d579dc3e50c0a34ae4501daf6a93817"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.tar.gz",
        "size": 109990120,
        "sha256": "9d656bc8bd5f493587947f72222d88c0bbd6f1125bfb92fcb9d3419a2c63d1fa"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "dd4bc9bd0cb270619f3e6da9bca0e6b4f328cb1622ea6f4fa77d80310c885ebc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.pkg",
        "size": 77783491,
        "sha256": "594b9efe819418445b2555dd194b8deaf18f94dcd1f6493ba6e2c940fc202334"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ee2bc5c423d522b5e4919a963ca206c2aab69eebd076e27b88537fcebb0bcf71"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.tar.gz",
        "size": 113408283,
        "sha256": "b409a39c9eec3ff3a60c3b61ca6fe59373e15772677331a77b3514ea34cfea4c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "49fd5897f4e3b051d527249c13f241263463e9e87b776b8d319b18adb9b69927"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage",
        "size": 148552200,
        "sha256": "96454052691fe0f985a8506bc47d657d378756b1f428802df7127754ea24b5c6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e2745e829f9b4642a6d373bf4933d6a2f7b40792322363b5b757e727aecf9e14"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.zsync",
        "size": 254214,
        "sha256": "ffe3827ae9052a6a7cce90ccaf43a67b079aba39b5f355aa5958e3649f2b4bd9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d820b7f83d0ccef2cfa496d10cdc7cda0f03e6d6ffc03f7320429105d1984b4e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.deb",
        "size": 164708952,
        "sha256": "307c90b1ee5e8ee7b00e5f5e6ca510d7dc0ee61cd39025b6d01d25f46f88a7e7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2f6b68c8db8351eda7959d857f9cca97d643abf672a978b08e8e6f69d488ab82"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.flatpak",
        "size": 107557488,
        "sha256": "33d449f5324073de01aa54075185db146a388ef9299c11271164ee944cdd89ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "bffed5e247162565b99d7439d23a1a2fa0de6c2f5eef6fb5db568c75dd025de9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "96eb558b6bf6642905b26da6e096ad19920ddffa1e0ca2060220bd3f93390d34"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "87630222d863da4cdfdcc3ed582d1fd74cedb677e46f013499d1394cef5b7bae"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.pkg.tar.zst",
        "size": 117869552,
        "sha256": "9765ab59f40226b4ecd12c19d3df1a7708cc537cb79cf1d135781d2c1326c5d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "aca0991868476b60e873849b3f39dadb8c1b70fb90bbcc845be94fd9315e5928"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.rpm",
        "size": 163525998,
        "sha256": "d67d489f8f65e4e6bf4f6479d173749885228af80bc30c8fc569101089ae85ca"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ba428d133bb2821ec540421bc8b6cb90f08e8240173c872b2065ad3bf65ed2b3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64-nightly.tar.gz",
        "size": 109239488,
        "sha256": "700e7031352a61585824b1f5072f9c246de411fed29454755b798ca2f4b94439"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bfe7c8342951a8ab045ccf8f0c1ebb7c02edfdbcdb289a97af25304a840f03d8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage",
        "size": 155527672,
        "sha256": "5f1e6b5ce04950959d65252b9313d9c29877484fe55a225d31966f9c2455fea7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "981fbfa69bb9f84b712a2b6c2d450b6d494b7fedd09bbff454bcc17e429a3fb5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.zsync",
        "size": 266133,
        "sha256": "7940a1d4b81834261fb1bd90737f233878387ee5be71ee58add9c7bbc2a69fff"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cc28819845c8cdf596788e7c50aa194dd913e8649bf1da1db0272612c072dbbb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.deb",
        "size": 170060320,
        "sha256": "f8831fc59d197b0c27d0a2628aa3114ea367621847dab3fef01d5975b4d3ba96"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "151276c13d4098e1259b28a8f960e72aac732814985bea324be719d4cb9f37fb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.flatpak",
        "size": 115579888,
        "sha256": "769f1e32f04baae3adcfc9a03c4933ccba6de3a4be42810c11a529a50618c0a9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fbd423a0cc63dba6765bee5f828cc008cf1734d71abd6666a10cdf2e662fa192"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8430393f5755d0611b0c3348656a30012600337b492d05433d4bda9f05c8d053"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "a4d74ab9e6bf1e06dc46e4be869e9ac61b3a42cb2b2320e94dcfffd7076da65b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.pkg.tar.zst",
        "size": 122320043,
        "sha256": "4df48ccc752800d0632814cf7187bdc6f15121e3820fe157cc88924772f3c9e9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "095ed0cc4fef190fc4cce2da5084d8390f46f78282d191d56f766bde319a4458"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.rpm",
        "size": 169164274,
        "sha256": "07f00b4f5578262e954b0a26b0854bc46ce08cf85365b19167720c4dde890577"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c847d896ec6fcd95e1ac88887b04ffa995f86dad8da07c075c4107fb07b5d8a0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-macos-aarch64-nightly.zip",
        "size": 100620980,
        "sha256": "ff6d1ce5633c20c6e4471be4e94a9515f48d9bb3ad5b7df2c21326e384b01c94"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-windows-x86_64-nightly.zip",
        "size": 100296534,
        "sha256": "b08758171a871e3e5c2bd08db68ad695a92e6079604f4efab3d67858a5c3c8e1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "b6c562656d4ae6ece9e1d839771a1cd456f32550d298cfd31cdef111c21de4ac"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf",
    "version": "0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf",
    "publishedAt": "2026-12-14T03:30:16Z",
    "reconciledAt": "2026-12-15T02:20:55.125Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-aarch64.pkg",
        "size": 43183923,
        "sha256": "e93a7dc47bfe34379c7daf5f440366c3258d8eac45689f6020b78a4e3b98647f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0da68b26f372d06ee9169426ec6728e4e9834e8179f961ff69a6c4eed29198dd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-aarch64.tar.gz",
        "size": 61297539,
        "sha256": "a246449d49e1a981c30c3db3ffdeffe396ff0b33c9c4c0f66bf5ee73237cedaf"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e7feb8950ccfc0c2c77ec7164b9b4a8960960d56c6515cfbdd27a51be3458902"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-x86_64.pkg",
        "size": 45035610,
        "sha256": "db1596d1749407b5d09dc83f062befce6409ea402329f4dab7c917aeb6223f5d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ce0b38bdcf85734db980eb898f80a072e3e63a4b6fc0914537e4af7d7b76dfc1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-x86_64.tar.gz",
        "size": 63915170,
        "sha256": "4042db687356199639738e763b136087504937705b7a401cd12c92c5c07e5194"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "06fe482814c4a616c5da4d44234e25eeb23e8fc6965888e6f61adbd92470bbd3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.AppImage",
        "size": 90118664,
        "sha256": "13d3471275f1fd6277fc1e6692c2d6703951839ba0acf9298a44890733a0b0e0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9c857a82b6248d0e449e8705b932658ab677c2dbbe4775216cbfc1cc0c80e241"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.AppImage.zsync",
        "size": 308371,
        "sha256": "d317b215dd8787ddc98ba2a2bff1f57ca193b22a0a00e0a1fc14f8fdd92c5d50"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "83c80603437456ab7d732a8fa0ee276c97684fbf58c0a29d4c5186828bd13eab"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.deb",
        "size": 103093174,
        "sha256": "79d8381c58065ffa7b5cf04bef56c8aeb47cf4dcf2289299f81505eb9aa13446"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5ca6dcc681a98b8fca1d0cc409dc6e4138ed59a693ad8108c3f20ca8544d6d4c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.flatpak",
        "size": 59162296,
        "sha256": "11c990b5bf7bdf2511b23f2e89204e2deb2df8c87c7412dc18d1c89ecf6e74b3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "84e7ce7ba8d1e268f04e7af2a03adbb563d8951d1204499f3772cd67a36bb352"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5b9759759f6b17c501a2f57ff85e4319850d2e9d0c0cfcbab9c9f24836fc6162"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "7a6d33a470c04f26f1c54403783a11f3d30729263e5693f2468b2b12d0590964"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.pkg.tar.zst",
        "size": 68827608,
        "sha256": "15dae4d57ab71f770450031eae7ec28701830f9857799811f1654fab8009f5ac"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9e888427d9777a843e69fb67a1a0069ddd6f4e2511ac8e4b8c6d31153ae7fbce"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.rpm",
        "size": 101979363,
        "sha256": "cc841a22e6f3eca673d22eafa3d2484b4a75c6b9be48abe80e3866c711c53247"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0084746d81bff89adc61ec7e4962c896ab22c568f21aa0015188521189895893"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64-nightly.tar.gz",
        "size": 57601877,
        "sha256": "d3e9ad02bd293cece3a4925ea9fe1fb58ade7f96c41262d05f42e680219d5924"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d934d7c4355306722a2e6f8e932809a25b0a3ba8cdaf402808fdd86b6814e7ed"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.AppImage",
        "size": 96897528,
        "sha256": "e7d183bfd346210b0e3e0604605d3ad1521b028daaf6455c72cbf98f33609e8c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "290dcb33cd195fa2ad7ed35a16fb075e091f143ef4075054ac033444fa583a77"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.AppImage.zsync",
        "size": 331539,
        "sha256": "baae198587c73bf5d60f85e10eca6dff211f34aa997b5ee99b0684cc044e7e95"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "21047688fd71d5733e1bde26bf7dc834ad35da51726722c035964bf67f601536"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.deb",
        "size": 108247798,
        "sha256": "b82abb6021046cfa13f6eb42f86dbf933e8aa977099d64c984e7afb2743b4f86"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9b7bf17fa562eca6bd1984ef4ff212d82335dff1b6e98287293024ec01184a04"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.flatpak",
        "size": 67533952,
        "sha256": "bc4cd6966b10966d8923c376009d2ff2d8333f6b416c39592e9c83871b250bd0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "63cdb8bbe364c700016bfd60c101a7d31d63b612a7c59df27d745b0e587d5d36"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "047145ff2a3307810c9cb8232ed75fe88df000dda468970fc66895222c32c63b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "58ecf517fc07724af811b58f391d11c2f1237c1eb9fd02602034bba9e1967c1a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.pkg.tar.zst",
        "size": 73406038,
        "sha256": "8f80c69587643ead753c677ee1bb85be40415e6e4d81b74523ddc0dea822e6c7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ec5dfc2febf8c50e259a71412da7762b913d27684478e54e0c492811272b601f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.rpm",
        "size": 107499179,
        "sha256": "3f2a18138cabbdad76ca63e19e202f63e181a3dfd20c3887f95145f0ae0d5b13"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ffb39259d9f5f1f0f32e3a10cd806d1466000c758fea558a917ab3f5798f1ed8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-macos-aarch64-nightly.zip",
        "size": 50222505,
        "sha256": "3d619d3fb66d34bfa15b9b05738c4bc3d8f09383980c625909f3969494724748"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261214.49195643019.1.g2fed98c30dcf-windows-x86_64-nightly.zip",
        "size": 53626702,
        "sha256": "701ac820e74ce4d31155a7fd32c0a223c7b54a474a08e8ede69d3c23e0d224ab"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "e825f90aa761a17c6238b5361e27597204cef1e5d154b4d2b7363ebbbd1153af"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "a0ed317050efeea8af5585a5db347d2c5cafc8a32e7d9f6e2d7ed959baf60dc4"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "version": "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "publishedAt": "2026-12-10T01:18:55Z",
    "reconciledAt": "2026-12-15T02:20:55.703Z",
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
    "tag": "v0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e",
    "version": "0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e",
    "publishedAt": "2026-12-13T03:19:13Z",
    "reconciledAt": "2026-12-15T02:20:56.955Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-aarch64.pkg",
        "size": 74048090,
        "sha256": "a9d916c62d3e8cf6901121fcf55f11bc0ccffcd0d1a051cfc5d507527ba1ad9d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6c0721c3c8fe19ba1f5b6d7bd8a1c25756e0861eb1f311af7b6b5c819832de5a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-aarch64.tar.gz",
        "size": 104119346,
        "sha256": "8d79192f61816e062657c9a764b6758f8805ca53f4e98234410a50ff0a093d7c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "af387f732a9c003483b474b5b86d08a1d71e2d565f108ce372106b1f665f745e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-x86_64.pkg",
        "size": 75309464,
        "sha256": "cadb3ebccb419ddeba0ed43f9565a9972590d81daab7cdfbc7c3c247f2279c40"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "5a734ae5f49d75832d114b2b0364f4c09c744ae908aab9116da18c59e89e8dc0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-x86_64.tar.gz",
        "size": 106629826,
        "sha256": "1be92cf8578b92fb94619afab8b35e177e65b6354ce9f7335888a200d87f48f9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7fd578e5a90f4c2265d39410f24e2d2edc6bfed3776a9b2e4e21685bfd9dad2b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.AppImage",
        "size": 153246216,
        "sha256": "8e326cdaa44fd40213694a4720dcb0137d74eec68e7979b6ca04b05f51ecf397"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "3a50566d2e8ea74d133e26888dffef5c523fe8f966a5f5b03eb35a50f81930c9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.AppImage.zsync",
        "size": 262242,
        "sha256": "3a893dc310e54a4dc5624b0a0786f3c68bb7f05282683b4fbe48a75ae96a6c01"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "93113687c4db1ed53ee832229b10632864c7370a5cc08beab9004c8a620931b8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.deb",
        "size": 168145734,
        "sha256": "7f4c7ac498c21b2454132e93cb3c5e0e257a97cfca66c596599c77630b7952b5"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f852a02649991ede7c5c58b76392feb5bafcdce9948b66293e0bcfd5daebdfbc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.flatpak",
        "size": 103159776,
        "sha256": "62b24f99d95e7b49d328e4d386993b2f07cee18e31365f28a05bb0d0b9b58b6d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "70bc53f0376a478bbaba47f46cf4ebf7f18bd43b376d35bb48389507ee6008c6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "2caa84255b5ba9327de7d8a6cd09692f30d0d881ced10687a7a2c7e3a59269d9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "f5922429e3dbcce4614052d8d5d8bfd36ea17bd431d77c72b584d07bf8a699b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.pkg.tar.zst",
        "size": 114723856,
        "sha256": "be3f17694608584beb827de880a727dcdc06d121ac243e3c3dd8ba3faca291ed"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f6b763d2e9fec6145b529a307740fb3a96d2d6c7ff69db9f95f51bf15d52b6b2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.rpm",
        "size": 166860624,
        "sha256": "73459bf0f4909a2212c03fae5ba7cf950b22a15b7c92dfeaffc2337c48dc518e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ded8f0ead89fd80d42dba1cb0ab20967fbfb4f4de4d135b652f92ae965515086"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64-nightly.tar.gz",
        "size": 106479455,
        "sha256": "87373ed91b9b3bc3e302da3ff86999dae94099ec7bf826d1233bfd7dcffca77a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "12284b36463fa72ff80bdf2ba1e77bc4f687e9ecb458c2cc94b4e4cdaa080b1e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.AppImage",
        "size": 158812664,
        "sha256": "820151c2dc4cebb014c1be1be659f4f9b99d542c16fdbe645325a1bf4412e3d3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "76e8d96b05ce49dc7967a376400502b381ac58d239f8a67e7c8844727d7627e6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.AppImage.zsync",
        "size": 271753,
        "sha256": "acde2b2e3fdf27baf19dbfdf9d8cd0b119c89724f09c8a853640b8201a2bcc63"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fedfd64a5f684e5f2303199beb848c6e6270e5a105a53f536f60b99d17fcc529"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.deb",
        "size": 172402196,
        "sha256": "1b52a0f992c44f23b209caea5d7aef2204613b5995adaf5ec005049907767819"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a4c9a4bc15380d0aa8bb6ad8bc319652b108f26661fa34373d55c1c6964c8a12"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.flatpak",
        "size": 109466128,
        "sha256": "f3a8667c5be4ecfa96c27202d07d7cf5f15ba7ae839f943b5a204a183102ab5f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cdf2dc5c50672d0fc30d0647afbeddf32b7c6f6e55ec4aceeb09451cd75d8d5c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "c0c7f235122d93387fa73d589f6c5fc3b1a55522362dfc80bd884e6342dfadd8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "58f001a269ddde92f558679f32faf49bd01fb6919c7003e517eaadfb063d8a07"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.pkg.tar.zst",
        "size": 118208381,
        "sha256": "68a8bcb1671cbf139d5ae9c1f0fbe8dbce72d3ffc39649fde996710b51843d13"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8d804afbd2f6c4ee6d7f126ba06f758d7d6741870decbc5ab3e4e4901f21e6b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.rpm",
        "size": 171330989,
        "sha256": "871d875cba2e2b83085b394df3937992ac67b9c1182f4e0d9fed3dcf6f862fbf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "01d3d062415ff2677784f413246de97c67d858ad98c92583859f6b5626a14527"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-macos-aarch64-nightly.zip",
        "size": 100077967,
        "sha256": "a9e515880075412482f1cd470b83e0a2ff63a9e8c03fa0043b7fb47bd618bc14"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e-windows-x86_64-nightly.zip",
        "size": 98060827,
        "sha256": "95e30c5679285493c2ad1aaba9807e545656f6e8a0fd5e9f7e87e7b67281a32c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16719,
        "sha256": "e6c1302fc761ee0b42902d6c324d8a3734dbd50148241468fae863b36eeaf752"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "6c3e610ed82984616244a26149f30934efef9c7912912d37e2cd4754177c36ef"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "version": "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "publishedAt": "2026-12-14T04:28:46Z",
    "reconciledAt": "2026-12-15T02:20:57.844Z",
    "assets": [
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.pkg",
        "size": 63713432,
        "sha256": "16634e894a1f6678cb9a613a4c5c8d91e0350bd4ea030f71105a061447bbecdf"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a454d73b2f73b8916e0f093cddbd848488391a6d29902092640aa16f3fc5f556"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.tar.gz",
        "size": 86091954,
        "sha256": "dcae19d0f096ed0f3978a86f0cab992c0f7de2548003b7e6652ceff8e3b9fddc"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2a5a6b726c32a0a0d2b63e3b7e037297fad1a52ea2bf705cb09bf0c7498a8b00"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.pkg",
        "size": 65856530,
        "sha256": "dc46550dbc36482d38176e648c3552a16b9303c5491a74aca66110919173d5f0"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1aa93bc1bd74a18a35db0fe60c7f3ea59d99c0ff61b0d9974a2fd2211bff908f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.tar.gz",
        "size": 88996919,
        "sha256": "8cf1d5968df6485289b26abc9100290a3afdce3813f189b03d827e3e3f06b385"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "283ebe4bc0f124d00d6d30341200c499ef2b5b2983cdb3d4fc658dbc046508b1"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage",
        "size": 126523912,
        "sha256": "8d92b611f05a81cae7e793bcb559cb2ab7ea462985281744b57ac848f4421d62"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "07a8a65c73cf54a62c9bf97ed11821c5ef7ea23dd5df6b3327ac5113ae06fbed"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.zsync",
        "size": 216568,
        "sha256": "05568a23b28388fb6c5a84484f1017efa9aad6e91e4f24de6281d1cb6a567e82"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5145042fd5909b6d23e4ae45e9fb149e4688834f5091787b0f60b69fb810838c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.deb",
        "size": 139867162,
        "sha256": "95f23a87785c038a68912cf2fe73c4182193bb447a990f3e50425f81e5d4ced9"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e2ad2fdb5989f6a1a7a15b6d1966d00778fe2f74d4301792cf5c4fa5f1d009df"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.flatpak",
        "size": 52164520,
        "sha256": "020ea67b180380d1658eebc065df265dc82c98de2ab437edfc2ed1fcd8c2a8df"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "74b241ec21015f63ca9af50ecd15df135bafb884b9deee10c48504c578186c38"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5f997932a5b2f33c1f485a70acb30ecb363287cf1d0cd52f8a3b65591b1aca2e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1d9ada465cc8f5cd67d71898dc0a1c06c82ab7002942c5d25d46f3d1dcb1c19e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.pkg.tar.zst",
        "size": 101359413,
        "sha256": "8b8ae97f5cde6f77c3b28967f8cbaa4b5bbc4ef41b14018506b06a5b610be9ad"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "20bf1b2f085faa9ab6781748781a5880a2309afb08aa3a8ca28ff0c73f561daa"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.rpm",
        "size": 138792104,
        "sha256": "a37560883100cd7cc3643d98eb8019049911c06a7286745a61daa7286fe7c847"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8136ced21032990ad530e69c3bec607187622f2e47b11cb507658fb7d0a880f4"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64-nightly.tar.gz",
        "size": 86982783,
        "sha256": "ac0decb87d30f0f58c21f638710665d52a259ee4cd3a0912b065ab593d4e2ed7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a7790cb3c1e66ef5df82fcb3c9faba7d222c9e65854c6a3ad8356efc45b7b8ae"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage",
        "size": 132712952,
        "sha256": "5a586713be927f67c310ef0eb3841c8f4bad394ecb0d975a72cce8d59c44b13f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f60320e255914d6243cd6fa3b97bc8f25cf5ebaae061d83cd1ac3835979b544a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.zsync",
        "size": 227143,
        "sha256": "50f5d20dd271e351c640b028585c575d7373ac055127ed7a110a1bc0647c369d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "41416372c8c2413cdf1488ae22db4cbb73abc172406ee17af777ab1c3091754c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.deb",
        "size": 144805138,
        "sha256": "eb0da1dcb5611429949695de6868051c7ccae35c7cdb145f1f32325e739bb74e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f99d674ecbfbf53d8e7986c13f1e73d6e3c9a4dbb48d3a845b27a3eeef07a9b6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.flatpak",
        "size": 56697000,
        "sha256": "bd667779b7b7c69340ae875f3f2347c2576e39217b169dac2121411b7091f685"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "35934622ab5b1da9b5a152c81ed709bc2017125b0a6bd07b4ae09d63d7994db7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "90fdea36c9bc26ad97436f168514c0dc824aa3bcc37ea0245521e1fa7697a5b5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "887c3e903347f9a9783407f4dac6854e7d5710edff237a8030d582bd6598da70"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.pkg.tar.zst",
        "size": 105882792,
        "sha256": "00ceec766217e591f3694ccacee27c5e69d1fe7f3a2cbb1a299e8a32d198221e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "36743500a8bb7a8f39778b0b380d061ab8af18c5c0d491b11bd006bcb61c313d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.rpm",
        "size": 143984825,
        "sha256": "62e5586e53848cabc25d552b1516c006a8675e0a72cfb15ac78ef0c6e2c1a071"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac6459e7a12f361f024534971133a4b95a84b15512c89140f72eb77a9bbf7836"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-macos-aarch64-nightly.zip",
        "size": 80047991,
        "sha256": "8896f008ccd2c9b17989d4cd4cbaa79f12de04643c092270564a8a5c3d08e709"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-windows-x86_64-nightly.zip",
        "size": 81270246,
        "sha256": "1b1b526739b4b52b75fb09c93d78bf01c40a4c4696d864922dec0dc8bae3c27c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16368,
        "sha256": "62cb24a7a5ab5e5dcacb49f238429ef7bfd4438341dde0d527ee45d7d813403c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "e6c1b6c1c36f6bad8b52ea909d980bd353487cb0c92401babd6ce43a4eb5a615"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4",
    "version": "0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4",
    "publishedAt": "2026-12-13T07:14:53Z",
    "reconciledAt": "2026-12-15T02:20:58.545Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16723,
        "sha256": "05b9cf6fb4f533354e6bcce38183f7394dbab4de1a15d05fd65afdaed187f4a5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "c4e76447c6548ac037551fc8729a6a5d545554dc019d013e98a57ab346360138"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-aarch64.pkg",
        "size": 46576364,
        "sha256": "72135337f581c3843f7c55efd2a7e2636315c1821f645ac3ab491622d0478065"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e90534506ee2f96597225a4933c40735530b47a03ce56ea355dea1506ede0da4"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-aarch64.tar.gz",
        "size": 60658123,
        "sha256": "f12b7e435c958b226f03dbb72e630b8112ddc338161105f715c40aabe0c817d1"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e6cefd532b00582079c1f29ee113d609dffa03ecef5922301bb263a644b51781"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-x86_64.pkg",
        "size": 47681993,
        "sha256": "ddb2a4813c1f513989c2bcf6b4565640b04087b37409b6d33f607b61a4166a62"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "df98dcdaa688ef9cfd992b1edb1f30006991cf66653f75734c767ec2aaacd0ea"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-x86_64.tar.gz",
        "size": 62347902,
        "sha256": "f233f47ac3eae2fa33c299547f4b1a90cdf0c7dc19a39b6a42034a0b97d98ad5"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6e2d7d5ed99f5fa8201f1f6483d2a0f2f3a17d418a3ee79afde0f64bbb5d8a57"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.AppImage",
        "size": 51563016,
        "sha256": "b904d40443b1f10aa12fbb764ffdcb20821f9921bd1d672f50116ade480fc92b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c9f8aee15a23e98bd2173bc9cab82ffab85afe625b7d798bd554e7113f27b4a6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.AppImage.zsync",
        "size": 176589,
        "sha256": "84454fe204991ccc8ff7032992789b60df2ac1e842fe95977c943aca3365be6d"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "14b54bd0bf8819fa6b7f8aa2cb57205fa9fd82f4134257e8c7f35f239d8743f8"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.deb",
        "size": 56078876,
        "sha256": "e89981e2c44bbcba74c022b7624bb89f6dec366c5ae58e678041b33f0cbea6b6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7910b307fde8bf015c8853c174b106e122570584455f9507325e7eb1a5212678"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.flatpak",
        "size": 36748480,
        "sha256": "56222a2addc544936ba413bd2619f00d231419c57924ab371286f88da2d06003"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d1b46587d36e36caa0f0a7550e6beb1bed93ee86ab4a4b97c673614e1b142b98"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a95a75e0db4f02ada1f920266c409705176308debc5700788785ccc84d978da7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "b97ec1f63653f8d8d0ceb5bf5ba7e33fd96009764f63c25c6f1d65fd42b039c7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.pkg.tar.zst",
        "size": 41654116,
        "sha256": "1c88a71e6d831aaaa17b742c98e08531b836310d9dda8b180f2cd3ffc71b84d1"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c8da9ee9a754227ffe4f94a8640ebc78e5896c47ed34bb98619b418a952d02f1"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.rpm",
        "size": 55565918,
        "sha256": "0731b67050390cf34ef2364a8dad26996aa474babb0bc5b982992507fe556227"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e7f231c13d807cb181d7ea423105766c1ef9bc02cafdb06e53499e1b82527df3"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64-nightly.tar.gz",
        "size": 58823927,
        "sha256": "88f46ad0559d815468f6117c9446f23c49f366683638bffcd54f3e50907aedd6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "08e4cb945ca99341a131b77efddbf8e10ec9c9aaa2e7e46122631d6bb02de1bf"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.AppImage",
        "size": 53672440,
        "sha256": "61272f41c6f36be5443b7dad1c12c5f6f32edfc5ff21cdb3cbfa1866a22291d7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "20f218cde20f742f9a76b8319bf2ee4b731d832b15e1165a395a0eddcfd67a9b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.AppImage.zsync",
        "size": 183797,
        "sha256": "02740c5aeeac57f63a61164d0272873428a3b429560426cd027af820ada409eb"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6a8f2cd92eae8bb67a98594dabeddf9f20d46b71e6a747ed46aca1e16c0f1d43"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.deb",
        "size": 57563048,
        "sha256": "d7492f1b01ab8f2c634eb7509912c3848abded6bffe731020c521e7028855ad8"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "080f92b25731b02086ab0b6b4e3a741634081c3860346e6439b3ec3f2bb4e20f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.flatpak",
        "size": 39536144,
        "sha256": "e2f87035abb40da10b1613b75b63954b992f8febfff7150e6a79cc6bf938d09c"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "aee8203e0dc05c5e130e3de9f77d5a027724e4cbc6b6737f9cc757c3e9f4d27f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d3472e3d801760e63d694db816c87af811abe874730b7c7bd8afec1e27dbea3e"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "13e16acf49d35ecf721863f7137e8e5b34b1247ab6abdb9d38bef9664fb56ee3"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.pkg.tar.zst",
        "size": 42984991,
        "sha256": "c96ab1d3eb7cdb902c21b3c2c40e35717f730f5f90cfdd49f0626c39135e102f"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c05ebd86fff2b1d8bf064b2f51cdc34e690f88d2934ae162bdcbe2f7a72c7502"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.rpm",
        "size": 57164136,
        "sha256": "053e278dffea72ff8f9cd03d521de42220ad01d8d12681bf6a377851687e6437"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "43fbcf9abe1461a59a5a9d70742b64e0eb95dde4bff374cb2018a27fe9f6dada"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-macos-aarch64-nightly.zip",
        "size": 53181894,
        "sha256": "fae7b53808489b9dde55db8061060830553375d368737c83b57abee8ba271166"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4-windows-x86_64-nightly.zip",
        "size": 55832741,
        "sha256": "8ab6f9c37e7585ee7f565ba80e60c932e6fa57d25e2eaed1761b2856f0f33d29"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "version": "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "publishedAt": "2026-12-13T05:58:40Z",
    "reconciledAt": "2026-12-15T02:20:59.226Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.pkg",
        "size": 51459909,
        "sha256": "532f62083e8ee5b5d41d831f393639666266749e1f3bdd84d73ecaaf76c5c152"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e2601f22b0bf1e3fab08254ad1a99c005767a6808012e6de50a678ec2af2d170"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.tar.gz",
        "size": 66601807,
        "sha256": "2090788a0fc7b22896a4bb8228435e5135cfbe9c12b893374ff91b4d745bb66d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "764596425d4556c3f03c02087f6c1224b372158a0b9feb02d77ebf79087a1f86"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.pkg",
        "size": 52601611,
        "sha256": "b527bb9c1a375744efc94148d67aac68dea154c365eabe62dde2c3cf99196fe0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2fb4ad9a688427db6662188faab7fb6935638eb710b03f8c0604cd0499c605b4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.tar.gz",
        "size": 68359945,
        "sha256": "fe8e66917b1b14703aafd004bec59f89d232e8ed93ffed3f259d3c62b8b86201"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8bec169f5a16d9a0c96f8e56fb53ee9c88e83e36faa3729514541671178e5838"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage",
        "size": 84421128,
        "sha256": "38069e8bd187bdfd8d51c57c63eca3e6deee2ad62bbbb57170ec63bb576f06c0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8916e4343a01d93fce800bf55f57475a9ee0fd0ad18ee11a42aee9d536337638"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.zsync",
        "size": 288899,
        "sha256": "28b3f801eef09c15d4ca0d83fec83acbac649695babf584146babae444e00965"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "729fb0af5652870f57469f85fc0bd7efb676766952d46206522b4b6fcef1602f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.deb",
        "size": 90281548,
        "sha256": "aff20fe982d5ae7a7f762052e26864268a744edb3bd78042a09e603bb8fe3f82"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d2c2255313fc88a596f96c3aca11b0921f0b97be58fd667777166f0c87806948"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.flatpak",
        "size": 67624080,
        "sha256": "716587e768b1a846257d8b1cb7a5eb3fb44354a662fe64883c0f3823811df133"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cec7744b7fd746f0dc9f05a35c39535f675ea9e4f8e8bec30a378cf6201e2ff4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f797e9efe2766c1e0efb500d7fd46d0ac17f008419f3711c61903b8e2bb1748d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "53e51e979f1fd9b6f3763d0f793163224994d745db1729bed50c13f3e790d86e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.pkg.tar.zst",
        "size": 72578505,
        "sha256": "860482d8cbc64694e09c4311215c4bd0b84081fa707ef112f7ee04bbcff4c23e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "13bf91ac9d6d0124cedaad4a2ee3db0938c2e1bd0610933201c6727a5da44dc5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.rpm",
        "size": 89724807,
        "sha256": "90c1241661ce7cd81c4f37d2dc297edde6e9aa7832e841cd7939146973fb3d8d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e84bd39610b68ffbf38deea3d9849d7de6e2ff23ff4a086f674382339cf88d1c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64-nightly.tar.gz",
        "size": 62521306,
        "sha256": "ca52ffcfb092ef1d0c11c130ee26bd0c2db8e117aa0c9d7ba43e2fdb2c7b8c4e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3cbb6818965ddb873bee79cc1fb3c7002bd3d2f1f1216a98802265a718b85f3f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage",
        "size": 87452152,
        "sha256": "568e25f0613c616c0e4a1ce6091dcb5da8cc08bc47679e2c8ce58974fa8bfd4f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4c97d653c20e6376df0a17084119ac7f4cebb8b85b3834aaeb01b86443ff037b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.zsync",
        "size": 299257,
        "sha256": "a4a0ccfc38f4ddf216d2bbe9188c76e9b38e812fddd67d0ffeb9da21fc37bf4c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5d3170c13312f8153495f8fe9401aca87b7ceb42c4b419680c2c84791d218345"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.deb",
        "size": 92618918,
        "sha256": "2dea7ed52ff5c62aa3eb63625094e5ce59972efb6639bca82e66374aca059ced"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ad413a3f5ec0c64ca0e305ef6d6a0c7ebb4cbf96a34ee690a4b8a15400228640"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.flatpak",
        "size": 71547448,
        "sha256": "280f4c7e61dadec6373c2c62ee142406a29cc9503c1621e652d9fbd8aa0c0742"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7f4c568ce701e8ca9a7089d6a83c9ec31bb22346018bafcd2598fb2ea21191cd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "1c5a21f6e604d4d34758adc43e12153892ed028899ffe0342e85f72565543b93"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "58ebd1ff792b1513ee74e7de7be27d30c006c085c8097351ff0d6b5b16c38ff3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.pkg.tar.zst",
        "size": 74618867,
        "sha256": "af54c02198836403d8a57563d5098a64c4e41557fcb1fdfa9c4f7e04f86d9baf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c73eb2355407d385b143a18f2bc453a321c6aa379fff41051daaf5eadf5d1ded"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.rpm",
        "size": 92240726,
        "sha256": "d464be9a54fb257e2ae36da13061a1e1a830a2eee5babf011752fcfd1f227ab0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d6b191935d6ebb14966f4d0e3deafce2ef5b6483ac11c5a88bc2f0a485443f73"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-macos-aarch64-nightly.zip",
        "size": 57406085,
        "sha256": "94dd209ce599c36bd4c4d2e8a4bd7687d03ae9f9741a3852e5b8491615049cc1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-windows-x86_64-nightly.zip",
        "size": 59150242,
        "sha256": "429da83698d00cdef3e2cbec8c85b88d0be27a7f9e611315c4798eb1c012b96c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16838,
        "sha256": "a181d1afb5b0d235f8cdb6eea155c42076b6655ecf226d317c6d161015b9db63"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6343,
        "sha256": "665e67e1338475979f75af22d944f4adedbba3f6a24db662a9be8f638c3d8aea"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f",
    "version": "0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f",
    "publishedAt": "2026-12-14T09:13:26Z",
    "reconciledAt": "2026-12-15T02:21:00.486Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "6e9466c142fd117c0ebc55ac66233ac619cd2a86107de550607c5f48ab4e6a7c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "49cad8c716739634f4a987fb9768f876c342d529be2452f5b3adbcb864d8154b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-aarch64.pkg",
        "size": 85085027,
        "sha256": "4af1f91739f6546347cc633a2e3236784503d54a7483428a1c5d6455df4ec572"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6bf53e1a4ddf2f086f22945f8d55258ad7a632b02b9dbb23a59ef0ea4846ed3d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-aarch64.tar.gz",
        "size": 120417124,
        "sha256": "ac9064006ae292c3e8f8937eeeb2b3910efc1c9a0b774eb933189f5b864ccf9e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a70e089db5fc0707d39e3286b9bdbea5aab406e43de911fca35ed7657bda0007"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-x86_64.pkg",
        "size": 87042996,
        "sha256": "1ea6619e95aa049ee1585041b36db573f1e5d72d51ab7aca264fba3ddfdd17de"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "549353230a7e20c179cf3c65a5e2b601cc04df3a74e034b264a7a98049b831d5"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-x86_64.tar.gz",
        "size": 123357153,
        "sha256": "8d37837c082bda43177d596b5406c33a2ddeea194e457e61ae4af98b9f99b302"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7028723fa90787da460267562c1f15f1f4978bba408c3163ccd5578950fc3318"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.AppImage",
        "size": 155900424,
        "sha256": "bf0800e2665d3e39be84c5ead39fa5018d4738992c13e8db43e3c4ff6dab6d86"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bf8671efac4ccbf61242a8ee2e01d3e270458d487dbc4985a3f8a0723a38c4be"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.AppImage.zsync",
        "size": 266774,
        "sha256": "388f7e0b4d500cb1d96d06e0d307c84de59dc570d13e3a16c1ea133a18b86fe0"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "83e553dcc098c61c39c05f3516a025c0f5c124daa56366830abe65794eff282f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.deb",
        "size": 172789544,
        "sha256": "e30dac45607e8facadf995ef06904bae80ca7a5352bcc907ea72aa508c25fa57"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "65d6990cd5f546ff59f2025a8e85ab0a906104836cecef328c3607ce1721c78d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.flatpak",
        "size": 105840704,
        "sha256": "572a616cc845a9ccc76308b59404fc78992a148ee420d308dcbf078159729209"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c8aab52a1469ab8ea2fdf47e32c480ad8065ad1493411f8909f6f82064470b6c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "25a5b9c79d2167344b4b6ab19c9ffdc144b2d5fd0fe877440c9cf9e2c9a97f89"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "36e2a6fb7a28de0bc6e7750d839ec49ff654a71588987e90f7c965c1e67081b5"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.pkg.tar.zst",
        "size": 117688966,
        "sha256": "d88742e17f31bf5c2f82f9317fd2b22b147501cbce5c8c302323d09f932fadcf"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d4dda5fdbc928917cf054ee52d2ac7838f0d5128904d028815eb3882aa0c3339"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.rpm",
        "size": 171505358,
        "sha256": "db33f483945d2de32203dbf3182c46216e769a9387ff1fb176d0a8cf2d1e15a2"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1d613ac803e86b7ba68ef857b562cc9f039a5c4a08c06b7e70c689326e19e3e8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64-nightly.tar.gz",
        "size": 123035881,
        "sha256": "610db6d42fa7d03387d1ead173b0de3a2ac3d9286c7d154e180d7526d55f6cc4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4a5402c1ae6d6304a86e99138f6eb118f37f9200b97aac1be3dd5595fca2b4f4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.AppImage",
        "size": 161819128,
        "sha256": "989daee3439c249847ce6f0bb4a132a912f234ebf89a815ddd3cdbd0b845fe75"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "81582930260928be7d9377388cb0a79d6d6c9612213e8ff380a7a1a6d361d55c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.AppImage.zsync",
        "size": 276887,
        "sha256": "98ee31631ebd0dba254f1184c933d173d516d6f5e1e545fc913ce22fb9641dda"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "31d2520263884b92e7f391499c329ba1bea1ffdc07fb34a9726f451f4c4ad3c4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.deb",
        "size": 177175878,
        "sha256": "8560ff5a5e5bad64daad43a87842481fc8c104881cf66273896fef3663cfd7d4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7ce2fd1ed670808195ec329aa5c5e74defcc5e2ad74d5ee357ab3f7763909d15"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.flatpak",
        "size": 112855544,
        "sha256": "b3cce69381339a44573bd30339704e723d4d97aaf50c2b09e4cff73988abc5a8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ddb689edd9fb70796b03c378d7014e4a9c9646373adee9abed1ec3032b863f79"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "75e16440d7182a542455ad7dcb89230e59b65c6c86c5b779ab9d56b2c2c837a9"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "0aedfdb2bbbe469179d30e6b3c3f87afe18023a963882a57c9b215c466d76f97"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.pkg.tar.zst",
        "size": 121476462,
        "sha256": "00214227bd8d5f5e78ce65ddf3099bb856818c144142d068c44d798c1b7a30bd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4d5e366263822cf7874513a0581859d93fd920fce97c5eede0ad9045169343f4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.rpm",
        "size": 176177724,
        "sha256": "129e63a835de836f29e3c2c428f9c32711b710ff0888480dd6483019b5aa03fd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1dec3bf6cc84858d4f044458b2f1c2108f7c0098d81d2d58eeebfb6befdd6e1d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-macos-aarch64-nightly.zip",
        "size": 113567084,
        "sha256": "5ca1a23092bf085454b7f6396c00c899b4a63afa0666f9714fe81c586dfd8753"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261214.49233494091.1.gdf6492c19d0f-windows-x86_64-nightly.zip",
        "size": 111507889,
        "sha256": "524c8b0f92763dd56a92d3b72f158aceff22689e8dcce5497fc6315569e14240"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f",
    "version": "0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f",
    "publishedAt": "2026-12-14T06:36:58Z",
    "reconciledAt": "2026-12-15T02:21:01.746Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "c0ab709452f8063929fddab4440ee2acd736531188c705ec323cecc881d56220"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "cb6fe298142830a63c3d09fd764bcb0bac8413b352373c8ff3e00c2146138cf7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-aarch64.pkg",
        "size": 24655255,
        "sha256": "64ac42e45722a844015c7c710c21d705b59ca30ae61b6950eace7e34090effa6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7b1259ec98a27bf5f21bbb9b501f0bc477afa64c69d6af618bdcf25f4ae68700"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-aarch64.tar.gz",
        "size": 34573315,
        "sha256": "1cf4d0c6b61cfc27830d83d544fb194d8081327388e2b5cc24dc80a624b28dcc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "741a714281a00c9c7e76cd6bfefd948b949feeffaedf754b19b220a431ae1652"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-x86_64.pkg",
        "size": 25493815,
        "sha256": "6ec23eae14c831a1d9dda82cda4728a1cd725f08dc3858b70c1444400d947b94"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "6f032321286d2da758e3ee22d603b7ba4a31028f442c852a813ee0a37a15a2bf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-x86_64.tar.gz",
        "size": 35761264,
        "sha256": "75ec3a24a194a16a8edce356219a96ce2ef295bc5967be3948c2955539ebd56b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ff9c540e0fa9536943839dec12f5f969396715f6382eda6ddfbfe6dfce1d8c33"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.AppImage",
        "size": 34511368,
        "sha256": "482fdcd863797c6186ec4b7385e78966f53c118b784022677fc5c9f8bcf41c6b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e9e187c56584ad56776ffb3c4941a2a8ba313b7bb842f968dcc1feaba3074791"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.AppImage.zsync",
        "size": 118305,
        "sha256": "cce1e85511fa97b92f63c78963830f87f9bd58a0d0091747be02ff0d1c9555f9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e1b0cad9e51447839fed86d1ff24bb4c8ee2b92d6b3ba7c838d8aa17b62fa75e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.deb",
        "size": 38714986,
        "sha256": "3ade0ac14818f0d685b72d1372c2cc9b2d6435299a14829150a7350ac92f77db"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "32e776b04d61fdd6794a1b8ee70468e29c7d4ca0a5074831516de0e22183e77b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.flatpak",
        "size": 22459520,
        "sha256": "a91526f35b5af96e44cd68de55e6ca2288281027b25766117be6e869dbc18a24"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "50efa65d8314fb82f0c8a6578cd69211e2eba3f08bd1e4329bf01da0d9d042cf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a20e67f386e129079e19c615943c9a6a5a6473dd758d7856c6540294e7beba29"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "fab5d95c70fda84156f19c3aa46870ca06fa0192e942ca1736d1e6a90c9f93aa"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.pkg.tar.zst",
        "size": 24817991,
        "sha256": "c18a624e7f949727361c5f2250c47a93c15d4c89b650919e9651870f1d914f35"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "5600b8afcfcd143f68695b274621d4524064fa2c33a725bac406cd83bb17411b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.rpm",
        "size": 38302071,
        "sha256": "574aa067101b2d191e7b435e32445149afd13913fcb1fa6dc466cf5fc455453d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8eb217faced3e41a7f08d151db552eb6f2e6b59ea3f5595b518d855467379f8a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64-nightly.tar.gz",
        "size": 35959638,
        "sha256": "06735394b2b5efecd85d125faec55ef00af6c294e789d19690868c6163efe8f9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8746570ae6055a51ace2460b030066a473a4d91a8ddc2fbc5fb3394ff49017ec"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.AppImage",
        "size": 36788728,
        "sha256": "fc250962a356027bb63dd65c63a4be482b94a6a5d7fc0b036240fcaf8a07961c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6557f580165b790be773689a00f82ed485f434a95853309238235a0eff28aca2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.AppImage.zsync",
        "size": 126087,
        "sha256": "b37431ba7adc9cfcb2cffbe1eacc7c061b7e3d70a33d040117343763b3516981"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6013fb7192bcf06f01a4218f74c293251c50a25fe6988dbcffd4a08501f68c72"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.deb",
        "size": 40445968,
        "sha256": "685cf544d4fce41de80b94e3b911ef3d419fcfc846e80a177e9ee1cc32540fca"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f16d68d0f1fbfb7e5f53fcb29404c4d34fabd9cfb4688dd67f7031b94c2ec864"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.flatpak",
        "size": 25409336,
        "sha256": "fdaa662f5f5c2d231996528e00ccb9329e1161490b39d9e1115f6ba85554f47b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "671bf6d57824688ae75ad3b49d415725d43017862f9d85202a8d63be984ec9f6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "20ba87a9bef4f13664e8c06c60c4badf66cd371e02d2ea76b3db27ef14edf392"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "31af2f6f25057cbd48052be1c199853a5c526d977f7c535383e0318c8cd886d9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.pkg.tar.zst",
        "size": 24976292,
        "sha256": "6313bbbaf9a68ed370a4f9233e51f84dd11a4c62182c6a00d3846dac3ac9ce99"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "38c2abf200b33d5c56cb8f979c084ea1d27d76155110b1955d4ac4ea1dfc06f9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.rpm",
        "size": 40146185,
        "sha256": "47ae8952a06db74e00f0788c679c533fbe3a1d2f4404145a056df1ea5d820f60"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b0aad30c3b403cf4c82adfcd3fff964404dbb5044eb05b4a2aca411631da067a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-macos-aarch64-nightly.zip",
        "size": 30139277,
        "sha256": "23f9aa3dcd3a1ed13eabddb6ec1632dfd8564fe080df6f20e6e4ad077943220d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261214.49221054366.1.g04c6ae431d6f-windows-x86_64-nightly.zip",
        "size": 29379342,
        "sha256": "cae81874aaf35f6361117c48de4d7d2a69d0f0c5d20f0c765a8220f6ed442e1e"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "version": "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "publishedAt": "2026-12-12T02:48:49Z",
    "reconciledAt": "2026-12-15T02:21:02.981Z",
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
    "tag": "v0.21.0-nightly.20261215.49433105014.1.g878e47f17826",
    "version": "0.21.0-nightly.20261215.49433105014.1.g878e47f17826",
    "publishedAt": "2026-12-15T02:07:54Z",
    "reconciledAt": "2026-12-15T02:21:04.180Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-aarch64.pkg",
        "size": 43194878,
        "sha256": "00c3f9752a86f0fd45a3bdac8dde7ed9986361b44c8c8829a22683c0a803cdc2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "27fc36d34575a4e89bd26bf6dd417889bfa3a0bc4e15b8cb16c94917f4078e46"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-aarch64.tar.gz",
        "size": 58209257,
        "sha256": "2466f33bc86d447674e0bd66b1eccf78e016baad2e7f18b007ea749bba2f634a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e73288a5231595a5cc84e3febd602bf2eb5ae3ececbdd18cfd06308c5586dd09"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-x86_64.pkg",
        "size": 48024694,
        "sha256": "d398c14981e13a9a7d7180cc5941b7cf0a9efbbc49295ccb47e49d3bb1ae738f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2c7fa7ec6335f9747c40577adc719bfcd57b1b7e675e4d4db60610f89783cc24"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-x86_64.tar.gz",
        "size": 64756137,
        "sha256": "70379f452d97267a97b5b3bf4d04fa15b21cbe50be750b601810f0fb2578751e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "2a43cb821dc6445132c3ade1c35246a6c36a819ea1f3fd21b371e8c38c731c00"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.AppImage",
        "size": 86854152,
        "sha256": "74bc7bd4c71476d314b14b34bcdf58d2528da07d1eacfdffe02f5e87137ef5e5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "471b131af50aba0a0369fffb56c0a26aad40757debad69a8a5f868f00ef5a8d0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.AppImage.zsync",
        "size": 297207,
        "sha256": "adb6677115b89d4333ba049e30d13f64756a3039dee7fa271080a6bb1a298843"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7a6c7b1bb85ce0ca5af52e5bfba5b078fb628f8cae37eb6b45cc2f92adedeca4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.deb",
        "size": 95642128,
        "sha256": "0b13ffbc4cee784cd9886292acf3c5d78f6495e47e7e414706190e3cd02a6a94"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9cbc755663378234e6a0f97bb8c59290005139e0f57329006465a7c1d8fb20df"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.flatpak",
        "size": 61773328,
        "sha256": "92835e4535aba9a342991438cfc9ad4d1a981b2beae570121f613d48f9f8d14b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fb7d6d468418889c0c1b49f1c8dd10534a2bba67976e31e61a0b0be9ef57794a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "fdeaffa27cd667c4fe7a00c11fab7fbf8964d05146004fafc4feeec9192f3f40"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "49573243d289be48c1f0c802dbb9838834400551e10a5bc9f2d88ee1950d3df2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.pkg.tar.zst",
        "size": 68814096,
        "sha256": "ad0306ca7a09252ff342b8627179d045f6f38b6ddfaf4360284e1fb44390f99d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bd61b4454d8c9d74a238b4d98e63f47ed75edde0742bb171e6486e91c54bcbb5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.rpm",
        "size": 94836154,
        "sha256": "3d233edaaee42584030c1154babe1efda445801a530652eabe894581ca8a4e82"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1c48f138df4bde8331db934938175e09e40dd212e516b05cbd5289adb9db60ac"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64-nightly.tar.gz",
        "size": 64631709,
        "sha256": "0d1d65964f67b8edf3b7e20bedddab5ab9031d6d34202498e57406bc2b445ed9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "60eb83344bdb1baa363d860af46e4b75c26dc69d863e37c580641fdc4447befb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.AppImage",
        "size": 91040248,
        "sha256": "3a582012f180c3b8b4279fb0df4b378362f3af2ab1befd7535e1a7a97678c2eb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "bce8aabb03655e6dede2d4559443b8d7f244da43fddbbc8b43de9f7d87049448"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.AppImage.zsync",
        "size": 311513,
        "sha256": "e80d87497aecd9f94d1c7075282214b5893ffd33d8c634c27212c5bd93173b5d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7a77a14c0babdcdb56a2864762c873192219fcde15be00e385ae78044e8c2e2a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.deb",
        "size": 98875110,
        "sha256": "4c71d3adb99a074e4b3dc1b148897441dc83ce74a885effb13dec783b3f3dc3a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3c4127df260bccd8884119f9b75eee2cb3678d7697fb94da1d6e5c84fe32c32c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.flatpak",
        "size": 67005072,
        "sha256": "d8390ec68a920608037616e24a949821a25525534bdb8d101919c9e6a0c9d12d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "337da6b20d8498c8d96821f2f816115a6f01f76e1d3eaeff9cab4cda62aa739d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "771eab0a81252793a3795b68303ad3f969bba878d932f4b0322db99ff3daa570"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "a9b115abfeb12ec1ce6bb4a09c6eff48c91fbb4f30c4a9805acdbb2baa27cc09"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.pkg.tar.zst",
        "size": 71874525,
        "sha256": "abf172872b5c951f4a326d4e81a3c1010604cdc68e4f6690b0f23a826142ba23"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "341a8f79aae16c9e3bfe51347a4c1d7613a1eeafaef3349c0767f2ac821b8c47"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.rpm",
        "size": 98248219,
        "sha256": "5575dad7842473d5ae2f80a40f34da2e888146e286d3f601913fb7b6f90debd7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8ad90f15029f2311593ce5b974390e8a8e1e9c1875e5fc0e011c6a8718592e8d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-macos-aarch64-nightly.zip",
        "size": 57921893,
        "sha256": "05c29e136dee4c3fcc146d254f2581b52de95735cf92c053f7ddfceefd893780"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261215.49433105014.1.g878e47f17826-windows-x86_64-nightly.zip",
        "size": 57636677,
        "sha256": "6ecb9f9088ef07806435d8e8a9683583cfd326973d07cb56d266754cd41650fe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "8d98b7e398eacd4d6a492fa0f62042305592177691ec56767242c6769245df72"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "4a517ebecb0823ba54b3b7df169ec978347b53ff0859b113082adb409a0e0ba7"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b",
    "version": "0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b",
    "publishedAt": "2026-12-14T04:54:33Z",
    "reconciledAt": "2026-12-15T02:21:05.344Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-aarch64.pkg",
        "size": 42804766,
        "sha256": "a69abdbc856ce9425590fa560a8edbdbb09cc610e5c18d128a3d40fe140e8076"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2f2b0e5ca48949688ef6bf0c67fce1ee79d9a27230d85d8f174900aa6826f94a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-aarch64.tar.gz",
        "size": 57458925,
        "sha256": "cb48200114396739270b014efe3e12e2ccff7f628f177002ea2a5433655ff712"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "512e7327312b05191c6b7018a640b890336c5250679fbd319d2e3cf2d3a8d916"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-x86_64.pkg",
        "size": 43780146,
        "sha256": "1a13ad7153dc2cdc88f3c02322a9c8ebd7a345abd8a60e8e52bb64975a48334e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a7430bf90f33582ad93cafe89457e6fa6cebaf4ab291419cc151c2fa23526349"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-x86_64.tar.gz",
        "size": 58543388,
        "sha256": "cc1b772b6b3961114fcd3e9b2d01bc3a9a8c74d18a255a4cd57cd10efbee5dad"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b6c6ffcc32d7841d76b8fa719516d7d18a66419cf418af97de6456d837b026e8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.AppImage",
        "size": 59845128,
        "sha256": "e16f9ce0631aef8bd7269f7f56dc591d0b21146a7addf6382087b8236e025b2c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "aeeb6986301db1e2d943cc5af23e79f642e015d6d75a11279adce7e74b15f8da"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.AppImage.zsync",
        "size": 204893,
        "sha256": "1a04493da41f07b6c730795376381818f77543e90094698cc0dcb0bbe470e812"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c6b0a43996a0b30ed1817ca2b326dc9ed50cd068eed500b82412a07606fc50a4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.deb",
        "size": 65582678,
        "sha256": "830b302e77725218f4c0c06c544c47d72f0d7faeac1c6da6f37d7ac4ea6b233d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5c6071881cb8f13e1cfb3b523e5d1f483af0554dc674fb9c8f10550d9080870a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.flatpak",
        "size": 43291056,
        "sha256": "3c1df8a295b2aa74ee06621b3b4f03d6cc914416fe9f9b10e94a2ec461407108"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c55b42fe7dd0dae6111dcc12c762dc774f2b0918bd93a35ad83b1f07d1fcd1cf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "6bfd5d7af22b58b46983c450abb5a5c2f96e928957a98f60ee55d298886c0789"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "c2c239c665e3bfc4ed280b729d735446e73a05f16dc4ee6710b045a1c96c363b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.pkg.tar.zst",
        "size": 46109763,
        "sha256": "a6231788dba6aa0d387e03aae0f25b7650a76df0892f9a75bc9b33f7d904c5e4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9da94698c081a401b310e202dfbf3484bc3e37c02c1e8bde3eff2cd561756a36"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.rpm",
        "size": 65053280,
        "sha256": "51bf750aed54488f9e0c4a3d0a865b506423dad4cc2b69e885c30402f1ff92c5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "470c70a7a7886a3ff84249bceeb5a4708eeeb1c5efc90b3725e9bc14bbddcec4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64-nightly.tar.gz",
        "size": 58659200,
        "sha256": "ace10f29fe926c116aa72c6bbaa48379eb71c0c7b6ffda0e78f02add27214a99"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4f78bacffea1723b0f9bc51b55fc3151719c1fb468b994433bb9c20d98f71803"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.AppImage",
        "size": 62409208,
        "sha256": "df095ae785893d3ecdab5ffc1d95d7834d11da6fe112da6095120e8f4f5a9deb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0d99e8cb5410a4812239afaa24ab11d6875b507b9556686754f66220fdba0e11"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.AppImage.zsync",
        "size": 213655,
        "sha256": "cc139f69c3ccf199c5d47089c72e50a1ab662d521b8e70b24961ae7f3a0c6d28"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "970ef50d7c2e9ddad6371c84462784a38286c917ffabd53112aea51c55606d85"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.deb",
        "size": 67505650,
        "sha256": "e847339d20ec5ed1011ab464c4051efdd04183fd8274f991efba3da2acd4d88b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4d01e9b066b24f4101cba239a76eeee7a8cffde4b81868af34c0a9e71ac4460b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.flatpak",
        "size": 46579832,
        "sha256": "a4479d63b5b5f0eb4212fdfa269f1be7eeadcaa497f7fe0f9ddc626705b46232"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "66fb1c0673ad2fc202ebb5cad9be08eec8688e5a3f1aa1aa3940ecf5c1a1bbc2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "2201bf4dbf9bd22fcce5e96eab7901e94173264ee3dd2082aea0d98644692abd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "6a6c46e300cb33741720dba1f529ad2fadd6e1548133d103bf9b84bf5b151f5e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.pkg.tar.zst",
        "size": 48115914,
        "sha256": "7929bac4686813414497ee19f32280e9124cc767ece335e7e1310438536f6167"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3610b9e630fa7cd6fe1bdf4350be0aa30c4393276e273be0e292dfefdaaca6ae"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.rpm",
        "size": 67110858,
        "sha256": "998ac1925d9f24ae4bee979ab3341125d28c17d27ff81de6c0364242b15b15e9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d35eabdb97df544134d6fa5fc5a2c872eca0e583c9d4c40114e28a14c07ace95"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-macos-aarch64-nightly.zip",
        "size": 53713766,
        "sha256": "a8b5009d1b755c700e7f3708fd7ebe246310572a4ab1dbd44704c2b1e73ecb10"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261214.49207040348.1.g4e8fe95d3d3b-windows-x86_64-nightly.zip",
        "size": 53389774,
        "sha256": "5601279162bcf7b1a122937ab50c828e346bf6c1b2a9261d53743b51535dadc1"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "f30569f841a2b13793d95e621dde52372f8d7a734b4796bd7842f1fa2e66ae60"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "9a49491de4b40a4aed92d7c3c96f760f7eca63ceaaad894405831f3f660ee105"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261214.49237897745.1.g44e20e77260c",
    "version": "0.7.0-nightly.20261214.49237897745.1.g44e20e77260c",
    "publishedAt": "2026-12-14T08:49:41Z",
    "reconciledAt": "2026-12-15T02:21:06.119Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-aarch64.pkg",
        "size": 47653890,
        "sha256": "c0bc8656679d25717669d99a3479c1ed2f8d677cc474cde619c568e7b89c05fd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e2ddb7bee22145986725fec15534ff9b512427bf0bad2cdeb6ce093f1597e72d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-aarch64.tar.gz",
        "size": 59884925,
        "sha256": "18e88d8edfdd52c755b26ac42ea1888c3d6682bf44bf3a579e5144c9314e77df"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0dcfc30ea05bd442169ef56d489c39c702bfec1e85d39dd9593cc69904c316dc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-x86_64.pkg",
        "size": 48557274,
        "sha256": "7970ce78a5668627e9c0275e0b7e384557762aa0248bb68ea69261aec33d9083"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "754ca3964ff70c47f2516bf1a07c8ea60bd81395666a6e2ee2270ac9e7eb6e89"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-x86_64.tar.gz",
        "size": 61148195,
        "sha256": "9129d857d9ac608eeaf512a3718d763902742c0c5fb8ac34318596fd2f9b235d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "39b57c1ca8ff8362d5cdd8004c051ba09ee1fe9be35ad571a46b907cac54d88b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.AppImage",
        "size": 68020744,
        "sha256": "d7e1d6d11b90d8d5f5ff7836efa8fef3e57271ed34fdb5fd7cb318268e68a2fe"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1f7dac32993ee5194335018d4ab2343da1d537ca76ba64a51ab3845a4a7c81f8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.AppImage.zsync",
        "size": 232845,
        "sha256": "6ba25103c7a5060f5bf1c1af509eac5ccfb6de94b4d1694ca4d7922e93df410a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "62fd792d7406c11a14b81889c3c6863225ffac27880b4a6dce99a82ddc5074e1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.deb",
        "size": 73865720,
        "sha256": "2ed91322ef5c80e1e1cbf9f75f8f8349e22ef9f57512ff5e55c4cb053037a61c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d821f31fd1fa772d82abac2043e3d0ac3fb67ab852a25d53166a4d8dbff7f807"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.flatpak",
        "size": 51014048,
        "sha256": "a0f1ece0c2302a894028caf4f6ea703d87ec080f318cbb8aec27ff9208cf7568"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2fde06eabbcac22032250661b6c29959ecb481a9163993dabef44c30fbdf0916"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1fab7eb59791dcff5c9f9f26cc6d929a4cac2005da7dfd4cdc84634ffae79df8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "e3c5fe4ffb5f2f838aadbb5cc759a28883802a549dd3eb8d0e1c6cd9da25e425"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.pkg.tar.zst",
        "size": 56470613,
        "sha256": "1c45231f15823fdaa9f9fd9840b307fabd17b1fa085818ffd0b3c951bd67226c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "34168b1c627063643b8d8196f6428ae7c365ee943dfd5319b322337f0baf0c91"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.rpm",
        "size": 73156554,
        "sha256": "430809d990f63ffaed12666917fd853167def64458daa00f07cce62158b95ae3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b8e84f6caa736351b1fd78331a6d1eb76f46e990e4cdeb86773f655210a5db33"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64-nightly.tar.gz",
        "size": 60075695,
        "sha256": "8b7e01d0a9df2feb63c409d098aa13c143439ece149c4b921dce2519ebd26a27"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9bd72ef4f0a9b958c595823f0ece05434c23ee4bf480be8fe7dc85d996eefc43"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.AppImage",
        "size": 71334392,
        "sha256": "d573acc463436ce5b98e1758b72a74357128e8a3761c5fb8ddf1e39164d18fd5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c5d35dc87f2e5b26a97486b7be3d01bfe7a193807c8d499ff016ed10db7c7ef2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.AppImage.zsync",
        "size": 244169,
        "sha256": "af7c18074aae20468d8cd5c0d81d242436c32c0199b2e67d97d0e79e5027130a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5331272a0b706ba4add94000541bc6335c8e16b3bb6f906e6bb89f4c68003b56"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.deb",
        "size": 76522006,
        "sha256": "c045aa78852a87e3c698911bc7aaa398035723b92691704abe62ed95dfdf4fa3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "74ea2e0e10272f1be098f805d69059a2efc21be190dffc612bbf6f460c31de71"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.flatpak",
        "size": 54930280,
        "sha256": "41dc9583c9bb57c565cf16f0048187e2e0f6346ba78cca709cac215a9e5b0036"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "385279e9531e3c938e0e56e04633bde078987406588627becdf0da525f3a7b69"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "27a37412ac7bc53fcf0fc0c6ff4b1250cab9c952dad4a1d614ac806562c93504"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.oci.sig",
        "size": 392,
        "sha256": "f81aec236b4abb524cfdca9599be087d66b8088e05df60f5bc3fb26f56285e3a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.pkg.tar.zst",
        "size": 59071433,
        "sha256": "0d1b5ac124b6e7df25eeae2a2ad233b6e5ddda3f8c88212fc5865bb6a2b8d41b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9807492b4b7d615c265d4eafdc82a6200b98a5b32775bdfaca09eb71810d63f3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.rpm",
        "size": 76023726,
        "sha256": "3a52f32e031c44e1da1ff13ecf6562bb436584a017078037a56c5d3ec1577fcf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4321b2fcbc4c59d09fef2b678fba481e84b330595a50ede0ff5b6f892bd13c9c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-macos-aarch64-nightly.zip",
        "size": 55640651,
        "sha256": "148db9efd0c82b5b6dfc06facf3a6cc435cd4dda47dfccded02fa27ea014bb03"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261214.49237897745.1.g44e20e77260c-windows-x86_64-nightly.zip",
        "size": 57194125,
        "sha256": "501bd09e4d583fee2e4b9dd3a45475722e34576445d0c051a935e0591fab6eb7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16953,
        "sha256": "bae07bab9f9fc067d6c787189513cf6ca78e885425c52f9d02920ed155fabbf9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6383,
        "sha256": "a0567a5fd6b9fa54b6fd3cf3d85e5aca8caeffe41ea29e8448733492ba59a5af"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261212.48953542615.1.gde655a65dd66",
    "version": "0.1.0-nightly.20261212.48953542615.1.gde655a65dd66",
    "publishedAt": "2026-12-12T10:00:50Z",
    "reconciledAt": "2026-12-15T02:21:06.492Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16732,
        "sha256": "4919bce4a544550165f3a720e34eb39478737dea6db5cd42107f14ebce2583ef"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "20054acfbf2bb89d4d30bd0e5fc65664c9c9ac3408810f54b09ed8d9786bff9b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-aarch64.pkg",
        "size": 67975126,
        "sha256": "68f9444a39e3eaa60cab1d88a77c357ae8e177adc126d96c2fd16c79a398111d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a7eb7f4525215e6f1cfcc364adba2f975702230cd80fc210b2ae3ee8963450d1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-aarch64.tar.gz",
        "size": 92152769,
        "sha256": "8d1e9f6614c37e49ab96237529168358e7d47ad1fd1352156d72c945ff302337"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8bfbf2a20457063b01d35b68269fa6d2b2c1a160095ecdb470faa437a5a615eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-x86_64.pkg",
        "size": 69839082,
        "sha256": "0434f316fb74f0a3cf976aa7a2e887092dfeceb7257a8aa7d073d1e70a46bdb2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2c0af6a32a6bebaf6d9678d7c8674098274d11c78555c374f0e7d07e82ce8231"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-x86_64.tar.gz",
        "size": 94795107,
        "sha256": "98d588b02361b9f1a4a1cf3c61189353f49240bc2e6e820ff5a40bd53d0db216"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e64438b17a8a8f4dca397ac154a26103bc76dfe27a2183b51801e7e4d8e5bc96"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.AppImage",
        "size": 135420424,
        "sha256": "0a3b42966101cd92889d7aa176a5fe1e340f770cc079731d50ef9d9451a8c0d3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "32f67ff1d3899b6727faa56f0157de4afabff69484e3dca279174129529ac5b6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.AppImage.zsync",
        "size": 231778,
        "sha256": "93bfc02413b042ce6ab51ddc9bf435bbd8daf14df82107a6bcc1d72f26b6fcb3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "32613a462da2546c7dd2abb66b48c2f9df2f5532c4c9a6d94c784991f5ef7616"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.deb",
        "size": 148761226,
        "sha256": "010b22c28b7c56fe34a50ce0fdab41660111b46edf039f907c6d8d5fdfbf4cc6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "dd4ba4c3a4972e03efbba39db88606d698ed2b94dad0303a152d9d33c75c705e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.flatpak",
        "size": 96829800,
        "sha256": "9e25ca3990ca855f8863952d5489ab75adec62eb4aa564b26a30ff884329d129"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "917df35d1f4da624211be3342404679ebba4efb9f9c96545d6f487666064f9a3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ccfee82d7520457425146587c40806b5175de4450e42d67f702b475fd4cdbc13"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "f330fa3d3862c790ea378d9c0556c17825a65715986496c5b2ce4bf412f5c8c5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.pkg.tar.zst",
        "size": 108598869,
        "sha256": "db75e8f868340c50e283c65e709bd5b407a0c050bac6f9fdee863a08a9915be8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4aec527307d44cc1f0a55dc1903734d49450d8aa1b596df009b59520a78d2a7a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.rpm",
        "size": 147503530,
        "sha256": "59d88aea00bc402769520f8739aefb014868ee3fcccd1554a88ab6bf0b4afe53"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bc67d60e341e833ac74b3886ae2f13ba595cd4d5c1e6068b3115dc246ca7ee74"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64-nightly.tar.gz",
        "size": 92427078,
        "sha256": "b5e3d86fa0e39164d9d555108ad2f16d895de5291bce3648b963a169d3cbdeaf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f1a526bfedbf830d352e65d449ba9e790eda1dc4a180dfe12b81d0d10b81273a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.AppImage",
        "size": 141863416,
        "sha256": "95725f72e9e797a302e2ea2318e1f2b750ac2c63b0312e14062fa6b8681fb874"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "25b896e78557669011270b4946a874e16fe998ce0887d90d51299b4a96912545"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.AppImage.zsync",
        "size": 242787,
        "sha256": "df7a1421873a8a3a321fe607d41a2f538e3016bb86a0d59d032583d21f5c5ae2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1702569c2dbf753a475f263eaa4bbf13d9c3ae73411f42b94986c01ad39ce8eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.deb",
        "size": 153985878,
        "sha256": "acd0a8fc8c9c0f6295b10e91906736a1428008de685a9253c868a00b0fc7ce1b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5036aaa6315c469d70cb119069adb05fdfd8e7f6c4719a7423213a1e10b00158"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.flatpak",
        "size": 104433128,
        "sha256": "44a483ac581c2edbd2c1cf1dd514a87708eb979143ad511b870cefb3cd591572"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d69cbb43b9a8c34996915dacf7bfe8547c37d40ce0e4e76c5d258e44b8037a56"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "489b8c87fe4d99ff53376356638653d9ee984bd1dc134799fd2148dba38f6967"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "3c33bb75b4d38d780df59611ff2a86ca103425520ee7ea0f59a695264f0cea79"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.pkg.tar.zst",
        "size": 113258285,
        "sha256": "f043008d866b4ae386e204b841b595f08dec595cc37bac37bc9483552f444db2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4cd35bb42640ff2e19a245c7824636aaf47bea47fa53176edc4730489010817b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.rpm",
        "size": 153030534,
        "sha256": "c64971b4324504c5c54ecbd647242964f3f9885ae21e07b2c543953d45f04820"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "12234b678cf97ccd497210060a746e2816a881d10b5448485f525d42265fa4e3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-macos-aarch64-nightly.zip",
        "size": 84289731,
        "sha256": "463d7679af36f072873e043b6a0f6e375430dc3397c20f7eb073f5e68552d622"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261212.48953542615.1.gde655a65dd66-windows-x86_64-nightly.zip",
        "size": 84974849,
        "sha256": "0327172d8aa728e4b714e95442b1185d61c7ccf12b0fc5a3858ba2e296307211"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "version": "0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "publishedAt": "2026-12-14T07:17:14Z",
    "reconciledAt": "2026-12-15T02:21:06.887Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.pkg",
        "size": 28670105,
        "sha256": "007a1a1c9ec764627f06aac404608f472b21ca5d8f4aa75d2e65b86996f16dee"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5363d4c553f6652298dbf0e4b1d553c808c783c1a49426dca6eae0932fe3b307"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.tar.gz",
        "size": 35239582,
        "sha256": "55222d4d4af634cc7cfb0e1d4fbb3199b3dc4acd9e5060f7a92ac81d43eacdc3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a19bf722ca2e7f9e5f25dc7506561fd3b084b7288ffefa7ca9df172570b932cf"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.pkg",
        "size": 29151711,
        "sha256": "3ee8850de34621678dd778099d7e7366dd35a07f657e1be3ce8f3f6e726dfbee"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "bbc1c66146c5c6102b7854cd0d70d44ccc6fb729f2cf1ff3ab485caa4671d94d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.tar.gz",
        "size": 35870188,
        "sha256": "774c09abb2cc8546c3f75ffc7bced7622b27ff0bcf600a3dc5f344c1bfb6c642"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8d03bfce0f0a7bc939de537d68b3b63f89a84db50383b10b2eeb06ab2c6831d5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage",
        "size": 34982408,
        "sha256": "a5866da504d562b9fd5c97f6fcd99ec34ccbe7cff6d28d140c7cacd100463a81"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d426beaa13e71c82e135c4952da178a03a2c59214d7c02bbbe1f44efe0d896a4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.zsync",
        "size": 119911,
        "sha256": "8928be72a6505077bfb1bfdb40ff18ff06606d45b2b3f8226bdd68aa25bb0c73"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ef7f50673cf51c5ca59e546d414385e0a34c9ed4f3bf5f54f70f0ea2dda57a87"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.deb",
        "size": 37099522,
        "sha256": "14cffb1759a616501a5e55b12eaf9774a6411da60300731ba3ca9fb083c206de"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8bc21cf5f11b64e6d6ec0259b4963e3a3e395486959a6f7a8554e823fa588616"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.flatpak",
        "size": 26606648,
        "sha256": "5aaddac7d827c105b650293c9a249f8011b1bcd94ec196a27e1539b1c5b5b29c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "771e0f6053c0bc8ab21705288f944bf47faf361568ff5806e2d1d2bef5581ad0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9ed3e380336edfc3ccf1b1c3d8ceaf2a54c8db7611fe7d865821d38e16db1ee8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "95575d9e41ef3b3d415866efbfc00aebb15c6e2e7f58a0efa0170d82cef51812"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.pkg.tar.zst",
        "size": 29726646,
        "sha256": "4c2339b5fb9d7125745a37a67e4bb5c642599e4481eaa9c99f9b8e15b421e2a7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fdaf488407d0c2778e8a5c9fe99d9a137b6635e79cc1dfdff9da697a878a2275"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.rpm",
        "size": 36796317,
        "sha256": "41482634f8bbf55856ad47cee8e68ca128b01574fef84d81c4a26a95f5349beb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2c7a8cd257a248a320fabfaa0701b7a03c2587639d8eab5127bcc7d83c74fa57"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64-nightly.tar.gz",
        "size": 34406880,
        "sha256": "b6bb4a13a61b622f376bb8da0c05f1a833782441c0ced40e81f70e78835c9f55"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2a29d68035f4922b5bdae473250e8e4655ccd8ac9c442e5874b19957b6839edb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage",
        "size": 36289016,
        "sha256": "6f6a913416d1cf7d567cee73b0d8250e093a7dd23828d2f1991020b0ae252f10"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "974dffd4596abdc4546e387e3f1b76ba2c87688a8b8af1d9772a3a6b0e6d4e06"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.zsync",
        "size": 124375,
        "sha256": "898be053f4371dbfdf5ae20c873fef92de03a82175c691e7db9b2465ee43d793"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "af21b667fe49630aa03c5660a5dfc5549e3a8869f39eb914533a14898eb2fa2e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.deb",
        "size": 38145396,
        "sha256": "9f628607b9ce47e39dc5cabe458ae19ef8e2943bf3197d66a3326d0c6678498b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1e413654fca48ea93caae771932eaf92608b1ce4de9b951744b00220200684b6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.flatpak",
        "size": 28245456,
        "sha256": "a0b5c7d3d8fd71642184801a2b982707dfcacef4a72e68f925fa31c49cfeaa85"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ec9153bfe054f9565e6a6caf27770ef7e87eabd31b574bbdb8ab6e0e5644129e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "77dda2850fa88ebb0ffec4c3831d2191ee3d6d6cb4b83f8e3011c3309cc47218"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "5c5f773ab9708cf1ed97696a541fa9e3ba2a36d81ff722de7552474cc229b066"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.pkg.tar.zst",
        "size": 28497297,
        "sha256": "2baac3cbf95180bf88d3024e26be4a926b577d6f47f104f6a8034e8cc6159f16"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4ce75da6282c007a2de516d84ee90cc1bd1256c82701f2a3b31d36cacb2b395b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.rpm",
        "size": 37918103,
        "sha256": "22ef2ca5e44074e90d8fc12800a084fd206db7143d8972c7f29fd7c971d6cfcb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9c252b0761cdc8afc2de5bf4d6c567899c03bcb6619516db88141faf48f39e96"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-macos-aarch64-nightly.zip",
        "size": 31913320,
        "sha256": "2fcaefc87dd764f860b58f9873a3750b82d53102b944ffd906fa163641b9e9f8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-windows-x86_64-nightly.zip",
        "size": 32035942,
        "sha256": "67c396dfb90719e731ccefc44e06d8f4a15ff8a15c80f743078f3b22cf10c5e4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "b604e38612366ec8934134fbfd489554d61e3facf5ea4eea8cf2a72e0885f44c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "8be9370e707c77d4af3cf40cb35c36aada2933581999988a641b6f7b1af8a6eb"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.65.0", version: "0.65.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.64.0-nightly.20261214.215.1", version: "0.64.0-nightly.20261214.215.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.18.0", version: "0.18.0" } },
};
