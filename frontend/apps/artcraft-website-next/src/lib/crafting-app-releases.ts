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
  filmcraft: { tag: "v0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd", version: "0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e", version: "0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4", version: "0.23.2-nightly.20261224.51542198874.1.gbc286df3bfd4", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", version: "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b", version: "0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", version: "0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", version: "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", version: "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", version: "0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", version: "0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261225.51707991908.1.g241579873f50", version: "0.21.0-nightly.20261225.51707991908.1.g241579873f50", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", version: "0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5", version: "0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261224.51501147048.1.g75bd528a468f", version: "0.20.0-nightly.20261224.51501147048.1.g75bd528a468f", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-25T04:17:24.976Z",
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
    "reconciledAt": "2026-12-25T04:17:26.268Z",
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
    "tag": "v0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd",
    "version": "0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd",
    "publishedAt": "2026-12-24T09:03:48Z",
    "reconciledAt": "2026-12-25T04:17:27.519Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-aarch64.pkg",
        "size": 82451579,
        "sha256": "483700070f052435817071044276c4a66102b3d2cebbf5c2c180afd646cd0dad"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "29a7954d71d70dda720a856e649ccd75dfa42151063a93aa837fa8cc03471da4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-aarch64.tar.gz",
        "size": 113749708,
        "sha256": "647ffeb74fae2b44475cf3c23b1669d929a032e4169060df03c0e965a78b8160"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b82280cc7fb1e8c1b5e75a60bb84560fdc466c667212d9ce1e848455f0bfd6c7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-x86_64.pkg",
        "size": 84799287,
        "sha256": "4bf804a6176439a3e7f9db8cad963ef5069c6665f97f05053549a9fba9185959"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ca2bab09d0b9746f6702380e1ca74783d623f4f68669fa53f334e91ba79d4be3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-x86_64.tar.gz",
        "size": 116981874,
        "sha256": "ef7316881638f0aabc74bff25e5e1c4727b16501e38cabc184c32077383a9e77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "0820c806c8bd6e309b9c6d71543849d13147d4ac6d1ab38e2e934737772f5cb3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.AppImage",
        "size": 148183560,
        "sha256": "5f98e016493557966f7bcb6051e0ab190194d5d4e37f6dbfe1c66acda564dc67"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ddd9e96d7214611f3a55fc56f019c1be1388ece94d76fcbacc8c2d825803b636"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.AppImage.zsync",
        "size": 253586,
        "sha256": "802d66722cda76b32cb09744afc423caab8f93b22c4c5d28e35772bd6bd40062"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "108b8f2dedd6eca766e08b1c8008714ce641a7ff9aaeb644ca595838883559c4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.deb",
        "size": 163092344,
        "sha256": "efa790dcacc709904faeaa15cb00b1610fac36ec582979f9f1f3c8f4eb790342"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9ba52864a1c646e66942a26101f34c3c082038cdd901f8d80d5164c3fcc63705"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.flatpak",
        "size": 105083208,
        "sha256": "c606023c7b5e72d8560d5002588b976f7beae4687aa2ec454ce3973b573e7073"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "bb541667cb5162ec3caa97f2d00d3f96ca95f211564cf24fab75e979d8e4d525"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c6f638d2865c28b05eeeca6d6d10d924fac13e36777444251fcd6f5ddb01bb24"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "9418be375731e71d62d072f52dc80a3804ce178e1cb0c4b528d234050601a511"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.pkg.tar.zst",
        "size": 118695607,
        "sha256": "8e76ddbb0fd972d2f3e3ae0e5b74d2c3373b25ed97dd3315480671d764888e5e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b19467c8a0333b489730c83711f959240061d020529f8cff2a948b6cb466f90e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.rpm",
        "size": 161641053,
        "sha256": "88f46ad6dbaf932d450a51cdef69407893a0995d689d175611775f35cf08eb6d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3e82a0c5e50fe3221607d52c77a47924e8e1659cac320504ab85836f2609747a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64-nightly.tar.gz",
        "size": 110043380,
        "sha256": "1c61b6182956d4907cc70de3b0538aaf4da91fa1e0678a07313ace1a68cee125"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6175040c1e56b1003bbb913a569203c26d60b01fe7da32be34c39cb79ade367d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.AppImage",
        "size": 154032632,
        "sha256": "7ddf2e1ad3b4510fa63264234f383a924f8edca52d804feae77fbcb0a9bf21fc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "61101b6a214306f1ccde3631f1a6331e991f82b74fc0da7770e25ecfa11f8c8d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.AppImage.zsync",
        "size": 263580,
        "sha256": "3ebcf9582dbf5a6f262e99fca4fc8d45dd30438006d79eaee6481b846748f21c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c6207267b730641577fdf67f59f84eb1d745dbebd15629fbe02817a9f961e137"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.deb",
        "size": 167854442,
        "sha256": "178c5869f2d77fcf00c7bac53ffa469d66878c1e1a01ce86d16bcaf9f25764dd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "49914c476513a5edde6aeb78018736b5c55104de4efe8e028ebcc0cba3039b38"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.flatpak",
        "size": 112635984,
        "sha256": "e765b29a79147385fc861cd10ca643a821258b1af2ec430a9721e52f6f612675"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "dc5f0a9b2d41702c8974cbd7f733c77dd292f7b1a8bcc4063cb3b1170ccc5baa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "30b42f0d271aa1d78602c4f7e7a247e4a0e05834886136fcaaa94f5c3fca5093"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "c82c1248be06986d861be8f2cc7c6861aecf19a7729a316f1d86e7d869b01e5a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.pkg.tar.zst",
        "size": 122614724,
        "sha256": "1a3abae09b7d61008f7dd20e4cb3ceff0376886a9e15f05406cfd08c0c60d7ef"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "305f0e1299b3fa59df8aa1ec83dce71edc7af660f54dee0cb3c39abfd0e4877f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.rpm",
        "size": 166721029,
        "sha256": "11a9379c1e6d693338609c5af532abda4d59d2a051c37ff2a8fb2d556c2dfa93"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c67d493073cfaea7dbff7d52b6950e521a73a55fcac00b0a6890717011da9c8a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-macos-aarch64-nightly.zip",
        "size": 100362601,
        "sha256": "d897cae6b3d8993c0da8e789636b8c742cac46f65dfc75476442631abbcac16f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-macos-x86_64-nightly.zip",
        "size": 107069102,
        "sha256": "3b589cccc6be877d8be804b21f04ccfc47b57700161b603b953006fc1933c4f8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261224.51521449151.1.g5a1dcee991cd-windows-x86_64-nightly.zip",
        "size": 104756364,
        "sha256": "0a8106af89875f01e1ef0da6330cd56f5272ad52b0650d03fbbb334a9e151da7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "aadf2c1e2ef5b89dc28a3c3a6b0f77e8259943130622cf3b6312d4a35e7e2e39"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "081790af40af07af888d24df0758cbc458586ffc5d215fbc0aef1811d3b9bd8c"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e",
    "version": "0.23.0-nightly.20261224.51511594153.1.g7f1704cfd53e",
    "publishedAt": "2026-12-24T09:38:19Z",
    "reconciledAt": "2026-12-25T04:17:29.037Z",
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
    "reconciledAt": "2026-12-25T04:17:30.433Z",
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
    "reconciledAt": "2026-12-25T04:17:31.966Z",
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
    "tag": "v0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b",
    "version": "0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b",
    "publishedAt": "2026-12-25T02:28:22Z",
    "reconciledAt": "2026-12-25T04:17:32.666Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-aarch64.pkg",
        "size": 21475490,
        "sha256": "064e4357948643dd7b7bed5f51ff3d7ea70714d9b52524b29b393263ad066157"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d7972e5de714f4cc0a50a66e2e23d13e0ea4923c42670191faec2cb55f34f7ea"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-aarch64.tar.gz",
        "size": 28893396,
        "sha256": "f9466f120762cba15bb0482c18b413de999bc247ea7fe46435d73bbed9c0da7c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ec21b9752e8091f0d29ee489b3e554ca6470e8b50faf6cdeaf422c9778f4122a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-x86_64.pkg",
        "size": 22035039,
        "sha256": "faddb5f058675760f5434a44c6e323c52805499a287acbf02bad8c5ae5a4f701"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "21c626d2a363a9122e5c6ca7f2f90e968255d5d9bd7d3d15944b12603d038491"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-x86_64.tar.gz",
        "size": 29661207,
        "sha256": "7c0f26b9f6db5e4dd87e5e127b7db6ab37138767f7bc525f0cec050f8f9124fc"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "d7e2af19efe8c3f07b46ed764fe02515d3fad323111e7efa33b431569ff42696"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.AppImage",
        "size": 34732552,
        "sha256": "cfdbf4b90c7ef77b7c1611a803177a1df38e648b79cefd63c247b9a8b9a5bd16"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "afaf52b0d76152966b7b3d4ead029ea06d9156be9e8aae18df748f3aaefe3d82"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.AppImage.zsync",
        "size": 119055,
        "sha256": "8cd16de8629189094dd29c5d485baf56458e60d22c1f47bf17d046cd39909483"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "92d2081cc66a19e924aaae2a0a4f5d2da968e7dc9a57f14c63d4b06835ffac9f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.deb",
        "size": 38321940,
        "sha256": "d9f434018840943fddd2bad0764f2be1812b580bfd045b84615a6eadb13ac8de"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "cf1b60fec3c20fc7c73aecedb9e873f94a6dec76316bdb5e92303d4b102ceb63"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.flatpak",
        "size": 24907744,
        "sha256": "c984c851c618ed11c48b9474da540b0bed8e21b34b4dec76b6af4229de8ab12f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1aad2a58a8497c949f95e7bd4ac5feca33b1f6e1dd352aec1d127e3f3c63a58e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "537c2c4f7a225eefe550d64600948a505359866eabbbd30e5153eebfb0faee32"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "981f03e228b239309a4c767872429fd43e7865a2dbd479971f6f44812566f750"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.pkg.tar.zst",
        "size": 25803955,
        "sha256": "089ec385aaeb296bc0b1ce02ba3ea26aace42065807f462affe8ba8eb2a21776"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0f7fb2b06ab8992e6999d9a5c4bf6b00064403c195c4159369cf2222a3d1da64"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.rpm",
        "size": 37909104,
        "sha256": "0b8124648961841adf1f178a43d1aef06d9040562224084563071a2a0d664ceb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "963266945bfd1608868157dae58553b4f1bc60bd5aaf7fd7c26a57e0f17b9d8f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64-nightly.tar.gz",
        "size": 25795908,
        "sha256": "0547b1d59e492da6ffdec95147fb41a8e79749aa029f26b4cbabdc1637ed70eb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b478418d059ba5b95d1807d5cae7d195e9c9d0491f8549d343c187563fff6ddd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.AppImage",
        "size": 37177848,
        "sha256": "74c06b9cc5100e11ef99e5551656c6cea616e9eccaa8d757582db02f62da43c5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e48949b8f3ddb5d8302fbf3751efd800c4c258379135a773d2dc7ef127c06a2d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.AppImage.zsync",
        "size": 127411,
        "sha256": "0d6da6d52224126e213c107536b678b2445cfb940614b6728c3033d007c554ce"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f1fc7800bf3d064daffca3c177649fdf2d82d098ead4ed6c46a1bd61d3ac7ded"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.deb",
        "size": 40153254,
        "sha256": "44f59856aa1e02154054371c341b2a93a2adf365bdf40b395ddea97eec142278"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1437db911c6320825d0e224706483fbc10255485a25f4a8666f8af662f300733"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.flatpak",
        "size": 28026904,
        "sha256": "af156138e643ce72dab6792241ebac8923542325013cf357b995c5753ffe93a1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d225d6c759cee90a864aa8a8bbf5a99b89a87ba0d6b9a66dc9b2f6ceb9c3e713"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "96d2b377e5d08724f727485348c904fb86712f1ae9b537f0b51a693a9048e686"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "22b5dcb4251be9ec28264c373c9f0438ec6908630ceeabcc4c6dc2a4a5ecf354"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.pkg.tar.zst",
        "size": 29801650,
        "sha256": "730e39e0cb803f21508604aa60f74a962f7aec193572fb9fe8c65634c8c3ac23"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5dd70136fab1bd42ac20be0049a2151e33b7f160a0123969b2a161edef16ef04"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.rpm",
        "size": 39874629,
        "sha256": "72f22c177f81fe57534a2ee632b2c4b8badf71792be8fadcd83ad255c2969f48"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "89f5547be3e25495d9ac5dd45d503b5d59d92b2b4b2e3d39595fee33f0cc1c03"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-macos-aarch64-nightly.zip",
        "size": 23385940,
        "sha256": "73196ee1b5b485ac07c3ae500f9a33f7f09fe784cae44b12745c9130a34e2603"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-macos-x86_64-nightly.zip",
        "size": 25298236,
        "sha256": "47c592047ec8336d9ac0367cb761c3a2dea934292adc04f8ab383a239dcc391c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261225.51692596959.1.g752f57b21a4b-windows-x86_64-nightly.zip",
        "size": 24895717,
        "sha256": "f7543909c3977fd2629a0b1fdef020f95dc1c721fdba0349aa8d2580003bd346"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "e66a87a80d954d71c83d62da2b99756238fa6a97061e731ba62b410b08c76bb2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "d3f6e1b1c891cf1288b0d2d3bca4ef8e5b8afee575c4983d3fc3c5cbb33410db"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261225.51703166280.1.g2031c067ee96",
    "version": "0.23.0-nightly.20261225.51703166280.1.g2031c067ee96",
    "publishedAt": "2026-12-25T04:09:38Z",
    "reconciledAt": "2026-12-25T04:17:33.916Z",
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
    "reconciledAt": "2026-12-25T04:17:35.034Z",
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
    "reconciledAt": "2026-12-25T04:17:35.704Z",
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
    "tag": "v0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159",
    "version": "0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159",
    "publishedAt": "2026-12-24T01:20:30Z",
    "reconciledAt": "2026-12-25T04:17:36.298Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-aarch64.pkg",
        "size": 74325687,
        "sha256": "4bf7254dbc2cf1f33a1b4588de7d436e78c0760de0f9dac8d4d17f767e6499bd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "20b9c69f5e824a902c0d5b69af60befc3c1ee198235048174317f92048df7b22"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-aarch64.tar.gz",
        "size": 92402647,
        "sha256": "f4de4ba8f902b229686f0c2a9a7d871e46e1f42a88369bcc8d990bf0741515db"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "30b3c6a4bead50219a58975c2404138b316319998201e46deb0987b004291d5f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-x86_64.pkg",
        "size": 75792592,
        "sha256": "2f71649900cc339835153360b618607e2413757e0e441b7247c7f451000b6223"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e9b8697b7698828949caddeb89145448a4d131aeca0766003a56f9d34b4c248b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-x86_64.tar.gz",
        "size": 94496380,
        "sha256": "cf6526a669cd9eaf17041508956d0131d18d29cc93f8ae789a67aca55996864e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ebdedd31a35634b6c7ddaf8eb3932098d1b8f51600ef78e6ecd6733f461fa4d8"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.AppImage",
        "size": 125692424,
        "sha256": "8e4af694cc40b727d4be525498963f0518b745168555329118e31d0662301b35"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "76c9bb2adb71dc726984b0766e18a569a328fd7cc69a01fe6523674ea5430303"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.AppImage.zsync",
        "size": 215155,
        "sha256": "6787068e87f9e9acefa70a5e5175ab4ed0d80a9391ce605b6f8aad6c5ef6a7ed"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5ba933790f9ac19a440b51c4e4b38e51e3b8ee912ca4c18119938c0f3332e26a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.deb",
        "size": 132896630,
        "sha256": "593701a59d07c2a9eb1ba0ea727143a82fc1113b88e9790579a61f4c7eaaafd0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "30e9f38cc8fd6f60d4244d58836d36c628e1c12d056d80d36e14705840019e47"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.flatpak",
        "size": 105083520,
        "sha256": "be6378324211dce8bf23459ebd499f433b78609790879290e4faef18ddae0dc2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2b74d4456394619aef6ea8629fbf93b69a177fd49a9a9380ccbbb4495e43743a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c6a3bf0bbcfd8cabc352075ebdc62bc7a1f0bba94811fa3d51a8d0cd2fcd892b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "9bb724a2b22ce9c9072e89ddeb096ddd2ced18ca473207d0e37d9ca7644e90a7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.pkg.tar.zst",
        "size": 111527825,
        "sha256": "395640afb9f600dbedba0a6fbaef21713945f2a273b2903de13c4c88ef3831b1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d7b5cda3921e5d210856f3d988a2645b0902401f4e90a4b36ab18fd61ff2b998"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.rpm",
        "size": 132205990,
        "sha256": "36d2f542217806b18bc79871bcfb00ddcb474143819c78afeb7928f5b860845c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b6e42e662e664fd125a4ce20e1238fef325f74923b95e01a70e68a7a0930d04f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64-nightly.tar.gz",
        "size": 88190609,
        "sha256": "4d7e072ad0637f78aa4c8b3d13c643404958ad686c0021b722f7fe51e3d65ac7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "43af97dbc23998a7fa6dcd81d65e19c592a87c815dbd7483bf91167209553dd2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.AppImage",
        "size": 129440248,
        "sha256": "b8692ede4e64607d8421783b88b0cfa1d97e445f64ae3367257fa045d4a16d0e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7cba9a0a268c24f699b370b9fe464cc1d4a1b3ab9db31640cb9868a898a38918"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.AppImage.zsync",
        "size": 221558,
        "sha256": "9d9f5afc1ade23761dc0d2be6b2a7c25b0c56e23a13cae2e7b935fe7f6a06b46"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1a1e9124bdd6d3d00e40d2183831f4335c7e127c6df28ad1d9cb7dc64871c7bc"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.deb",
        "size": 136007948,
        "sha256": "6085e3063e4123e9d1b66f407d99d5e6e4e3e440772933aee592ef6b58380eb6"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e4a48b631ca45d9a924334dbd4f1a34119a105241b0cfd1dcecf7c669cea18b8"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.flatpak",
        "size": 109907104,
        "sha256": "54c230ea4ef7644158137a0bff10c73186588c2f4ccee5d18e53fdb01e058a28"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "45e747f2d0e20d0454c6ac6efddf897d79f701a1e93bdf0fa77bf78f6115fda1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1c2d80994ffca153ce1fa2e95770d2c34c8f6d398a3e871bcb637e62cad51582"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "991a5150dc0b3eb1b940b195260d4ade159c112ea310284e4319a8e5febf71e5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.pkg.tar.zst",
        "size": 114057542,
        "sha256": "c20c35006d3e9d3aee14204e8c2ffd076f795e0ce8242a110a676cbb5ed6a901"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "00011318e5b08c3263bffb89316749594931e3d971e5ae0ce40203b29055a33b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.rpm",
        "size": 135529662,
        "sha256": "58913d1d964c07bccc0d0c7e3bdc9f8765037de92fe5e3a5b3257cbefcb79324"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5d757dd797eb12b8587e8c51db87c4f2f9934616630ae686bcc955f273a3c123"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-macos-aarch64-nightly.zip",
        "size": 82175626,
        "sha256": "c0b5c58612f4dcbe2b6dd02db29a0f40e95a2c7f00a8ab3416c10eb9679bfe39"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-macos-x86_64-nightly.zip",
        "size": 86578828,
        "sha256": "e16c2c79f4392ef7e37f416ff5216afd536c6f638cf9de6b442580b3ded13cc4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159-windows-x86_64-nightly.zip",
        "size": 84800095,
        "sha256": "5e6f9a0d1c3d9b942c5511221353126daed2575d4ee6d633ab52e8f99c196dd6"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "996a50a2bd3edce2eeeb9b64bf1f1941ca18d835e97b9e5a7b8076ee0489919c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6500,
        "sha256": "0eff7626ff7ad8f1e0698394f6a87be5ef3c9e11a6f75f6071ea2398348b335c"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8",
    "version": "0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8",
    "publishedAt": "2026-12-24T09:55:48Z",
    "reconciledAt": "2026-12-25T04:17:37.836Z",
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
    "tag": "v0.21.0-nightly.20261225.51707991908.1.g241579873f50",
    "version": "0.21.0-nightly.20261225.51707991908.1.g241579873f50",
    "publishedAt": "2026-12-25T03:49:57Z",
    "reconciledAt": "2026-12-25T04:17:39.214Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "933e23cdbb3dd65686cdd809a8d668e8316fd3b920cee264e159765ad3fe17af"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "254e08426b8b2a5a3518454e8c79ad873848a66c9086182be2ff7bb6d8e7c191"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-aarch64.pkg",
        "size": 29774676,
        "sha256": "8a3efb3f2433c4e8de75b8c2beb7d7d2b8a49570f900e7c9ae1ff4d14d1d4623"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1fb80e5fbbdb6e80812d29e1ff161f2b26c2509fbe4220ec169f87417c8f3a72"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-aarch64.tar.gz",
        "size": 41975746,
        "sha256": "a628ad9d18129171f6cb682e56f0cf96eec2e4811c85e9cc2cd8e9b86777548c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "60d40d6d92c1f079150c3cad4c7153bcd0f2a502a652e3da6309305f5b210d42"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-x86_64.pkg",
        "size": 30344135,
        "sha256": "089507f8992913ad66c9222e95792cd6d8f59dad3f4d90b7dcb24d2d5bf121ea"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "397ff14ba1f1f88579f1f42dc4b1a531d2bf495201e10578eda120b53c2ba408"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-x86_64.tar.gz",
        "size": 42839743,
        "sha256": "6046f687dd06d5d09cd3c007ebffd0d142e95441279838f0c6a74ba2a0a83e7d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "74a1040874ffeb002dc125983d56e9f8cf9f9d3a84c43a35c0ceaba3c0364222"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.AppImage",
        "size": 41351688,
        "sha256": "b38c3cc8577dd83bf0b25e2c990f265d66c211b1f84c6e2475d4257bd4805733"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1892d93570d1e1329259dc6421b0db50f46bd61d7323ca266fcef433bb0477f0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.AppImage.zsync",
        "size": 141685,
        "sha256": "9e26ff14d2bf2e7ddd6fc1820195a53b070d1674389d6230f527f093ab194047"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "133eb042f5d12186e06f5332b713d0832e3c47aa20ee660433c95d4eabb3f1fd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.deb",
        "size": 46788088,
        "sha256": "ae78d33aac648494bd1ac4e637f3d1be4eba217b1a5f0943d476407a547fb142"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c8f1216eae78be8c5f5c1d4bb30bd5661e18842861d4c6683505691f71330ba9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.flatpak",
        "size": 26611976,
        "sha256": "9f7be3078610311329e6245a3db06d4ae5576f35223497ad6de8cc234e515eff"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "32bc8a2387e115b5b12e13267a4f0f0fb0392c1f570b795d1c95f9a72172899a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a74e21b1d80ff51ef2a67997fe86ba293adbf750f8144d3b2a69ff2ff0ec577e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "6e371240e998e20d65a04167b1dc2a9529456e6cfa97f73794cb8cea70f13da7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.pkg.tar.zst",
        "size": 30454668,
        "sha256": "eb182a116fd4cb82129011b6dd8eb41664db565ddd60fced27baef58902d2bd1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f76ba246bc85938698e632e3fa61804e202ae0501ff2ae63ce0bbcc5f93a4b8b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.rpm",
        "size": 46277375,
        "sha256": "cb6c2d5f2d64d3c788ea8abf9b968882727fe49bf5aa1db743f070adea2329a1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8db4256a8f2c1dbb8c6e7a5edb60137974a85f4ad4c19851ae942e7ef47484fc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64-nightly.tar.gz",
        "size": 42936878,
        "sha256": "c07acf964c4200c82d348fceedcbb06b2d11797d1b488aa79679827d85474574"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "057e35fc45a5d0f9f23a45aa5b2e4f17286639c0f2bf2384a4e807b1c3ac2e15"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.AppImage",
        "size": 44063224,
        "sha256": "b9eb579db4cc66eda1f8c1aff84a9b22123d71260f485a9de9104f08cd167044"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c196f2d21c622409ba437de5e28cc0f1cee8c040e6f743149350db2996e11b42"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.AppImage.zsync",
        "size": 150951,
        "sha256": "9499f379fe60272bb14538241739c7fd4357b539cd3f1451175d6e2290154ccc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c61d21aff640aa3264922a9d6a5a546fd53eaaecee8f0d46c76a977b5485c9e8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.deb",
        "size": 48741124,
        "sha256": "1f9e4297294205c7250678a7ef184a8b4cf674fa31a115c8f26b5606e6903e43"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "89ca980d0cf08dd5aedb2ac36773fdbcb05c3ad84e5679820826e53d7e60f19a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.flatpak",
        "size": 30213176,
        "sha256": "39de84ca489c2fec6713a286ed3fe86a45de46a2a1cdf481bab8cd63a4277262"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4c9efe296904cc245a4317e999b10efea23d523415a5e540b0d50cd6df2d5415"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "98d0691f48ad1146848c510ebce6a5485817d84237a9aef961d0a68edd5d4d5a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "65f7b17fa31d0f09329a3e68153e2263c0ecc8074325218250521b1ea2674b31"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.pkg.tar.zst",
        "size": 31180047,
        "sha256": "19b91e78d398a319586d29bc3424dd58dd43df5922816222719fc316c34fe552"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "936825dfd0c9a21a282d3c9ce1899cfe0699bb8043679569df488803295c9e2b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.rpm",
        "size": 48375748,
        "sha256": "f01767aacb0392b1abf141940df9eb245ded6e5758579feef509b76e550b56cc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1850e0c62fd5349a3695977e129e3184609c3bbcfb6a7d534ed6aa463f0b9716"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-macos-aarch64-nightly.zip",
        "size": 36882723,
        "sha256": "c6da45a0e39e9c13077a44f61c0274a8185b497b05ca15f3a27e55d7fd9c799d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-macos-x86_64-nightly.zip",
        "size": 39474963,
        "sha256": "fe83e8d48c31f87aac3593ea77806cdd8d6f27c0ef1f461a95fa6bc5a54a27fb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261225.51707991908.1.g241579873f50-windows-x86_64-nightly.zip",
        "size": 35901634,
        "sha256": "c9223e154a830ff59b83fc063b59b598dc9436167f608a1ee4b0985a5eb2bf47"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201",
    "version": "0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201",
    "publishedAt": "2026-12-25T03:18:42Z",
    "reconciledAt": "2026-12-25T04:17:40.558Z",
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
    "tag": "v0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5",
    "version": "0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5",
    "publishedAt": "2026-12-25T03:21:55Z",
    "reconciledAt": "2026-12-25T04:17:42.095Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-aarch64.pkg",
        "size": 46630269,
        "sha256": "9b02634da2ac2a88bab58dde7d84886f39b27d4c4b72f33df0e074dade49e5ac"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "35a21a0afa2a7e951c17cdcb02419f50eae38276902671fd3feae91d67d73eda"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-aarch64.tar.gz",
        "size": 63563176,
        "sha256": "818e5b3e2cd2d605fdc8120fb5d56f70e64d6bf11594f48546b1d82c8c6de5f7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "684f93a25eb57d20c3c6c8c2903efdcff070ab0f1c09a52b02397e04f9ec0110"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-x86_64.pkg",
        "size": 51142617,
        "sha256": "f937d8c462ba03c2afb48a189d4ec5cd99604142f0eb75e4f242904b321f3215"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4237b223d1b7f9f34f8f3219d951730264ee395774e7eea7ebd194bd28d625e9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-x86_64.tar.gz",
        "size": 69893980,
        "sha256": "9ce2dcb586561b5d6c43cd5d7411d72aaf44b7a137a8a5e0ad19baaf7a38f777"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "64ecc9edcaa01141ea7a842204f4179a1d6abfcb3a01bb819808bea3b34cfc1b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.AppImage",
        "size": 95783432,
        "sha256": "dfb8df4baece9fbdd25eb02295d003a6e9b43f536b64fd351992c860198d7806"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5c32718a2a556e91665b20e2cbe7061892eeb938d2d8145378e277ec0532d575"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.AppImage.zsync",
        "size": 327727,
        "sha256": "4798e9b84bf5cde45f9b56e5bc8e45d38f43354299a751a0092315eade03cee1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f0619633388167c191e5319687f279b7c693067032a538145340e59b9a81174e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.deb",
        "size": 105635550,
        "sha256": "863054978941a7a35feacd93ba6b70d23891c25eeaa58d89c3cf4e349e1c765e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0c7be22e3ff7a8596e3d898eab084cbf3152c11092edaeb140e159c3265f014e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.flatpak",
        "size": 67089968,
        "sha256": "243116077249b8a4575ada7b0b14f3774377d4dae8471df89f613b4160d96902"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d620384d771f2509e41168ae433c2f13aea52a9844ce8da480e12527a4118f2a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e11796fcb273e7ff7a13c417f39cbb2f71925ecb1aaf6de9a6bb305b2e52afe2"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "aec65fc19ab7254e8b5537897eca7e7981c18e271730147fbb132239362f3221"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.pkg.tar.zst",
        "size": 74897706,
        "sha256": "c0f04776df132d7a41318713c5234dda03ed0ed50b480ac6fc7c27745a57dabc"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f7953e0947c126e5102c11cc16db2f0e987d6149531dc0bd93d48398ae20262b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.rpm",
        "size": 104720489,
        "sha256": "c902ed742858df55de85de2f404adfaca91beafa7066720bbc4613119737e91f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cf4cc7e50b72c8acc2cde549d59d4a799d106c2f213cc684b138c48bd0d8e8da"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64-nightly.tar.gz",
        "size": 69766418,
        "sha256": "f374cc0e85db3186d15c4d59445872980b4f1ff3614e0883217150d159400ef0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "40c9045a429f948bf835c693be8ec51d29f21623e6a8b18304e8cb4fd4ededfd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.AppImage",
        "size": 100276728,
        "sha256": "c8e5198ea9a9930aa5d52919adca1fc4907f1667293b9d80b4cb42e9ddc3ef69"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f41fe981754328fdbde7d76de426ddd0d81887d85f84e4df770ce589b008e326"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.AppImage.zsync",
        "size": 171710,
        "sha256": "aac5c48ad8e2783cda7b7e1f4e38229cdd4a9047b58c9b0b4ab46c079a59a398"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "816afb445f185d6b99405e448cd7bd68997d2eea0635969a64ba64dba413e683"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.deb",
        "size": 109107278,
        "sha256": "8c71bd5cd4813c79929c5c0b2d20208bd1031fcbb77dc326646ac5ff7af18cfe"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a41d111a7f999c02ced28d66f09bbe2e7084f9094238a4e32f2c74c904eadc4c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.flatpak",
        "size": 72774712,
        "sha256": "8cc021f4b30be106cf066ad70010730163fa67c99d5629affb394ae11d67fada"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "22654298cb6afa9756c04a31ce8caaaec784bb7e1faeb235e3968a03759f8bbc"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5a3d202a9751cbddfeb8a4e359e96f40cd48c72834b50e540f4316c8d6b4637c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "93c37e63ff9d714178f6e5dca74908ca1d181d1cf759cba768325bfde91c3f7f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.pkg.tar.zst",
        "size": 78235510,
        "sha256": "c22b579f25a65c7b9287fd93a752317540c13a1693833daa41b38243d5c1e4a3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e90907bdd243bff775ab2a13545faf392a1c7cf892ea2e26b8e84b6f02ffabfa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.rpm",
        "size": 108395396,
        "sha256": "88174be7ebb0aaae8933d0c337d7f1f98ef641f11d411617575a8404f72bc299"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "576a387eca9f6957ee40972fc24d80ee92cc1c861dcef4db8b45a0b89e078e0f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-macos-aarch64-nightly.zip",
        "size": 63112946,
        "sha256": "84f50b0051b650b9d1c0b0e3e21a917765d231dc3afa4f224d9f5680d313d986"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-macos-x86_64-nightly.zip",
        "size": 66537858,
        "sha256": "848289c4f68e08f089291e5b8a87ed5fd000e42ce876e56f6d1a0be6334c911e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261225.51696054987.1.ga585e52b68b5-windows-x86_64-nightly.zip",
        "size": 63465150,
        "sha256": "f6324cc04ca9b3293ba3b948837c6c33d7f98e0f4fe447d7b53bb734a49f73a3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16969,
        "sha256": "575662d08087566fd8801f5c176feecbaea79f628bb4e049c30ea0506b4a2c8a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "640a138d6396b1143ab95cd5b6eb780b9e98cf7e20c077534080641c95ea7bd6"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261224.51501147048.1.g75bd528a468f",
    "version": "0.20.0-nightly.20261224.51501147048.1.g75bd528a468f",
    "publishedAt": "2026-12-24T05:23:00Z",
    "reconciledAt": "2026-12-25T04:17:43.618Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-aarch64.pkg",
        "size": 44395176,
        "sha256": "e9918ceb1318dfe579334933189f18a5e4dfba454202757cbbe51c85d940fbf0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e9f77b49921e8a6b266593811bac4f432036855b03be23af6587eef17f06a814"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-aarch64.tar.gz",
        "size": 59804123,
        "sha256": "a952974b4531f17d93da2a734d33c6882cbd1810165809683d5a36f4263b2250"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9f202e41891beb2149b1d5985308187569616c51002157055f11d44bfe6e0906"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-x86_64.pkg",
        "size": 45416948,
        "sha256": "0afab40ab95542e20e28a424869a9fc4f399f0c0dbc2329ef0d1ffda3fb09af8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a60c4fda69f6b33922090f754f731d27dd5ff8a5c6d1f6f04f19298214d94727"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-x86_64.tar.gz",
        "size": 60856578,
        "sha256": "cdcae0a64516773f1fc658b8eb62021c409901220a6dc2edd5a5d049073b27b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "dcf43609b39472b01032e28a9c82c082c6addeb7c0e5be0ed9f967d0ebb84a92"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.AppImage",
        "size": 62712328,
        "sha256": "fb9d41b64679c9be549b9d2e672489f247f38d791e7f104c7d58d3dc4c4ec9bb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f8c7bc0ac39758dd4e60f33b07df0ce2b35c022f8ae847421a6003cc9e8e5532"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.AppImage.zsync",
        "size": 214693,
        "sha256": "fde4e73653d54f6f90c1bda56b465e33a228ed30f18c63486e6b7dc51f8e7971"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7bcc77ce2f7ad44179814bf11a9aee7d87d5c04a959de2d9dc807b8f1bc4cfbe"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.deb",
        "size": 68710096,
        "sha256": "56b2a5289cf07b19f15912f98a2d2938d22a8da319515864a7c3f0ee215568f5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a3e1d5bffdfa29d90f3b442eb63bf2e9555d937738006b49c808192e18999247"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.flatpak",
        "size": 44584024,
        "sha256": "34bfc2bc8895c8893bebd047c001c9df6f4486072f39936ecfc299026a1d65ee"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9bc5f0d9438c1b6c7408b1f5b9214984d929bf52e2277e3f0f305f08137ccfed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "3f8f53279a2ad0b0176c9793a0308e4905ed8c88c7531080dc0f71921c6979a2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "fb7f665fbb0dd277895fbe73f2c5ba6220027aa9d75b66034fe6c7a76b3fb703"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.pkg.tar.zst",
        "size": 48041651,
        "sha256": "32d3f38ad835b22638c62766750be9b70b422f1b49956b1af4fcf254063d5531"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "29b065f6ac88823c56e6d1310d0ae2d4a73c2815f3886afec5780148303e2cd5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.rpm",
        "size": 68157975,
        "sha256": "de48f8c5e66c4a6a779050a25b7bbebf99c296515e63a49351ec2f1b700c4ff4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ff2bacb2ac7baab5cc2b64604768248a453a6c6c21735a40b8678e6f593f6754"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64-nightly.tar.gz",
        "size": 60984538,
        "sha256": "c306f773498431c74b010a465a562aac002efc5400a93c6c245c3d65cebd73bd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c7f55f147cd95a631fd139833ec52e8f7ccd79a531bf375bb51ecdac5e23fca4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.AppImage",
        "size": 65313272,
        "sha256": "b586c45cf8c49e1894fd78ca2408fee3c69b655f455169e5a376e5afb4db0b7a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a1d1059051a93888a65d01455140a22c32fb32dab301bef0b14c3cd67d907d9a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.AppImage.zsync",
        "size": 223581,
        "sha256": "c208fdcdd3788cbf3de223cf5de8e8a020cf894ac5e8c5ffc59bf6b9780318d1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c4abe1ed2a0543a441f6010b05021116f5403567a983eea0769a12ae8c9ec95d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.deb",
        "size": 70624652,
        "sha256": "1c05d8ebcc81fb41f9857b28f6d6846d83f00fb0d636b8f55044e08e5e044f98"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "19bb2de410d7995c23f83fa3951f9844ec65a615657d0fc9b54b303c6bc59163"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.flatpak",
        "size": 48405568,
        "sha256": "1eb284309f42aa5a5454947a7f52f05dbc3149d4cf9335c8eacf37894e0d2df2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0618a7c068f602b5003a676c844e6b1d81db5e0a252434a5346a2e94bc8857d5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "31c0b0c1ebab3182777e139e3c774941665b64dee90d81c767c22a378f9f3091"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "8d834258c007b15d29eb77667f9ee5b8ca7a5163478903693eb4ea68d126e4a6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.pkg.tar.zst",
        "size": 50178724,
        "sha256": "c7a85da3bc9fccfae13642e3bb7c6e8a84e7187f95918396f98eac530e13ae75"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4b3c4f31ebcbf17dbd6df6d0231ba2e755b7be37749135af1f65b146d2442917"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.rpm",
        "size": 70208360,
        "sha256": "e8c4d043e6583c85a2228e8da7ec1329de09319a21092e30ec6c3fae63428b4b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "661b1a2b09d40058947cea21c494c3facc8e810af894171ab803599dc75fe987"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-macos-aarch64-nightly.zip",
        "size": 55998229,
        "sha256": "3e01074d6eb0f802bf657edd7fcfaabacea618e7ef915872d1c889f412ecbfd6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-macos-x86_64-nightly.zip",
        "size": 58116651,
        "sha256": "a3c1215baf17e2fb7ac9caeee547a8be7b95053dbf96962f3875166b3d39f42c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261224.51501147048.1.g75bd528a468f-windows-x86_64-nightly.zip",
        "size": 56223893,
        "sha256": "46ebae9a633a291e9054db3edef230fb1c86bd19339696170a090fde7d937035"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "e2a82d4e6e37294fc2fd01f5f15296558349927c21ef81450ed3a236e1a65e75"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "8791bbd0c4997c5d167b25e8f85534ebb5f1d9e4fcb5fe1cbc583a1bf3a6909b"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4",
    "version": "0.7.0-nightly.20261224.51536957789.1.g0d5728734dd4",
    "publishedAt": "2026-12-24T09:29:39Z",
    "reconciledAt": "2026-12-25T04:17:44.572Z",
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
    "reconciledAt": "2026-12-25T04:17:45.437Z",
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
    "reconciledAt": "2026-12-25T04:17:45.927Z",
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
    "reconciledAt": "2026-12-25T04:17:46.237Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.72.0", version: "0.72.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.70.0-nightly.20261224.240.1", version: "0.70.0-nightly.20261224.240.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
