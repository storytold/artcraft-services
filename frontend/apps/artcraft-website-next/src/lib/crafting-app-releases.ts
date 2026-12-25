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
  "0.21.2",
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
  vectorcraft: craftRelease("0.27.0"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.24.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.27.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.23.0"),
  figcraft: craftRelease("0.21.0"),
  texturecraft: craftRelease("0.7.4"),
  materialcraft: craftRelease("0.5.0"),
  wordcraft: craftRelease("0.22.0"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.22.1"),
  gridcraft: craftRelease("0.20.0"),
  "craft-anything": craftRelease("0.7.0"),
  // StencilCraft publishes no web ZIP build yet.
  stencilcraft: craftRelease("0.1.1", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "loopcraft" | "boxcraft", CraftNightlyRelease>
> = {
  photocraft: { tag: "v0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c", version: "0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", version: "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261225.51714183710.1.gf34bf1353227", version: "0.21.1-nightly.20261225.51714183710.1.gf34bf1353227", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e", version: "0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4", version: "0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", version: "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261225.51719926122.1.g863aabceaca5", version: "0.3.0-nightly.20261225.51719926122.1.g863aabceaca5", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", version: "0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", version: "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", version: "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", version: "0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", version: "0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261225.51732600223.1.g50ead0331726", version: "0.21.0-nightly.20261225.51732600223.1.g50ead0331726", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", version: "0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261225.51719955690.1.gad582b308112", version: "0.22.1-nightly.20261225.51719955690.1.gad582b308112", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26", version: "0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4", version: "0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f", version: "0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9", version: "0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261223.51455847245.1.ga296a6abb796", version: "0.1.0-nightly.20261223.51455847245.1.ga296a6abb796", flatpak: true, appImage: true },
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "loopcraft" | "boxcraft", CraftDeveloperRelease>
> = {
  "photocraft": {
    "tag": "v0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c",
    "version": "0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c",
    "publishedAt": "2026-12-24T04:13:00Z",
    "reconciledAt": "2026-12-25T07:14:13.581Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17220,
        "sha256": "98c1307eaa175fa6e0ae17b41ff1a1aebde59de80e5ffa34f1e2fe331710f571"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-aarch64.pkg",
        "size": 129287776,
        "sha256": "69be5a4e9f84c88a298c6693c5f48213cebb4a5ab2115042dd385a35bbf054a9"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "02a9e1cc86868ef921ef9ab32abb0b494eeb5577367e74489463823b34f2447e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-aarch64.tar.gz",
        "size": 177126612,
        "sha256": "c38a4cbb2f9ad22a246251b6e9609423ddeb56508f37d6d38e149e8498e1de70"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e121691503629c5028454eba567a25f73e14e4ab023673154a5f7479e9bd0b3e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-x86_64.pkg",
        "size": 133861251,
        "sha256": "ec8bc5ec8a8dae9738e42a8ce6cdba9e60843af7db2d1137ea3e86078a4e8125"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "08cf9070ab68b817d5a4c04fe322b3832e81c24572167ecb2fc826c2cdc5ac07"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-x86_64.tar.gz",
        "size": 183208749,
        "sha256": "fc86279241540b9f8612a9b5820fcd2c65ad928e918e45bb8eb22cf466f3a0f5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "0f0704350c5ed23b32e96258bcaaf3b0493b7079ea002028c44342838b2adb2f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.AppImage",
        "size": 218274312,
        "sha256": "cd975903b70d4ea922734178c424e9e624732db46de97dca5395e67e336271ca"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a0a2722282b98cb196f98fd25656b360c496bc6e17a56ebe8c1ab301a6cb5f84"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.AppImage.zsync",
        "size": 373372,
        "sha256": "48c7175892cfc6567f737ca3a3bdb30d73b1e260815a2d748247ad087a2d5b2d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1cb3f0b27846b0032b943890f2220c517594c36d9976cba62a3f97d5054a8a59"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.deb",
        "size": 241391938,
        "sha256": "0fc076378af973cb3db4f3d2eb9b37c87131f20275207288217bbf4b2211b186"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "99f8588aa2bb04baa1f33487f8c02d7a3cef65ad4fa6cca7a05bb204552bebd5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.flatpak",
        "size": 156456320,
        "sha256": "25e3b456c63f4d3fb5feae322e55250c3ef07d1f1107884bf1e06fe5fad2dbba"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "82c9461d5fa4d17c18e38a7649e748f05e1e0feaa8314db90cd5c476f7d04f95"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "dbdfeac87fcd341ee9a7688e5be69fccfb100d1918cdf87d49323ef88215c8a6"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "e688af81b5b29779b2e60b679e710652659e159de20ff6385163e47b889237f2"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.pkg.tar.zst",
        "size": 174546282,
        "sha256": "4c02e52c0f2a5a6fab0c59a571be78feea0b0c95117a301390556fd104eb5528"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1f44b9a90cef420fd15ac0de8b59b732e764cda1f801a058141f4fd21ba2f636"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.rpm",
        "size": 239110029,
        "sha256": "59e29efe5ec64edbd03aa8f42acbca004a0ea9fa315bad810640b13a9ea34b88"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0030c309d6afe258cb9027c4791c8f17c72d582b1159bda2eec541d237f7367b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64-nightly.tar.gz",
        "size": 168845625,
        "sha256": "1f9e9894345012f284a9ce703c377f83c236b712400fdbcacebb2d098e738b0b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8c307ababd4ae1193673ea12e9fb878ac6aae9e7763a649296e6ca5f2e2c2e5f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.AppImage",
        "size": 225737208,
        "sha256": "81fde654368161aeeaff848290f45c3fbe711a56d8827fd4dad528cd751fd2dd"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "bde3656e36aa47bdef7e7ccdbb54aa7cb858def7de234c5d9b472300c802a33f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.AppImage.zsync",
        "size": 386124,
        "sha256": "e9f77adef13ca5c8be1a399222d08310b8271ce3d63bff4214d8c8b2cb26994e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "24de3e9d32e65db6518765b31c76f015faee439380126d3ffee94c982e81b95f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.deb",
        "size": 247218338,
        "sha256": "a413d6fbc7e0445f8235c0449ffa3054cf4b3b8a3b5cb837c9e94a469745b12c"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "457dd54539cf5c1a685275c90f7b9abbba305d72549f012aea74b38d4cbbf4cd"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.flatpak",
        "size": 166677096,
        "sha256": "34c67c377d0dc80eaeb326e6aa58ccda0e57e7d5e9dfe78ab9514576345fc96d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "bd04512f21604f2336b1ba1540ff905b0d35132774355d0ff0a6e4a4e9fbd402"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f66779275c2f20bef566b8b3c778a39cab7cf72643a685861828cc28e4b35282"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "4908e9cb1aa8e83d54cd1c87e902701f5bc7f7ec7936642e33643c5a2e1f33d5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.pkg.tar.zst",
        "size": 179362815,
        "sha256": "1793327eedab308a765fc2cc57313dcaa95bf4fea5a9e9bebd810c9dd8b9c9ad"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ec7a7c728ca74a4f9f076d2f181810bac41a3b16159cd6a83a039cd14021b5fe"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.rpm",
        "size": 245506208,
        "sha256": "dd3260c9fd47cab8be997558bfdef9c0e02dd0debd38b4e5c7aee67c23ad0ea0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "72cf870f7989b3a501b5e49ad416aa83714a5a5b55b08377632e53e3cdd1a4d8"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-macos-aarch64-nightly.zip",
        "size": 154036931,
        "sha256": "93d81eef3c95f355566ad2896ab2f1e9fd624311583f040a1d1312ab5d6367a6"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-macos-x86_64-nightly.zip",
        "size": 166132418,
        "sha256": "446849a37e7d39e49f95dcf08a2c61420ab4056c52563b2717ce4d17a99e79ee"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261223.51386867024.1.g27daf5bb780c-windows-x86_64-nightly.zip",
        "size": 165074838,
        "sha256": "afed038aed6eeb06030322731a40486c231e17179152409d5b803fdddf6ac995"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "6b63b07dd44f569ae92ad2e92652b2258dcd326e75dff3c5aae40be8a414fca1"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "version": "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "publishedAt": "2026-12-24T01:49:01Z",
    "reconciledAt": "2026-12-25T07:14:14.997Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16722,
        "sha256": "45d2f3995275923a579ea31417c140285e4dfb8008f982c5406b25749d631195"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "2e269cec5adc5698eb997fe5b2b863967ea6023ef361fc045e308e37b868cb22"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-aarch64.pkg",
        "size": 121709920,
        "sha256": "4d58c04a5361500235fcc7504f5c96d1d1377bc81d1e7d3b1a788131b26725fe"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c00e217248a8e641d3b90bc0413df2a2c885898f850535cb73f3c7f51feca18c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-aarch64.tar.gz",
        "size": 171344216,
        "sha256": "6cfb52e11c435af2d8961ed87060d7c724d8b2f3048a5d0a800939c51eb4c7fc"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5bb562ba76bea1f0566b501bd2dd6df3d64523f0cc2ee388fd6ef52b3204cb29"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-x86_64.pkg",
        "size": 130313064,
        "sha256": "1bb3945c847c5e11275ca8e371674776dfd25e5502ecc56fefdf9651f18db308"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "28c1527d0cb78b0e069f8a3e5e5037dc5d406f1554e49f755f98496518fa62e6"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-x86_64.tar.gz",
        "size": 184026550,
        "sha256": "fa0af6fa658c5ef71365792934fe19ab0d0a5f6bc3945497f02ac113038d8708"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "019efa0aabf536b5e17ae72b009564bf9b1caba53f064f946b20db6e3b747aa6"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.AppImage",
        "size": 278088200,
        "sha256": "d9fe13f16968b8e2d13c67bfd41bf7a1ea5913abf2c1c52bd2e8d43a1d44d5bb"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "78ad9e58451fb579e8cdfce86154ed3becc9d404fcb141366534b22ba63639d4"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.AppImage.zsync",
        "size": 475595,
        "sha256": "7e0bb2ff06347c8d5cc20484c3d8a220c2ff5a56049dcc3b44bb44fc0d85ad48"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "39726bc81a8286112728749d5cf032d5974ba923467822a809169d524b2cccf8"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.deb",
        "size": 311976386,
        "sha256": "03fbae1f42f579faf720ae080a70b77dff921bcd409d7cd76cea79814aeabefe"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2def019923862563c51a3db663d1b5cb1b43eee51c42826b3ffbc5948eba59b7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.flatpak",
        "size": 191223088,
        "sha256": "f03ef005b6105cbf2bc3f1155201338c63b4fea2d59d6418f14ddf30d6a516e2"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "37358fe8f0dc68ec7b13e31099e065c693077ccfe89ba464cec2eba4c4a4186c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "da03ee0916f4ebf9ed79a190d39f2bfe23c627bf483a55ffd293f597e408ae1f"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "dd41fcc85cffa356e25ceba6260af890a34228f7ca2fafb73b0d55d73ebad0ae"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.pkg.tar.zst",
        "size": 215243009,
        "sha256": "76b032c5b8c7169b2a0577284bc3fbee054c4c378f8635325b67b8afaa3ab82e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "78c5dee0b949d70841f6215968357be4d78f4a6aa8ad052f65ed82fb2ed24078"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.rpm",
        "size": 309046492,
        "sha256": "e318cca4b67d0ff422fa869fe4c8d880033641f070ba3cb04ef54b839a92bbf1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "84ce2044942be32867d903f265efbf1d96da440b5920458e06adb2e134024125"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64-nightly.tar.gz",
        "size": 200821407,
        "sha256": "77c9553bd7ed24c268a268b3a49f221b4e1b0d02044dc45930ecf717bbd9547d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e7e1d6439d1627e8c5c305eda03f3a38a7576a90f550e61bf47c7f0d67a3b9c0"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.AppImage",
        "size": 293059064,
        "sha256": "ab35d4686f8a4f0f3e79c41c9a20011470843d44045d06fabb1ad3b1df99df2d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "81dab26880e36a267d7c329b80a1fed29015e777db09384fbfa7f9d4a98bc361"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.AppImage.zsync",
        "size": 501178,
        "sha256": "2ae2d59eed4a542a88ffe92e2b55bf798858261d12ff4de53282ad85aa78fa57"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d365208a96d0b88180e2901317927f5192e26a8428dccff4ef0c00517c017457"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.deb",
        "size": 323360684,
        "sha256": "998ed23d29eb72f002a323d23c295d5649d693e020bcc0c0d0c92512587121c7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5544c3b1d77d30a75f87aee1681dc595fd3c469043f8c550d3d2d53cfd6ab61b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.flatpak",
        "size": 209130256,
        "sha256": "bc70bd3b5550a146fbd0c62e8411ba58fc945b3f45ce1070f3169b46278c12df"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0433e5bf58019e1e998456ebe64e79e4e8742f3ce878dd19e322bd577ec2f509"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ff20f7291a8b896078ae8659a35669a25269a6ad71fca04be891b2d2bc635ab7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "273d96716c31aafe2a8a8ec22de2c071945139968913cdd075f4bd6a30624130"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.pkg.tar.zst",
        "size": 225925582,
        "sha256": "5cf55409e70e5f8ea6d90cb33d163a94068de8e937249b9f696f1067ba6bedfa"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0a5536260d1eb19b2bf4f905e61799f13eeba5fce9b4cb0940a169c0d5455a10"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.rpm",
        "size": 321264592,
        "sha256": "c18e77286dfe569b79d8461aaa4762b2af07ddbc883ac09ac47ebe9cfe7ead3c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bc18dd204cf8c92c86c333382a6724717ad92041aac2bae9d7c8fce704cc6e46"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-macos-aarch64-nightly.zip",
        "size": 198972835,
        "sha256": "ee074acf085632d398d1b0a3c410ca9693a29c32f8c96a03f9fe2c5c3391706c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196-windows-x86_64-nightly.zip",
        "size": 201414250,
        "sha256": "0c8efac87613efb5fcfe9212028c75e30230294f715edeee5df0f0da35dc3a97"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261225.51714183710.1.gf34bf1353227",
    "version": "0.21.1-nightly.20261225.51714183710.1.gf34bf1353227",
    "publishedAt": "2026-12-25T05:57:44Z",
    "reconciledAt": "2026-12-25T07:14:16.248Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-aarch64.pkg",
        "size": 83163308,
        "sha256": "30d90144b5a61f528b5eaf544aee896c7beef197c4eb29622d59bbe366315c93"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ad139a9563d4482ac13485d55790727a2d19c8acdf34723e5369377542a6251b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-aarch64.tar.gz",
        "size": 114653331,
        "sha256": "7a63e9671f427af222264be1b380986ce36da7869860e359df1ed94542b9e7e9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4f99d3fb470885195385f33c3f2aebbefad9d05675b9af65e87bc13d47e16767"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-x86_64.pkg",
        "size": 84435652,
        "sha256": "db5d7685c9aac5ee36c02ad4c5c2f6afa4d9d2354b12d415b8efa48b751d991b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e51c361339c5972876cd58a9030decc71b073219d919106d0d73406b4dd8b102"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-x86_64.tar.gz",
        "size": 116402391,
        "sha256": "660ee81e28d417fb4d5da33e7763c3c3240f633794b955cb5871d0984506e466"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c48ce690e8feaa66476a5e62c61c7aac50835ebe78b9d4e04870b6733a132cd8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.AppImage",
        "size": 148453896,
        "sha256": "eff766d3f3461f145c475e6f779a04a17709f03408be950578bc60b948fba819"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f4e6253776e57608bb9e9c2cbf6ec3899f4c8b7da687d905789cda3ca20b4a2f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.AppImage.zsync",
        "size": 254048,
        "sha256": "cd6d22f77ab2143a8e5a74fa760a872d203214b267b02d9720f618ffb31e509f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2317eb1bbb91a835c72152f2df7a03641feb9c73cac19792cac0daaaf3de95f7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.deb",
        "size": 163390484,
        "sha256": "f5b298331d620688a89b70d8e39d7565772ea52407d3bb63e30a929242de97b7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f91dee24e34cc8cab2c4dda3ca8839daabfc10bf9d8a0cc60feb7f151112854a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.flatpak",
        "size": 105221216,
        "sha256": "8486f495d45fc21cf385c78f30eaa85e3639aa2d2a88a85f1a5d60bc75b73b87"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3180ad79f794f5fe1c9f2eb86d2a0c093264ac82b5b7a3e0eec9d95e950f2471"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "da4e8da886b84dbf715941d84fa709de9897e4411f8eeb98b6bc5d7179872365"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "4d71a51d8196fc9edc1464052f21bdb08cabf779d3303b278e54dfaf2ab775d3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.pkg.tar.zst",
        "size": 118858837,
        "sha256": "3473a7bc8d82c25e619233ad7f8e6c9b7631ffa94e63315c8538713e54ee9790"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e5ea94b91f34643cd049e5bc01c02da3a2620653e91ab29712e062dda9e481e9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.rpm",
        "size": 161918131,
        "sha256": "a91fd52a8bd99470e6b31f69655fd188c7e177a88ec7b8c09a28ccca9dcb581a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b9e87ae6435acbdda399cea020f7584ddc34f04da62ce638b4671e282c6d306f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64-nightly.tar.gz",
        "size": 109799107,
        "sha256": "902af21dee316c70a6442bdaefdc150be5bf265abda506c0a5c3b8cf1e4e9267"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d43d33ed92b1a2f2000c92f2e6033c4da1d98df0e486cb6ba37fce0f5fe34dbf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.AppImage",
        "size": 153639416,
        "sha256": "c231a6c806ebdd6d509e03705c742c3fd64c5b7ebf4bc55f8ccaeb4dd28c8e77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "04f827d68135784162161be55ca54bf147b2273ee190f3af8ab42ea79ce036b9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.AppImage.zsync",
        "size": 262908,
        "sha256": "9961c290a78f7537daf58b908ad8ab721af914fe555210c3075a2f040d400c87"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f4b9a88f7c0d66aa5c852e3ca1b33f2e7f027dd7c3083935c0304ea81d876dbe"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.deb",
        "size": 167464350,
        "sha256": "7853e317d794e3e7adf1faacbc75a5403e4ca054451a81100c8ec6498cbbfeb7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "92b31fa2bbd3b0b268d7b9a6e6639cb3c5f773aabb1aff475a386dc2d44c7e41"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.flatpak",
        "size": 112384712,
        "sha256": "10561faab4a5785291a2bb0a849f95936a8d4bb76a65ec85cf44a0a19e04cf74"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8808c7e870312920d87631c83b47eee726cd4b034871ec00b0f6575157c10774"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3ce4697846b11a93872ee72d3287bfc5b790e4d794b69a07a6c9c4e5a037504c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "a329e4e980e4bf949e4e6bfcb23d7518a7edcb8b4c83057820f368ae3b85ce67"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.pkg.tar.zst",
        "size": 122298063,
        "sha256": "4c345a9a7a64b5fe3551b51d75171ff9f1a9af4285487d83d8f4b6524f888ed6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fdc3714cd340368a112ecf5d074021a140d62a362e3b8a559c804a51cf58046d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.rpm",
        "size": 166341607,
        "sha256": "11c43d70db70b77c1bd8c3fd4a97cf3c036d296104966264c8546a8e80ba1ffe"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fe63d70c98c43d79e2e8e7adfa29c61ca3f33192df6f3ede1ec70c97ad2fba37"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-macos-aarch64-nightly.zip",
        "size": 100785043,
        "sha256": "f31d84da792b0c11b85792e7e44fe0c5487365cfc373c0756ce7613e514b35d0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-macos-x86_64-nightly.zip",
        "size": 106883533,
        "sha256": "9ea63a26ef4fd4839c0262cae6d20e0be1c2edf33b69baa5b0a747596c281fd0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261225.51714183710.1.gf34bf1353227-windows-x86_64-nightly.zip",
        "size": 104499641,
        "sha256": "c06e3aa42a5e96e0561a5e214f18c0664dbc6fffeb40bed417dc0943adb354c2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "00495dd511ad0f37530daa05ed381ff627e81d4240df740713cb943965e61e43"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "c8a247705c57520db0516c2ffc0e76e4cd647d6c011fdc8a1432f7ffc3a65eff"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e",
    "version": "0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e",
    "publishedAt": "2026-12-24T09:38:19Z",
    "reconciledAt": "2026-12-25T07:14:17.350Z",
    "assets": [
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-aarch64.pkg",
        "size": 181886350,
        "sha256": "b7321ec5e6dbbe2756e2ce1edd7001ca55ddd40612d12a420d208cb7b0949cfd"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ef9f1d341055c8da92cac91ea0b91baff9d866da2458533c401aa8a59c273aa7"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-aarch64.tar.gz",
        "size": 254976018,
        "sha256": "a2827f6398c13c12f6d5095b993aa542923645a3e6e4bdc4b3817b63de496d28"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ce6d4f8aeb43805f07afe02f724fdae9ce1cd26b53f7ce59ad2564c5a1e37e32"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-x86_64.pkg",
        "size": 181550555,
        "sha256": "371427ee53f6451935b455b9ee01eb6be8fd580ac0f4a7d676bff93eebcd243b"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "3175109caf6a935f7da25eba29f16526240db8378bf150c8a9cebe9898d66aa1"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-x86_64.tar.gz",
        "size": 255309717,
        "sha256": "2b169f0e144e027c061b16deb39e14d486bb1e3d201d8dc2cbce3d26d0feef00"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e961dd309b445c06c91f655ae5b166861719d47bcf17c496424e3e426c0d884a"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.AppImage",
        "size": 153131528,
        "sha256": "dce42280c67ea02e5de7b3b5ae626aedd41fa1341e546c70df20b8d048996d2e"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "91cac531d0c89c0b837d832d2d2a521e0f8beca37ea2fc32a36f5eb31994f424"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.AppImage.zsync",
        "size": 262044,
        "sha256": "8cc67d84d1061cc0af6e593c2c2c47c581441796b95ff828b312677d253da053"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2d2547cfac820629433c9cafe39dad44b55df614fe189edac00d81572cf9539c"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.deb",
        "size": 169050726,
        "sha256": "b883770d3eab6f11ad7f0a95bc9df276e1cd4a7570c61b24eab1e90868f9cdbc"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "70582dc2eda8dfd43baede56da6ebc52339d941900f2f0b4fa5f05785f9f0cc0"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.flatpak",
        "size": 109548656,
        "sha256": "b56929f543bb146c30a23f30e46903ba0de8ec0f8f2cc57daa10164aed567b8c"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "990a24737f882b8c4253d7a07ad2ae9f558e16f34fe8fc2c3f315b1b57bf0db1"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "8a89d77da4d0287aff68b4a83b465dc3ac5df12736766aa45fa29fccbb591e17"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "14d4a17370b3f033c45ad48e170f6432f4075835d8d074ad777abb05116fc352"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.pkg.tar.zst",
        "size": 123218315,
        "sha256": "0d66d9bc174351a13442d51468c4897794eaa5ee8e750e18dba910f64b2c63b4"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "96f7bee4098b7f5376a43f6eb1dfba434dc768c8ac5065e7f7bafe3ae2fe1db1"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.rpm",
        "size": 167750162,
        "sha256": "8d67ba63c34a48b3c7c3292cffc79bcc9512fc373628a0b66e4f7850e2d1e517"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e08df5bdb29cadcb848210deaa343a9e72e5aa4c8342534155bb069b8d78fcb3"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64-nightly.tar.gz",
        "size": 93826952,
        "sha256": "581b234da3994c259444dad9e248a9b4159906a22531ab56ad51b0150d897a9a"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0c40e63c65e9468d0864c3b8d91fdb6d578216e1ecbff1805b13e1eb5d3d98bf"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.AppImage",
        "size": 161864184,
        "sha256": "83ad9cf53236aba6de5f52d23b6390c524e2629575e9215e925ede63bbcfa35a"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a23e2bf9b06525c08a4f38aa14fae6a658a2b4798cad12b3a7ecaabb3f08aceb"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.AppImage.zsync",
        "size": 276966,
        "sha256": "f31913c46c29062f13e14ad96a7ac319e952719a435e3f602fe7fe21ae558eea"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9fd60a6a7e1f7f2f93bb8c6451a5aff120b643914a3650bd8f44a126733bd1dc"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.deb",
        "size": 176538418,
        "sha256": "6a7eeceb895be645ea963ab57e3fc84570653db47e111a8f64499023a806f7ac"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "65a8343905a1e2b4145c8ba407d8d4d9224bc7a20d3755f2f1273fa65a9f1ebf"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.flatpak",
        "size": 119121032,
        "sha256": "1ea87f033efe7ff8f67816b7a8269f7e1b06ec13c3c55000c46ffab2f413c5a9"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "89b5348e0f4a86c11d3059e3c9bfc629b93d912f26912d294cda8fbe2cdeb6e2"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8841624146fab5a9f4df4e1ea4ac25c1cf32b6c34d2c3b236505a2eafcf33708"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "ec5ebf0d34bf387e0efe94a33b3ee6c938b09dd03401b1df14d4087116f14a4d"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.pkg.tar.zst",
        "size": 129599942,
        "sha256": "93f0d3d053f33b5303a35c863379f4c6112e1323f7b9facdd1d27d0c03ccb76d"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3dc4207ca5b6e0d257070e902f70cdf989cf598298f86099f04765c0e876c072"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.rpm",
        "size": 175500605,
        "sha256": "c335313c946960b63b1a1070d5dc64c59a8738e631f5fdfb6ae1fcbab922bc15"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c27ec696075a3e1e48001ec43df847c54ac28ff17db1bc667d362303c826cd25"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-macos-aarch64-nightly.zip",
        "size": 88142633,
        "sha256": "6ad93e6fc562e8da3ed0f1f958227848bd102d36b8bffd49c275024190be9572"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-macos-x86_64-nightly.zip",
        "size": 92475067,
        "sha256": "8d71710fbb3d429c26a89f0774bbba8b829dcc62f41093616ae5cae991d8e3ee"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e-windows-x86_64-nightly.zip",
        "size": 85961326,
        "sha256": "0b122e6637a1ad6a6aa1f9c89569be0c3b2ae5494a3f397686309f18af041476"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17216,
        "sha256": "7014b05d3f41b2f702b26c562cbe03dfff150ec792eb4aa26efb4bd4d11580e5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "25fa3509c4bb8c3827bd2d4b99a5643066aa3c3d4510637db538485b3b0637e5"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4",
    "version": "0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4",
    "publishedAt": "2026-12-24T10:29:19Z",
    "reconciledAt": "2026-12-25T07:14:18.742Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "95c0ee86b1eac885404d83d8829dcc7a0d6d8cec74370e0af60960ec025501fc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-aarch64.pkg",
        "size": 80923991,
        "sha256": "b01a61cc80d004d554506437c3cf016ee567541b5176da8c554b52df8a7b2b1a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "823380e5e0a2e15c451fef86f6efd242ed17a7e469f68b09cba7cf0065888f56"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-aarch64.tar.gz",
        "size": 116751566,
        "sha256": "96427fb72ee2e64a7f71465043281a571193f6488e8f747c115ba91ab6eb6287"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "646f696a64163830f330557b166592c5ff54eeeaf4de2c741c88c5e298c63161"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-x86_64.pkg",
        "size": 83451255,
        "sha256": "c8761eadbaf26259b595a28e6337887781255693f5c4b778d3be8ba9e73ac9aa"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "290b75dab880090755b507204c21708a4770cd9e9f1403c754d57c3004b0bbe6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-x86_64.tar.gz",
        "size": 119997360,
        "sha256": "c3aa56f5c931c212fb47ed13b8218167b78f3a3587d697745a060bf3fb9ae6b7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "75b0fc2b103f0f3e7fb94c29bcdb263f025468a929d37245339b2ade522ddd5e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.AppImage",
        "size": 157215240,
        "sha256": "7f493885291f25700712714c4f3b284868eb4a6cae9fbb7ae3b8a7597b76442d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d58720522dee73dd9aec24cdd9fedb480a3fa9a83d61dd5dbb45170f684a74ad"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.AppImage.zsync",
        "size": 269019,
        "sha256": "88aebac67f27ff12d4e0c4b0be1f91d0a98ee9e26fa5418b8ffbb51948eaeb5a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f7857a187bed2f0f4e42eed3ceb902c65e757c8003ca814846add5caea659ab7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.deb",
        "size": 173176384,
        "sha256": "b54f090dabff249737e0b3bac3c34300cbea8c3a1d3cd1231f706fb74240455c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "80abdd8a01badf3ee448f6d75c4b45cf5ffc7d09b285bc62a307d68cffacce7b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.flatpak",
        "size": 112707248,
        "sha256": "06d395f77a5cdcc631535a454a3696c6fc594fad5263ef51dfbb31ea041bf27b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d54cce2ec5611e210e87cfbcb4a0643aeb926576df26d4210fd866070139c202"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "de48c2e6a127d5312f8ab84f94d6b140b3349680283f262eac7b4067bb7115c3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "2c80f8e6a27e0d7a327068df53146a69dfbd156c48917d117b274d984f7b17b7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.pkg.tar.zst",
        "size": 124064686,
        "sha256": "70a8ba3f11ebf3843659293641af34cc5c859a3a0d84c2144e364bab10e108b5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e9cb1cb98bd35af3fdc0c82de38dbf3a9644920eeb0bc641b184e76dfc9de3b7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.rpm",
        "size": 171918221,
        "sha256": "5ff36e808d564ca80d273acb3b3640140a3d409978e36e6aa557d798af381822"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "93b6d21cb5ab0678c8a9bc3bf35bc3d180be738bef9ce46f0450ceef4794512a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64-nightly.tar.gz",
        "size": 115312775,
        "sha256": "86a06ab96ef2f9726491ca973eaf9a271652706ee60a9bac8eab8beaf828821f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "82936534206a7981735f6a13f4497f105b2bcbd5d59e4adff88ce113fa66ab1b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.AppImage",
        "size": 163699192,
        "sha256": "4918d10a245b31cee5fcde788cebc2ce40a2692fd814077cd6dc9765b830de89"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fd0ccfe4a11bde742113d42aa98ff68083706649961c685a7a27b1a330dd76b6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.AppImage.zsync",
        "size": 280098,
        "sha256": "92dc7e37c0d40f81133576c335798e0bb86a2c7f7e7a2fa3ac9d2c1c804febb6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "48a071b90fb3a7d4f3c2fbca90767653787d578f18dbb303fda88f834637c47f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.deb",
        "size": 177846256,
        "sha256": "4479ea2453e6eb824404374cf937dc1a51f99dd3e147e7e50340cdf6cb09b63a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "527e9ea0013c391b52e260f676ec010ecd35aa407f1572a273fc154b7749a55d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.flatpak",
        "size": 120892088,
        "sha256": "e68127499f1bcccba9af64028e1d32750518bd114e6dd06c8bbe8022908bc184"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6f48423c4d35fcf87a1ae43aba7fc3020860765c89ef6e4a3803db994012c3fb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4e57e1af2d51278556df5888855bbf5c2c4080707bfd73b568db2b10e39deba8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "480d0567c80008d0fb9943d3bc3fa1cd661b65a13b22c085094e60bf25e3e485"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.pkg.tar.zst",
        "size": 128403985,
        "sha256": "743c779372cc7e584db49be2dbcdc5f09738159235da7a2ef54f6e2797c55637"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1bf95043c91834f15cacc3a91df9af1ad96a487785b21e05751497d7f75349e8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.rpm",
        "size": 176906099,
        "sha256": "b4477d6d21e8e5a93148d0a919081af405c379a26713880e0840bf260ea82af6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1a02f9e97bcf35e29e9f2e0ac8664896cd1b1367e01430b271c7ff620015bb9a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-macos-aarch64-nightly.zip",
        "size": 106861995,
        "sha256": "8a7bc638a8af47b10d67c7bc4a918d9469a06fe4a8e4e497da8bf48674238e66"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-macos-x86_64-nightly.zip",
        "size": 112859672,
        "sha256": "586ca858074869d177e471820ccef736eb8f250ee384b8e1c3da336c887aec40"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4-windows-x86_64-nightly.zip",
        "size": 105978405,
        "sha256": "28228ad8043b5c5e6a25140f5fbb92469cc88d967d0e75e83fd7e2754a91c542"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "af7d8b32717a2ad24d38db0245e1eec12ce7169828c71b7eb738518b787bf2ea"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9",
    "version": "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9",
    "publishedAt": "2026-12-24T04:19:57Z",
    "reconciledAt": "2026-12-25T07:14:20.380Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-aarch64.pkg",
        "size": 48722777,
        "sha256": "17573063885368e9d607fe11bac1da0f994e34750fb4f78ae8887274e1f809a9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "52e8a054faa0b7161870bf5468805d9163ca5796183293af6686cdc4c93d9785"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-aarch64.tar.gz",
        "size": 68607583,
        "sha256": "b7ec8a5f08e6654aec1e25b57843958c9a5722a16b8efa27908d6d4fec42d775"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "187c86bea480eb3578b7ed2184bdf7cfbb5456d93b58be902cfaacf6d0dd09c7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-x86_64.pkg",
        "size": 50572284,
        "sha256": "2fe158e374bf9baa232fbb8a3519d1a2bea92f44ac07cd9f98301df63a88609b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b569f3eba4b1209c182f23ba4049d6fadb91a4b53d24acea97bac2f2d39cd93d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-x86_64.tar.gz",
        "size": 71029414,
        "sha256": "ff66c202efd317a1a03dd501f7a815bf0b9c9cf2cfca677cb7a2e0da64555c6e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "68dd87b97ae4e103d382ef36b9f76253c6706f5c94a03cddac066a327c8ab304"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.AppImage",
        "size": 101153288,
        "sha256": "b701adb478f4b2795edb1b66f81833e7ecc5c1d80a4339bb2a4f2933ea874048"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "823d4091819ffe708f1c64f82df19a800eb121f65a204b3674e263e22996bbb3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.AppImage.zsync",
        "size": 173216,
        "sha256": "df2a3f752b3f8fbdddca9a0011c75791b1fc1c517e7ffa597464ab1ade75988e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e4efac539ece5e90c4a92eafe0db5c61351e698d2caaa0f45304ed54c785754c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.deb",
        "size": 115037006,
        "sha256": "9f3b51af75f4b1e3c71151c75d8c59211b260198a45c431364cca0c756bf889e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5f1b174cb9a2a3280d0bee3708e9c8e78f4998faeeed92044e45922a6ea96e52"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.flatpak",
        "size": 66212328,
        "sha256": "9c70ad8e29f193c4aa77f737aa22d751e670e852d9e31c42bcf938a2059d1499"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "71dbcf1bb956467611a58f027b48912be537de3da44e81eadf38168791c880b2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6a195bf4a12551e19b79efe99d6cdc27d53fc80cdeffaadfdfa14d4b422d5b07"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "40e5eed9e9af76ab0f0d12e57e08e3b8b1d9bd8a01ee38c8571fc53a8b4a0c37"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.pkg.tar.zst",
        "size": 77284363,
        "sha256": "124c7c6ea0a32369f72dd0e1df42009584f863fc86ae4807fecf808b7eba13ca"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d899f2cff8a077495826667b3f0c4a3377000ec1e9f61034c80b37208c445411"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.rpm",
        "size": 113790794,
        "sha256": "181f938c708dad61232660596d40cb8482b052168147f1b3dc663b411f67489d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "14e98d55db467e73bdf4845b944c402b2bef0f0ad9b6a12a21a76b71e904a5c2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64-nightly.tar.gz",
        "size": 64280994,
        "sha256": "d5abaf3847439757d72103159eb2724f089aa5cdcaf1548bcafde0993a4bb3ba"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5a6756e8096ec2f75d2dc6b9593d7ef474ea82581f4c8d76a7a83b21f2a8f236"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.AppImage",
        "size": 108235256,
        "sha256": "739179e6f23f8c080a778a3ed359369d57dd5c4fccc51f6997428d487ab7bba8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d7d06bd217fd71a083611d597c1600e102e02ee7ab210ecab1b4e6ff1d83c67d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.AppImage.zsync",
        "size": 185317,
        "sha256": "05a22a9db9bb7b2295ec3041e54e9130d6fa4876a620e280b5f95a570b1e29fe"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2136563c8386b43efda56445c6221cc48a796f487e81ad4003d384e167569815"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.deb",
        "size": 120343548,
        "sha256": "19e89e1d3a1a87ce738bb3aa5b5d02d7f71b0480b5e7688481c698434b0808a2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "49c1b3988d89fda828a018eab8891c5ce3e29b2ac2900c033011683d96ea96d2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.flatpak",
        "size": 75041376,
        "sha256": "e709516d70763cc8bdf3749bb6f5a8b3a116bebdf90377bbc5567d4643485f4b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ceb9d7cc7e93211551c4610c9e406e22fab421e1b56edca9a85af8b3ac19bdb0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3bf6e83f66e2c7eef9614d7710c534fea4d448d7951c01333503baa90e28ccb0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "26a93ab845218af12c84050ffe083e3190544d84523614cb630ae727935a9481"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.pkg.tar.zst",
        "size": 81906824,
        "sha256": "669a3958b5a87585dc96c3879080b078f2126be14779ac2e1d79254f2e2c6715"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "aa5bbe961ddd39fd0458cc474fb15ba2f52fe51073a22e92e13838a648e3fb87"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.rpm",
        "size": 119470572,
        "sha256": "e3a5876764f6f4eec571d53fa846e1a4ba40524fa30b3163249cb248c8f903f7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b180513faa2d4534b1269db5d1f6f947e19581cadfc65eb733ea52c6e59260a5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-macos-aarch64-nightly.zip",
        "size": 55881156,
        "sha256": "654bc9c67f2471a0213f62fa83fc9c343b4a0f25794b63261e6709594e07c61c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-macos-x86_64-nightly.zip",
        "size": 60596052,
        "sha256": "8b17c58bc6708f7142d93298ba07ee1c2f7776364184c8e80b2ae5d5e76f5857"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9-windows-x86_64-nightly.zip",
        "size": 59685525,
        "sha256": "a21ac60d488b241665617264b5be8625810363c530aa7bf9a73309c6e03d5703"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "fe7c690b16693c9d2fc663667d14f08182ccc9529eac4b855704ca523893a324"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "316ec8f725539c07782f5b9b1aa1d52459c8e1ce8a5388c5525e436fc2498e4a"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261225.51719926122.1.g863aabceaca5",
    "version": "0.3.0-nightly.20261225.51719926122.1.g863aabceaca5",
    "publishedAt": "2026-12-25T05:29:09Z",
    "reconciledAt": "2026-12-25T07:14:21.144Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-aarch64.pkg",
        "size": 21476210,
        "sha256": "10be5e4a87ca3214660f76331dd3e4c768178793f5e839435f86a83a12e6ceaf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "adeaf2d2eb785794a97fbb3be5d821039b405901e8f907531ac8bf562d3f3342"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-aarch64.tar.gz",
        "size": 28893263,
        "sha256": "535d2156515c60b7e1eddc6868dc07c0ef9a301de6c35ac0285be08efc5fff00"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a87d47016fb799b306920af94895248bfd0a529c5eb648675482b405130ab672"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-x86_64.pkg",
        "size": 22041949,
        "sha256": "c2a2477983ec173c9e6ea0396ce7caf810ff5686a6b09f1fc61ca8e781c336b8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0da388d12abc3b0f271c1394f1419c295c3d49258dc92fd65cb4784bce8111f7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-x86_64.tar.gz",
        "size": 29661911,
        "sha256": "d09ab321c105523c9441391ebd6f70d198aae09b49362d6393244366477262e7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e222009ba159f7a5a3fa7ebbcfc9b51d63d3f3766020abb07edd034c3428a9ed"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.AppImage",
        "size": 34732552,
        "sha256": "c16f5333bd94e4be76dc99b7a8a6dd7b7a65b91294036953469ef102f8be0bd7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "539e230b3c42434408f3863c174a72dacaedce3cb14c98e8216e727f0b49c44a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.AppImage.zsync",
        "size": 119055,
        "sha256": "c992d4c0c135503887dbb3e1782f91f30b7e49aa9d761b33a0e48f7213c5be1b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fd26c8d181d44805484311deff64764481e76b41602d2fcee340411f9ec03a7f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.deb",
        "size": 38321928,
        "sha256": "167eab467d7c78aaeb878909dcc4417810548b498e97663773c8e64a09333f88"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f0dc7adadabd73895c29a690fb6f81ed44c35fbe4b8a18e952840a1affff9a22"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.flatpak",
        "size": 24913176,
        "sha256": "3e86cb2badb404550c804eeff3fb941531c651cbcc689754f9efd247e8608c27"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c918b6fc9529314278ff09a8b12e2d8be83ee8f7760354d5cf915fd3a158e126"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "3f1b788689e69dd73d821dd82f0e3eda6af7c77eea73a9c12502a814e3e7a662"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1e273868984694cef03ff7c74ed9039a81fa664355d102d0edf578690fd35616"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.pkg.tar.zst",
        "size": 25803944,
        "sha256": "e5564b4b0e2732c2ae93b531a48b3a4cc1f3923a5a6788bcdffb747d47c7be32"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "107472d5d424ae663fb98ce81204a3a65fddd54c9cfaebb1644e17455510a803"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.rpm",
        "size": 37909092,
        "sha256": "373fb0a0635d5f8abcc0468dc0b3aa937278e60795ec128d398bd592e8a1310b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "017e25724f83055e40d4c2a97a55e5e5983aa3f6255f3273c89b9befc6ac1076"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64-nightly.tar.gz",
        "size": 25795935,
        "sha256": "e0e73237f7f0ceea374dfa86abffb3b89c89095b5a0668323f5912b95ada0874"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a6bec86c71f8aa3748d4db221a02ed6252af6810e4d2deedb9086c062254106c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.AppImage",
        "size": 37177848,
        "sha256": "d8cf33a772b0041d5fa242102ffea31f93e5a54b93c32916231e3e54bfc7c79e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "aa391caf7f2fdbedd7cee18b542de3bed9fad98683ba0df8ae567f6d079b93a9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.AppImage.zsync",
        "size": 127411,
        "sha256": "03e3660db78fddec7d31b89dc82179390d22c3bea2364303ee3972d78d8188f2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b9211c4f142eb3b15f565d92868f1d15f9b23fb8d9ac9fa3937006ba5ed7eeba"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.deb",
        "size": 40153292,
        "sha256": "38466b2900cb64ea0f45b58a5170c3249570b2c976bc914e05acb44440345351"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7d727c132eb843c39b99d247a42916dab8fa78d6bfb1e7606b7be0539d757c60"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.flatpak",
        "size": 28030392,
        "sha256": "474f038f968739f55748c18da8de90bc93fa2f51549307d8a7d76f51da25a62d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1de135978a6530f6f5d948a062669ff41e17931527d4dfb87988dbc28e0adc61"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3009d5980599a10628469f18982482979b8230748b643635e8441d598e0166c9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "9362174bc783a189eb5850721cbe4e411b76518c49105f1fdc4b0f01add35d04"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.pkg.tar.zst",
        "size": 29801945,
        "sha256": "b324dcce4864ed1955a189697a5e6afb270391842d3b2258a389aeb654d74b5e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8f6c02dbea3ee6925c2e5b8558f624ab783ef83ae77721e5c546566b9d941924"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.rpm",
        "size": 39874640,
        "sha256": "f74cb0c58904fc9b4ac067c672e9cb3cb85277d2131eeb2035b28fa1cd1b5712"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "851c6cf45892068d180654f90f235a28abb0efe04d180db3ff19a03e680e46e4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-macos-aarch64-nightly.zip",
        "size": 23385937,
        "sha256": "d7ff4fe33abeb51330425c392b4a50f12b94cb10b797862118bacbc421d5fe7d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-macos-x86_64-nightly.zip",
        "size": 25298197,
        "sha256": "c3bab3f9a46cdcdcc97e4dee8053899f88fb03c57efd7770c1d0be90fa91359b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51719926122.1.g863aabceaca5-windows-x86_64-nightly.zip",
        "size": 24895711,
        "sha256": "5bac356a5a300933a65d245e7281f6c26493d0f361d46112000c9744c714d173"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "44323107f3453122c58542a0e5582624dc0662403688efdd3fdc0e12d6fc5d9b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "aa171fbd4aa8b24fedff059c5ab4ce38902dfe71696c149acf92978f80434447"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261225.51703166280.1.g2031c067ee96",
    "version": "0.23.0-nightly.20261225.51703166280.1.g2031c067ee96",
    "publishedAt": "2026-12-25T04:09:38Z",
    "reconciledAt": "2026-12-25T07:14:22.626Z",
    "assets": [
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-aarch64.pkg",
        "size": 86125818,
        "sha256": "85f291c0775bfc1920052f860f0bbeebd9502516ffd4cee5e07b88e18fe123c9"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "881339affd7a0b101d45afb820d85310c8c283ab4ebdf5869096443d50451deb"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-aarch64.tar.gz",
        "size": 124035716,
        "sha256": "d9bbfe7b57f5dac0ebb670364a37ead915c5bee7ddbb230782fe6311498bb257"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "236851ad33a9e9a470cb98b2d087af6829ae746ddebcaf874955fa957f1aba03"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-x86_64.pkg",
        "size": 87578416,
        "sha256": "9a00f2b3c3049399340464b7846359236fd725d6c128dc4bb5472b4ad83c58d8"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f4d1d4c552b257c6d204efc05c8556123bc2f446a190e211d92cf43f26f04a17"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-x86_64.tar.gz",
        "size": 124153990,
        "sha256": "1ff009a62ca19a7f9ff52497803193d3aa2d3950d96dd1c49169655fb48e3b1a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c06d417ab1ab76dff28f9fc35e4961be11601683cfc25faf6661a91fda672217"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.AppImage",
        "size": 176814600,
        "sha256": "f95a6867282e19446e607437584e0435806a2041ca50f97c6ffe39e87186d84d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "99641c307e8cf1589eb738c570b41fa4bf6d9b11b09ef9e535d8d58e1d73e3d0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.AppImage.zsync",
        "size": 302520,
        "sha256": "50591033a69815428043cecdc7361e73054f210f6335116a3b524349188a718e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "af39a80d935a58ac09c0d30e873c6c37661a5f8b7f96d2ce3a646175093f3eaf"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.deb",
        "size": 195241152,
        "sha256": "badc4716f6be4760d11622eb9c88daf625310b36161932bd5ef9ffa8a73bcc34"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3bf474fa0fe93ae24b4a1c89e4566f3fe86b9d34fb75b5cee6e51852163c223f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.flatpak",
        "size": 114799616,
        "sha256": "8bcd127020eefc8916300804af40b09ed426e26fe61062aa267433f5567ca475"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0e0834673834515a0912f3b4302170d03a8c7742101248554d60ab13c7e294a6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6c827c58677a7da1273599fba31e1b77b5816a525f10855894ea450b816a3374"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "255552276e1f6ed4f5eaf184deadae8a2433de5d99ab3e2eb9bf0ea0c46d16af"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.pkg.tar.zst",
        "size": 128627525,
        "sha256": "0bec4639e0b74364e72e486f76232d48229e20381be5a4678fb76c8918c5c636"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "67e83da40735da8abd4e39000490b4f3314a7973134bd11778cb1b59be56c56c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.rpm",
        "size": 193659500,
        "sha256": "edc8f60dbb2510f8562c70ab8c36296d967cd79d8a356bc5534777c91867f4be"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ae87047c625d72c9ba7a45387a0a40f3d78b3d971d5c302842b6b10f53dc3dab"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64-nightly.tar.gz",
        "size": 123917048,
        "sha256": "20dbe931c3bddd2a2c8be1dfc4081af51de0ea8ae8bde5b1a4a805acb347b4c2"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "babcb0643b94ecf0551613e07d23e60b7e0a3afed603aef96293cfb236ec882a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.AppImage",
        "size": 179710456,
        "sha256": "6a261baaae19fa48052845251ab634447750d1a2818e2eac741b7e9ab3296b0b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2a3bb9853bdd048f8f35952a31165ee314bf035d54c6377934756f72b7e4bdf0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.AppImage.zsync",
        "size": 307467,
        "sha256": "a185e2c1b56b3e4b5de386b88819d1a6e438aebcaca07a09ad5faf1eb5061ce7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "df9ce371fa7ffdc4fa4bf3ca180af63efcbfed0c0e73e3ada09a3fc6e42ff5fa"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.deb",
        "size": 195964476,
        "sha256": "cbbb17bfa31486ed55396865c037af20c3d307498f3da3afdc98f5e3b3f081b3"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9986e7f3d9aff0da90e857ca85e2e196267056dad610483f25d25abacf04ccee"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.flatpak",
        "size": 122943912,
        "sha256": "169783e5376e4ba2aa9c19631ea969272dcd9fa8b956d8237278bf5a38647cc5"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "57543be4994be019349624d07b637ea5e0543f9ed7a1eeb65dcce9170134bf2d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "dd64b6876fc803279e76414443108c39036968a2c1e92ef8645ab61a59f33dd3"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "8954b4ca85d51d465178900482a35ddc5f531d29c12fbfc0c58f91eab4e80dbb"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.pkg.tar.zst",
        "size": 132907312,
        "sha256": "98c4f4ab5b6888d6a49ebc7b5998eefd70c2f15cb5fa617c64f18af24539813f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2b0059ee81c40b9e93730effb9be74a272f4db7328a0286f0f6301f6fd8d67a6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.rpm",
        "size": 194729846,
        "sha256": "c2152d2ece92590ae9e802473b4f84f901df6545f8ffd24c98ca0b445874a016"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c382ddcfc24795669975d4c5c6246858221c873b31e2770ddce5bac8b7c4e60c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-macos-aarch64-nightly.zip",
        "size": 118006024,
        "sha256": "dd53d00440051323c1742220af15c97aceb689a38411ba1ced18c2c096111c48"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-macos-x86_64-nightly.zip",
        "size": 121471394,
        "sha256": "4b28622f9bc1491aaaa260c0340bcce3055be2bf6d2312d25300e3abb6227faf"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261225.51703166280.1.g2031c067ee96-windows-x86_64-nightly.zip",
        "size": 113513707,
        "sha256": "96dd6013d84c331017163dc83809a10af8d58a2ac561a987621fcc9c80eedca8"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17337,
        "sha256": "7c08d5a5a4be1e525d6a2e807d09a1b9631c6d8afc1b96ab48dfd1053732dbaf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "ed53f0b1811600e57a6d3aaaa1ac0d533155b141759ff31534268cae762d602d"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c",
    "version": "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c",
    "publishedAt": "2026-12-24T05:24:45Z",
    "reconciledAt": "2026-12-25T07:14:23.857Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-aarch64.pkg",
        "size": 67477523,
        "sha256": "b286cfa3ad918da6e97eb80fe4aef3aee8b6b398642a94d8efa1c1922d1abf2c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "bb27f967bf2918aa2d46d844f92d8d4c79b6f4ae46ead478e2ff3d0506f95260"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-aarch64.tar.gz",
        "size": 90551884,
        "sha256": "c385c40d40c96bf4982c287cb7010eb4202d0c005114557e588a16a553f4fea3"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "846790f7ded4e64dcc2ccd31c12b0475c230ae2fe227288459a5ad89c2d56767"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-x86_64.pkg",
        "size": 69648786,
        "sha256": "5a54a49251b4f33185d6ae9f61b1949e1aa84cdc5a1393ec51dd86f52c48d7b7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "27f1b645b380fe65499d7fa90b092e7a5828459f1209cdfbf42244263512dbf7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-x86_64.tar.gz",
        "size": 93600590,
        "sha256": "53c09d26881651dcc29a34dc5cd5189c222fdacdd93de05db03de50149074649"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "faa26055c1f4006cce8712be0337d33bcaa8880ed57517009c47fe1860bb90c6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.AppImage",
        "size": 133143048,
        "sha256": "f9b80270a9314c5a7313b36eb03f12d5669fca2430b5c17985effd5c74a603d3"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c41460222f2cf0bfcf1b0e54cdc73b8dbfc3ffccb160de712a893a2e89631a16"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.AppImage.zsync",
        "size": 227880,
        "sha256": "8e0a7705e217db358c994cef3e13696d32839bbfca40224ed41db123e397834d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6182afdb28845a0bcfe744bc3cb84a693cbb4b50d64b4a00f5aa7017483d46b3"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.deb",
        "size": 147097490,
        "sha256": "970438d4b228fc9a0c6eafda1bb026ce6fcc8ca4d45507387cb38e33d581e62c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "31338691977e5e9bc1d560b2fc2b242301cf4c671a09489a9b99e9d37959baaa"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.flatpak",
        "size": 55493680,
        "sha256": "73f045a0f024af2fcef8088f2dbd957e79883e3d45093bdb8d93344f838f4448"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a9fd7648ad4ece281abd353c3555b9d1e2b0ed8f7985c18049907d946bb1235d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "2dfc8d32a4245e57c64d2a027aea97939116d9b5202840263bc169bd6d7136c0"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "597ca3f0b419d87b8787376d331a559242c441ff0eda976854ac9f97e0b2924a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.pkg.tar.zst",
        "size": 107216433,
        "sha256": "a1c66cab0fae39c387a3b4904f3cae927ce765399b59c99e258d76970d30cb74"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a5843fd4b58f8c2d7f4211a18c1ccaf25cf7288d68eb604c57a26df7f5491d6d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.rpm",
        "size": 145953715,
        "sha256": "be70c64ab5af1f86da99e157f9f9be8bf456ca072e6c9931ad868083ef9db713"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2ac0144de44fd344204f0d4ff16c426249307d75591abccb07ba393e1f3e63c8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64-nightly.tar.gz",
        "size": 91971307,
        "sha256": "178afa2603b0f1c66aff46a265e931ab4e124a55dd74ea783a2578322eb9db35"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a267f19ab44aa837fa54f9a9070bf66429c858576bee5d49100114e6ad37d52a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.AppImage",
        "size": 139569656,
        "sha256": "b259d75c7a02938d6488bd22490a1ac1f97f3d65a780b5a8c2a8539149fd70ef"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "44cdc8857546f7cc0e20308f1a002de5e76f6d4fd391f5b61480c719766928ef"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.AppImage.zsync",
        "size": 238861,
        "sha256": "0a48a693ef62c1a42eeffba0287283b447eb7633976e7ae2e810321cdaac05b0"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5cd4da0ac5800df6b68667e228b4e1958ed1c80d57ceb5a87e9a64da1520ddd9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.deb",
        "size": 152191698,
        "sha256": "2c123895834019d12693676a0b567fd8ea65f28ba8905c217c73d31c8765b513"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d244e36ac1f9c7d1ad881c8f97129ed52cf79ad56b2fb358ea12d3a372d64868"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.flatpak",
        "size": 60257664,
        "sha256": "4f7bae4f89499c26d94e0d0e193e16025a5ccf778edc113d374650721b1144ba"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8e169a91a54ae9d2af749e10b60e9d9e36157c1e6a16c47caa09d0f2198264b9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "381b39635d4fa4a2f84d652b7e3f456406dc548d51dea224517e885eb344f9c5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "62f6074fe03127c565a10760dcebb0fc6e2f2a96978b419cce0c0c947464df5e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.pkg.tar.zst",
        "size": 111837555,
        "sha256": "5a14bf33c7f4eaf4b33e9452809196760335a44304f47ab93d2152ea0bbe8dc9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "de3b1181fe64787c2c048fb8e690b30e8250ef0a93aa65fe5e21cfd75461a1a9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.rpm",
        "size": 151335229,
        "sha256": "7b9eacf3bfe1e10032085a02bf312e5089d2b0de0616a21fe812308ac8b7a862"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "20ebc39fe2062d4f40ac7a7b49f7854fb44589b3ea55d0f69594c81a4c0bfa1e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-macos-aarch64-nightly.zip",
        "size": 84534774,
        "sha256": "42cf1cad8fa50549a325d691d5ff2e8c3895940dfbc5bd77a1ad283b35a58c7d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-macos-x86_64-nightly.zip",
        "size": 89274660,
        "sha256": "d9129a4b418277ff2a29a95ff48c96d8166b2406f4386fda680faa18db5815f4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c-windows-x86_64-nightly.zip",
        "size": 85962367,
        "sha256": "906efa98d2287c80d2ea56d60dbca4d9dcc999a833c8d3a704aec232f642d91b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "0c9d248df1f2fc15b8b0d1604aadb776de1856184c9bba0758a25c24a3aa371b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "2bcbc3cc5fe4b73d413557103f6bb425a9630b81ef53ec355bad307aa9bbe5c9"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba",
    "version": "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba",
    "publishedAt": "2026-12-23T08:49:30Z",
    "reconciledAt": "2026-12-25T07:14:24.755Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "20f5cde2907a8d69d0404f0ebb3835f18f4fd8f2eb29a352f2d40ba3a8e52d84"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "32aa1b796e6f0bceee11e15977b15106c10f6bfc76c80f2121a21b1f61a1abd7"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-aarch64.pkg",
        "size": 48404511,
        "sha256": "2c1a0b77101e687bc6519b521afc7c3d3e1301a42bb3bccf2e1b4b37078015a8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b0a019683849a8ea9d954c51bb77b01afcbbc3ebb26b310418d14d650c852896"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-aarch64.tar.gz",
        "size": 69200613,
        "sha256": "549754e1ae2cb1781770a66c09bc3fb86487951b7a4f275cc4d5e02b57c723d1"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "01f015627f89f3401f90e3f9f7c2d659cbcaea0f9761758627b76e3beb75d50c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-x86_64.pkg",
        "size": 50044660,
        "sha256": "a21a969022fc0fdf3e5778a5a909e272fded42e9b0b9e11c3f5567c4a3a262f3"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7af9b5d015b13781fc376bdf1868bba8fcdbfe6ac6ec43ed6a8e36571065166c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-x86_64.tar.gz",
        "size": 71546645,
        "sha256": "e8c917f9e7d26f50c05f4c262e320e5482f838c86d285004240b9b1c192e4083"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c2487f5a2b7cdcde57a4f175af9500541343711c28682d10865501631d5d64ca"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.AppImage",
        "size": 54413832,
        "sha256": "fed737cf29f2fef6384caeaff96ec1e8ccc99d6cbe352b55e9d322db64a0887d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "44e7c6277affe33bc727795e2b6c058d34101e3f6d5b93076dc72df7aced531c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.AppImage.zsync",
        "size": 186333,
        "sha256": "d1ea08f8d9baf3680bc4d8ba8dce3f8cd9ed924c85793ad8fd56c72ac1492071"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "227bf1b69074fe747adf836b8dc323a57edcdca1004dddd7203c8416b70e7229"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.deb",
        "size": 61256990,
        "sha256": "e84eaff739809b084469bf3125c216920ab7fe9d0be94149fe85107ceea30d9f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5682058f647a195af2435a2a251b559440cb8843e63b2058e40948f732a82c45"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.flatpak",
        "size": 34828320,
        "sha256": "79de709c2e71cc0c7a5d0eabc81b4d2c062a4aa85666562916e63a3268445f0e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c83a09f470971287af33dd70656655665267f6bf2e8ec4604696cb1336f6caa3"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "800dd0af7be87bff3920fd76f2d4e231536ab55da5b674fac1d7c2fe05492210"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "b5f8e7518c001cc7a677afaf7712f3b26c78b504dac3527d8fc9f97daa87f011"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.pkg.tar.zst",
        "size": 40478462,
        "sha256": "5ae8eeda18f950af5345886388ef4f213165d9554d2360e5f1211af22c29c4c8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0d0f48a982a9cb049cecafe708855cb06d10f803fa2b907b21615d0a82f0ee55"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.rpm",
        "size": 60637424,
        "sha256": "f79d2a4e4c7c2608658c8c8760f5dc52a6de4eef08c119d4a5aac2f53b27a8ab"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "70cf8c5bf761f69a7e23873708274d6f46db49590985475944d4ea7ade869401"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64-nightly.tar.gz",
        "size": 65723747,
        "sha256": "475b22c7886dd76c169f93092bbefef2410e5539291756b0c25d7c1ed807281c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8c60d1b611486094e1676c674ceab76d6a93c695bb8fa2229969b933f20d0712"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.AppImage",
        "size": 57207288,
        "sha256": "811be2f8fe6dc895094c8af1062caf81eedcaf11bfb9a40ca3c5468f2afc1c57"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f36ca6da2d43ae95b5435c89d7b0d916deb1f74caa518bf6282f4987d02b160c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.AppImage.zsync",
        "size": 195879,
        "sha256": "e29cb96c8f3be9c9f10bafab5c3c5bb39d1b5eeb43c1b88ffa3e6dd4137cc2c7"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "63e08435dcc63a564b8b36cf5b4083fe062a272e92ca9ffbed07b61e36a098cd"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.deb",
        "size": 63522858,
        "sha256": "8706877f9313ded7756413e8036bcbbbcf9ab543d1c920e0afce30bf4d1513a0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "86152d75e02d8aa50eae8dabacdd2d4be2be1d182122560059e2a12e5b9cc62a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.flatpak",
        "size": 38706048,
        "sha256": "57034658891837d0f6c7492c3eeafa44d1b1f25a60a2f302d6eac3c1f7982310"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c5b5fb6a68ef3c9ab7b46b2d5401c51eda75dd04e7400ca862cdbcc64258dbeb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "62c3509fb1a44be2cfdd361db52132ea56c1d0c2834b13b15f23cd5bf51881cb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "8fc8894191a5fd6b15430e99b7f1c6456fe781df72bb63c643b623d96f83550e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.pkg.tar.zst",
        "size": 42334636,
        "sha256": "5355f6b8c8d927f23c75020fd09d20d117846e0125ad61f566bf87bcf2cfd61d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "197799d6c5f1546517cd7fa00058b206154ac7680e5ffe95d2225e686bd8bfde"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.rpm",
        "size": 63121373,
        "sha256": "21fdaa2cb9d4847b26bb2902fa3f4d14edfed107aaf2e52745fdad831e4663b4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fdf42ad68b46b936bb5d966f7a43ab8025e2bfb84a9518e16e4d98350fb88e37"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-macos-aarch64-nightly.zip",
        "size": 58401248,
        "sha256": "5b599860a78fc134b657a51f7f970ae91afd6e3f1c7fb3b664be116ade9e5d5d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-macos-x86_64-nightly.zip",
        "size": 63537027,
        "sha256": "4f5fe411e1f79fa39ef564b5f6d6eaa95c6a805b534e2323f17a3c53d7c26c69"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261223.51262414933.1.ga05b554834ba-windows-x86_64-nightly.zip",
        "size": 63443633,
        "sha256": "5ee6b9304fc67bc9846fdcdf9aed4fa174c075040abb9fdb8b4542fc74a643b1"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67",
    "version": "0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67",
    "publishedAt": "2026-12-25T06:27:30Z",
    "reconciledAt": "2026-12-25T07:14:25.397Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-aarch64.pkg",
        "size": 74689289,
        "sha256": "3ab9f262f22620334637cf07bdebc0315aa48692f8eb980d3abafa0c79d81079"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f1285681670413b91889569dd490d71fc0d4f2e21d0b563730c484f0b974d5a5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-aarch64.tar.gz",
        "size": 92770160,
        "sha256": "7b5ed3e59d8107b68b78f0273c0591c61d303f691b50c77dae2896760fed9c49"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "3afc60102ee000f21be30383d691ff60a75077bcc541da1f6685958c2144fb70"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-x86_64.pkg",
        "size": 75474206,
        "sha256": "e162cf6aa38a22219bacf603764a58321317bf98c8d6e303578a273d3682c904"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "21d2e2f27685f4536b3d3cda8f1d4c83ed230225bf1ceb2f15a2e44e742547ae"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-x86_64.tar.gz",
        "size": 93980083,
        "sha256": "a498a406150684364240870136814a0a3b1e1594e7c80d69273611269da91c46"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a82bb5c8c23e738ab01dbca31baf3c7097a3c19a8447d25877b0c4d774814461"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.AppImage",
        "size": 125770248,
        "sha256": "6c0c911be8a4c05ddfdfba256abd3b3dd0f01e6c53a123a38bf8a59ed783a561"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e8da3fa7072d5ae3a060f2f695a4877960a8f5a80bf159f29608651867c936ce"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.AppImage.zsync",
        "size": 215288,
        "sha256": "8d902a2834e9af34904731123a1f6d6e271785984e0a943b60ba1ab254538b37"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "feeea6e85b267d974d61ef0949126f33ffa756f13244de0f193378faaa0a2c3b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.deb",
        "size": 132997796,
        "sha256": "b7183c98a9f1e88094bc5d4c9b8aebe5c78b8b6b2601884b443600ae9f1e33aa"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "05eea75b1ccba60552162f1312e1a22e0a1b128f8f3530044102f092aaaa66e1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.flatpak",
        "size": 105038584,
        "sha256": "203a06d913d9f411bcb984f7334f70be72750f4d6101c09959b6ac9db7591c21"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d2b325eec6cea798861d0fda92e48f95a3d350da3ecef97b0663ace71bc9feac"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6b42fd8920473c1bf11a7916a371a5295160daf80839d0536da053b91f07423d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "069ffa5d30282d1a50b636584f8e3f4d528c7a879345cd9e2e952ea4229e19e2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.pkg.tar.zst",
        "size": 111489971,
        "sha256": "f0388807158f01a999a434b4a68ccefffb338dff4b42affc542d57175741ec74"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ae101260acc47c131bacc28edbb3cf9cd1eb916b6bb28bcf7a57ef381776fd6d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.rpm",
        "size": 132308714,
        "sha256": "2815db79c34ad7bf2d98b1facf2d4d3456e474cc5a240ef5545f876d3e3d171e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "d69a5887116a91432a0ed80d984d43223caf74e14014458dd2ce8b9711b5bfc7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64-nightly.tar.gz",
        "size": 88066269,
        "sha256": "bd562e9a85fa2876808034bcea1f4cf804145ad5d0fa5011879774039b35c5cb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "737be1aa457402e55490bcebc1a5e5d4212e03232f2159bb7f41201fed462967"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.AppImage",
        "size": 129288696,
        "sha256": "bf302ae3f23e22b194174faedc87f3bd81296ca7d54e9593acf61c80a67524a3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d1914e9ecb0e409210a822fcde62c6f7c01719d7a7608eb19c1345c85c8062cb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.AppImage.zsync",
        "size": 221299,
        "sha256": "c87997c97bf860d41b679c233a3c6d94eeff77cb5dd8c35d0ba75e09c4d1d3b2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3699a615192b99ea40983a262c58ceebf7658809e13589f480b0e894f4a731ae"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.deb",
        "size": 135800722,
        "sha256": "4c39e931bbdec871011a497334ba82d54d706eda87473721eb13a41137c5941c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f6707724845d30bcd6146c851f815b36da10d3cad110fabdc25def4ff31e0770"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.flatpak",
        "size": 109731664,
        "sha256": "7df558ecf8662185de105e0f6917da79cf74017d5550154b327c00d24da0b1df"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "faaf01c005951a5ab557280d7d7745382512bf8beed290a2f636c4cf1007e857"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "7921a0dd2f53d3da2e267e9bf132d6c7488f06ec03cfe5a9c7dd48ecc6a17068"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "39406bfe5506628b92b7ca0ddee87da8a4169ecbcd4c101adeeef8cdbfa40120"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.pkg.tar.zst",
        "size": 113860483,
        "sha256": "6c8ec1c5b8beee609716d612d30e33954966b8ad70cfbd34a31f00488f8d2cc4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8a66a335524b4bf5d2f0cf99f217c1920927bcf86e575129d24c99db8311da7f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.rpm",
        "size": 135311868,
        "sha256": "b5af378de3155b5c4c9a3bb22b9419ff86beeec8cc4c9d29d15b09ba99ce7d51"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "24c6b94eade8a6b876645dbeb6b98fdb1da18e1d5014f61e3865a77966bc8de5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-macos-aarch64-nightly.zip",
        "size": 82291528,
        "sha256": "fce767a2bce4c9fa0de606ee2a12594322b4a5573018dd874c1ba919173877ec"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-macos-x86_64-nightly.zip",
        "size": 86481635,
        "sha256": "4ffb01970d73856d524b6fb2fdf8c9cc4b4aaeb3cc053785cde10a81dd05e4c1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67-windows-x86_64-nightly.zip",
        "size": 84531533,
        "sha256": "2632ed4457b9e5ac1fe9e4a704e8968f88e201d7af630fd1db54869ce19a34c7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "7c82502dcb3ee755e0097959e17aac33f122719318b3a39734e74f90e29cd409"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6500,
        "sha256": "6b40db17dbbcaf8b789feeea09d27059b29194341e16c7bce10822ba6965a40f"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8",
    "version": "0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8",
    "publishedAt": "2026-12-24T09:55:48Z",
    "reconciledAt": "2026-12-25T07:14:27.006Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "8da2406e1a52cb751d7769647110641f66f440a2c033887a006dbf8ab81c68a9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "c0b399a6990e59c467b2fe37bc4aebfe10a79dc14be8f9ac017f801f99f63aeb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-aarch64.pkg",
        "size": 87104614,
        "sha256": "d01718015430ded3f1cf29c6f5da59817e8ac17293e3c8edb6db9478de87d30c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2dbb5387edce3bb5c544ced8c9ba1f6d66ebadbb5ccbc6996e071cfb4bb1fcd8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-aarch64.tar.gz",
        "size": 123608310,
        "sha256": "1aba0f96b7fb660eb8e99c1b3122d3cb8f73814c532610a929243358af1cc22a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "d27f0062d1eac9d1a775105e84968052b532b3e71c30756175a0bb8559573ebd"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-x86_64.pkg",
        "size": 89173971,
        "sha256": "84640d07415bcabb2fa7fd1bd925f4ac6c5fdfce2330779555000abcfc7ae877"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "98c7d0e90ab0552e66ac9cfc8f7d43d3a26160f8ccb381ce69514aa3c7e957f7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-x86_64.tar.gz",
        "size": 126647304,
        "sha256": "1d32e2f26936a565a959d76408a89c5f0059b5f7133d0d0c104c2feea7f200ce"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "cd9ac2739c0d3ecddaa58e3930cfd6196d90429a832d8799002054d91d222948"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.AppImage",
        "size": 159488520,
        "sha256": "49fbe1e67d0d3b27541c5504287028cdec670cffce8e7e402b07aba60ab5cad8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f174e584f18bd78869fc1d8e45c292fdfa0154ae20bc9c789f6befed6df4ab60"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.AppImage.zsync",
        "size": 272906,
        "sha256": "12a5cf55f48cbfb2e7dfec40f50be3ca59a042675a33ac4a471c6646dce2a38e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3041c32d9512ad5d83bbc3c95af58ca8005b1784aa3351bac42349bb6e11a1b6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.deb",
        "size": 176854044,
        "sha256": "4d3099e6159a1578e8c893dea5de8cc6abfac47bc72bce36fd61c0442b5fc233"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "328103e32c07666aa372f082586aa12c66114ecd4c940e5918779d048c4d749a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.flatpak",
        "size": 107757632,
        "sha256": "9f577a9a70ebe494049e8ed6ad2eb5a4f1895af596300d3dc92aa7b22e1d5d48"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2e8ac664bb38f10e107c58c6871fdc76027cd26f99469ab3bff31180df1d6070"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "00185192ba762be9aa1bd70c678c7cb6b3e522a735e72ded9cf1bf239f77c613"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "733f2e553ab040abb9dde1faf87e8a602746c376dd899091f0a328fc9cf7f16e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.pkg.tar.zst",
        "size": 120299730,
        "sha256": "b0d23b9d14ab69111bc753010fd0af08e34ae546e05c0370238b2b3bb61aae1a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9876322c99ad75738d4766beff1d37b16093e0da2142e2435bfb67ab28bcce52"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.rpm",
        "size": 175507822,
        "sha256": "9c0b2bb8b96b1fa0510c144e2714c0ef6c9a01a02e19e5a85f1aeb08d2a9c2ce"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2e9d355e402210e162fe165b0d24cd38267345a5909a02809dc5d5c1088ac18f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64-nightly.tar.gz",
        "size": 126426511,
        "sha256": "c5de02f28a009a2befa1e5ce7842fba9465eb386d60bc0c2608aed6a3a4888a5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8ee1c3ab5908763c4fccd43ce6fd77fe5e8860d5a3eb4ed81d7dacb822d3ed3f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.AppImage",
        "size": 165665272,
        "sha256": "9e2bcdfb851042a2ab922c0de87060344e252bf554844c26a639f92292d7090e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3ac58a202d5620fdf30bfcd7c024506de5a66c12f07ad6fd653f3c6036ad2b5b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.AppImage.zsync",
        "size": 283460,
        "sha256": "3df42fbfaa8f4b8ab4a3b73b2f8105385ed4517dde40f08872e98cce8aff1190"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2c48d3b99be2d1d74bea3c999df9f6bddec69230636dbd2f6720955a6b818171"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.deb",
        "size": 181465308,
        "sha256": "72aec2e2ea61ef0015a1c370a3ad65698f0c14ef8078770619ff43a17711e4bc"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4f1a6e6b7eeee2f240c1efa80b52556a8e5550093cf066bf56843ff20b830fc1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.flatpak",
        "size": 115318776,
        "sha256": "5c69a6892d9320931e6e8d4c338f693821146b94a8680e250c7275fca53851cb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "24c7796d35627861478c7b7332636157f63a13a4189e151b2a2da313bde34652"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "31c5527035c487a7b49c381c2e69e8943fcdacafb4694cbeb62f1b6e9096cd14"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "f7b50f4b7837f9d1edb83a0e3e4fade81dc8f8c6e60cb70e0fe6e79d22323f25"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.pkg.tar.zst",
        "size": 124198376,
        "sha256": "a94b39ce57057f7c6c4f211914ba4fe334cb88cd1bb34b420eb491536ae3d7ad"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c0e74b267e0263b54b835759725196c0df6c37039cc8c53131a8ec9ec3bbd624"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.rpm",
        "size": 180417944,
        "sha256": "204c2ccf86684bf7d65249ec4603e22f77fa541e55fa051da07749719c839771"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9a3088ba27bfe16fb5de292ece6722e0e0d14421d0adb53868f7e611c50a1bb5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-macos-aarch64-nightly.zip",
        "size": 116308657,
        "sha256": "151736a9de8debd820e0d773efa54b36cf38b2c7f50db91f7954b15e0e458b1c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-macos-x86_64-nightly.zip",
        "size": 121916453,
        "sha256": "bc8a696ac0ba4f12f9e3021e780cbc2537cdb35ccd0371815eea9ffef86ed7c9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8-windows-x86_64-nightly.zip",
        "size": 113853792,
        "sha256": "eaf7fb3084e4f905d67a1b4b31186d57bcb5b6a984e0b93e3016911319723441"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261225.51732600223.1.g50ead0331726",
    "version": "0.21.0-nightly.20261225.51732600223.1.g50ead0331726",
    "publishedAt": "2026-12-25T07:11:50Z",
    "reconciledAt": "2026-12-25T07:14:28.440Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "2f0f91572f0103bbc58e21e92c9b862a333b008bb9a2eaaf62e5c88dd4d82bcf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "dc0bd36279c0da3371d3d8de8d662ebcb6740264b69e9e7a2cb29d904690c9db"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-aarch64.pkg",
        "size": 29872034,
        "sha256": "6039b2cd0cd07eb2d2d8771a6bb3aebda2eeb86c73b29a0f677ef3781ae3f397"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "101f73f2373526a633b8a923584d07379c02a18995e4ba1de7bef16ce4ece55c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-aarch64.tar.gz",
        "size": 42106896,
        "sha256": "304f6bf814ca21656fa648e4c2b93226d087c7a409a85ff0f19c23b37d0c785c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "859be4e708511058dc5c95e9743a07213d18135eca816b97aab5028f08a3848d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-x86_64.pkg",
        "size": 30406844,
        "sha256": "949ebbe175d84e4c5997a8ea9cfff8afc2167972bbb4f3da25a912f60d130344"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "269dc9ddb6614173c03e8aa4c2f8a5b98a019bb35e892b587d787c8c97465ad3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-x86_64.tar.gz",
        "size": 42909076,
        "sha256": "40db6d137f2748f7ea86dabb86d563c10c11002cc93293adf8bdc941d8abfb5a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "79530c1cdf4770f0a05d2715204a59b0421d754d553c70030f4ac72642db779b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.AppImage",
        "size": 41576968,
        "sha256": "28eb2626b91a5ee2e4e449c52e43ef6fa0c1ccb75c698cbd9bf378d77b3c2d07"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0023a96a10c6dcabef2f286be2740f1eda1866dd3c2dec80f9fcd1bff86a1c7a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.AppImage.zsync",
        "size": 142455,
        "sha256": "c4c82b39a4b8c44a39349cf516314e43260ab648627339bcdabd3446e4aefadc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "11a99d5802f85abec62ea8cb044b625345420297190c07864b08757ebc19f6d0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.deb",
        "size": 47007302,
        "sha256": "ec9d0538b63d55b0cc65ba1800e005d234d64c920d9c1b9fee8f69d3ccd9d579"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "89f5218f2041c95ad0d7d1f34044a908d5c16175fa7ac88719456946bebf23e7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.flatpak",
        "size": 26768784,
        "sha256": "828c6c4349f7ff4e11c1b02ca95f3fba755fdecd5eeae8add33958dd7311d703"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ddaaec295c8dd7de04b565472831fa4a3d8809c5f28cada56e466e5ba24db898"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "d69238a5a3c2be905000a58138fb5ddf21411ba3c3cdafe5cbd24e944310db12"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "8deddf180a5ddf14b1bddfc079a23fef00947685a2138499aaffb1c0dff1db4b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.pkg.tar.zst",
        "size": 30641420,
        "sha256": "ba31dcb90f141eb9d32f8eaac3a5dfb4e9dfea50023a400734792c68b44c2fc1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e74513235f95901b4e2d9bc2390652db34e03c9aa27d8064d640090a63678080"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.rpm",
        "size": 46498134,
        "sha256": "a6c71c85c548b52738293a32afbd28726e1eb599545ddc5cec14361e64b48bd4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "703a88daa67268204d849560cc6fa762f041a55337e0efd3945bced434d39a68"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64-nightly.tar.gz",
        "size": 43050273,
        "sha256": "91464af1c1a00ff26d226a6924a2aedebddd5e8cd27824d51847341f9f3bee29"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2f9e1f99e456b50941b6da6bda140725de1fbbed275684c2048f36647e081188"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.AppImage",
        "size": 44255736,
        "sha256": "6d41656aa6a89dc74c0d7dfe9cb50866795b71e14b8fbdac07efef2c411375e1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7898b33b1d665a6c55659bfd5b77ca04c5b79d5933d3c2735148d366d8619bd7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.AppImage.zsync",
        "size": 151609,
        "sha256": "35ed757985bb30c36e4397009befdec455d40d1bbd122defd56dbe84ef2bf2b7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a77a14145406d833eb394f660efac4dab8e663b8a3d0df542154ffd317c13fe3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.deb",
        "size": 48905184,
        "sha256": "e63a53b1e5c52e93e2cd84cf10977053bc70cd9600cccd37e4410cdc84f787d4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b8ac71044884e9262514ed40ec2e972b370147239327db809e0a5bdeef56653b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.flatpak",
        "size": 30317304,
        "sha256": "13cec8023f26a2572e0dd3fcf33ed8e14b210a39c2fedbbd77d2e5815b5b11b5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "29c91be386b6e44c52fe5fa3c71f97fef12f4cab4c0f0a75e7182af6d2f35a8f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "5ebb2bdba01dc54ef582d96ef20977c3bdee370ea9ac6096fb8a2db12e3f206a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "0fd5cc31a668dc3a7c83b0591fc2ff056a140f5cefcc9df6339d142c20aa2bec"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.pkg.tar.zst",
        "size": 31279461,
        "sha256": "caf9edc8d4310cc77b62a00bbace110a36d41438d871846c0f287551868c43ac"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "20a3eb6e571afbdd081c647a7864c116d9713a896348fae2cedef57b94dfd5e7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.rpm",
        "size": 48540691,
        "sha256": "65fe9f93444c395b4a0fd9734cc88ab7614592762f3fc198f1ec4364c036c633"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e41817fb46a9f92a73f6f0801ecd5ef554f967cf628c2ea1b03c7a95088907f1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-macos-aarch64-nightly.zip",
        "size": 36946228,
        "sha256": "7105d1d34f3c7602a99b283279da8afc190eba94ed0effd1b8f91dd86b12d371"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-macos-x86_64-nightly.zip",
        "size": 39620405,
        "sha256": "0237fe306d72fc251c0d97af4625419ca44ef9ff34de25fe2f468d1b71d6b31c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51732600223.1.g50ead0331726-windows-x86_64-nightly.zip",
        "size": 36012113,
        "sha256": "a694984a140e60d33d75562a2ad66f68adfa77c15f90a2954a22ad0789d8b937"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201",
    "version": "0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201",
    "publishedAt": "2026-12-25T03:18:42Z",
    "reconciledAt": "2026-12-25T07:14:29.877Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-aarch64.pkg",
        "size": 66185705,
        "sha256": "6c5a16910861fd90d99aa0286f6c5557ea761cb179d7e4b49cd7fde84ad145a4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ea698f86bdba06f4a3770cb1690ddda717f84938dd578dcdf280a767c8328207"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-aarch64.tar.gz",
        "size": 93082215,
        "sha256": "d76c8a31e62efbfafd4e0e2707c241869ff063c44d872467e219e771130da968"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2051d7f422271b7679e1031ae24fd587df80f1811626d829c385f8dadf93d688"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-x86_64.pkg",
        "size": 67090968,
        "sha256": "8f898f4621c78e7dd3734b8a225e42f9ea433aa440552952ddb31bc45308ddec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7b43eec208bac174e728134a7e3f0b3cd527ba891b6c6b247293e4459e0f0a3c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-x86_64.tar.gz",
        "size": 95567638,
        "sha256": "067ef40e651b7ed5e4df713c314c65856ef2560845d858951296ae2993512acc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "fc36cea68360df8e37886a49c425e8ced5a23ba9bceee56adad150843d125b73"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.AppImage",
        "size": 123390472,
        "sha256": "f9f7eafe213c8bccdb65b46df00275fd2373dbb5ce39d907440b56867c1cfca1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "14a558585703e857edc5e5dde893a7826cb637a82d0b4877cd605c546dacb204"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.AppImage.zsync",
        "size": 211215,
        "sha256": "06f72d403a1f95036729dc3e0a789eaaa3fca28ec4603cfd7074bdf0e9fbcacb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb79084fd8682dbb2be29a4d6f212d48ef94e3809c46aab2f6df6a53647a768d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.deb",
        "size": 135646682,
        "sha256": "259b0c84fb72531db21934c62d8c9bf48f37ed317a70f25ddb42cbd978c015b4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ea5a7ee9428856e154e678d1851aab0ab886e34bc73f6ff4835a925a4be6b359"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.flatpak",
        "size": 85134952,
        "sha256": "5dc7514494ccd22dae14db995b8eb972252b93ad158204c237529512ceaf4162"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "83e46aaecded923c8153cbb01e32d4a42e8774cac91320ee72bd317d59c444b4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "29596ae201e6ca2239750dd7db70d66fe7ffd53d354e4ac514a29abef5991807"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "5cc62e8303b5e0aa91ba314c143a32767df6574693ea55f4ef9f18813d5809f4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.pkg.tar.zst",
        "size": 94233394,
        "sha256": "821ced432fd073abf9f7c3ad98b641240d9860bb7a7d6fa7cedb949069f590fe"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c51ee2d6073397f68d5748840e6ea784bced95b3b5e8d286d23ab855d18beecb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.rpm",
        "size": 134846486,
        "sha256": "b5859c654a9c21db329a0eed0f278841faf3e00ca8832a88aa737bac8ca5dc93"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e802c52d5cb81a5233c2538e61322b1d6dba8e784e7df71bb2f6ccef9123c4b1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64-nightly.tar.gz",
        "size": 95157620,
        "sha256": "a1716011fc6a22a847b4bc3dea6590a2b40ded83e58a37c4360d8aa2ea63130e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "54e45a4d8eb51c461e5ef1357c1af940cc3574a3f835a92c1562c0193c961ed1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.AppImage",
        "size": 127703544,
        "sha256": "faf46f3d09abfb71c70a79835c6e43676d9c37c9d45a644224bbc259b1d414b4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "116a4537fd4f26706e86d4b4d9a5bd8066071e29813f85babea7b70a26e439a6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.AppImage.zsync",
        "size": 218584,
        "sha256": "fee742a5bd069efc659732fb148d1a38d3270c43d5df728eff3d742c48fb0e5f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d98bf34389f035478bc1812a6c362e49fc3a1c161b8ae6e5476c1c87d619866f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.deb",
        "size": 139803506,
        "sha256": "654fe8dcc979ca23d8e1c19469d153bf2cf4f7d77251948512a22043132a5708"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "47ea441ede30847bcc0a06991b0f5033a0bb42fa4ecc605ed6205120ad3f6230"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.flatpak",
        "size": 90421056,
        "sha256": "428ea4d23cdfa20734585bc9e8dd98e14311bab114115ca3dc343d1084cc415b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0f0f5ce64a868f95a3215197961260556edfc47038fa5dc10b941a21b9f34896"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "17fe8a83ee30c7dac5b56a5e746cda92d3eb58d49b075588956c913909bc0a41"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "f6c937052260df3e13373151d72487ae7b7b18abba41352b102db6d9a2b4e291"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.pkg.tar.zst",
        "size": 97422592,
        "sha256": "4ff81e8ee51f493e6f39d05a48f6509fb8dce109e8f7f986ed1ce7fa3149841f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d25d7e1c5690d2e5b08ec81a23344ca1fcda9d6a5414a9be64b701b39cf0ccbf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.rpm",
        "size": 139165656,
        "sha256": "292728fbec860d7b806fb2525f96f8a34e01c1dc84f7e5fd2ab7b64e028a91cb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4d8857f8d4d4f12a0c501e6109d7255def352de60d24a768d0363c9e256e5281"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-macos-aarch64-nightly.zip",
        "size": 86542700,
        "sha256": "720ab03929cd0bfd0c1152002e9c1c548b3814c9ea15780cc88f95216eb51155"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-macos-x86_64-nightly.zip",
        "size": 91640991,
        "sha256": "21c81b25d3657a3f379586f009c2c051bbb1738a65786132ef148393e5ce6676"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201-windows-x86_64-nightly.zip",
        "size": 85893690,
        "sha256": "15a8c424eb1f525a71b9c4a1039849fe15ba965fb4e9e0b8ae21b7c9be5b0fa8"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "241e66ee3b32dc5b317f388b5636a7bd5c56828e42bfbc55b9bd4ed47257e7c1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "ddb9e267856e2adca8d5cbcc376b77d137390278182ca93f01b0321845d2c16a"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261225.51719955690.1.gad582b308112",
    "version": "0.22.1-nightly.20261225.51719955690.1.gad582b308112",
    "publishedAt": "2026-12-25T05:38:51Z",
    "reconciledAt": "2026-12-25T07:14:31.321Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-aarch64.pkg",
        "size": 46627613,
        "sha256": "e4eddb21ca08640bacb40af23f3a8d6e45a1f1acb186cdc4eabd74d30fb5477e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8fe685c10be551d1097ca787d69edb3a05af6bad8698c395f67abf95a4055d37"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-aarch64.tar.gz",
        "size": 63565714,
        "sha256": "27a2eed30fca8acc082b9763497fc723e93459879ef6f13f9c42f14d707a592c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bdee7125a13ed0c2bcff48b29bf536b9cab44a8551b73fe84fec900c3f60bb7b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-x86_64.pkg",
        "size": 51120417,
        "sha256": "ff06e87abc79de57da003d6ff2801f0fe8e4f81459f86ba77757b0ab3c97ae74"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7464fac94cbbc92b4ede3d30ae597f37d81c504f7280aa17aea2864de9c3241e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-x86_64.tar.gz",
        "size": 69866049,
        "sha256": "d1e3aff13cfa09abb39f06aec2a7460b25a5f067d43adebcc2edb3ba04932989"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "fd3e0fbd0c11842f5943d0c5f7f58a62e8d1f21e90e255f0dae3fca8ce2cd62f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.AppImage",
        "size": 95758856,
        "sha256": "48e8b7f2a4695ce4ecce1e262ff06954432292ad453c0c7d5c3d2f5ae2027840"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "130c834fa4f374a812d7068b2e1ca6d75d3744cdb4c48647752c42d1cc00ed5e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.AppImage.zsync",
        "size": 327643,
        "sha256": "3abfa270b2f9386f0a6df004af07ad49731bf4bb7e4ac9ef391121477e7f7b5c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0d6f8559d01d95b45008164b31206762f833031c4b896b9ebc4541d69f9848d8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.deb",
        "size": 105616888,
        "sha256": "ee347b2b10509f7628d5982069d922c387b0baa5f41221f80b51711326a9e0ef"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3bf425007ee05120451441260f08c2a090b1e43aaf565c038165d18e21913ff9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.flatpak",
        "size": 67093088,
        "sha256": "34ac49a88f4841cafbc9426c6b09c5b07f5bc4ec32817be8f468f8fc10e2f306"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b2ca5c5615f434f0eefae0076c15c7a7ba8625ca991555f14cbe230b2f8ea0f5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "88040d3e81e1d3b2edf3d77deef68682e9f47bc579d6672a5eec64e8643cbdb0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "6f36949a6d185d3cf649303a5f29e1edc19fe1a3d4d7a2b5b77e21079c78eb1d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.pkg.tar.zst",
        "size": 74911740,
        "sha256": "68bbe0dcbc8c25d024262c57c19716bdbb28949c9f4c7146224c5dd9c40a67fd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "aa68d016f1246682565bfa3dff9e92179b065fcfafc0005d0dd9617c704374f6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.rpm",
        "size": 104707556,
        "sha256": "a813a89e75c91787a610602b052c693829b063e1a304f2aec30d68dc6fa6423e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5dc3e888fe74668a432bc9f559d88e0af6474ef8cd85a0278cadbb2351dd9c57"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64-nightly.tar.gz",
        "size": 69756380,
        "sha256": "a4700be7905edd45e02ba73df15f23aa0084331c80b106f36b814ca22402ea28"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "89a9fd30e7b154a5d799085476a50c8cf33e33fe44856de059d717837745d539"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.AppImage",
        "size": 100207096,
        "sha256": "100a3ba4489f5e15e58f6be20aff2d7966c3977918775d0207b1580a32b5cfe3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b36d22aefd10d93e77ecdb499b0ccf66fbdd71173fb5ba665a383a2b9a398c77"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.AppImage.zsync",
        "size": 171591,
        "sha256": "d61645ba4ca9ac732a84f2614bccea3a2b5ea3a41c980f8abf72a115b525e4f8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "80a8cd6ad1973aea290451f63373a5938087aec757c573d45a1d5fb4784472e9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.deb",
        "size": 109082784,
        "sha256": "411df18b2ae1da9e5208473c29482af74ae6ab9600fbab241b297fbe207f6d66"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "87c3a5efa85a6140649ad63ca476b97924c742f546b456ceabc8e7d8e09fbe5d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.flatpak",
        "size": 72765928,
        "sha256": "a196a8edaecc61c5a67b0b902c3d7041ec88faf7caf84367a86aff51dcb3eff0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "11f0c3659a9f57d60740a6dad7dc09d30d73b9ede57c7a55daaa74a8d2ed28b3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "bcbe9760994e171ae10c02437dbb87e2b55e792787abcee60766078fbf1f9747"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "e2501bcf4f2c2d817b258dbd30ce06ab8f70984ebf74344a925ed83ef71f88d9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.pkg.tar.zst",
        "size": 78234442,
        "sha256": "b6f8dc2718b3de06fa207e951fc727bc5d136eb246354731cca93b957a8af570"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "67d33c574ca972fca4963637685870b418b429a56e8350da44dde33944b2b4cd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.rpm",
        "size": 108375177,
        "sha256": "5d96f56e157cd3b541148d5a3c651ae10aa0e33b954184f694a67e6286d72b6c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "addfecf91a523305a031777507c5e2bff2c104b266d363b16b270b9c70773867"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-macos-aarch64-nightly.zip",
        "size": 63114607,
        "sha256": "ba3dc21e933d6ce1f162e2686291d5c661b30f336ea4a9aadfbbfb5619439d20"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-macos-x86_64-nightly.zip",
        "size": 66517096,
        "sha256": "eb2e0446123d7b467436043ad79438ed2b4bc17721f868a042416d5dfacedb2f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51719955690.1.gad582b308112-windows-x86_64-nightly.zip",
        "size": 63430303,
        "sha256": "83fb2b0da4a3b84d8f71b8853043ea574f22a362c5566c9421e7c5175bc0aff8"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16969,
        "sha256": "27f94f8a354ab806804499cc1192bf0683f207d0ca74ab85fc7d1b4272d51ddd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "a51f2888d968efd95b3cd6a62a750c6cb1db380e6ee071f89e1c5d24bb344dc9"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26",
    "version": "0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26",
    "publishedAt": "2026-12-25T05:10:51Z",
    "reconciledAt": "2026-12-25T07:14:32.793Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-aarch64.pkg",
        "size": 44576616,
        "sha256": "18215b41f23842c5b60a8744d49bacd67ff8f2d8766ffe1d09bf4ef436073093"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ddbf92753d60dab06681fbd943ee0b1beb20e03fd09b70c23802ec5ba5ebf160"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-aarch64.tar.gz",
        "size": 59998362,
        "sha256": "b30a56b5f003137166d74c3a0bf254e9d518150c41bf7372a54b4cec1b0220ca"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b72e144c9d1c76266db88c2ea81388ab58d80aaabcb2309fcc056cb66bccbba7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-x86_64.pkg",
        "size": 45274537,
        "sha256": "b155052680751371047ec29b8d90732117474dc010fd3a16f79de2afd2a43bc0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d4d9d6236f04d4dcc4a19d4eb1239958433554b6535358e9cf4735527a8d01ec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-x86_64.tar.gz",
        "size": 60629965,
        "sha256": "5abe7a38a1090f26d5c8f0f1b0777b6543d7c1f0cb333e4aa5dade54e2b51fd6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "386542649ec5d093e78887fb481f10c2ad205d5bb5e7f6fce079b08b8e6a682b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.AppImage",
        "size": 62671368,
        "sha256": "e7bbd1d3b2ac97bb475de0d4500ac5b3bf955ccf4c1b6a751099826114f4101e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8892956bf6008ba50ee717c6776008cd6eeee30269b4131626d8ffed2ac3d686"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.AppImage.zsync",
        "size": 214553,
        "sha256": "3c4ef18baccd5cba9f58c2e42951aa0aeb1d71e828e37f49aa82f68b6114b29d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ce7ab0d00867f3619701c398fed2fc8ee9554a6e85479ed4efe03f8c7a826512"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.deb",
        "size": 68722984,
        "sha256": "658753dfb5a145ceddd397af9355be409bc67aa7daa75c8a6e2ead4e858e94c7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "03ac60ea52aa30e2bf405b4e24d0a084d542c320204957ee78a3d06cf5487c44"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.flatpak",
        "size": 44523816,
        "sha256": "18314360bcc757b2585eacc5a8f486664b2cd0ca505a122b40b107c6e0c01ba4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "eb7e9e992fe0e235e373a987b729cfa183a0cfbdb803e802e141f393328b2669"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "bfebc147953edf54b9bb62d8c3615808368f497b464f259340e516016508b8dd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "67e49f0495fff08c6f3b7dd58ff0076336d951d4489247b83ba3cc485c8abb25"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.pkg.tar.zst",
        "size": 48000681,
        "sha256": "5573cd65288ca004b133b07593499974baae81d678181c7a51464c194c835db8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "eea896ecd50d98ee5911c8fc4587756b42061311b4489b53910c774515ade1a1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.rpm",
        "size": 68158895,
        "sha256": "6cf73e2dc714e6a59638950cdb01b63617e1ad16a0469b2dd6dea98ab1e255e4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3500cf8cce3d032818eb7e9b5e31b7600392a80359150c18ab2edfffaa6bfd0a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64-nightly.tar.gz",
        "size": 60735889,
        "sha256": "d272654104c78445160beb1bcc499ca83974589650d3cfda6fa3aeca0d1eb841"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3eb5e2fe770f34f6e2076b73ba175fa662625bb4c0a3ae88d48a8de242792b84"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.AppImage",
        "size": 65178104,
        "sha256": "8f31848e4b291c7d834a67655beb4beaab109258cc2e4deceb6a39e08dcc1065"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9af9832025fd419ed5bb4a49ff918f6152d547f47a619ae26f753cff1f42cca2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.AppImage.zsync",
        "size": 223119,
        "sha256": "893487bbf0a463fdd5cbda5fa62c18718e7dbaa251d7b54fafd8907837295ce0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0579dcc1aeac78acae46cc2a3966dfb60023c938377d31a49d4e36f948e08b9e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.deb",
        "size": 70470430,
        "sha256": "4fb788567bde5803af4ee2f1b8f06a73fe8ab8786baca9a439b6ab6ddf7c5884"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9252d50fa5a3e8a65e8fc26eb9571bb06ba2c800fecaf38a41c7ecf82697430c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.flatpak",
        "size": 48187200,
        "sha256": "f3423f80aa0bf841d0d0caf47d81dc7c14aa1c90318904bd2762ba43d9869639"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "be9325f4af4808f8e7f5d0a385b61e96f883c65fd29f989a2fcc0ab7699b8f86"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "54c44e79b5d474adcf438f3f67846e1f2061f758e06909bac6fcf548fa95cd75"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "8b0cafd1d8b3af250e10a27f25f835e6afe66e8fd3efe0deeea5130fc211feb9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.pkg.tar.zst",
        "size": 49955860,
        "sha256": "5f3523dd214a3cb7f7685e3826abbd3b657dbde90f55b14a40956777b0f47bbd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5de747e7c518a259c4e199fc278785cfec94ea5534168b1a1b6f4cfea7ce30bb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.rpm",
        "size": 70057228,
        "sha256": "1da3c42242ccf36709a18887c9431b6e62c5dae701eec0d011db9f83daffdc13"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7a54112f2a43883861bff536c08bf89063a29a72ad9c641d5573c56ae7b3d8ce"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-macos-aarch64-nightly.zip",
        "size": 55958957,
        "sha256": "9a6e6a9f8a301fbc8cf67070ccff460df4392e88dc36b836bcdff08decf1d7d7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-macos-x86_64-nightly.zip",
        "size": 58001693,
        "sha256": "b156d000f117e8746ba3ae88d9729a3fead60ef339d684b5c965b708bd5a77a7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26-windows-x86_64-nightly.zip",
        "size": 56084271,
        "sha256": "18d9df0d0f4703e661b3d6bb573d01280407a75cfdf09f07a97116e8adcdfd29"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "f68bca72e7e4a2861fa6f75e872998b668c69cb45fd7efe019c7ef0b63456697"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "1e51f7e8cc568c96545ac453305fb6b385402f2a5f6ddc93e07edc1dcf47c79a"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4",
    "version": "0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4",
    "publishedAt": "2026-12-24T09:29:39Z",
    "reconciledAt": "2026-12-25T07:14:33.713Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-aarch64.pkg",
        "size": 48207841,
        "sha256": "da3ab5b074b44582a9bac0b93367583780127b602c985e06be42852a34163b0b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b6bdf7edba858ecdded7943b703b7d19adf853f1b19a628cc8c585d9d7affa17"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-aarch64.tar.gz",
        "size": 60751173,
        "sha256": "969b95b111950b7428ab227d650619725d89cd0b3fe2509ddc28f4a107fd4e66"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "977279b692a93c26e60120be15cd2b5eb468476faaec5c1cde8b1b8c0990ee6c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-x86_64.pkg",
        "size": 49107633,
        "sha256": "d4ef774729e2192ec67f1a56fbe6d35a4748ca2c6a5730bba3a3c12e0a869745"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "dbcca58f9b2fec1d8c94c4344cf7a4fbdb462fdaf858e6645d2901f80f17d757"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-x86_64.tar.gz",
        "size": 61988180,
        "sha256": "5c313f0317253289bf55611f6b55b3fb301be7b0ed16e14bf4c2df7f9c8e6991"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "85d9222cbe3a9898cf302185ef5b8c70b610fe3a175f1ceed4fb83c05b7eb609"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.AppImage",
        "size": 69024264,
        "sha256": "da9fee96fd733ef8496f6ebad5262eb40063676ae1b93603594557564670702c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4787da0b392b849f37ffa38ce82c8269c2bc7be1d9119679d92badcf74dc3d6d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.AppImage.zsync",
        "size": 236275,
        "sha256": "4cda55cec75e3e6ef9ba8b426d1a68a007c6c56103fd79321c93996f4bcdba65"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9d8d534628c3cf71963998a82264cbf86d3e98ac2dbf53f493dd599cb245d8ac"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.deb",
        "size": 75026406,
        "sha256": "72c2235a334afa824b467d27c7d241c2d48f29ad09af7b94db976c3c20abd540"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "841feef05a6c55719d743c4ff1f89c3b11515b83d0c60361fa2117f7679c7491"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.flatpak",
        "size": 51664616,
        "sha256": "243a5d6726f8c91fa8dbf9bcc8ea62ca8c99323a5e5a93831a6fcc91b3639cdf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fe6530f38b5e60bde74a006a0dc5c9a35178f07eca3e917a9c87690e5fafaaf0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "6ad830185cd73b95a912f9a6fd48a92ef0d52a5d3e888342e7de084cdec30acf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "1741cd0779818c0ea5222df6badb8ac359539b65dd9ec803938cf553b25452dc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.pkg.tar.zst",
        "size": 57924129,
        "sha256": "7b7e6a5fefb023deb763be03200951bdf351fb3044c0eacddda4d6c365fb9362"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c4ada350b064689ff510ee9a6e3adc23ba301250184985a7e8232e1a7fbdd688"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.rpm",
        "size": 74299637,
        "sha256": "958d05292634c8a1e590c0cd9f250181383a7958fbd69bdc671165aeaa0cf029"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "356bb961383c7449ac494d582af9631a469347dd438352adf906327861070fb7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64-nightly.tar.gz",
        "size": 60888117,
        "sha256": "d65891df1d8c25eabbda88f9d0990bcd81b88358283ac46c4fd910d436a8d210"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "aaa71c74f2b6d443d6841dc5d4ed84d0b475d6330b4f68f93cab71c552c67959"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.AppImage",
        "size": 72370680,
        "sha256": "62e68c160e04062933b3eb424940071b9fab377728c86e7cf80a395a54c0eab8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "dcc9c8dba70025ea56ba13f2b422a83498db1bee681cf76fc62ca7338e4268a1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.AppImage.zsync",
        "size": 247711,
        "sha256": "168452dc2a2bb4412ffc27c75e2d719afdfb8683478d3cf635a55b90117b2eb9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4b676c12e7fea4966177ebc2e999a1ed9bac647b0104d0f260abb31e7ae88db2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.deb",
        "size": 77738800,
        "sha256": "1813306ed663a117e5bf32a2625a72485e5c125bc9191170e654554fea4bcf08"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0d5d116c4cbb4142df4eabfab39248fc4718e4da85a3ba3fbaac421b6582b60d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.flatpak",
        "size": 55671112,
        "sha256": "d845f5afcced1b70debfe210e1dee54ba726320ba496d4fe09dfa1e47ddfeadc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2ccdf1289fb14983cb1813ffd81279154bc67c08244e74321c2ec0991aacc164"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ba6a6981fb4fbab76647298982a2724b540e8373ecf57c488803e87f36493589"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "529c390b0f6ed2b982f5947a385343582237b91ea660a38c543461b0d3715753"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.pkg.tar.zst",
        "size": 59908108,
        "sha256": "69b44da6556b04f2872afb1809a2db7691df438d3a5d332a2d0481f8e00d26fb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e1e8ff072fb4de07a297053be8a552601ac72f4931992ffdc9208561fa0f4cef"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.rpm",
        "size": 77230285,
        "sha256": "6318401c6f04cb21d0da4a96423dc270c3b854bd0fa3998ad7270dc56ee95ad5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "81283a400007da53bc9d70b85fab4ea4f576186aa6dee37d4c18461a564a051f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-macos-aarch64-nightly.zip",
        "size": 56002295,
        "sha256": "d72aca8eede30ae8a2797558885fd66c1876058cf325202570c40a73cd309cbb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-macos-x86_64-nightly.zip",
        "size": 58289752,
        "sha256": "3c6d089b163faa555056ca4856a7d58cc3c478d2498b1c3f8dcb43f1b4b02d16"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4-windows-x86_64-nightly.zip",
        "size": 57598811,
        "sha256": "8d67c79584131f0be671e601123f27a432b15f43539b6a26c5db9d7c582de5c0"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "a9e71c960f82102204ba94c2be1cf59973b2105dfcbcf0fc3a044c7f436ac382"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "dbf16175ce43445fc9cbb6bb6578c4998220f26b630650cd32b6b5f79fc914fe"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f",
    "version": "0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f",
    "publishedAt": "2026-12-24T07:01:30Z",
    "reconciledAt": "2026-12-25T07:14:34.334Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17353,
        "sha256": "130b550ed4aa3f05a0abe76b46a7963d4b4066b2d43c585090f47f202b0bf8be"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "b52bb25b74b87dcfdc7c80f468dcccf2e121d6e277d593f26d01fa4bbaeefd30"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-aarch64.pkg",
        "size": 74429857,
        "sha256": "1c0f73aca3b6d8f3fe5711ff559deadbe6df47dc3e28ac60356e60380ff690cd"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "533a3873a965b7dccdbade30cc17ec4ae454fa757163ec82b94caa45219b8091"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-aarch64.tar.gz",
        "size": 101803103,
        "sha256": "98d664a0ac3457562c10f8ea5f6ce31865397db587391a39b69330c9b304dfd3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "72e75330e6f1e68a651af0ba7109944ccb61b6e03b617f4556bac7e7f05b8c00"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-x86_64.pkg",
        "size": 76639465,
        "sha256": "acc351b82725dd138a612bbe23910c63f0bc32308817edb43778f06963d51793"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ee6c44308cb81945d593bcb0fea1fe8a23cb8af6d72478d26889542d878afd69"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-x86_64.tar.gz",
        "size": 104905338,
        "sha256": "643b31615cac201c5b282bed352cd5cffc611a4b8a260f4118361098ab6f60ce"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bb587b13c6048d308cb501ccd2ecba6787d401784f04949b1d3f9f16cd0b2d97"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.AppImage",
        "size": 143968776,
        "sha256": "8356d561d6eafc79cf1d416570e7927cdd49eca8edbf59b67ff95cc0c404d010"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "61920e4747218a8649320fd892a585c3d70332d8e231f49b48a36d879cc81115"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.AppImage.zsync",
        "size": 246387,
        "sha256": "67d2258e05d09031d3a21b13dda61ab8ea5d6570ed72663662d2a16e39546e53"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "db5530b9df36bc1c9822edd9c752aba6ac65646edce73bed943b3388789d187d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.deb",
        "size": 159002308,
        "sha256": "02f4814e2299a8413718401a680705aa4d9416d2a396283b31f13b432a208157"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "174b996266781f89e8b9b9119d3eef9e6cd61e2ef7fdd9f61ace32bbecb0bcba"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.flatpak",
        "size": 101784112,
        "sha256": "e6aec5c034d858ed5a09c79d012b73916af23182c45bc7a0294fb2c0e1354595"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2e470365ae0d7499bb4db7e3c3a83354bb1efe0111780fcd0463e7809cf0094a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "8331e99630b7b71e1e159ac5e7ab62584be354db31dbdf76cfa44a1af9a2d94c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "a6c3ce116dea20b5b1814589c93edee8eac5f477d3926a49e43b806637f83d1f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.pkg.tar.zst",
        "size": 114576216,
        "sha256": "52011a7f67461dbbe79d86094b0ce8c32a1761d381e51538954d31b2bca2848f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4194da0daa2f2c4ec6331615cac2c557164ff51a80e4068bb76bd86a6659c117"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.rpm",
        "size": 157658176,
        "sha256": "ed30f5cfa8a284d423caabf75dc1e32584fc538ad865a773d050d70d837f688f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8916dba23205d4f46f08cd44237c8d384dba3debbde9ebee03752a1645790157"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64-nightly.tar.gz",
        "size": 102625185,
        "sha256": "c73c9ad9ae882d1c37e3ed59abf4b043b0ccd6e93f99e5dff873553b851b7dd4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6b6ad63b1396e3748ad32521c9da0f27717ecd92c50ca3da4613e786ec9c6616"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.AppImage",
        "size": 151271928,
        "sha256": "533ee72c9f62867fc2d8d90734724dd5a8abdf4e2a6b06374c5af668b61f3d33"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d4bd659cf927851f74619e18dcd9f34ada79c7ad240382d69c9a3303415466d9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.AppImage.zsync",
        "size": 258866,
        "sha256": "a5f1140d5a1541f8f8ad15db6ef46bf64c5084ac2bfba47952dfbefc7c96fb97"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7a9bfe49dd5cc8dfc6ffc5b13507b65fe82add88fe2faf9861c48c81901de86d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.deb",
        "size": 164769042,
        "sha256": "6aba4054b3b4c92db5f2e835fd7fe3aa7fc678f34f37b2007cbe3ae0932e62e3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8ee191d4d617a83bbce39f9c8f329ff4301125c701fe8459f2ec265d761ec7b4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.flatpak",
        "size": 110362312,
        "sha256": "7b0d07d0be0a381809d407b5c9854f2347203b55f5c1d1c9a4bc569b9a36b1c8"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "937ee724a7468efddd6c7c9f128c55b70a859a7b43b492d967e3d40684824699"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5fe5d7314be394590572d09d4f3fda37c7d8a47c84ec2dfee88f7f2c942c6f5e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "47f403f668f1c3c60547e24fa658b7541618c10dc48cd35d22e4950c1ec6eb9d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.pkg.tar.zst",
        "size": 119872809,
        "sha256": "5dc7ac38611b54bdb6ec0318462425d014ce600429fe7cc1e03280ddb2c7ea79"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "edc11f0c8b0e8efd9057ef675a634c659134069930defb8fc2e12653ca1e8cdd"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.rpm",
        "size": 163746334,
        "sha256": "cef64af30949c1ea068da7859636c13cfaf62964ec032c90e9b36ebebf9b733e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6c4ca5bb27189904d11c0cfeae7c0c71cf0cc96512bdcb1d536ae0b7bde22c45"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-macos-aarch64-nightly.zip",
        "size": 93078255,
        "sha256": "4f9968dd50fff1d7b0868158d968fb2ba76b5cc46569f4b6bdc0162f89ad2013"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-macos-x86_64-nightly.zip",
        "size": 98629554,
        "sha256": "3afe183a0b53430412d597f652ee4e203e753dadc4f8b5a6a330a536a0190a0d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261224.51501027893.1.g11e40181ab2f-windows-x86_64-nightly.zip",
        "size": 94530757,
        "sha256": "c3eb1eff9001d00875cea0e878b5505c110916d2bc5ccc12ce0cae08a5016af1"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9",
    "version": "0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9",
    "publishedAt": "2026-12-24T08:31:38Z",
    "reconciledAt": "2026-12-25T07:14:34.877Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-aarch64.pkg",
        "size": 46453189,
        "sha256": "a6adf79c86189aca2a5c279f3a09a457b5654a6ffcd51c514ed0aa201128c8ec"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5b497743dafdce9381d4de459311667bd1e995bd8233eebb57eb37482546f252"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-aarch64.tar.gz",
        "size": 62161841,
        "sha256": "a34f6593eeb20865d455f79861736836a5e8071f07b645690c5b0b4325131a16"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e0ac26f80fcbdfaa27c2754bf54587016eeee3d47dc5754b6a04477b8047b05e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-x86_64.pkg",
        "size": 47391353,
        "sha256": "9850cd6b501cad925664eff8b5bc874045101af14d971706469ed7ad482b6253"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4d065e29361af736355deac45a950b9fdef4cf032236d42478e0bd54c425e7a9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-x86_64.tar.gz",
        "size": 63633730,
        "sha256": "a74d08631d96067d4e4d0019483ec5573add21d837a90449b654bd6c904c5f08"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4db0a636c6ae15663d44f002789b6b87414eea8978ef0e7eb1f294139f29dbd4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.AppImage",
        "size": 55507464,
        "sha256": "4aaa27c3b9384cb0e9930afcdb99299ed7edc1b0059cfca188742d5f292ddeff"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "84363c312d5e9d8cf414e13c0aec2c37f084799708ece7760370bad1f0595c5c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.AppImage.zsync",
        "size": 190065,
        "sha256": "d89977e7a15158ba7049423d88ed0f3bd85d9450543c0aee318b146e14654967"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9d344b4e0b83c0b884a966df3879ab530710f0c4a947c77f5a813c36a5af1b4b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.deb",
        "size": 60786214,
        "sha256": "962f55cf0d23dccdf510d97a5d2fab74e9737a23ce1d6e0ec2c6c81d00216e76"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f41febf52edbb6d555d2be5e2facef0a586488889c593b123a48427897c84ef0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.flatpak",
        "size": 38629928,
        "sha256": "1147394e655c4715f473c0ccf25793153e3158f394c26f0e9c9b86fbf84e76c7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e04178aa260173d255c3a69f79c3e05dcae77ba97a4781e39e4de668c58125d2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "d2f513c4c2a91dd5db8b8cd3aeea130ea66121586569aec3de38411d35a62614"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "93fa035b052f2836be4f146dedd038b74a3733bd4aa1aaac1a5eac5a3178851a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.pkg.tar.zst",
        "size": 43969843,
        "sha256": "67d09b05bdc396fc5cce26db73d16673267eee9f9504347361e8cc90a6df1a47"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a96c689181cec00dc71887d79b7cae671a865884dafc23dffbbaf0e053e368a9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.rpm",
        "size": 60207669,
        "sha256": "12c960b04bfb8636075c26290a11e44aff3d3dcf5065e204e22e3fdb9bf0914f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1777d60afc9874643b0e72ebe393f8931e881543f0f6af91cc1c96c162d2e021"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64-nightly.tar.gz",
        "size": 58814994,
        "sha256": "90061b00f97979bd1b562582a8bb79d6800c7f584dff03effa12833843573158"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c373b6a3cb38c8ff81431cec34b17400b19f0476c7a32ad81cd7a2f24bb49b64"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.AppImage",
        "size": 57637368,
        "sha256": "d31cc55d275f089aa9c654d2d5f1b3fc57b5043a9c8ee2775cb07981969a5390"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d27914e686277c53166381a28e4eb0972cdd0f253bdd5ba7dcf42ef409168e55"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.AppImage.zsync",
        "size": 197343,
        "sha256": "2a5a0d0cf97a1334d60af64812898fa7ae4e10e94c49e0a430075527bcd67b53"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d45194420d3d3f59828765fd1dc727dd3feb714fbfa1850a02534edacde6d43"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.deb",
        "size": 62455902,
        "sha256": "dffcf2fee31cd0a69044a6cbff4b36e8e1f61b6b707ce915eb8782fb9022c9f1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a76b034c1e9faca22383a8691ed834157872786ddcb8bc562d4a09d885d6a059"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.flatpak",
        "size": 41528088,
        "sha256": "e908f72c75dcb5306a9f793c185d9a5a163399933f4812b559e13a682b2cc77c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "46f89bc78683e766bba9336ee559e96bfadf02fbd5db9747f6176869d887abba"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "9cdd4db7dced646fed1fe2167baf98a46c5d4f16211b6f0cb6082246e09abcb3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "f6f0a3ce732e46c2f9a093203c6109a7b6354d406ae9aa5538adc40a777136b6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.pkg.tar.zst",
        "size": 44804789,
        "sha256": "ad033df6473d6b5fab9d0f729298e75c970cd0244505f2ff31e4641cf2156ec5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1485530a030ac07b45ff7eb15d4bbe5e048eea29cb99d2dfe7500838265e4884"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.rpm",
        "size": 62043686,
        "sha256": "cd0f5265a2cea965c2b4a6bc1e72af7d95f0f6f48786c22af944ebf968f32e80"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6490e1c57302bc81e3c059e99100eafba3a4cbae574230cdf62b27cd375bc1bb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-macos-aarch64-nightly.zip",
        "size": 53614192,
        "sha256": "02c83826172ce619e16e5cb406974f4063fee6c4def38026d1cb48e40c0e5462"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-macos-x86_64-nightly.zip",
        "size": 56737299,
        "sha256": "3c8db6cbc1a801baf2a99aee6263d609e5283d15943083b6bd0ca5b54423555c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51526445406.1.gd09ce4e774e9-windows-x86_64-nightly.zip",
        "size": 55075113,
        "sha256": "22a72af90b2901039c8c85ef1e6bd75e59e5f0f6cd027a96a7cc4c4d369bfc6c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "9bdf13e07b80ad7dede9d804a4a060a5717c1156fcdd7ca105513b39ddf61104"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "28bf314247ef624483a35d22f5c6fa9378dbdd1b33c171bc91fcba18ac3bb847"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "version": "0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "publishedAt": "2026-12-24T00:30:51Z",
    "reconciledAt": "2026-12-25T07:14:35.144Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-aarch64.pkg",
        "size": 17354486,
        "sha256": "257ee50f20d6697a4d9def78041a88009dc5f80f2bad61648af6c90f851eca1b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "02830376524725574766a91478c1a31363bab92f3945f4f626e752ae9f4fa067"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-aarch64.tar.gz",
        "size": 24499770,
        "sha256": "5acfd67288c88c4904aa6fd2a55539326dcb580b69a7d5e679839bc9349fba3b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "23cb452a871758f6919f0b777e07289305b878add732a9450faa1c196b4db256"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-x86_64.pkg",
        "size": 17939528,
        "sha256": "c566bc3f74b001ae4fae3cb3a121dd8a6ee8247ce965693a0ee8549f90b33256"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2a4c1c0ff6e0d0ffc5686f9d4fbac3fad06c38151392cadce31190f8502b2879"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-x86_64.tar.gz",
        "size": 25264291,
        "sha256": "7b93a9b8653369e86a52c0739ba77758c07ada36a31d255a91bbafbb6012dc3c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bd569d5505fb17be0577a8d69a17a813dcc12ce155045423f5b4922ac410b6ab"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.AppImage",
        "size": 78793224,
        "sha256": "669ba64972a42ea608257a3d5e37957beadc03c4a53f4d6e1add998308374207"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b837e9d099f4197d8a194096cc54ef1744dfd555d5bdc5e7132ff0f9e39c4b9c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.AppImage.zsync",
        "size": 269653,
        "sha256": "9fd7500dfd505d510070b397eaf196a0249d03f604efa3695643c1ee57da8e57"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "038f0a61e6ab7a131945eb3f82c6634d07ca9a27e3262466c87e4bdf7f96631d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.deb",
        "size": 82384354,
        "sha256": "a35ce25668aac0ad9a90c461414cc7e94b3b92f327a6f94718af33a4835d22c2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e46b00991b41ad26985c7977e748eb9e04ad6d191d58675d6017babce9d25ddd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.flatpak",
        "size": 66157696,
        "sha256": "6d9ec0140b562690f8c975f5a4f37ffdecc530e97f5c22b10cc4b5552331136c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fb5bc1f79e111868306a8d7c3361850d6e6982b904502c4d4a2d1d68da95e676"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "741afcdcd1dd24f06df61a8f9977b7c45f480434e900407bc8236c8e511212e5"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "c4af3a8c0ca9221ea6f890844f889404a2e4e0c8920eb9955da71bec93f552f0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.rpm",
        "size": 82168877,
        "sha256": "946e45bf0958efdacf4b7439ad86d56162585792694fae2c89af812ee52d3919"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ee718b3aa504dbf8f221d316d7589f3e5a58c055666f47eb6be46769aa28690c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64-nightly.tar.gz",
        "size": 81587822,
        "sha256": "57416d669112746785e42645a8825c1b205d8d36056fcad81427b21c87313db7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d9971189579a041a5f14ba5685497ae36cc709c003f0436ca22f8c38137b6f8a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.AppImage",
        "size": 82029048,
        "sha256": "f5b5f19cd4d3089a8a2f7e96d9277776733f2c369b4637f98dc1531850db4d19"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d5277229a49b99fd87ebd6dd006963d79a2e985c04839cea329eebdac8a5993b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.AppImage.zsync",
        "size": 280711,
        "sha256": "88e9a5aab70c9e0a88eeff31765e1e950ebb2edcf1f61f83518c6544929e29dc"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0ed1a46510367542b60dd45b1abfcba33e04d21207d0655b5f4b2d64e4b1755a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.deb",
        "size": 85470554,
        "sha256": "f98a6c555e53720bd5e8a9aad6e8be75cd5f36fc3ee714912452665054e9402e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8c8a9789b5b5acb4e929cff99782f565348e0d0484fdd9e6523a6e59a96c72e0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.flatpak",
        "size": 69316392,
        "sha256": "611f51e06a45ac3f489fb41dcdbcb8158491512175e1d46edcdc683e6d955858"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9e06050b85851bac260838afc6389f7e5a1dde753ab9076706e63edd4b4dd4ab"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "944704802364a45c3642974c8535dcbe3fe20df277d4bfe114bd488b20db73a8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "a050118d96f0a9040b8c2cf61b966bf93fb17f39a8fcadfba231f7d245bb6767"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.rpm",
        "size": 85312918,
        "sha256": "8adfc11cacafcce67fcc14837854c3adea6a68aa4933cb15b0463241895923c8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fb54dbf0ca12bf2a6a3f2b113e2712f89dde45efc526528ca849b089cc019f83"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-macos-aarch64-nightly.zip",
        "size": 79309602,
        "sha256": "01b9abfffb1a12137814fc6dfae96bfa980252381c6569dc35aa7a0ce48bb2c2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-macos-x86_64-nightly.zip",
        "size": 80030083,
        "sha256": "27c82beaa006d5070a79abea18f64b9a4a136192fe7879f095d80bbdcb4a7d83"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261223.51455847245.1.ga296a6abb796-windows-x86_64-nightly.zip",
        "size": 20584710,
        "sha256": "f1575919f71456ce716cc37f47184e008c890eebaec89728197c05f0bea1c4ad"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "3fba15dc8600e342cd03ef60965b8eb94b13b99b0201063f66bc751b9a7ad7e4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5677,
        "sha256": "5d1359c8805c194ad5a2f5da1c0b09c854e480d8aa562e0f778aaf0bb96a6a2b"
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
  anicraft: { tag: "v0.4.0", version: "0.4.0" },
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.72.0", version: "0.72.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.72.0-nightly.20261225.242.1", version: "0.72.0-nightly.20261225.242.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
