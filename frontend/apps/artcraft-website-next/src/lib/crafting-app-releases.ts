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
  filmcraft: { tag: "v0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7", version: "0.21.1-nightly.20261211.48703525065.1.g7d0359e78bc7", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", version: "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261212.48950674892.1.g4ba163843b92", version: "0.23.2-nightly.20261212.48950674892.1.g4ba163843b92", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de", version: "0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", version: "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e", version: "0.22.0-nightly.20261213.49052570366.1.g7fa387ae1b9e", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261212.48920653442.1.gea519a03e261", version: "0.20.0-nightly.20261212.48920653442.1.gea519a03e261", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", version: "0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261213.49079712089.1.g7374341f4754", version: "0.21.0-nightly.20261213.49079712089.1.g7374341f4754", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b", version: "0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", version: "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261213.49048452653.1.g8273ef22d617", version: "0.21.0-nightly.20261213.49048452653.1.g8273ef22d617", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261213.49062691675.1.g607466faeaf4", version: "0.20.0-nightly.20261213.49062691675.1.g607466faeaf4", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf", version: "0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261212.48953542615.1.gde655a65dd66", version: "0.1.0-nightly.20261212.48953542615.1.gde655a65dd66", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261213.49076996883.1.g689f07ff111a", version: "0.1.1-nightly.20261213.49076996883.1.g689f07ff111a", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-14T00:39:50.265Z",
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
    "reconciledAt": "2026-12-14T00:39:51.546Z",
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
    "reconciledAt": "2026-12-14T00:39:52.766Z",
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
    "reconciledAt": "2026-12-14T00:39:54.036Z",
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
    "tag": "v0.23.2-nightly.20261212.48950674892.1.g4ba163843b92",
    "version": "0.23.2-nightly.20261212.48950674892.1.g4ba163843b92",
    "publishedAt": "2026-12-12T10:04:02Z",
    "reconciledAt": "2026-12-14T00:39:55.227Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16373,
        "sha256": "4df5983bbb8535b3c2df6ce06cba52231b2c5dabd4f28e95ac699e36ac96b800"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-aarch64.pkg",
        "size": 75427261,
        "sha256": "122e3ef00aac206a6d511c65b20778e2f1cba7f99e0ef5d1149721b4b5767246"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "25589d480fbd0e5a8021d3831168b8460cfe4e9bb043dc97c70c85cf48123b45"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-aarch64.tar.gz",
        "size": 109712236,
        "sha256": "e1f64f59f61d270119d962c328c80c1d47d22f9f5cd8a88ac9b7035b705a89fc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "cdd46aaa505f1e04f11dc120d0bb791bbab0b33ea3deaecb6ad045b75cb901ac"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-x86_64.pkg",
        "size": 77612627,
        "sha256": "7dd71daf967736a184a3223903cb9c6b33051302525a45f7eb4470ac909b37f7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f787b91a5e4222dc5c71cbc1fc1af088581366c7742ed01e835250035e59e391"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-x86_64.tar.gz",
        "size": 113071501,
        "sha256": "652f97c74c6e82bebe1c6af4cfbfa8921d275273fa8c445b6ae1a7900fad6e61"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "49480200adcbade16a9f4ae369398a633a7f3bc4202997c21bc9fc91a25595b1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.AppImage",
        "size": 146328072,
        "sha256": "3e4e3b2e27b207b28139fec759c5a4238e8371a98bff51514905d7f701656b5f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f526564611afa01111067e3654be33849900d0c2286a76c0dd712cf66b182372"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.AppImage.zsync",
        "size": 250413,
        "sha256": "4d5d50c70977415495d01150883cf829044ba0452bcaf8dcab28fbe688ab00d6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "676f084867b879dfab287bc23e4e7c0ccb8daf39ebc22e3dc2c8f072ac700e60"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.deb",
        "size": 161397774,
        "sha256": "3d463ad13096b6c19285465fecb54f38ed31b7b30d3a3f2c0feccd8e018443bc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ff8b0009e73ed9b03f416f82807d69d0ab89885f4e941faf74e48937d714a554"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.flatpak",
        "size": 105544992,
        "sha256": "1ad1277d54ee168ad14e1f95fe8e5cdc3c166ea57bf7de3189395bf46cc2695e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "26906e0064db29ca610a037ff3148b1aca0a43af29c28ad93164e4c4bbabfc69"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1450d7b797f15f2274519f96d587fefd9af9a278610b4469c24ae9e66efcbf86"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "24ccea81ec8c9a498e42e6ade423c5e5c544432fdc4cf40b1fabab9572ddf012"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.pkg.tar.zst",
        "size": 114686375,
        "sha256": "61eca52d880e7809e6ba85a660f9ef0dc0c41a6e86b77abde1d7dc399efdd637"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0ba91ba808d08d68ee9b370596e0ae928b2430b505657e7a857e225e25a9ae8e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.rpm",
        "size": 160152183,
        "sha256": "35f89267ba31c475232b1a48c27ae047a3782c6c0b5707999634102deb06d755"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "dd759a23b98ddd3bfdec9be5315d03c9b844df4d345c7a337b60de300cc820e3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64-nightly.tar.gz",
        "size": 104263226,
        "sha256": "7b01c8a58720a8f58a5475df05175b934f462cc22c205c6059486a1444e1b7d4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c97dedb9e152158e274b657f7c439a165eb1ced46d39ffd6329988c14ef6787a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.AppImage",
        "size": 152791544,
        "sha256": "dd1485abfe25567c16c32af40a2d535220c6ed85cbfb58359990e467b5d89fa7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "70d438f9d93bf5632d8609a648b49c8241084a14a1412a495a0a3f9b5d56e4a9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.AppImage.zsync",
        "size": 261457,
        "sha256": "6b76ebe35dc34b08ec3cba6f6195bf596c57e00c90798dac6c0c8260b28b7135"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "31b74db3df5c9b3a3d9519dc503bdb1b03b76f4c1e1ae2a034e496bbc6eee1d8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.deb",
        "size": 166232478,
        "sha256": "d70c02cc366071d943a43543306ef84544265f93404d040c0a2213fc75c2bf6b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f5c5a6c46aa5dcf9d3004cf9fd193340a7725b443c18e4c165694be5562d61f6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.flatpak",
        "size": 112126784,
        "sha256": "86b0a912848895ea7db4ad71a8364377ed3f551bdc603ac6cb57fe9929ed3de2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c44d41fbf4b0df169227a5069acf567d7ce27d4513b401db3523e05caaeb54ab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "dc40caffa0d9c25d9daa61fb883f17cb86ee40950da2a865af8ee2a4f68f2d33"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "05192e2ca091773ce5e72918cb31946e9d6e47053aec025baf5c03e974068847"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.pkg.tar.zst",
        "size": 118689767,
        "sha256": "3d6ec02c7bc9c013202bfbed8b353ecbc43c2d5fdbc5ddc9c2c1981a03ec718f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f6ccf003922b65b754336059a9f29570253d040e3471a849492ba71f1d5a47c2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.rpm",
        "size": 165328185,
        "sha256": "bba45d97f75c73a90d51eec303d823b04f09818afa18f7d00e2a3b881205359d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3b0b54b0c2346410a6c7e2cfa6e344fc385cf4ee9d70085b14520100651c3473"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-macos-aarch64-nightly.zip",
        "size": 96193299,
        "sha256": "46b82767ecfe22d7bd2f14075166ed4ed3eaa4ead53cd220d3114fcc58cae5f2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261212.48950674892.1.g4ba163843b92-windows-x86_64-nightly.zip",
        "size": 99753541,
        "sha256": "8566a704623284c16bbcc98bc55ca05af51d2d647a3b94cc26757120b6b00bc2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "8f3930096f2720e418eca95bf7d8c603c245184d0edc51cce5bda1c183f6a308"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de",
    "version": "0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de",
    "publishedAt": "2026-12-13T03:28:53Z",
    "reconciledAt": "2026-12-14T00:39:56.601Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-aarch64.pkg",
        "size": 43120533,
        "sha256": "d17e0f3ff4d2a4df66b711f1b5b9c391afa4054e20f7edb242a517733125cc7c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "252aa0d8b01446c6a8ae4817c37c3955ab34897639fd2069554ac83c016fc81a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-aarch64.tar.gz",
        "size": 61238142,
        "sha256": "86a3c23944e6aa9e7b44fd37cc16a73ef686afd6d23e6f9ecc2c4d816539f2d8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4dbc6686ca02c3222ac9cb3f9e714c6ac6d71b36c2c70274a0c438b7ffad66e8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-x86_64.pkg",
        "size": 44933876,
        "sha256": "db43bae1e3157eb9c7f16d76aacd4e90c4bd45b97a3c454ba956d50daf03c090"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "154b316f215a6beedd1fad1f9d75298a04234d9547708658340a69967c729943"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-x86_64.tar.gz",
        "size": 63862891,
        "sha256": "136fe3d185ea647f62380678eaf6440b38b9fa342055c3f1b5062ee84594539a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ed199aa627e5a228b64fff3ed6c53f4b525d9ffe8a3c18fb4061a642e18052cc"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.AppImage",
        "size": 90069512,
        "sha256": "223201dd33a6b9d78eff25a5e1052485cb8190f5c8eac056e25ae383994fab4d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "18ac4e1ab25202c22ead5997999ad7f3a986d254cef4a4ec498e94810f0576a1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.AppImage.zsync",
        "size": 308203,
        "sha256": "dd461c2f8ab18b426f5395d9b72394a979b4e50d209bbb327418acc15e00c0f4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d25a54d77fa0f7be4972b888702e164252a2bfcb091973d7f1a4d179cdbbd96"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.deb",
        "size": 103036236,
        "sha256": "a40c7c4f6b51651cf6f0110eeffecbff1f52b374d4ca90f0b34fee1e31522f96"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "691b42d070950a2324ac8cf0e2474898bb77bb717a523bc4de31970e4f604988"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.flatpak",
        "size": 59122424,
        "sha256": "b6c13e1eb173bf73c7d9175ae6bbe6c59ebbb6d0cfc029438ef026dabf200daf"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fc3d92f8c6a18f46bb6d3fac684ae4f6973ac022a080a34f60a312252b73b14e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "82c64f422e232f2a6d6f4d7c926105d8b09c20c1c6debd337bf735d25de607ad"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "6ac2083e0078247697fdf243072409c669527953bcc0361fca784f44ebcc1452"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.pkg.tar.zst",
        "size": 68784406,
        "sha256": "e1f6b70226df11bc1cb3a7c78500061072fa7282f92f76219963cce630e14561"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f821683b21f9035d015e8facc2d15a4b718eaaff0d517dd34128e86b4e93c82d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.rpm",
        "size": 101917623,
        "sha256": "4448606d63fe5fee33a65d7ce9a7c7f88a9d2f566dd40f64313e1f88727067a9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cf1a189fa6dbc57b7a740ba1a34ddce64084d8d79565a001239e2484c1b964c2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64-nightly.tar.gz",
        "size": 57572545,
        "sha256": "1bc85172aa2126469c18a06d00354d54f92fe3a26f5809345ce91e3a34e75113"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f0020965fecde6cd8e51e856544eb6d67699390530070d281395f830a66f6dc4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.AppImage",
        "size": 96905720,
        "sha256": "7c8ee036cca1d23b009a1b9f37a6935691e27884a1ec7a7605f47d197efe24fe"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "00f5216c54e801aaa15e92254d48ffdd1b4d245af6b6681d15b0d8e360e612f8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.AppImage.zsync",
        "size": 331567,
        "sha256": "8d5a24c574763b4ba460f2e5361c187e1ba88ef23d61e2959dea7669e1f50c38"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "58fbe5bb64afb5b18f2b25624d0a9f3fff7e84b6f0a97b8a6a10d1bc97bae2b5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.deb",
        "size": 108190052,
        "sha256": "8609172793f217936796e20c6f74ff6446df81b96c4a15a7b73a278ca23b1f88"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "edb56086e02143efe696cbd6ec673bce5f70c0015c6c67b3e8ebb5f8194e9086"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.flatpak",
        "size": 67502352,
        "sha256": "fc0401c50a0c367bf94b3538c01b6094a19d5250cb9e386f93955ce97ced9af4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e4943a88496b1a410a276e23019f255a9193a9ffa1d264125b00cdfba9a17968"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e460a111d98491f5fb6f4c5de01e95f14880423c02a1106a3d1b9992f65e882d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "c9b0bd0c397208613cd49df57405639f65ec453b5dc3d038ae7be25af995fe27"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.pkg.tar.zst",
        "size": 73357889,
        "sha256": "9f7046d9a2b092b1ae5ef64b75b3d799ac75768ec605e38319598beb6dec2125"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e868338919d7d7df61d52c6571c9f7dc73e8c6e0ac9ffbd756fd9e841305329d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.rpm",
        "size": 107440313,
        "sha256": "2524324cc5e8118ddc4351ddb680cf3e9253c58e1cd9dbb80c9bf60f5acce977"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "00f4ab7a4ba276259c19e57c664ada261357d42118eae0da8cb603843c9d4de6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-macos-aarch64-nightly.zip",
        "size": 50204361,
        "sha256": "94a980d135d735234c9bb0f522211361f5f11efccf947d0d38a7d6de603133a1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261213.49054223337.1.gf57b7a20a1de-windows-x86_64-nightly.zip",
        "size": 53599050,
        "sha256": "e01654ec9a3fc17b5f30b5a438e3b1bac1f327cc3c4ad8d4b09ca9470ad0f0a6"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "43b2b8af1955f525ee13a371ac17256dddb8d03eced75ca3752d1d6e01c7639e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "1c519fc3a1b722db441a73087c0f804c07d8c99f56820abc504da8b6c41d58e9"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "version": "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "publishedAt": "2026-12-10T01:18:55Z",
    "reconciledAt": "2026-12-14T00:39:57.077Z",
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
    "reconciledAt": "2026-12-14T00:39:58.256Z",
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
    "tag": "v0.20.0-nightly.20261212.48920653442.1.gea519a03e261",
    "version": "0.20.0-nightly.20261212.48920653442.1.gea519a03e261",
    "publishedAt": "2026-12-12T04:13:54Z",
    "reconciledAt": "2026-12-14T00:39:59.043Z",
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
    "tag": "v0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4",
    "version": "0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4",
    "publishedAt": "2026-12-13T07:14:53Z",
    "reconciledAt": "2026-12-14T00:39:59.841Z",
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
    "reconciledAt": "2026-12-14T00:40:00.405Z",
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
    "tag": "v0.21.0-nightly.20261213.49079712089.1.g7374341f4754",
    "version": "0.21.0-nightly.20261213.49079712089.1.g7374341f4754",
    "publishedAt": "2026-12-13T08:34:59Z",
    "reconciledAt": "2026-12-14T00:40:01.900Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "7d6a262aa5290207aafe3dd862679b85425e8dc8a69c1a881bb0148a534d6b5b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "64095924e600180ecaca9b6178be86cb859fb06c175755dc758bf29215ab8a0a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-aarch64.pkg",
        "size": 83551339,
        "sha256": "29fa6108520e07772c6653d2f3f5c826660d8862e55ffe23f09268305d1b0bd8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "da065be4e8555b7111757742541362a13e15926366b60cff6493a620f7a79904"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-aarch64.tar.gz",
        "size": 120050624,
        "sha256": "1a261d97de6aa984a44d6168782825135e3d7626f525207366075a7a27b8b4a5"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "fa73fc7cd623825bfd0d5cd51005df32a46dece967db42ced8d3b7f32ead6ee1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-x86_64.pkg",
        "size": 85473553,
        "sha256": "9640de0f165a5685eff96dc9df41e3549ec82be1c3590f4eec63a32e9d3de07c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "97560eeadab6ea82ca50c46ef2bc1e079b11852e102cb7a6d5bb117307622744"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-x86_64.tar.gz",
        "size": 122972623,
        "sha256": "c53163a82659c8370e4abb4f2ac1c7dd4d68907ff90638ea2907b9b7681a99c5"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f989352f3e8581321188ecaeeb19ad2e003bb7ce5ab63d1a4bcad8480fe93619"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.AppImage",
        "size": 155650568,
        "sha256": "2c87ffa73027695b9d934b9f2dedbc372c4d5eeb9102101e7036d6d94900bed1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "15f71d9e57ff0bca390f1e1d63ef94fe9b6c21057c314a69292d19afe62e20d6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.AppImage.zsync",
        "size": 266347,
        "sha256": "64a8140007169ec18f856231423cab5b9d975ee4cb00838b828251cd8a91f655"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "005103cd613e065cef4c2897d3744c10d9cae9486f946b7ab551d9e77bb8c6cf"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.deb",
        "size": 172405070,
        "sha256": "c26df9264bf1107755589a6b495e726fcf204b4a3cc20663e6b6bd4add402596"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5abcbaf419261052741d09fd5aa1a72c950088956bdcf939948f543f50795583"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.flatpak",
        "size": 105646768,
        "sha256": "282155ec5146a876d2d56eaefa6d26d81211765703de14ef5dee6acf2eb64b78"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d2ba124e052df2aa8fe1909be3b1ac5615673c4510bf2ddf53481b2b54537d72"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c0756b317a737eec880a6625df586fe593477eaa3d776d4f1400781c2cbb4579"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "cb46c607e8933fad1f2cec22f39a898327a4c2a7fe3584d836c63e1dbe19882b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.pkg.tar.zst",
        "size": 117409998,
        "sha256": "82bf1512cfd478ba5df63a4136d61bd5a163499e855d4926b90ee303356d8e21"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "537f108d73621d1856dd296307f2d8ee5c018f4d2ab7aadd6f2a2171b77ae432"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.rpm",
        "size": 171127684,
        "sha256": "4fcfb535c722e7f4fafbaab3a89a5ededd3fbaf001894849f2b7e46b90830e7f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3995d3e2041dcd0f968a3fb6d2017f89d475caf37a86230e81fb0c38c2c1294b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64-nightly.tar.gz",
        "size": 122686616,
        "sha256": "a3c9ae10bff72d2c6e21b7ed6f9df05054272eed87e4c26381f3be2fa97f334d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ad5c98c288c7499af5f7a8e5784dc1f4ede2f0ec70733f7179307f915b6eb5c5"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.AppImage",
        "size": 161577464,
        "sha256": "570c4299ba67a0e5d310ab97f11ac8f5600794f84d7f43010238309bc9482195"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "eb898a7b5b61cd5a3d49a42db8f1db395f56a4d1025203410bf77df4809f680a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.AppImage.zsync",
        "size": 276474,
        "sha256": "cdba6ad5585bec14340a8d99715886aa63e85b6fbbd4d4216a49f38c1cc4e2ef"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ece337b833282eef6fc7de720973893b519bc2c6f29711773e4efe6502bec7ad"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.deb",
        "size": 176824696,
        "sha256": "c549e42bcabbfcc4d3be91b3f40f67097ac67f60c42f4dfd0fd1e12e91b7cb0c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "725941ca06208703456ac3e08cbee82f688c69c2af320af63f03d77d853862ff"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.flatpak",
        "size": 112601576,
        "sha256": "4fdc1b6404c6faf8041081fc666c78a2e50c0db93f102730771e79604c65df9a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6ca041838f300ac2a1b02674881db9b71c8349d6c58cdc87048dce94910d4d02"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "febc404beff8161bcd0a5d18be3b834fff92d699b09ab2f31ec35e84dc8b4938"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "424dc4e255e89c7158db8c8770e4f3183d7fad91fae1a1b6ce078b3dc79bdd2c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.pkg.tar.zst",
        "size": 121207377,
        "sha256": "8daf4cdca4c255817a49174bee5036363447e3197423909fe99685071daa391d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "016d3847c9810dba6095bec512b96b3ec76801f8149c4da6703d03ed66f97dfa"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.rpm",
        "size": 175814962,
        "sha256": "5c985d83fa215a934dc307cb8f0e61e7a0dffeae25d18230ff7db823bc6d8f17"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0fa465034ed20f7eb6581adda0607f1dc44584acf81d1189deadd5c973420ff1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-macos-aarch64-nightly.zip",
        "size": 113350280,
        "sha256": "cbc3653175d56646ce2f33b82bef373cff51add264ed179ef3796ba3db56681e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261213.49079712089.1.g7374341f4754-windows-x86_64-nightly.zip",
        "size": 111371676,
        "sha256": "155b6248c6929722015758682b7da5e4afcf8a60d622f393a6fd8ddd941338c7"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b",
    "version": "0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b",
    "publishedAt": "2026-12-13T06:30:11Z",
    "reconciledAt": "2026-12-14T00:40:02.691Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "2087818d80e7e0bec8f32325c6ac376343af1fc6fe44eefc69759b69e7e279f0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "ac25bd1af8d7e55597ad4a4418f0a5a537b0aa87f586b7bf7e2a3dc2b993c0ad"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-aarch64.pkg",
        "size": 21574056,
        "sha256": "64b9b86d3389a7812a3199e31270a70f8246318176fe0aca801c29633d5795d6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "439a5d3f02890d9bfa2c59dedbcbd424dee90a841b6f1d58fa408fc73f259a2b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-aarch64.tar.gz",
        "size": 30168362,
        "sha256": "a0d5257f3a30cf3e8d032c62fa94d3cb49ceea0ba550068b96bdd5886020565a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e5b0afafefcd079ac30fa8657558c5bcfaee8e4022173a164907dbcb184d4eba"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-x86_64.pkg",
        "size": 22264183,
        "sha256": "1be61a76d136e467683e03f3f4b59fcee3748cef44f5a41573fc6cb0e6209017"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4ed87687f3ea2a0ff5bd6357d06aece0bde6dd7ee54c907a3c71dfd50d8aec9b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-x86_64.tar.gz",
        "size": 31207832,
        "sha256": "94bdb8d7f8396e16d2031e925cfc9c01d4f89a06bec8aa2b62f6a10d7d322c59"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "100944aea2390067a3c18cbadda96fd0077ca07a997d45089ed63db97422cb03"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.AppImage",
        "size": 29698568,
        "sha256": "e9c1f11b615d230bd365c0faf47c714201d90fc51e5793aad9aa24218e19c54a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "434edce3e2c3650fa917ed2328d0076403df195bf6bc1782d76af22ae0132a22"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.AppImage.zsync",
        "size": 101855,
        "sha256": "6467ce4d1839c08e87a653fb17bedb42035e7e39f40cc64f4f74136cee272edf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a57e01da9dca8d1c56a785ef678dbb47e723b52ebba8f0bd322c91775ea66a49"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.deb",
        "size": 33318184,
        "sha256": "c4a271b587392c77fe41544de5bb9c3e1efc8dab6256612ced6e81dbddabaa4a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9468dca2f79146e12e1e9c8aa2225c1eddff74fee51eac2e01b8cd4d7167730d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.flatpak",
        "size": 19308816,
        "sha256": "01aa319867425505685e6a2be627a108648b9c07c49f1ae6e28ea1601f001eb9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cd392142c883429e321d9ccb46714b61d32ee9f07bd3f7f9b2d9a67041c29735"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "756b4e413ca6ffc194e9213368311832a91c566e107d0d5f6c14664a39cd058f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "25f48aec2ebf7607a103dc1c706b67533befd999edc8cdf2b422ec0c3e6a15ec"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.pkg.tar.zst",
        "size": 21367330,
        "sha256": "c3a57bb5d6886e5454e2d4bd8da55cd255e4f0495eb36a0f5127dab87ca3cc4f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3126737ffbd0847b233f51bf065a4cacc16f358f094fed0373f598ecda5cc417"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.rpm",
        "size": 32977207,
        "sha256": "8e9824d572ea46002c74a7292d9661ac838073708ff7c2d0fc611a0cd3b33394"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "55f3c06c286080c1aa5ba2432e6a2230a135ee9e1e4bef32f492c1d85c6f674f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64-nightly.tar.gz",
        "size": 31408818,
        "sha256": "274b1f062ce376997a77207de878931beb8615088c6325228ce0de7c1522ecbe"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a6fbad9398afe0889a8f32c0cb992411b5d4a75bfa8aa571b7516f161c73b81d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.AppImage",
        "size": 31869432,
        "sha256": "db152c183ca0774249f0f797711ee049b7f05da74b0bc3c2471e669dc039a52b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8aa6f5fd29ea6dfce6711fbbe687cb2b451c0be808f9fb0d2acd05f147cfaec0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.AppImage.zsync",
        "size": 109273,
        "sha256": "f500eef284a5f5e44bd71b0a7161bb9bc4a15c31e74d27653240b31d90a82857"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d82dbce5a777db94e4a3e750c8f548faaa0eb6e493cb34c62332900231a33044"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.deb",
        "size": 34933644,
        "sha256": "431b3ea674da9fd0062889d13523a54bd34ac5c2ff09f880cad0ad876e1e0998"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e9fcfc31b1e50028030edac55aa4c85f49cfe41c603f7b8f6d0cbab2654514c4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.flatpak",
        "size": 21883352,
        "sha256": "f0860ca47e2bc01d2af398d43049a49dff04f432b2a5d4e14d9fcf0359608024"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5bd62c12cb1bd6c7bc9226cf7c93b75715d967fb9a983496d4c8cef71496c82e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "177e69ba8ba08341141133dd0bccfe06cc64b0d20027c15b91eeff1344ccbfbb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "5944c2d69d42338869934820891dbe2c3452bafcd8add5a40185404f082d402e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.pkg.tar.zst",
        "size": 21900000,
        "sha256": "3fb0b94cc4aae194b47cad37ea7a99df598bb7d377cbdd4ad5578b68a2ced735"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4ef0bf5617b3d37100a16bcd6e18735df3c6ad3097cd0a336e1c5eb0184b25de"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.rpm",
        "size": 34690048,
        "sha256": "63df8fd0957d3837e315605ba2e148780f39d3afaf9e55ca8f3ccbb2d1cf06c7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fa62859b9d6fbb91d5d23c72cbe674c00949ef745a9a8abaa44a1beb5ad92c92"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-macos-aarch64-nightly.zip",
        "size": 25922969,
        "sha256": "85a86fe573ece9f7f8c7fc1217dbb3043577c8a03a7662715dfcbe99490e85ce"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261213.49072292290.1.g6e3848225d3b-windows-x86_64-nightly.zip",
        "size": 25398184,
        "sha256": "47d58bb14bedc4f309383d50fd2687312ad00c3b1b73dfeb97abacec12bbcea2"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "version": "0.20.0-nightly.20261212.48910772078.1.g720c81d951b5",
    "publishedAt": "2026-12-12T02:48:49Z",
    "reconciledAt": "2026-12-14T00:40:04.014Z",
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
    "tag": "v0.21.0-nightly.20261213.49048452653.1.g8273ef22d617",
    "version": "0.21.0-nightly.20261213.49048452653.1.g8273ef22d617",
    "publishedAt": "2026-12-13T02:06:52Z",
    "reconciledAt": "2026-12-14T00:40:05.148Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-aarch64.pkg",
        "size": 43166332,
        "sha256": "7358085c57fa7a074f5820ff344efa48cd970317ed8e1ce7a111b0fb114f5804"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f79f0e77b020123be562e99dbdc1b64cf9edfc8ff56c166b28f3212c9eab9b73"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-aarch64.tar.gz",
        "size": 58168294,
        "sha256": "ddc3bbd5f0ce574abb48dedd80eca12688ae3d91b1fbdd220afa424d5aa4cdbc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "91faf0b66f18f9b96498675183e2fe15a5d9dbbe67c5cd73075c76d2e8b9624b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-x86_64.pkg",
        "size": 48008712,
        "sha256": "2af076645928e425446f612a95da76a3729c28936d13482ad10cdafbd2cc02f0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "58cb8d3ee869c3d381c3cc6ae5c95c70f1b1103d472b858bec8141735f1865bb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-x86_64.tar.gz",
        "size": 64717069,
        "sha256": "0f508a693688808ad18d103c57a19b65f14e3fcfefefc0fe62513b33e10bdc88"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c602aee0418554d578fa3b565e5440ed8ce680367b288f3622ef542173a02f97"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.AppImage",
        "size": 86821384,
        "sha256": "85e34637af210f7eacea2fa36a9a58e58ff65acb26d8eb5d670cb94859589e2f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "84537bafc50ae0efacb094a4729198ecd2b872cea18c1733b579ba3e8a1cadff"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.AppImage.zsync",
        "size": 297095,
        "sha256": "042246103e5bb94fc02f6b849d1a309b7cf63cd951d8ef0b9f45d4e5670000e1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cc10d788035e2973e56c990997c9415fe1f113967565c04b17af3a942e0d7fef"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.deb",
        "size": 95615640,
        "sha256": "5132ae945308ac2203441643ef35ee31f5158d0885cbd636afa4dcb0988d5bf4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3bfbf92772672de475dfd4e1ac2a244ab63d44672a89a77d811df50b71f93809"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.flatpak",
        "size": 61736832,
        "sha256": "70b3020e3779612d4d51a19ee994ff5ad97bc39d466162c63c2b26c19aade72a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "35e1fc408e2d2c2484dc449d7d2fe4b98aa323db0e723e29fffb7aa47ec9c6eb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9bd3fcc6b0935141387eba28c9dd7a6653d9334906b2470d78f5dbba9f0a448a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "0490aad24a855989138eee9aa3e4982bd1d123cedcc8d69916c8747102641f18"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.pkg.tar.zst",
        "size": 68781953,
        "sha256": "45ce14484526b235c83da076d2203ef551988b0e332483d2beb9fa915b27fa64"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "be9ecd5c37e094a3020dd5254cd1127d87da3d81f5f56c4e47179f99f4e7022e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.rpm",
        "size": 94801311,
        "sha256": "0d3ef96ac30c07a687559dfa47cc7fbcc2791cba08b6938665909647bfb0b7ef"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "456178a434303d60ef904bc244ac853dc68a01ecaf032d73abc5b788a8b39466"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64-nightly.tar.gz",
        "size": 64589735,
        "sha256": "f71a6145c50b579e4edfcfb28cb9bbdc5b1f6d981a8baf6f1207cc570a2c5b4a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2c4eea3dc00b73efdd8f6bfb58d05e0ee5814aebe3bd21c17acd7d494088707d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.AppImage",
        "size": 91040248,
        "sha256": "234d1757b29364620bb75cc9e42cf5c0e83d17762769fbf9ca56e4b91d4c8914"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a47ca23c97ab4d6323ff831698d8bc0b4f1bcb29a0f5a28c6a555dd4e0c6fa1e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.AppImage.zsync",
        "size": 311513,
        "sha256": "1b0425b04f00c122f86a218e4fe75695bec63dc2e5836c418b8bf08f79c35b27"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e31e67e05e17940daf821be36957ed2046777cbafd37422594f363baca7b58b1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.deb",
        "size": 98798108,
        "sha256": "d3a63fdb2e857e6bd4123b7d9a3306d5e236e8e408d89bb796a8d28db5a0cec9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "651c759087e54979b5a488d0521bb6db972505866125cc46bbbdf8ae8b9bcc71"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.flatpak",
        "size": 66954608,
        "sha256": "b628fd9aaf0f85bbb093d0f47576561ac257177ffad7147534f50d3ef537d800"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7fe0e55d53dee2c7ce3f5b995b4f250d18bdb394bd396db5e0ba0ca5a8ee1dc2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "37811cdd7bf1b2f415b9e486cf91f03b9d825d60e48a01069d6cac0f667bd292"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "15b92fcc2775f5fd722e613ec10a864b8319a3e0db27c5c538dc92128ad38927"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.pkg.tar.zst",
        "size": 71821342,
        "sha256": "c21dd6bd9b0b89f1495d9474940bde2e35cc1379ad7cceb5bbb700314622db37"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bd957f95d0ad080449760dd00b27221ebec2718cb8de8230b6cf8098486cfd1a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.rpm",
        "size": 98181636,
        "sha256": "447a64d14c23a8b031a7189674078359c0c3ada30374e5f004c6b152f43def21"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac9970d98b1447642d6a88c78d4d9293e3786fe8880f9da73b882302f22ffcd9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-macos-aarch64-nightly.zip",
        "size": 57904683,
        "sha256": "92db8df481fcd83833ca5f1046546460f5080037cc9a2eacd26e24621d4f7767"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261213.49048452653.1.g8273ef22d617-windows-x86_64-nightly.zip",
        "size": 57619904,
        "sha256": "0443c7c84feafed215ca591d7d4e4c24e0c06ba490dd9aa6ee04ac2609631be0"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "e746c5ee219020ad1e3cb2a7ad50e13be0eb67e00a245699429b75b4b028a6f4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "35ffa88f76cb24a0992451a0efe6fe4992f1aea1c4f3ee14f52b209fb6150577"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261213.49062691675.1.g607466faeaf4",
    "version": "0.20.0-nightly.20261213.49062691675.1.g607466faeaf4",
    "publishedAt": "2026-12-13T04:36:37Z",
    "reconciledAt": "2026-12-14T00:40:06.354Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-aarch64.pkg",
        "size": 42807168,
        "sha256": "8ac22cc83a7f95cf6e292e26d60e4456cc7bc7467170a81e49cce81167eff9b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ccbcc0867f93466ce5fa8645e966f036969285a0b3c2a58547493cae561e2709"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-aarch64.tar.gz",
        "size": 57459776,
        "sha256": "d003cbcd718fb9fd0aefea60abb6ddcb4f5718495a76e40f3cdd8524f7bade2d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9d0a68f96e5eb200e7df38d57a6a1d6ef72307a078e4996e2b3fcf57b50eaf63"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-x86_64.pkg",
        "size": 43728287,
        "sha256": "7506be60028227058a3380a8a8eb5bffe26f7ee17ff2a436d94a03eb0a7aa7e0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a1d6361e53ced4ca4f8a6f367b139eb921103444803e9adbce900a4153f8e6a0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-x86_64.tar.gz",
        "size": 58539009,
        "sha256": "a4c8f2b29c69fc2b239a332d626ac276b3600d07cda53eba5247ca67d48ece29"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "21967db3ca34cc0ca955611261cca567b59b372734707f9905bfa58cee2ed93f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.AppImage",
        "size": 59841032,
        "sha256": "e66046dace7c34bf113d09820f04af66686f8f4039cd5789c479896677cb4c26"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b46d7a751c38d975ff4a91e993ae5502d4d00442dce2de49df25a237c6329116"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.AppImage.zsync",
        "size": 204879,
        "sha256": "00658771f14eed8058f487558df89f33f96d43ec9277473cd7ca3465692f5f5e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a690ec1fcc84ce7ecaaa25f24e7f5825f691d6fb5b4df34deebb498130e7d22b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.deb",
        "size": 65575144,
        "sha256": "1988f484d0aa272bce28cd9da8b3329f085a99f94189d04f38c0d4d56dc2e663"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "194cf26015ce7d806f8c3248722ad2829f7d7b194df8a81e249e97c4b519add1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.flatpak",
        "size": 42959360,
        "sha256": "348186dd4858146423da60f8e0aab2c8d844947cf88e1fb3e57fa9dc062cb78f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6ef2380147b8fc09cf646ccbd7b506c3e2bb0c896264251cdd6aac51895a4694"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "10775d4715752218ff1fc307feb2f2a0ea4f0ffa1b9a7099b4bd7fffc4c0fd2f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "67547ad24946138ab7533bcf7fc9c1d9c0330ac700e18bd1fe2b794698872b6d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.pkg.tar.zst",
        "size": 46103249,
        "sha256": "6d817b6e0c2a46b40a5e0314e78fbca93a3889b5370304937f8e40c9b9afb2be"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "da82a62ebbb627c36b68ff9a9d8d8158cc6ceac03f4c9a333b84c8df456f0f5e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.rpm",
        "size": 65050619,
        "sha256": "33d4a9303717d57be988d161b35b36c32d868f8a6f15853975bc4b17e3732c00"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "df6c4573e1ac34fa47a853d576f69157b4853ac34eba75fe2d420dba88a74113"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64-nightly.tar.gz",
        "size": 58644676,
        "sha256": "a88ee89593d34a16987708c365dbffa6cda9f48298f1c49850805773b8d8a8b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2cde51712247eb8ca81de78d9837a28953363e5cf44749175487021c8d251351"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.AppImage",
        "size": 62388728,
        "sha256": "d7e097152d485833148d0786a0e3a82c0efc9096b848165df947a746a2548b7b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "03657d247b9045fbdab1fe335c23771246cd0bd333aa9bd7077563770b78ab17"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.AppImage.zsync",
        "size": 213585,
        "sha256": "08d80f96b6f2db4105f4e1e95b19f679fcac333803c3fdb885116c45fec5b7d6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "81da3cd07f7adef5949c6b54051a3f1c294acecb1349033476c5441ad91ec958"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.deb",
        "size": 67478736,
        "sha256": "b2b231a1c1839d0b08dbf877c93bf2d8584612d6b8d420521776bcda403e5157"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d3d05f718a9aca72eae25f84d75f717ea6f6664e0a8d7d8b8044e865e95dbc8b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.flatpak",
        "size": 46567872,
        "sha256": "61df9b2c96af40f2d4d05b690d8a96ee957e8bbb3d12c3bfc4ab40d33f3fb81b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8ce587a97d8c07a1dd5d195d914133d691948732a1888a2842deb524b87b2c59"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b5c699d80937307d9d4be0ab5e9d45b40e3fccc77dea67a321f071fd580b45f2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "2dbf9f917e2e007eeef8845c9f4fb06eba1dcdd9db47418b83ebbf17f2a056d2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.pkg.tar.zst",
        "size": 48098232,
        "sha256": "e00a93b81bb19159454725a8a4752dbf4d97cf9673b6d4d2ddeb1c0c1963d4c5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a2418187a2272495bd2b99ba4646a7e684e04a934720188cf66378edcac53170"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.rpm",
        "size": 67089272,
        "sha256": "0423bff04964ddc3c7a2a863eb785e282fb1dc51292ece4e7422afc2985bd48c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8069c3e9a2d25017aba7874c52aa2d390d6d8dbc51a6a2f2185a169301c5db36"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-macos-aarch64-nightly.zip",
        "size": 53709371,
        "sha256": "5d7743a11e18fdb49fe32cf1fb9473b03353b939cea5bbb41c39b2bd38ecff94"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261213.49062691675.1.g607466faeaf4-windows-x86_64-nightly.zip",
        "size": 53391278,
        "sha256": "cff3a0de40f2c63cef49e6e029da0c86caa6a3d946519021673ae55118dcca3d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "ccab26c17f4deb8004711bc1e2948a244f6e819acf4da8ee712145672e2d1f85"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "364d541437e99bf44a1f1596e0ea907bedd99bea1dd5646afa508c94224532a8"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf",
    "version": "0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf",
    "publishedAt": "2026-12-12T08:44:39Z",
    "reconciledAt": "2026-12-14T00:40:06.969Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-aarch64.pkg",
        "size": 47594540,
        "sha256": "29c5e72b6f0aa196d74ec3bad3334711be1da4a1c17524f98decc0c0160108e7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f4c389af9c040934fb59f54abd3902a5eba028788c5554f16cd134528e0e0f48"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-aarch64.tar.gz",
        "size": 59865996,
        "sha256": "0bc974f462497bf517f9ea31d296c8cde1f6d5493aaae0770f62d07b5c649c15"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c65f9fac2ced65a852dd947db6de688a61d1bd5560f4bbfa0cb0082bfc0821e0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-x86_64.pkg",
        "size": 48529782,
        "sha256": "fa2fea7534301388890e33b3ed6d7c0ee54e50e7e9125f91cd3bfd1e8bf9ccf2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "053929df27a6218658ee8abead596f2dce3579386cddb2e035d453c1a68d6794"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-x86_64.tar.gz",
        "size": 61141452,
        "sha256": "0efa08f6f86292f8c5a949a82665cd9cc7dd57026df9a47abd8be1e8c2547d80"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e76c09d653283e01fd2287a25165f9d10d985192b84fa3b13a96482f54ad7e88"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.AppImage",
        "size": 68016648,
        "sha256": "8aab9478c02b0ee26d5d405c4ec61da8819b24933120711ef0cac9bc22074485"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8bbdb19a50b000edeef5d93c87aa25abc25981c57cd602e241cd09c94a174bff"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.AppImage.zsync",
        "size": 232831,
        "sha256": "8b8d678f91f1f461618ff16e2433967ae5267b22fa648c93a2395b21e3ab2c86"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c40f6fcd6b78cf99fefab4fc2ec754e7b2529473730e00bc6c94269125dcd643"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.deb",
        "size": 73835042,
        "sha256": "caf72aff4fda31342948a454b904b2953ee38354717a36b21b8a6cd68ec3c47d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "317f7ef635ffd40a5977ddefe12677966d2246a575705d8380d49e3e71f1b225"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.flatpak",
        "size": 50998232,
        "sha256": "0ed5d396df80c84dbe08ad011d9cd91acdc2dbe55ed26580c42b891f9b8de424"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5cfd85cdd9aca65bc735fa70e6937573463b3b177932f1d5b0cec55131a41977"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "96e3ba6d6292832c68d2e83fedd52d9ab9f694919c23311561136e76d30ecaf4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "881200251d7f42ef497050dcaaec77a4212bfb6a36b841b8774dc9fba4520261"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.pkg.tar.zst",
        "size": 56451691,
        "sha256": "7909ece5c48a59e29b4e62b44cb72382eb27eec5fd25c74d2992f60c0865490c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dfc79061915a15b3f7eff66de3d604dfb4b10aaef5714786f547f962b4bbb3aa"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.rpm",
        "size": 73122690,
        "sha256": "0eaef8140696a66f8e496b971bfd98f7b0269bf9cb20f9df3ee85e7eb36a4822"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "923ff69ad1f5ee920b5b28b6eabe8536327108070c5605c2be76ad1243704f99"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64-nightly.tar.gz",
        "size": 60052239,
        "sha256": "728a729bf8fc682fd9393408118f3fc0ef4d3ae6116a697a021001a990ffbc76"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f7fcd1a86896c6d332b829037da84ff9c8a2b5be1c1c5bd0120eba994075b3c3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.AppImage",
        "size": 71285240,
        "sha256": "7acad503229650fcd68d2a30e2b577a31e747d70a1d06df5c4dbef372d0fa9b5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "363f039bd2a39a69ad97c580c176c0a7ad143ff599dab1a5fe8fcbfaae654ac4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.AppImage.zsync",
        "size": 244001,
        "sha256": "e66e4797ed8074f9301f15c48263655b41aff0bce1af3ca1468ea7b17bd63c55"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9bb6ff631596b3312801f6cff44dd0299a72fbd242deb7351a2e10685762969e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.deb",
        "size": 76485796,
        "sha256": "95b0af3e085edd369498c01f5a46255b98b2a772b3f1d1668b1f8cca0516d9dd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d1b9603069384f51b945d8d88004dddf3d23eba228a344617d6863b9db805aca"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.flatpak",
        "size": 54910096,
        "sha256": "18bde83a8f4dfb4ef52622e7d7b6cb789c78e275fa3b27bc5cec8000900d28ee"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5270e2c89ca77b190056b5b1fc5821aee51ea134aa2f56fc218039d491b27c24"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "0b6f90103901d481529ae24588662b5679dac6e5d20190e9cfba04e352f0aef6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.oci.sig",
        "size": 391,
        "sha256": "01ac5bc7032b31a4cd5bad35f7076b7b7e183768e738923d91274c65f9e73277"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.pkg.tar.zst",
        "size": 59047796,
        "sha256": "7d28c904916a7302fd25798bc56270733f37d1744e22f375cb566edd9e078e18"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "06f5974fb9a9f0bf17d7572060bc7fc194c7e4fee98ad608bfbc1e02d625ccb7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.rpm",
        "size": 75994694,
        "sha256": "b7128a81d46982b2b0f31c110564ce6642e394b6469e204afcdfbb982a7dd067"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0506b33fa03d6e2e982de2ea3f2a42d3353612f84d895e0a7f1eab0cd2474d7f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-macos-aarch64-nightly.zip",
        "size": 55625064,
        "sha256": "878ed4f96c04d97e140dd05c2f6ac9ec90eb51de0be9586675206bcbf4a19bf4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261212.48947721407.1.g46ed8278a5bf-windows-x86_64-nightly.zip",
        "size": 57169511,
        "sha256": "302c302ea2c9a2173d04b2b1d02c5d4af1471212572717b964c6a1574f71860b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16953,
        "sha256": "34b71c68a96c3c5423aeb1a96746ffb76ca5f7740f2aeef9d1e2450e9bdfbb78"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6383,
        "sha256": "7fa00e2e75f13ca85b638d7d83a436f9600fa8edc26db09a6f76e82576887ef2"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261212.48953542615.1.gde655a65dd66",
    "version": "0.1.0-nightly.20261212.48953542615.1.gde655a65dd66",
    "publishedAt": "2026-12-12T10:00:50Z",
    "reconciledAt": "2026-12-14T00:40:07.364Z",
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
    "tag": "v0.1.1-nightly.20261213.49076996883.1.g689f07ff111a",
    "version": "0.1.1-nightly.20261213.49076996883.1.g689f07ff111a",
    "publishedAt": "2026-12-13T07:06:30Z",
    "reconciledAt": "2026-12-14T00:40:07.806Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-aarch64.pkg",
        "size": 28632632,
        "sha256": "c52f5c975ba4e54c6d331d84d9077541226fb2e95b4b690ae1a6042056090dc1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6b134d153a4ce62b44430d16334dcf7cffb92b320481c4488deb2a84fb6a0361"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-aarch64.tar.gz",
        "size": 35172203,
        "sha256": "06f49905e92881857c93c47dad0086134eb7e78a35aced92a1eef99bdf6ca68e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "320da943f0710cd0239c28e429f8fba301c0482115bd2720d23e844527a42e49"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-x86_64.pkg",
        "size": 29086916,
        "sha256": "6f51ebb755e107f9708237f4f2d6104a30cddef353a4787bc31cbbb390f31212"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "da6dc3647ab23782253874156ec7743ec0519d6dde0b22e050bd369678a53562"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-x86_64.tar.gz",
        "size": 35789640,
        "sha256": "db65ced0a9d540de811ed54ee458b7252e3cb51746ba7815cfa2ee2559f1af4c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b6b5e5ef98776b557b9e7da0eb63b366d4e278b4ee15035249afa7d99a39ce4f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.AppImage",
        "size": 34871816,
        "sha256": "93ebfa03ad72f4d5f572f7a0994e213666f6f2b329dbc4713d9ed316ea862b78"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a1d603b499ee599cb43ff19b338e05fe5bb0854669a5b1ef88cf575993aba3f3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.AppImage.zsync",
        "size": 119533,
        "sha256": "7581c43f68d5968aafc0cfe39c83d9fe6437671ce9c8a53f6bdd3ef5b2a94549"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5a7ffc9ce6c27fc4d4d74c696a309783ae035d6185a16741fb1534a6f609d4e9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.deb",
        "size": 36980504,
        "sha256": "67a4b62da8c37700a0d8a9f0d0f75f2da22f10fe11ff7516d60c7c779035ecd5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4671fb2c5d36f3c35d81539174665b1a67a3bd0a296c0b8d988877c9a203fd17"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.flatpak",
        "size": 26533368,
        "sha256": "bb55639a98a932aca0e916cb904b116fd063750440abd4922585d171b5a81f4e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7236cb64e2443db8f4096b0c2c59058d9df7518d6a1a1ce9093db6b15e496eeb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "13009282fe2b1c22b209ead47e5d03dadb5f00e64b6abc23d617258825337a29"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "50dfa8a0e165d8c33f29378e5b666c82808c45fa139d2d2a35e1d01bc5233200"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.pkg.tar.zst",
        "size": 29643453,
        "sha256": "74fbda70443a04a8404a1198d17544de5833d146ca34eb4fb9f92af3fd5ee256"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3c177b33368efc1bc1b699de5726201789391996eb001b77a8182e7e3863b8d6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.rpm",
        "size": 36682034,
        "sha256": "f4bd3c1686318b10c5723b018eae8a6d34bc28387a34029bf44fc9671b8ce14a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "673926dc648fddcc54ea31494bfe2edc0758a6fab430f9b3a82b1abe426f13a3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64-nightly.tar.gz",
        "size": 34320153,
        "sha256": "cbedeae8cf94765a2f73122c03dda9e0611fd6c7915f60afcd143f39a05f31f0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a75d498cae8b8473dbb9607fbabd7c8be6c2d75f27883c8f380e5f04e215e08a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.AppImage",
        "size": 36182520,
        "sha256": "3f9bdfa111f9016bd3a9fbd0868ca70877bd06a355e740696549f1f1cfd6c7e0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6a92ffa0beaccb9a0713ea03a6d23ff9cb764f540d90b20da97b5eb8f1584be1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.AppImage.zsync",
        "size": 124011,
        "sha256": "ffe2f6f242110707a77981c8860b9df668c0d6801da95236938d4fe3cc61ca98"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "dcfb43393326bb4959619c96fceb26a2a4728108d077289b435a7bbf0a9877d2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.deb",
        "size": 38026236,
        "sha256": "b75448d44ac7e2c8f949d7fd296b3f85912d3a8e07b6fee734c653f797b799c5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5c5c2f8d10bfd84ab4f72f2bfbcbf45f116adaa7078acef3e178a733922cc168"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.flatpak",
        "size": 28162032,
        "sha256": "913efe69e832a5b87dcc0442df49b1c7a247f5c93c7670f28ec771526b142fff"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0bf64b26e38e40bbe2c70bd5877d40b556ff88480f5a6d7a36a30f2b1cd39a28"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "84698ff89c3a505b46024b7678bb27d1f23f65114589c847385aa630da414df4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "ad85337d80a33e66d838b8564d64534ec0dbe77ce8314e033d70dde2e7195436"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.pkg.tar.zst",
        "size": 28428325,
        "sha256": "85cfe67ee4f523a78b59ff2c4ca718ea98bc8040626f69a10bba9d4b0f072e6f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "381a9e8abee7cf2423f20ad583312bf4f0d5db41e52fd32469dc5dfe21804563"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.rpm",
        "size": 37788231,
        "sha256": "ca97ea665f213538c84258c2f8f426513f1ae5a7fb0d9f649751f1e9351e32ed"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f0b4d42658d409baa44853509eda238b3dd55c425b97d63fdfeec2594e3efe3d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-macos-aarch64-nightly.zip",
        "size": 31840135,
        "sha256": "7b66e38c55582601e315b29c2a6ab09735747bf055751461fdf94dbd852c1263"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261213.49076996883.1.g689f07ff111a-windows-x86_64-nightly.zip",
        "size": 31961259,
        "sha256": "3e5e7a89a36ce010b59d8a7a3b7cdc034ab0c2cd64fa339785ee4634138d5155"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "1271a551ad4a9c038f524cd5abc9ee3de232d185ca9dd6a6c2ebbfcc010c4b0e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "93267591b63017ee1acc328f64c12817cb2f2c6d1dce7e98aecf9c9da477e383"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.63.0", version: "0.63.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.63.0-nightly.20261213.212.1", version: "0.63.0-nightly.20261213.212.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.17.1", version: "0.17.1" } },
};
