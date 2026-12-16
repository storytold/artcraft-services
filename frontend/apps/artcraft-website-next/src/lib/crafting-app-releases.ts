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
  photocraft: { tag: "v0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb", version: "0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", version: "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261215.49452385128.1.g65a0315353e6", version: "0.21.1-nightly.20261215.49452385128.1.g65a0315353e6", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", version: "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", version: "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf", version: "0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", version: "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b", version: "0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", version: "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", version: "0.7.3-nightly.20261213.49075019828.1.g9c352ba017d4", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3", version: "0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261215.49472492118.1.gf09c13792c67", version: "0.21.0-nightly.20261215.49472492118.1.gf09c13792c67", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971", version: "0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261216.49686247429.1.g8a193eabb444", version: "0.21.0-nightly.20261216.49686247429.1.g8a193eabb444", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261215.49456736392.1.g0a7149122223", version: "0.20.0-nightly.20261215.49456736392.1.g0a7149122223", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736", version: "0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2", version: "0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2", flatpak: true, appImage: true },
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
    "tag": "v0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb",
    "version": "0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb",
    "publishedAt": "2026-12-15T07:19:02Z",
    "reconciledAt": "2026-12-16T04:13:10.510Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16607,
        "sha256": "9802d2a52933d5b70ee405fe420b2fda36ab90f571f306a7c0dfd8f22dffc182"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-aarch64.pkg",
        "size": 116822431,
        "sha256": "4581ce49dad10f0ccbbecd802c2129359bf5434fdbd968854626932b7fddc999"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1c189817e4a42650b08270838ace11ec3d0b7ecae6ea6e734c30fa1bf4219d5a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-aarch64.tar.gz",
        "size": 159942780,
        "sha256": "beb35664bd5820944a65f9da6b2c26c3086f7df97d04dc27f9f55bd9912cbc36"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ffe884421339292b1cf786f7bab27de48e878cf88c4693dc8705b8748f806371"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-x86_64.pkg",
        "size": 120700043,
        "sha256": "a681139485ffbde3ba62e02b9341eed9a99ed43bd73e504f521c8135d0e38a1b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "449f5b8216e008d382c3384e8efe8108f211acbe9d9adbbcdef6d334f51736ac"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-x86_64.tar.gz",
        "size": 165178645,
        "sha256": "fcc2b64e7a88c4cfaa0a0132dd3d84a24bf2beba3114feca48871e3620611fa1"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c2713c819d5c32a6a20b19fc9e952f4e333639afbaca8af333e2cf98d919cb1e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.AppImage",
        "size": 198748680,
        "sha256": "9abd2f2911c37d9587d3b3b5ffd443334841d8e5fef16f321814d332abcbf7ca"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f2fd9d542d0910ce08e7eaa735e47c2ca80e80d0c18df377d756e17cc88d9066"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.AppImage.zsync",
        "size": 340003,
        "sha256": "0ee8dcf870760d05659d2c746ce0922d41b59f822016eb1358fa5bae65c320bd"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "17c5a74f0c8260ba424c88b5d18c480c667f0f323ccc8a91014e08e0fb27b5a9"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.deb",
        "size": 219600164,
        "sha256": "cd22d0160b4382a84a19b2e9760cf2bcbf71e9a3e7734dbe233f3d06e0054ac3"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "552e918b51b88419a45bb9be3896e8af06a19f004aa7a35637cf06fe7f3415c8"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.flatpak",
        "size": 142099384,
        "sha256": "a388edea600bd55b600e8fdd0130cd41811e350d1df627e1c0039999478f2cac"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "383322dffde4bb1fbb7aeb4a2d10b94805f9f9c039c6f804ab61b20a5b024924"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "80a2436cda25f136abe8749eebe9f705c0609c0d14a8c4f33fa141cfc20e816f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "aafb3d3ced284f1616548f50b0ab73b3d6cea0753362fc76b64cff9af5cfd3d4"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.pkg.tar.zst",
        "size": 159230058,
        "sha256": "2eb2e9686b101406f7ac2487a7f468c483ae7855a5311b0b12488099e308c173"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c40c78abf318b9f0e57782e493baa1371e471ed9481325adc8966b797b1c1ed0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.rpm",
        "size": 217553611,
        "sha256": "e740af9b88aacc0f667893efed96ad86fee00916c05e670a4e8e11aa748c0173"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b826c402ff4d870a71b89319d4ad4095c5b5128f2310d4d67b1200ea007182c3"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64-nightly.tar.gz",
        "size": 151800039,
        "sha256": "b85ddb58a6533cd23f7e46fd2826bca2e89cc136d985177a7f80af372e05639c"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "90bc953bc7b481c47f8e7bd1fa7a362c34d0084b10ca937e971619932d4dba38"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.AppImage",
        "size": 205511160,
        "sha256": "60c47a1a9a24bec68b04e579dec16b975e0bebd4ede8f2716891b6b94674dff1"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6435f4de16e6ae7948205ee9a988a777db36eb30275efe95069ccf450f80b777"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.AppImage.zsync",
        "size": 351558,
        "sha256": "cd61e52623f20fc868015468dc74f2ee19a20913df8774e134a42ce3b1409c0c"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0fa8fa9e4ac60c42be38956a35d72fb299c82c5786f7463a215eb67f915efaa7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.deb",
        "size": 224476054,
        "sha256": "5d6c346a9b630d88dbaa21dae456c9a989fdf5985153d683aaaf81e607fb76d8"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9046ed316bc5f07a09f2c42660d435dfe78c273244825a77527c9a47a8ecb54f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.flatpak",
        "size": 152263296,
        "sha256": "dee2a79561828109f51d2c5dcd2785f00faaf7516bec865848889ed4f30f86b0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4a6a7a2db469658e5c497ed74ef710bc39d860e4b5e2bd11fa1ef0eacf51e1e1"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "978ffa713ad7a08ae5b555c90675e864b0432fe8693af83cb823a2d00ffe43ed"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "b56c35266f79cb346c5010f22d5236a011dde673808d6efaf1a46c2a17763d10"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.pkg.tar.zst",
        "size": 163726563,
        "sha256": "3b441714e7a394878046982ec463d499356354296bad0fa866fb5e82874b248a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "89cc9767687775bf1748637b806ed41464b00700be102d54c6b11c177b0680c2"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.rpm",
        "size": 222909701,
        "sha256": "92e731c4fe7a1ae5a617ecd917ab5368ee1bb4ea2a7fd810517223abc81f10d9"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2ccb6134bc959b9a5cd752e7d29c0b5daec4683b2c06f21c7ba268e5b8cefe2e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-macos-aarch64-nightly.zip",
        "size": 139225145,
        "sha256": "abf4750ce8653a8d248f994199056372d839b1fe73af90f6a700c83081401a95"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261215.49467935417.1.gf488dbacd4bb-windows-x86_64-nightly.zip",
        "size": 148243110,
        "sha256": "e4d84a89d44b334bda4730851b424b1bdf7fa10e670eedb98d5e8da52f45498f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "8f54ace4352b558015e38c0e514f56047b8b03a58bf7dddc61408bd84ebbfeca"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "version": "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "publishedAt": "2026-12-10T14:23:01Z",
    "reconciledAt": "2026-12-16T04:13:11.740Z",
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
    "tag": "v0.21.1-nightly.20261215.49452385128.1.g65a0315353e6",
    "version": "0.21.1-nightly.20261215.49452385128.1.g65a0315353e6",
    "publishedAt": "2026-12-15T04:48:14Z",
    "reconciledAt": "2026-12-16T04:13:13.135Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-aarch64.pkg",
        "size": 81351748,
        "sha256": "8762b2b2bb2b1f513ceb3e0d2330debdb0e2281563599cbf777f7deafe43c677"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2db08d46c2963ce10c71187d3d74463192a2e9aba8d0d1bcad13ee86b8208e54"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-aarch64.tar.gz",
        "size": 111989638,
        "sha256": "d39f56f5c28c92eef2aab0a38bcbb79dd608e59c027ffcfafdde2f22cac2877f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "dadfff1d5d5d8a0ff733f0804e1822682127db240769780da3739d9418a9b550"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-x86_64.pkg",
        "size": 83498408,
        "sha256": "e543a7bb4ecfcb4ec296acb2e099812fdd5f16c018c10c677eaa1a7a3781988d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "23583b6ba1510a3a1d381a3e05b12b17c5ed2d06ac75dba7a9bc1f87a78c3e8e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-x86_64.tar.gz",
        "size": 115127585,
        "sha256": "d8d2e32593ecd591322a7d169db090270ff90357bf0f1c19abfbfe02ea49d7c5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6d81108509f5844f8da79c514b9ac93f87082a9850fd415de0e76c6e8277cbb5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.AppImage",
        "size": 145914376,
        "sha256": "07a828150906061158a6191f5e6873a2228541735956bc535d0dcc7063c14760"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5e4807e8619073b190b5508a49de7e4fdb60ddda12e712df440bdd872d4b0d65"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.AppImage.zsync",
        "size": 249708,
        "sha256": "7f9352d65af3c6ecabc3855926bb3d8218f09a7eff650c29bc6378d214f0f70c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b8964ec0b214a194bebe046c98b243b9edcf55f926d68c3e3a928a8fd1c645fc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.deb",
        "size": 160496248,
        "sha256": "e318a0911f32ba6454836727f026cf8a2d57c2ab0f72b366eda9087ad97cb1c6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fb1d64eb39a5036b9b0530c1ae29e308913e88bf6c30d8b95495ba51032300a9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.flatpak",
        "size": 103747240,
        "sha256": "66bbdfc2b819dca738f3473bde660b0b3d13c4c3ee9d9f56467a404dfb257219"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cd1fdbc64efd361237b676e126dee9a119448f5c8e9cf77b1f5d9af36b45bf89"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "98a0e64d8e527725258cee63f6ad464433a6e65acbbc575169e99aa202b03ceb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "0628c7134856389baa73effc693f0483ffc35c102c08feab21e7a90f758ab394"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.pkg.tar.zst",
        "size": 117101731,
        "sha256": "807966f6dd72ee1f165c75982cc1f43cb9cc9320e09efaa504a4125e6054a8e8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "736cc1ec93d681135f7212c5c55ca5507e41d308af1ce06a3206e1fc84f29bee"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.rpm",
        "size": 159079431,
        "sha256": "b1af3e96126a8fb7e1dce7fe8938d4245746a8b82fb7cecc2cb58f6fa6d2484c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c2bcba1ea9a158472141c9681685e0ee731610fbc10385177d351b5efb63f81b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64-nightly.tar.gz",
        "size": 107867899,
        "sha256": "2485a65393459423b67f3a7a6128509a6cc4ca8f0a4a4dbfa4ea2f3a6815a315"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9bddc3e062b2861127b7bf2d90a47e687f572e191006f8263c105a1938d00c6a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.AppImage",
        "size": 151583224,
        "sha256": "160224cb0b5b40d116886cc5e29d81fe18e7d6236a5da516e7932092c45ca377"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "14a2aaceeb4d93830dbd3335aa03bc79e329fb9b6750712f01575b853d690412"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.AppImage.zsync",
        "size": 259394,
        "sha256": "98552f2f8b1604be5c5f4243de60a4d53dd2752793d4b85bf7d1016e9af3a5d0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "af4e3408caae2e87c10fd95feece1b2d788f6e09d28612966e2305caea0c764a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.deb",
        "size": 165188436,
        "sha256": "9f5284422052028b909d19f6880407d71fcd3a4e9eabbd68ee8f1899b3ab2454"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1139ebc872505f1b24e88263d406e63aa46e9e9fed811e6fc08957abcde8c626"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.flatpak",
        "size": 111011376,
        "sha256": "d887db142d31c03014bb796ea967041412619856434a0640be9e989d4125861a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "90bebd03dfdcb5955359b1849499670748d7bcfaa3a9ed400ac0dd7d7c284365"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "cd5b40a1fdef5d49b8575fc72caf7054fdfa79b480e72964a46a99713c853be3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "f58e99586ceeb609f0831772f9a00046cf514b8e660364b8b8edafcbbb6203a8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.pkg.tar.zst",
        "size": 120823170,
        "sha256": "353ea67d0db0e18753352484ba797eec17c06c209d1a37867021566468230700"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f14b3207be5bbfce8be972d4d9e92f77c238c6d6ae9519a684bd6f1fc6a8e464"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.rpm",
        "size": 164094091,
        "sha256": "9cf75f4cb9e36e2437998ab73cb9de3ef8771c5e5dc55203812dd343686e9fe2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1cb9091f63363d79b1eb6413910240982bf08a21d47d977c045cfda95f0520f3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-macos-aarch64-nightly.zip",
        "size": 98472772,
        "sha256": "e46f65abb2b9848a54d38a6087947ff619083dda62dfa7cc974f8b8a2ec6b78b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261215.49452385128.1.g65a0315353e6-windows-x86_64-nightly.zip",
        "size": 102688846,
        "sha256": "b7c6bb437b7f0a24d1e4b47b7bf282d70b3d0c28356f2ac10684e77b0a0c5a31"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16489,
        "sha256": "247a626afc6c35b2b7c802beb7cff73f88ea3d6545e89d03c7d43570ee415075"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "049bbd5759701ef3ace72e50591e4d378108a95c31f6707a88a53dffc4a4b8e5"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "version": "0.22.0-nightly.20261211.48712057072.1.g2f6377ff837f",
    "publishedAt": "2026-12-11T06:18:56Z",
    "reconciledAt": "2026-12-16T04:13:14.370Z",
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
    "reconciledAt": "2026-12-16T04:13:15.510Z",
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
    "tag": "v0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf",
    "version": "0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf",
    "publishedAt": "2026-12-16T03:30:58Z",
    "reconciledAt": "2026-12-16T04:13:16.883Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-aarch64.pkg",
        "size": 44706931,
        "sha256": "c52f9df47071488a668facd75a66a278484101974a92c85cdf7eace9011be0a7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "82f52ecbfc5443cd76cc518bb29a4f057526d32f295d449d305bc250b3388796"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-aarch64.tar.gz",
        "size": 63224479,
        "sha256": "e89e0a1d2e3f85eaa41bbe113f9b9543cca73cb0bfad18ba19f95e8cd8e04b07"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5fa26e90073d9edb9069255c82f1dbdc27e148ca3fe4561a70e58cf1a8f3c699"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-x86_64.pkg",
        "size": 46624845,
        "sha256": "8fc5a2c79934c5829e7447d9190b160de7a84409f709ce616358d3e6e8e817dd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0195e14ac59f20f936738f84df6cab8533a2b83e75b53ec4c79ef7dd58631270"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-x86_64.tar.gz",
        "size": 65842554,
        "sha256": "94d44d1ef13c9e6a05de4cf4d4a7870748effaf4f1c949c4121cbd57cdf2b483"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9a06757e70485ae895d578ebeda0194faef4bd6fb358818f59f9c8bb497ef859"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.AppImage",
        "size": 92641800,
        "sha256": "115f51afc864b33e2ef4e1aaf1586df7ecd80915409d1795459673b3c5c3151c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c3c7ee4a4043ebeb72931a0d1d4312ab5969efc340258ad59658c9caffc0b347"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.AppImage.zsync",
        "size": 316995,
        "sha256": "d4ffd161e7cbe9ce95e92c360aac887ac9dac6e6071151b858eacb3710be5c51"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0bd85e54fd93c0e6dde3b13022d34ee3127b41321c0a7b870cf421762616ccdd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.deb",
        "size": 105621664,
        "sha256": "610b0b14a328f58720a257ffd988e22211513f48e6b54772fe35d68a370f699c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "aa9bf17a00188d1c579d9a0b35d820994ab713d2a5e3140eb9027e9e7a004a5b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.flatpak",
        "size": 60514408,
        "sha256": "896ebbfe5f5dea72c5fcc924f513c1853b9a35f398f2df42fe2b76d076ab92fc"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fc56775073030e4f9981056df51d8aa6afe600ecb09bef1a84890fe905cb08a2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "d6c94b3a6ff24d712f42d2ea1d93b3bb740bba8f415716e12f45a247a269a8e1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.oci.sig",
        "size": 379,
        "sha256": "294c8cd3153c8de4184c358ad65b0a2520ae722bdb4d279a768815ac3162d402"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.pkg.tar.zst",
        "size": 70547642,
        "sha256": "e6d6b453a78ba9e5c3d6a3386470fa4f11014a2a0352583c99be85c4db8648e0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ef791006be5e88cb01a107e2a9f5ab456c5578155f61ef25a38681c07b2682c8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.rpm",
        "size": 104496346,
        "sha256": "3471277f0e4acc1313f5c8dd01e71494a7acd706de0dfee9810731292118952f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bd80cb3437e2eba1244c7c1461fef6e458e3fd5c0aa5b4a88819b0563c3347e0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64-nightly.tar.gz",
        "size": 58954804,
        "sha256": "7b370d46f7614e8e07499d1a9eb833acd8e1d1c15c194e614d157334ef86e711"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ebd920678b3c43c0b3bd783a3b8e8317dcff7ef238e02ba2595bdfd0ed89886f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.AppImage",
        "size": 99396088,
        "sha256": "b2750e3eefc3b832055283f0ed62266e4d70cc313864459bc7e8add74218491f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e6845c2a26241ed2d46abb8bf9e69dbb1c3c6aeee8f26b81f1149be2ef9ecc83"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.AppImage.zsync",
        "size": 340079,
        "sha256": "a59b616d99b84904cadbbad20c40b1b9a39dcf05cc343624ba6170230542d3eb"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fde9a726199306a3bcf9ea37faa303a86d1fc0c686c2cf91a94e73c28b90fa1c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.deb",
        "size": 110662050,
        "sha256": "e09cd8ab55e6289342e692b2ae5df268b806f31cbdd7734ccfc8a7f1e3cb1d7a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "93ae2ada80f6d2b14d945f96903ba44c7329b68a1ddfa5401746d7decb93e109"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.flatpak",
        "size": 68930536,
        "sha256": "8039419bbc7bd2e3378e7901d346349e476991c83aa547b5636c93caa7d74837"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c1293439edbcb86a7e911c95fbc837387f1547a5fc261774ba7dbf11fbd76476"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5e9ad2c8ceeb184fd3a30048081f616212e40295b42ddd29eddad16d658e9ac3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "1670da560aa3482a578be7ed5cdbfc2af10a62ac7247bafd008b3a125e3061a2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.pkg.tar.zst",
        "size": 75000203,
        "sha256": "bca24269b93a65166e963a10442a2ca19a2f2868633732a9e621b7009a7d3c82"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "42870f43efb4d64feb1f6fcb505b4d303b35748799a2585f3e3a0af0492a0a53"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.rpm",
        "size": 109900936,
        "sha256": "0bb6286180adeb0e1bc365ffe257249d73a69cc6a3cc3c0ec0fcac76c5221b78"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "903e6dc01017fc183da5bfedba9811827022e02a23ed57860f5bc2e88d0820d5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-macos-aarch64-nightly.zip",
        "size": 51508470,
        "sha256": "d5e7186a938d6d168b628a1e121a22cbdde4615ca2f8c7e6ffbf5518546fad5a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261216.49697810287.1.g40a9e70bf3cf-windows-x86_64-nightly.zip",
        "size": 54860593,
        "sha256": "9c0a4b1eb13a10adc2ff1bd228480ef073720e7b91262997f9771caa3b4747fa"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "7ee77904b634b48f126e6e4605bbb4ef89141de8e100dbc62d5cc35474782711"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "24b3eb25e115af73c4f839245a19d999ec01da022d52cd64054d768f78d23b86"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "version": "0.3.0-nightly.20261210.48438955287.1.g6571a734d0b3",
    "publishedAt": "2026-12-10T01:18:55Z",
    "reconciledAt": "2026-12-16T04:13:17.422Z",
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
    "tag": "v0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b",
    "version": "0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b",
    "publishedAt": "2026-12-16T03:50:03Z",
    "reconciledAt": "2026-12-16T04:13:18.643Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-aarch64.pkg",
        "size": 76728910,
        "sha256": "00d2592981d958275de279070fd97ca77244ed4c5351c42650d30e644a79b669"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "fab69760d08894b3ab2d8a2d8782e92a50b2c90e4a70f3b7d72f44b5e49643fe"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-aarch64.tar.gz",
        "size": 108912514,
        "sha256": "06fe76b981ec11a7db18db26a0117653341823a15e31c9cf957268cd9e73127c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "81a995b1032a6065341c5b334852692f4f8bdc2e6018cc45dd616b794daab68a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-x86_64.pkg",
        "size": 78529072,
        "sha256": "e651c478f2375bc2d53cabd02a3c7e0984d85b4ff699b876cdad252c5f1161c7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f9ea369d61c6a70c32ae81878c6a8500c4b7777d9e031f10221b65abf0830443"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-x86_64.tar.gz",
        "size": 111608751,
        "sha256": "49da6dd8f20e08a9d795395fa99c17200fa63d06aa1104e26f12c47bc6749ff8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5aed627140396407fd902b9d2ae455cecfbe1a8a7cea84e416815075e52f1598"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.AppImage",
        "size": 159513096,
        "sha256": "34f5be7e5bee3002b8fd6b34ad1f35d9116a3a2da01a61e1f7e906a22e71dbd8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "58bc04e218364667695222a4bd2df1bae5b0d650dcab1e467d83f8939290b015"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.AppImage.zsync",
        "size": 272952,
        "sha256": "32404525a81bcdeffd9b25648014cd200bc3833312ebeb70a9fb538e80454745"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "497a038726a395627eec3a35f4f3b59c10b10b7e2d0b8c78b4460c695fe44455"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.deb",
        "size": 175275552,
        "sha256": "763d50d9e67c166f86a93794a124962990f4761686a82828b9cd8940a1519bf3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "527992833f3ea73d4330b19a89198d6e0b07d9a5021bd3a67f8c877fc0a116fb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.flatpak",
        "size": 106496872,
        "sha256": "cdfde8422595a00cab1a50071c8d171b5528078a555e056613b49f5ea41c7645"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "285f081e2fd3d5b5fb8654c5720c6a9b139ad8dcb728af1f22bd912c498c83eb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "66493bd6cab0fd39e01b3bbff68a531cf78348b7f96096d0bfabc4c6e1b03e9a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "18add88c9dd3b3fa99a100e39159f019133bb5e55934835cc402a0276c0b66de"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.pkg.tar.zst",
        "size": 118450969,
        "sha256": "e42580223f14fc55f59c3cbdbbeb6df6d24fe49034748b7c9d23993a115bb14b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9720dd7b48b8b8ef245459857dc5630bfa38448be36a055ccd37d466e562e8ba"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.rpm",
        "size": 173928397,
        "sha256": "1d67906cbd8d6e674f17a62f050777ad126dbb380c794c605ab9a1f236cd55f7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0fe7d3085997ae1a4f346cf8f7afc7c5d1cdca4631c923c1b69de4c341209a95"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64-nightly.tar.gz",
        "size": 111300186,
        "sha256": "a3941d4b56bdd03b327c95d9ae4f895fc2369e0ffcb021167661ebde63f0c4c8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0f50705e6f713502844b9b62a9a9ed3eec94b2be0b334fb8f6a7488ce52f2aa2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.AppImage",
        "size": 165448184,
        "sha256": "2c5155e6b723d929ba3c97e71074e727710909c808f40bcb8cacc2f51d513e98"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "58a97b3b3e8f0f188793d5262b0c4f6f8ae7e06cd138c0a9f694b467dc2add55"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.AppImage.zsync",
        "size": 283093,
        "sha256": "270629d7e7f293c4d4bc6581e4b6465eb582d42b4fe180d65b9ae713a443c309"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "701d148adfc505cb8d5784ffb2f2802990d0e8db9eef27362b699df9ce9ee194"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.deb",
        "size": 179878236,
        "sha256": "93a1bafac9fab139b389b6698955dd22d446f699ebb089f6921fbabe1def5953"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2f50f1e27807a7c5dd8c88e10f6fb8427da1fb3dffb4e29f237a435bd9f19df9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.flatpak",
        "size": 113495128,
        "sha256": "facd07a1d85c7b231cd5a1124970dbb3cf666b728dd5471a0b75d2328f287532"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "449c3ba11b508a41881e484573fd3a9b2b34edaaa43cd37c4a83372dbb9067f2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1a475494da83f9dd175a4bb7acca87ce5121d135867ae1947e4b2b4a71a7def1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.oci.sig",
        "size": 373,
        "sha256": "8dc27a83753bc766dc141ed9b5711284a4a3b66a5e5d4b3ccdb840f6e086c0df"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.pkg.tar.zst",
        "size": 122559284,
        "sha256": "d783f2954bd00df21e9a80fde38d2e276b19ddbd1f1e0cf21e255395fd088e0d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "63b99c7d31401130e5ce180ac2fa309325df8178ef118b9b32bde3c5fac1b7c2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.rpm",
        "size": 178749013,
        "sha256": "475d0aeb8f477f5030844dcc7182cb5b7fbd6cd2fa7f1d5b7663ccfb4c68cfe0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3280a3a65cf5731d5a31b3d5d1c71521803f8162814281cff60b787e46707ca9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-macos-aarch64-nightly.zip",
        "size": 104302408,
        "sha256": "0101e1b943eaaa11096cdd1e1bd246c82c9062904cdce3439327eba27a785f8f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261216.49694461114.1.g68a13f93a57b-windows-x86_64-nightly.zip",
        "size": 102303103,
        "sha256": "85b973bec049109c1261cdbfa83857adcd293c1fca9e23f0bb598cf33e9289b7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16720,
        "sha256": "1254836955c474f21a8d408ab2ad3224079df957f2b5de770f251eb6b4081ad7"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "041af20b4fba542e4bd0adff74eeeefccd7b938507a1540415b1ab7b19f2b19c"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "version": "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "publishedAt": "2026-12-14T04:28:46Z",
    "reconciledAt": "2026-12-16T04:13:19.525Z",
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
    "reconciledAt": "2026-12-16T04:13:20.243Z",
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
    "reconciledAt": "2026-12-16T04:13:20.997Z",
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
    "tag": "v0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3",
    "version": "0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3",
    "publishedAt": "2026-12-15T08:57:34Z",
    "reconciledAt": "2026-12-16T04:13:22.203Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "1feb6ed8ecf57a07897c429481079ce1da6cd21797edb22d41de8da02fe34189"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "6d7dc550612cb094b2bf388fdf271289a23e214e309cf81168a3e5f459953929"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-aarch64.pkg",
        "size": 85082758,
        "sha256": "5d00a5feae8a2d570c062b480a995aa6d90eba33ddad1ba0bd85221b9274b0d2"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1ce3afbaa4373e24d51addb75a95dba34779877ec42b80d2e2d7ca1c25596be4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-aarch64.tar.gz",
        "size": 120482937,
        "sha256": "bbb2065267d1e48cac7ccc112276215bb807fa6bc4dbe863a29d8b0b61e46a57"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8a5c01278367bfd7b72b00b21d9ada03f64494e853d15aa6a2f687670c72e276"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-x86_64.pkg",
        "size": 87005789,
        "sha256": "b48842b1c873c8738a82300f642d40b8999f67381ad93376bd90f6d46fb19f02"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4206230962172c2449d18708073e491e3ce5f4b7abe3480da3c0bfe123ac6984"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-x86_64.tar.gz",
        "size": 123403063,
        "sha256": "8a8649f2f77297330919310d4e9dbad9c20655b27889cb959cb69084311623d8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3e08cc6ec9d492770432ad99c6e9849cca15dc1334ec3e64600a87c6ca2eba0d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.AppImage",
        "size": 156264968,
        "sha256": "e3dfda8df247ce24a2f8e55d517568e18f515d7ea1e6c715e00edfaf762e401e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bc046ec74a8afa9286a0d5c4b73ca43d7e3be1296261098efe9db26b7fec8bb6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.AppImage.zsync",
        "size": 267397,
        "sha256": "b4d19f8fea44291084889baf6641100670bbd588c288cf49f5c4d8bf122b2304"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a84682b74d1c6eed79005dce1167604112779bcd8e924af5cc886987268ba651"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.deb",
        "size": 173162654,
        "sha256": "57fc1d0850006008e43381c1a7078a6c13ba53de43317d5fbb4d4fd8d0e874a3"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "dfb6b26d7a9040bce926085f879b9227745d9f285c96ed2af137b977dcbd71fc"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.flatpak",
        "size": 105749456,
        "sha256": "090212cf4cbe95a006ba2e628225d94ca9474b54abfcd57fba6c3142b4e196ca"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "234ad17f55be35f462aeb733ce604f18ca3ed9672fc509711cce9b08819c9bdc"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "536902a22fe6cfa00db8bd3d9e4fbf213474aa582a59174fb42eaf398a3c576e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "fa6ac6e95bfa9295c220b343866406e576ee89bd297950597668c314c21345d6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.pkg.tar.zst",
        "size": 117895047,
        "sha256": "7439dfcf05573ce9a15535e324e25b713ffe4e48f418c98ee988779e0644be92"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fd90cde8e15b99e711c1ca05c18d4d10d18b918d6aaf4e09cb37c69c42241ed3"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.rpm",
        "size": 171860817,
        "sha256": "d89d339fa9eb0174bf2db3b8c917cfa28a62a40fce4f9206104c4fba2255ba52"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "55bfc6faa99434a435a2515b38e09e00d1f867e3b1816a58e2f2d7f5abdec9d3"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64-nightly.tar.gz",
        "size": 123296998,
        "sha256": "c1f9f608c4bf29951fb99a2d126947ec2c29800d010c7dda7a4843917d25806b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d9e87d77b7a362a95e44307f5ae7386edbff3e39b3c8888d51fc703371162e2a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.AppImage",
        "size": 162212344,
        "sha256": "78574c3a28739bbe15dcd5e984e365c4a26cb64a84aff00b281aac706c896e71"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "69294b5fcbb6588fcb22117525d46cdf72262a2923c057f940e18cce37945827"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.AppImage.zsync",
        "size": 277559,
        "sha256": "af87a59302fdfb828d8c2f9c75fd5ae8f40dd3e3a4e87242dac74249fae9a235"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3eb29108f7dc8e220bc97460a87a20c1f53804590a94e8ef62c3e00ae853d58"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.deb",
        "size": 177598444,
        "sha256": "5c07f9d87a7527e2a2a53f1aeb4da549153d6739cf24d2bef5550351168811eb"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "108dfa8ab6f0dd33619c73c549077b2afde34e0251a3fec476631131c026992f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.flatpak",
        "size": 112792936,
        "sha256": "f46b76cd75021c4b8ba80d1816016d61f4bf990e1fe09ad0891e46fc4a041d33"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4baa025a37623f71af741fe5cda5396ddcca2a2ca693501a07968bb92be260cb"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e1f3c0a123e27f7b2c670a78e6633b7091601dcbc7324a5c8f3670d7f697ab9e"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "5e7858b62fb088387f6909cf481dbb7130620c45cec89a12d99d462893cb210c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.pkg.tar.zst",
        "size": 121784059,
        "sha256": "87a43535685dca58182e4cb1ae77a3aa16bd0c5db9c3ac0ac6e2e02ad017df5d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ed30ac6b4ca7f9947808d8f4417d7a5847a39a597fd8c7939466f89f1c8b753f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.rpm",
        "size": 176587096,
        "sha256": "b6cec24f3f4bba226ec7ff3560bfec799ed029406dd310db2cf8283dd3c7d332"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e93be2ada830142bc6c02d3c23efab8bb08ad2de64ce36b2c79e90d673b51e8f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-macos-aarch64-nightly.zip",
        "size": 113703217,
        "sha256": "02dff9bec6d0e2017dc2cc157509d2f521d81f1fcd29e0ef411c5e544ac4b1b7"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261215.49484756429.1.g26fd9123a6e3-windows-x86_64-nightly.zip",
        "size": 111648947,
        "sha256": "ab5a01b46c5a1309e9e27e2456c2f6c4d76828d1d8b4a4e5674ff44ed9c7d1e2"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261215.49472492118.1.gf09c13792c67",
    "version": "0.21.0-nightly.20261215.49472492118.1.gf09c13792c67",
    "publishedAt": "2026-12-15T06:50:12Z",
    "reconciledAt": "2026-12-16T04:13:23.288Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "26a842941af030766a31f1d23163e448b8d0c6cb5b21ef483eb285a930eadcf1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "308efb85a26b8bdac959442d5586e1b0355d4603b5d0d1fa12651fc68f8bc83f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-aarch64.pkg",
        "size": 25156631,
        "sha256": "df93893f1c14f378662f58f6e7bd9436033ee47cd147e62dd82746825af9279d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "4a0b7bfeeb564c2930d82b0a126e993c56fcce61a650f74267dc17660ddf88c1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-aarch64.tar.gz",
        "size": 35256145,
        "sha256": "1bb319b22992e2e032083fe937e665d784839f3b1202da170b0af06b8f119841"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c067e4d8ab1c822f725b6aa1b84cc1d1511d9ef366206c8cfd585180beffb371"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-x86_64.pkg",
        "size": 26032794,
        "sha256": "f78742ee24b3bad58ac8db2a4e62022529a56cf95375005d80dd583bf4a7e9a3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "95b6059c3069a5391d664de1dca5d085a972f1dea7bf9847703eb8a896e58854"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-x86_64.tar.gz",
        "size": 36441073,
        "sha256": "432d4b5336da3440da0e49e035d00847deb0db753bb2504e4548e4da1fceef05"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "78d3a700fc590c4b3b501ebf7e43fb97c9807331ac5dcb2456a510f24485d2eb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.AppImage",
        "size": 35129864,
        "sha256": "924383f011a7b2c05fcbb389db8b9ae64178042e1ec1b75d2f3d80d69bc1c7fd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cdf28664b88be3962a46931cda0190434ab0a2dcd5d73cbc1800dd71977398a0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.AppImage.zsync",
        "size": 120419,
        "sha256": "4430735d854e43808a3d36fcc80e7452d4b71ade87bd83418ec86a16b1a2b4c0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "93a7a43e7caa20f5ec1dc3630e361e559cd9786e4de3a996c0efceddb0083842"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.deb",
        "size": 39474536,
        "sha256": "d95e92978a5c3288b11070d775c67faf61df022a8510762eaf0dafa84c5c0792"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e799beffdf16230e48ae9e1c50bbcaefc3b0ba2a5bda8a09e5e81dbdede51430"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.flatpak",
        "size": 22870720,
        "sha256": "5e3c3385c6954c3f3725d04b0555545838f5dcc20ed094c49a96416be465bbdd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7ae3e2d553bac592771916afa2e80586fae6c0fc4be382cd766ce93be93a5a45"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f05e828403d448bd9b7ac26bff6f17f0f4195f1fa5e0ebf8a3521f01e39ceb08"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "629d4084be9fb2e9b901e3e64e8d2ee9c72135144bd7829c1996727312c1563b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.pkg.tar.zst",
        "size": 25304097,
        "sha256": "cb2ac03a2c0917d28f4fffec0b6d2c6b2e98e85e72a6c113d3db59e12c197cf9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ec6089c312fead23c629273b89ad7ac148abf3062b2e84e370951e591c002126"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.rpm",
        "size": 39054774,
        "sha256": "35cf4a953568c8fdd1051ad1ef63596e1e5fdba271d56b3eb059d3cc109e628b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "4f8b8f9d25ad9830ddf8b21ff33f0b97160f068f2f717702ae86a5384de68903"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64-nightly.tar.gz",
        "size": 36692080,
        "sha256": "b7bfa68d12d4405c8e991f4b525daa3270df949a73187df14ec7c24180a699f4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3ad80b4d5d0405aca6b8ebd5cfb4a739f80e812093c62d64cd3cf61913fe57da"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.AppImage",
        "size": 37444088,
        "sha256": "defbc9de83070b684befddace8bb9643a76f4a3fa6901ff892ee8e277454b747"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b2bcc9a504e3eb599d3fb23803bf8166cdcfcf61ce410f5a9cffce2e84f56238"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.AppImage.zsync",
        "size": 128327,
        "sha256": "8c33ecdaaa75ecfe25081b2080ef818d3497915659ff8fc2d011f4f5e852dc6d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2978ba6a383c250053dafc20eb027c64fc5200ff5bd34e346d292e4899de90e9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.deb",
        "size": 41225496,
        "sha256": "96a56df559887283582509e7a04712d2e9f054bd08285cc793569c4194a20300"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7a9694cec204dc4ecb0f84dc52116f522ccb83cfea5addc72a8ee9059a16e277"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.flatpak",
        "size": 25929048,
        "sha256": "5cf9da5488196f9c3000510be9c2abb5c67cb9a0c2ed98060bb7babebd49fb5f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c769bf90e4d94ce068a0d6f8a81df5d9c9bd958d1873fe54bb5e4a943308c3db"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "87a0a2aea85c9106bd2b50269c6db4a92b6f1af592021ce6ccfc7cbe2057c814"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "6d4bfb5d595fe7c367b81c22f21f18cf37cbce2a0925ca424c5f8cc878b891eb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.pkg.tar.zst",
        "size": 26520959,
        "sha256": "8def4b82450a87715c753c25b8e8cc1f938e366479816753aa6e30551eddd772"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2ef6972ccd9cb7f070365188ab9e88416988f844ece0cb8882c58a59bd31f03a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.rpm",
        "size": 40921701,
        "sha256": "23e326777bc08f4fc04c1b49d85e47a03dbe6e1b90fa1124de9bd9af9acd7d23"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b984327f81467fe6c75585f60dda6b5856172b13a6cf7b757b220da3e7cac0ed"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-macos-aarch64-nightly.zip",
        "size": 30802425,
        "sha256": "3dd6e8060e6e2bc3cace32d9a07c676a6eabb4d760a1185f9c79f4f1ecd23a32"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261215.49472492118.1.gf09c13792c67-windows-x86_64-nightly.zip",
        "size": 30032209,
        "sha256": "d719d37697b099239f25827bbf5cce298678f531e255b03f9235d05c8fc4562f"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971",
    "version": "0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971",
    "publishedAt": "2026-12-16T03:10:18Z",
    "reconciledAt": "2026-12-16T04:13:24.403Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-aarch64.pkg",
        "size": 65406454,
        "sha256": "1d1311c8912a032527745f393128d1ef58f2ca613eb095ded42dc6f1b6a44e80"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d7636a68cceed9bc8388800af718bc0673e4cfc2120e20c90cfdc53033355e52"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-aarch64.tar.gz",
        "size": 92078199,
        "sha256": "55278e43031f702297f6571bc9563dbe4ba55ba7bd3f53466789d20dd221f1a6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "70eed0839f7f9f2896091c3e3820335f09a7fd62a7f0d67dc303677d56ea4282"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-x86_64.pkg",
        "size": 67121900,
        "sha256": "94a7f9f6051d395d8600b59b95f0c4d41710fb6156a9fc707dbb9a7393779dc9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "38f4d24f7d09cc5b4121d3e3a18a4c7646d42c553850ae391f2f99fe0955ccfa"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-x86_64.tar.gz",
        "size": 95732491,
        "sha256": "7803d0be1a1f2c4cb568bd3580af0292278a4c0ab5a3aac30673f6b8eb106881"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "fae76147b023eadd0d6bf2dfc752db5eadaea0c920bdcaf40afdbf3d3c62b3c9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.AppImage",
        "size": 123128328,
        "sha256": "6bd7af3438031cd85a01af232e925c788e564a7fb7830d1b6a8ef59639d50259"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "dbf8dcd5c521b73f27ec91a4df418930da52ac79b66ecbe1e34c73d163b6005d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.AppImage.zsync",
        "size": 210767,
        "sha256": "18c200d11a2f5f58f1a47224826d7c296b0768c33718fbb1de009424d9d32baa"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e1ff1fe29d71a66684e81cdc3a4d5ea5587a70e6b85500cede818b0f7eb3d356"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.deb",
        "size": 135318970,
        "sha256": "c54bcdce98b6be7d672091d1552baefd9a36b965615bbd8d1d0f989282d313a9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9768cf3d442018120d3d0fbff9e4cad9bcf7dbec6a5deb74e009df9114c6d880"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.flatpak",
        "size": 85168520,
        "sha256": "b9d02064faae26b6bf07262b0e471115d5980bf230377cdc8474b3963af0bea1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a595436b8ffa450e14070a23197f9d509f93270bbaedb2e825a218428cfce97b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "41e7f17a028cbaea32ac7ad0da03bec573931beabdcbc258598b4ae1d74ea9d8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.oci.sig",
        "size": 378,
        "sha256": "2b6f289144b91086274621b8617ebdf8e1268f92f0325633b04b319b080e86dd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.pkg.tar.zst",
        "size": 94281100,
        "sha256": "2d1fe5af3dae350e1de9bc4599018a7a9b280a28311cc3a6327dff1e502861e0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "75b8b8b2aad0c90cab4bb1ac13c95df1c610caa8c1beb638e3ee48bcb10dd3cb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.rpm",
        "size": 134544339,
        "sha256": "f56896d6442ae6fed095aa9af1c5a1d868fc7253f356a831fe9197deb2e3d95b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "6347ca45265c7150ac639f2a708d57f568fd9ee5086d62a18aeb5d400cebbaff"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64-nightly.tar.gz",
        "size": 95133745,
        "sha256": "9b6a7bb3cb8ff675d2cc30665d3a3b735a863af37eca4c14f7647aba8450ad2a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d91525af49cf607d106885bdd6676afe92faaa311384385dfa24c0b91b8e8a92"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.AppImage",
        "size": 127678968,
        "sha256": "2a855f5b776c9d3236f05822d3c09ecd522596688b03fe8e21a87d3384954d1e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0c256028f33f7655ac8e0a29019861bd36f6185ab1bb20f8b73e6267fafa5a51"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.AppImage.zsync",
        "size": 218542,
        "sha256": "97eda5d2c16ccb24a4e47b9d874ebf06563ec894a044f8c04dd29345c3250f9a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b61f1b850dee1fa63f7da70045548904be67b5899637d5d348969164a4265100"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.deb",
        "size": 139762336,
        "sha256": "7b6bb8de6418924f48ab25b231436f8b4a82c3140a1032e3cd9e8af372f1ad36"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9509164ef469882a2f71b3fd596f3a9572590b30931fefaba0d8021e6a43f872"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.flatpak",
        "size": 90208920,
        "sha256": "28684ceaa8c15f28ea10abb41fb27132419b14a4e2a84398a59de91d2b2d755b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "aacd0f9f004764af9f908d2ef56e468c1d9105f9f299fdb67e9aaffe1007343e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1060038683d6b28e49ec658bc784c26e3621e38a3075a70214ed1f186d0dc3d5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "c230235fb2143717118ab64163f0ef76d4d6f9ed541bab36bcf8e5a11e746305"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.pkg.tar.zst",
        "size": 97181233,
        "sha256": "8cac4fd4741f1af649ab4cb5fadf5db9993cfebd8c016031b3426c86977e4e68"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2943f703651608042d450d8046239cf0bc846f2c7223b76a2073c95a9fd81d8f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.rpm",
        "size": 139129164,
        "sha256": "d55685a8a98b335c5f7bc7686956bac2f32984a8a81803a98e22960d16255689"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f6d367f54f8cd1c60b880673406a602eec16c3db5cbb5ff50d6a0b58fb5dbd81"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-macos-aarch64-nightly.zip",
        "size": 86257387,
        "sha256": "c448cc3cdd113f9ef1a1b6aab7cbd466a9137326766699d152d1848734637731"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261216.49689137116.1.g9e31bf18f971-windows-x86_64-nightly.zip",
        "size": 86080302,
        "sha256": "228fe312db59f4fc9d8e95822700b998b646943994ae6026b1eb7b9c6adb4991"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "9224d9bcea3fb5ce5c251b5f171bde690e23a89518dbc777a55073d9e7222c7d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "50f58865feddafa53c68e36df42b3b054fa0d27f23c76583e3057f7dd8767f65"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261216.49686247429.1.g8a193eabb444",
    "version": "0.21.0-nightly.20261216.49686247429.1.g8a193eabb444",
    "publishedAt": "2026-12-16T03:24:22Z",
    "reconciledAt": "2026-12-16T04:13:25.626Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-aarch64.pkg",
        "size": 43208320,
        "sha256": "7f02425ecbbda775d9f18d461c7736e2abd94f39be528cafe2552b093b7a4c7c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "491e1f8f69224a3b60dc5c388c8de3cb639df7a60c5df3ac7b774e837e871925"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-aarch64.tar.gz",
        "size": 58256418,
        "sha256": "9be991a9ef210d98f9c4c47f1a9f50946a1d9d9eef3712d71214270b9e75ea4f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b3fd74ab04b226f95fd7da2d950e405b2220e546ce236672aab5f9a72e3f44ac"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-x86_64.pkg",
        "size": 48080437,
        "sha256": "fd6377a94e79a9c6c5f25549a4eba6fee2e50a300b153c0764889da5961f361c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "85efeae1d57da6350b2efd47f13f25cc7179c2a0e48194823cb44b49b7413b16"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-x86_64.tar.gz",
        "size": 64825737,
        "sha256": "5ab6e75cd72c8f75f48e17aae8e0239a4a14a31df7d5c27c3b4e8aedf0d38f17"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "cad5bbd3f38ae34eecd0b869ea02bad32bf71d18cd83321da93c921c8f98aafa"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.AppImage",
        "size": 86923784,
        "sha256": "66e7d44adc1957930f50200e32885ebb5650bc3adb71aa3dce43e3705e7740ea"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "de59c47f27fa83b1f84529a9591e76649d49f180e57bf8111262c490a65facfb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.AppImage.zsync",
        "size": 297445,
        "sha256": "eb1b31f5c075ab86d397e0be752d2276aa5f00d0c780c17dc620578bd2c5b6f2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "857c7ca2b4ac0202b86b2ffc812fe1e75bab7e963eda11b1c7fb2f31f828e6ee"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.deb",
        "size": 95744372,
        "sha256": "aac696151a7417a980d42a647637dbb4ba75cdc64c4bf5e92922510407066e38"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e76d8dac94a21b05bda64dfe580c7c4960af8b47c55ef5a5e4652a935b206530"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.flatpak",
        "size": 61811072,
        "sha256": "ca9f005a834c5fbcd63126aeb4fa0d7c3658ca583f47661f43cd9592e803a95e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e4a7caecfb40a9ccb19167c052f4cad2d66d9c4fbc3e98681b62d9a55f4d5eca"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "229f3784f42272062fac0adf57ba57d556f5a50d0bddc8197c0290ee4a03f050"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "ba01a30020dab0cf2015bf998622a62ad12558ac8248b58593e5ae3e1cb263d9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.pkg.tar.zst",
        "size": 68852977,
        "sha256": "d9940a75378c873f8c9bc5b21249b7a145c00c620026a683ad22bfe4c19ebf7e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "45ec7808358668d22850edebbd91a5a573ad6a65cd331591fcde07531e8cbdb8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.rpm",
        "size": 94935529,
        "sha256": "5ed4d1f1c334fa30f4b5470a978d618af32fbf00756dca9744381b62691decd9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "524e8dcfc90805aaa95f197af6419dc0498aa50e2d458ec160efae47fe2b7024"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64-nightly.tar.gz",
        "size": 64685884,
        "sha256": "9b10014e1c729ff651230e7787a5d90cb3d909a3e28f649d227aef49f6ec33c2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "81688a4e16d0b598ff0e256568c3758f0f76b77b28a9feb3fdf9c98dc414a41e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.AppImage",
        "size": 91163128,
        "sha256": "0ac56568ef3b0a0d5d02fc2ff9b10213140b3dc09546213462b4dc7da20d1709"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2b9fb75457171d37bf6a708891c5fc98542146306410086eea2df0e49cdd6ef4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.AppImage.zsync",
        "size": 311933,
        "sha256": "29dcaa1a125d6c5e20abcab8347a3e06656cf8dfcef08bd491aa7ce67d5d9b26"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0f3fb938a4cddaad50f386d87467e05723cf7d6b04b92c781482c0819551f99c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.deb",
        "size": 98937742,
        "sha256": "6625a163c2f0135b9580c76d4338c177940a8b94297c8df458ae9c8c4730d10b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "39b57421c76c41dd79d7f7fdb85704aca044e0af2841e1070a1a7ec1bbfa9d10"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.flatpak",
        "size": 67099256,
        "sha256": "f8433f2378af4396d9fa39aa20053b681f0404bd6e8f45c1d71f24f24c08ef87"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a0db4554f10d21283cb74db5b8e9e290e2301ffab9f98f4c952255f11f7ea7cf"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "4859af32d79823880e2debca86ae1175d818cecbe31ec8cd7287484e98248d54"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "c5fc1fd93ee2beac8a3085c673bfe32dd3886ce321db5a485c0f503df0c31dca"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.pkg.tar.zst",
        "size": 71964752,
        "sha256": "bd1210a12adbb74434aaf9e85bf76998417703e2b3e47f7ba678fe072cd996bd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "656ca8a3db7d3150d19accfe2fc7eb39c40304e77dd884bdbec796079ee9381d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.rpm",
        "size": 98323744,
        "sha256": "da3062a72e017911437f9ec75a38b72067224c36c19fc90404d67f46c2f5a388"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cfade8b296e6821de4a4078b7c35681d8c196fd4d83a1c31df43904b6c06f567"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-macos-aarch64-nightly.zip",
        "size": 58038356,
        "sha256": "416a030d3d4efb7cbe6da7197e7bfd678ff9639b72b5f3e7d7e347fd0bd3bb59"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261216.49686247429.1.g8a193eabb444-windows-x86_64-nightly.zip",
        "size": 58455397,
        "sha256": "1b0f47e1c267e97b60295fb1d799049b6c18bc1e963014c3ee7a67746dbc917f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "1b999d54318298c95bbe46906b50c38e6a94392d2ec17c52aca0ff3c4dec9746"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "aad3af1bd0cfcc2aea7be8fae3b8c0e113eaf19e97514f1b7ac3382b13cd083f"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261215.49456736392.1.g0a7149122223",
    "version": "0.20.0-nightly.20261215.49456736392.1.g0a7149122223",
    "publishedAt": "2026-12-15T04:46:54Z",
    "reconciledAt": "2026-12-16T04:13:26.815Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-aarch64.pkg",
        "size": 42818300,
        "sha256": "2cba553486f7228787967e4517dfa0860c9e5ce6c443d07a58472916e243b210"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d512e796bc916b6fd37cdc2863b4d91bf2b5aba708c30e350df22afa44a34998"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-aarch64.tar.gz",
        "size": 57480618,
        "sha256": "5579e99752b834f3a65a605ae302f1b5e98ec6bda579792bc09ef02e3b12da41"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c4132862019693c4a7f14e3d545e2c19602ebe60f9fc136218e4c454ed049307"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-x86_64.pkg",
        "size": 43798525,
        "sha256": "af9d8efd8ed5aa457e49e83a65fecc9e8cf7b362646366a9575d80984a4107fd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "86d39ce4814f9cf1a6142acba8a530d2809ab33e988fda49619ff7740adde48d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-x86_64.tar.gz",
        "size": 58551677,
        "sha256": "87183613c47671a8413a803a3dc75d718ca82111e9114dfe4dcec44a4d75b4bd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b12e7f351bf728494b877f10e0c5734aa0338cd2f3f2a04345a3224a767cca01"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.AppImage",
        "size": 59910664,
        "sha256": "7c3ee96c1f6bdd76c52776bf5dcf3e1349eaae198da2541de157062b051833cf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d4e416e799ceb5764055ba20003783f5c518b1e032448ee05c60d22d0b496f9c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.AppImage.zsync",
        "size": 205117,
        "sha256": "51416445d71e56ed133f4041d077cf0dc20ebc07fac82379a84c837786d4cc6f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "128135fef95505fe8b7124cf0661fa5a347877f941f7fe28ae9012ca46cf5eaf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.deb",
        "size": 65633728,
        "sha256": "13c8a35189f902f28103ce5aa39f645788df0c3187a0422266d76c4e2f4a03d4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "24be606a49e49856f397ee22463465e1d31226f009963ec6b2144535f553f39f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.flatpak",
        "size": 42985624,
        "sha256": "139fa80e5ff81bcdd25a92d73981c9525fcde5f5b50b6c7945518b2b20894aa7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c4d2907772d886570647da1e05ee6586ca38efb0b9fa58863350db310aea30fb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7672fbb42a5faadcf4d4f71f7e35b03bccf5100694d8414ac8d6c41831c1c4f3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "79ecba12e95a0f5228a19497cc042b51219ed02b453667f9b489912a9091be3b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.pkg.tar.zst",
        "size": 46130511,
        "sha256": "92a949170db7a4ecbf74bc39c93e81fadde249f043eaa8369817c802b48b8532"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "071ad4c81b828906f3bf4405f640b0102d74743015582fd1e500a7e8f0ec0d62"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.rpm",
        "size": 65113330,
        "sha256": "86b02defc4caee3dffa6bd2fd05d25fd976eb8a6362199c5b37fab35ead6bcf4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9614d1a2f86c351e36328eeb301e26b0958929d3c0bb87ca2f463deee03222cf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64-nightly.tar.gz",
        "size": 58667265,
        "sha256": "e634d07db476b23b047ae35c95705949d4e54008596c681c0c1fa284bec3eb49"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e6181ef1177ab18a86f3f4b04712f3a7e4e65530bc24a3aea97acfd4ac959f5b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.AppImage",
        "size": 62466552,
        "sha256": "3f26043f5041a6ea253f4814a15b7f1de93224c9d3833fb8a9f63b0fdcd89f8b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2fb16f12ccd314a5a73cd5204bbdcc19d94b8ad91e85f54633107dcdb38dd76e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.AppImage.zsync",
        "size": 213851,
        "sha256": "169118ceb1b2764ffbe3c9b74f518ec956ddfc10455d962297db17d334c95552"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "121b0f8f4307d90fdbbdc82d9aa7e70c066a02478226025f3500d4ea01292ed4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.deb",
        "size": 67520468,
        "sha256": "999379811e61b97284919d11662f1d639a917e2005ec8d0beee2455764e8d662"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d3cce2148a869687cf4ad766fd0e6345cdafc6ed19cf20f3784a66812802964e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.flatpak",
        "size": 46586744,
        "sha256": "58b290a37235c8ec5b6201b435a2b0b13a16d32c30ad7c94e56053a2e6795847"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d724206c88bf271e89db0cfe4c8b1b8850ccd18bba5888fc78101c96341bb2db"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ff977b6260fe6f3ea577a55c4051315b1fcdf07474d6edeea37f181f48aa95f0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "08940763366e1ecb693e668b608f12bc0c8527a0413c3d597f8426432f0c62d1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.pkg.tar.zst",
        "size": 48137034,
        "sha256": "72682fbb0ec3840d38b1570a4ec1149b28462da3f7630321399eafbb4090e91e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4102256898a55dff7f723a543ae98a4bd417c426754d6ae1f86e252874b2c514"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.rpm",
        "size": 67123991,
        "sha256": "7cd3f01c2e1ef53e20b5100bb7ab96d470d35a0d28bf21f03e7da5bc84d9d62b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "48470ec5da5b0976ddb02cea47d6b1e22f74ccc1e63ec1ea72dad6819d6d6ef5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-macos-aarch64-nightly.zip",
        "size": 53645486,
        "sha256": "a9e190a23f8b35747c6d16b1c3df46cab3fa88136294ce4799d66b8c3e065e44"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261215.49456736392.1.g0a7149122223-windows-x86_64-nightly.zip",
        "size": 53433720,
        "sha256": "4a391e63173855a8b2be29c5634fdd46055a39649b0e35f3ea19a7f9a70c3a10"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "b1f473b8b74383ab72f4b6dbfa096fca37a69a42beb2f1a4567f9cfa898318c6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "a669e281f8b7dfb9ff82ada6cec36c7f5e084825e635028d4bc54fc8957687cb"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736",
    "version": "0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736",
    "publishedAt": "2026-12-15T08:46:25Z",
    "reconciledAt": "2026-12-16T04:13:27.755Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-aarch64.pkg",
        "size": 47629568,
        "sha256": "5af554a14777041d89e0691d5b35dfa0baec3f45a16aae8cfe1fd67d2901565d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "65ba6ba2db425abb851a6f8c2cdfa30d15670c8fda3a7c6ec238647c0eb5a541"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-aarch64.tar.gz",
        "size": 59896111,
        "sha256": "e39599a364b4c5bfadb8547358e1f338b2956f66e1c1a3fe7da73648d7202785"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6021fed5a8c506b34b775f6da97eee70506c6d9dba7b20ba665325d8ea3ca6cb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-x86_64.pkg",
        "size": 48520397,
        "sha256": "9d75c282ea442dd65f10321757ebf00060a03820359e55db566a68fdd233c1a3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "92841e0d467e7b1e5bee67b5f65b81daba579a3e62e86db364b19db418c3ba8d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-x86_64.tar.gz",
        "size": 61144602,
        "sha256": "6ecc24e7f4e86bf1b74320465ff82e3c40b2e837c75ad768788fd4eeed09e852"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "d5bbd72720c2827c10d7d5d7a2a58dba8481773d79339dd9d5a5d3d1ed7a214a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.AppImage",
        "size": 68061704,
        "sha256": "4efdc0d2d004d0cc06e0cc3dd64a4616bd9aec6982c2d76693e443c598f54597"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1a670b11c1327ef4d0e302641bdcb65c5ba128be5b2da8bec7235139523e2f31"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.AppImage.zsync",
        "size": 232985,
        "sha256": "dcb9491ac2a165f2b4163924a2b1448fa583908c8c842a580cf2b527551eab46"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8785206e5452155919ae98145d376a4498443844b825e264b068fc4dda460e37"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.deb",
        "size": 73880262,
        "sha256": "5d10565c342e55f8613c10bc32153ab52316de62e9984930846d39e214f5afc5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2188c2e4da4890be734ef715763660e2731f169dcce4b663f6509c645218aa48"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.flatpak",
        "size": 51022768,
        "sha256": "bed8d30c36869aae6aafafc4a83ebff3aadad07b1c21a7d2a50ddf4ddd2bb64a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "48f1e4f4efd56a0e68f329afcfe2d6746b0773fe8ec218bb09ea7efa3c07a067"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "fe434dd11222736adef4915e01f0127b6126fb755ed7fa78b9fb383d6d4a534d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "c03887e2c7172af6740b291e40cfe2949aa865defcf87f53693e9bd4bba506ba"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.pkg.tar.zst",
        "size": 56485606,
        "sha256": "b1f42550200a1645fcca3f35ca002a00c51e6c07800028d97b6d759bd7a0a031"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b50a5e6c5a52e55848fc51cc9106dfe681a60ed39c3a182ccfb022557129dad8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.rpm",
        "size": 73169318,
        "sha256": "c69b10fdfb0e2c50683a843a22b2c4ab2e99f11095babdf9431dd1f69fca748f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e4d3c6f7d4b016af475380f52617e5ffcd8361fe803e9182d20b304f6a6802d9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64-nightly.tar.gz",
        "size": 60083041,
        "sha256": "11aa975fcf2b1f79e6f840082a6d34b74a8e071fccd9d7a545e5c14686d13b49"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2dd21589f3c59d016ed18230d517839bf02c3d6cf3c29e1e0942bc66bdb69ded"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.AppImage",
        "size": 71338488,
        "sha256": "9b139905b55b9866f1e49ff8e20b91a9f2b2a53672cf7119a91a289bd27c9263"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4497e4fda1ee11d32acb368ae85278275398ac8be6e55048d2d31350264f0267"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.AppImage.zsync",
        "size": 244183,
        "sha256": "aeb3527a56be60e2beb90a67b3e3c83638c686bac7a28ccbcaf30c2884101580"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bd83b8ebd475398559ee65c2233cc102eca2e5b490000b26a10a0ba42b96dab8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.deb",
        "size": 76530866,
        "sha256": "24384e39da8f5ea5942db914c59a1d5a373826f87565fff3e70362db57c8c9ff"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "cbbc156b6a6087941ca57451c0853e44aeb43433c2a22ce44838956421d4c9a4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.flatpak",
        "size": 54929648,
        "sha256": "8ee05c5523a597675605dc61d66cee8af454a8b64d01ca508f13b96906b961e0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9b66b0913f0e32cae0a0950ba3fedfe3e072891969da419c5e033f9fad4fb3e8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "c86ae035a726266b3a7f877fd52f23228ff90832e60be2e34e832c2ffb4937ae"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "ae6bd62c6b424b557b5edf11a8017659e64086f10d4f101d189e1fb3717baeb6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.pkg.tar.zst",
        "size": 59079736,
        "sha256": "6ec9c402a2e1d16facb4873f379c2d1d02b6a4dcfb79d9ce2b0d312a02d130fb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "72b55ec65ee6a7151412f862ef4238518188000a67b2b040d47f247899a640e6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.rpm",
        "size": 76038601,
        "sha256": "cb9555ea0d5e51cbda696b1a69fc337d105f2c8044cfa195f893bca2824d5523"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1c4c14de68b5d781567e00b55c9186ac4939dbe2809a258d5b5b5e5f72a3602c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-macos-aarch64-nightly.zip",
        "size": 55656075,
        "sha256": "9b4407abf5ab3567d487c96294a68dc42bf6b864227c54b6b541283ca3982a13"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261215.49489812526.1.gd03b11f1a736-windows-x86_64-nightly.zip",
        "size": 57214049,
        "sha256": "c17b6b52da88cf36b7928864ce6d1c7ddd168bdba7c3e170182dfff70eb5f7e2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16953,
        "sha256": "1aad11321fc6ee04901e50e428fd4e902f018c8fb5ed98e9479267af99bfe8b9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6383,
        "sha256": "469a51af9bd99d0d7babf241680653fde58dee1028245f52d4466bf52cdc0206"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2",
    "version": "0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2",
    "publishedAt": "2026-12-15T10:22:04Z",
    "reconciledAt": "2026-12-16T04:13:28.108Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16732,
        "sha256": "4042ebc2c98bfa7cea86682ca7132327601a95f1714fa470dffc2b5131da5ed7"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "f218326ab1a86db7f2b2885b28d1c6aeade50e2f8e21ec810e9db1a1061d2a6a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-aarch64.pkg",
        "size": 67982588,
        "sha256": "0037b263c61b4b25225e1a98b44ca3d6be99a62f4f86710d528bcd5c54e18c7f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8cc69e21195be5d10110692ca270ad2d52c7ff0965b3a55f6e655530c44d98de"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-aarch64.tar.gz",
        "size": 92159182,
        "sha256": "47051ebba40323c30800311d882d53285ed64f2f9b0eb0e3589d9c4286148c31"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b77598f5d99bbfcc76c3fa814431f8f3b4ecd0d55bb1e4ac3e61393383d8f757"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-x86_64.pkg",
        "size": 69887053,
        "sha256": "68eacb275a77cdf5410a14f95c6554a1ff09e8e388bfd5cf873c51cb92b4e714"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "716066145784cf0fc747856d86816d06c63136ee80d9bad27f5c6b30e624bb99"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-x86_64.tar.gz",
        "size": 94852432,
        "sha256": "f1cc27de7008cd1cc03595b7368ef9e1e956083a22cccc488a8b08abf7cb4062"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e78e6876e4cad4f2416b1071037e48348f14d4335a961da61a3691a745f77907"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.AppImage",
        "size": 135596552,
        "sha256": "a11a5e1a916fbc6725125c0ed40baed5acb252c85583b247d0b79301d9494622"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "55d7a9b6e6fa68809ffd9a2d47cdbea25fd7904193dba7859ce0904d9108557f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.AppImage.zsync",
        "size": 232079,
        "sha256": "eb4b7f2285bd3e27678ba496a6f64bf7579130c5d2957329735c022968a314b7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1099d600f8fef1548e1cffe0dd51cddf89c386cb21d3224530a289474cf01b79"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.deb",
        "size": 148816516,
        "sha256": "5c50bbf5b16091b2713c9e8111b993e34a255e3e556dbe1c3ac546ea1af12227"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "1340871f360f1f1a6a82634ecce95cc00f7ca467fa23ad1cf82d01c1f4aa961a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.flatpak",
        "size": 96851024,
        "sha256": "a5b75a17f41af00398362e489a98e873265041a6c97eb9f9909dfc7c564293d9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a59ab071fe3faca426f79b2c3bce467c3baf159ec7fafbf3a6c413b97bb95e71"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a443a8e9d3e311f8158f39da58ab3cb5cc3810be07c3217d5745a579506b7919"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "2b7447b110c16c3cc1c9b55d9871913cf69748751d2d763df8113a3dab64b568"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.pkg.tar.zst",
        "size": 108628309,
        "sha256": "6c33f4315cce32cbe5d746b6ed824788b9fa3a3a4ad4a77cb7885a8a72efd27e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ae7d202091d721ca1f6b1c96e34fc47e864a278c9dc22d3cfd79af03bcd2e68b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.rpm",
        "size": 147556517,
        "sha256": "3a79774431baba69c01a68399314f1165032e9540688f8f9d415ebff447fa2ae"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b8cc30c2a84d0f4c72673a0437a5d124d5516ae3156403775dc04b82174a4f57"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64-nightly.tar.gz",
        "size": 92503262,
        "sha256": "4aff8583b8afb24fb4f249a6b0c042568a227c391d5f6efed69487ac40cebb22"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e6d8b2086b1fb76dd830856057f9affe32f10761787a7be5e681dc72943d45ef"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.AppImage",
        "size": 141994488,
        "sha256": "62203c8a43c353d38b447642210bd28952f843312a918a8e1ede73b3f7b98296"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7d61635120ea5824aa04de4021b9a8a363b800df8a31d58e5293a62d38e8baaa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.AppImage.zsync",
        "size": 243011,
        "sha256": "5b3b11a26e224b694cafc1329cd57f7e9c8679b6d31daafa4479c3a586161286"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3e358f623b11d6ca88e91ca0deaab5d2ac605fcb1fbd7e88dd4b43429f812aa5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.deb",
        "size": 154059820,
        "sha256": "9af28f7e6850daf382a65a42b92e5f51160de84cf06196f3009e0faadbad1ad7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "62989e7fcddb4327f0795de817870c24c2cc88957aae4de91838db9656ce33dd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.flatpak",
        "size": 104484976,
        "sha256": "3cba74f8c17e43911d5a32a8510eaa0b397e4d238f9c82a499bce0b7cf938b08"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "60cf6a1450e5ed32e6f76d24d2791596ae7cb75cea67ddf291ce4a4946aa52b0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4a1e6463ccacc92054bb3d9d6f69dbb7ba69a91685dd985cd59c03194410173b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "134e40e2e3ab85aa5d5ded80423f25cd0567b848f9d0993b580eeb54f40c16cc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.pkg.tar.zst",
        "size": 113298039,
        "sha256": "90a0bee91d5a7afd0c53609388dc1af51b81afb6204f45528e3ac671c618e066"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7ad1b008707dcdf21fe627dd4773ec83f2e7adac571291073fda4d0f9aa33316"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.rpm",
        "size": 153091576,
        "sha256": "88c6ff1bdf8765748e33b8383364ef71fdc48a3567055d11e556bff4bbb49a48"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "96663cb128351987aee6def3321d3bf7aeb0f8edb331546af6e77cd0c96c7754"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-macos-aarch64-nightly.zip",
        "size": 84423614,
        "sha256": "d30c3bb3f07ebfc1cf0517e5c2883f9895fc16a2ef85e8848475e02ce742bda3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261215.49500162175.1.gaf2795a7adb2-windows-x86_64-nightly.zip",
        "size": 85334511,
        "sha256": "48c594636f60222be14aca0e04c3d82727e29da4da3d98e2437732a62748bf6d"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "version": "0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "publishedAt": "2026-12-14T07:17:14Z",
    "reconciledAt": "2026-12-16T04:13:28.519Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.66.0", version: "0.66.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.65.0-nightly.20261215.217.1", version: "0.65.0-nightly.20261215.217.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.18.0", version: "0.18.0" } },
};
