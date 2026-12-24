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
  lightcraft: craftRelease("0.23.0"),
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
  pdfcraft: { tag: "v0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", version: "0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", version: "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405", version: "0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a", version: "0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", version: "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", version: "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", version: "0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", version: "0.22.0-nightly.20261224.51531957044.1.gc89ffc3523a8", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", version: "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261224.51478714591.1.gd188f9f87582", version: "0.20.0-nightly.20261224.51478714591.1.gd188f9f87582", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d", version: "0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-24T10:12:58.926Z",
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
    "reconciledAt": "2026-12-24T10:13:00.184Z",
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
    "reconciledAt": "2026-12-24T10:13:01.557Z",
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
    "reconciledAt": "2026-12-24T10:13:02.756Z",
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
    "tag": "v0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c",
    "version": "0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c",
    "publishedAt": "2026-12-23T10:34:19Z",
    "reconciledAt": "2026-12-24T10:13:03.991Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "f8abd6e00099100d273607a59426cc89ccecd0f928e67614c64c100f367a6a0b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-aarch64.pkg",
        "size": 80928880,
        "sha256": "f171f7c1c6f828690be02763fcc2ef9c53fa77a3dd487e6c69d73fb4d7263606"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ed77e7e8461ae5550c1d1e4a9936ba0deca74f66c36e92a1278dd05ac93d4252"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-aarch64.tar.gz",
        "size": 116742571,
        "sha256": "f7c5c39503bdd89f3d2c7a4f0cf0dadaee8fe12ca28b096e5aea70517a3658fc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "022e71398865d69a1d5fe59363510d648c9a38b890acdeb3aef07a7641812562"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-x86_64.pkg",
        "size": 83390938,
        "sha256": "56188b9f0d82e8f6164cb9c28177284b154813bab317401b1e0bdf521f41369d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d6d73cf88237198ed81bb540d68ef321f3ab1dbe630559319204561990abaadc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-x86_64.tar.gz",
        "size": 119940777,
        "sha256": "a3abf79792128d05dd4108970623fc8ca14fe6693b8cb11e25b220bd2b2fb197"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ec6b42eff98cc979c852110ddfb8857ffe39398ec630306c387a6a7abfedd596"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.AppImage",
        "size": 157161992,
        "sha256": "c09cd1fb078a2239b06967642d6009f9da918a84964f485836f677c017615968"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "06a1d700f7516c8bf2d8a54fb72e71c5d115192c97234fae08723b68ba00b6bf"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.AppImage.zsync",
        "size": 268928,
        "sha256": "abaae701835e20d772f7364a75338bf8476d4d18888e6f42c6da7fef74f8b040"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c1752b43fefdc705a5835545a4985cd5781e8416768e012a9c06b7f006f920d6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.deb",
        "size": 173081318,
        "sha256": "ede073eb82f9e4cd351c7c30c3c8c2060ab33ecb37c5cf34c24266a64825e7f6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a6d5fe52f13a79c22af7ffead622e87d2fb1be76b7b642f57af44e1886d450d6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.flatpak",
        "size": 112634832,
        "sha256": "bb04c0652649ef8a4d97c9b5caeb47e6869deb69459ab629d89921f2bf1391c8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2d160670ebdf82de926a368e00315ca0e380a6708aff244c6b2a18862b65ac02"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ddda610d53efa10dbc33f5427a6acf6f645a9fca57f65b576e7c0c56aaf87fc1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "01496e4e7a0880f3b5ff25698a4031efa913e70063bcbe1e8ee99dd0593ba4b0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.pkg.tar.zst",
        "size": 124039046,
        "sha256": "8614be2512fdfa9c70c2594552e006d70cf903e20025004eb7800b1cc099528a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "717145e2cca65e1aeb5a70b25138f47c7315466b7f4e1fe726396905973c4574"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.rpm",
        "size": 171814734,
        "sha256": "d33d97c3a51493d0d68a8e76a17e50ccde1ff6b471de69362a3f06a35ef8c716"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "d8e3f816013db2f6c4468be780f75aab96824d2cb91962ed9197e5a3df54e3b0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64-nightly.tar.gz",
        "size": 115230539,
        "sha256": "fd9294aa696f7e1d51838dd6f95f81be69c1697690a5d1bb10c03e7daee783ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e853e05f3b65463d6803127e5b5521f31293f4289aa9bfdaef8adb38401829be"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.AppImage",
        "size": 163572216,
        "sha256": "465207f1b6f0acb5020c63186a11c0495f08f8fa7b8c36cffed71ff618fac64e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7640f06cb0ce420f44d27c718789a02b54ed3043a2c6a27ee60ec62883be2c10"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.AppImage.zsync",
        "size": 279881,
        "sha256": "c124080c79cb8be9329dddf656880cc3e1309ae1302f19e7264aa44a95cf77ab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0916f6082d19847225995570aefb22c2ba98b23c4bb026eea8e2df2fccf17997"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.deb",
        "size": 177770886,
        "sha256": "9f939465515cea49d9a45c613b902fa6a18b028d4e3e4ba3e9ec0f05c4e69b18"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e5f935719847f15427ec363f425b8e6613d515a15f42c44d0cf6f98e5d6d288a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.flatpak",
        "size": 120463032,
        "sha256": "1b74a3bd9df7794538a881d011a8d6bf139c7bb48afc81a2670b9605d0a5ed57"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3744552775cfd7bc8086d63b8e1bc39cc12b8f37ae33292396d6db0dcbf81dde"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "785a318efe674211266cfbc24a74fc1d910542b6fe6d279026354c6f5071d2ce"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "8782b5466c88c87bfe65adb79cbfc945d8e197df667b8acb8742a09cfab94dab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.pkg.tar.zst",
        "size": 128330984,
        "sha256": "07b843905612732407f72eaea383f60ec295bd5dee22c05e73355984348f9daa"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "323c357afade403eaaa3cce9400c40967c07c11a295d626714d0ec6050308d9e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.rpm",
        "size": 176832189,
        "sha256": "a09f685d3dfb2c21c7bb7270c8a0d6a4eee15dd0f927ab0e08605f4171ba7d11"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "998e9ec4866a1762d062ce240543a40a21119a79f4312355d89f2e3be09954c9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-macos-aarch64-nightly.zip",
        "size": 106825011,
        "sha256": "c5e9e966e6a79e88a67f91977bdbc58b7cc8dd41d1e413dcc92f8a989c5eedd5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-macos-x86_64-nightly.zip",
        "size": 112915764,
        "sha256": "ff528b5e04577962df1b60db8637922cfbcf868e7d71e2de2d4055e9a5e9b7f7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c-windows-x86_64-nightly.zip",
        "size": 105915552,
        "sha256": "8181309a08595fa26c8894bd033e24be2ab03efa3c15d0bbb7aefe734c268b40"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "651890a72b64f7e416541a1b221016e2a4c4f15522443c4262c6d6a9cb12fbea"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9",
    "version": "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9",
    "publishedAt": "2026-12-24T04:19:57Z",
    "reconciledAt": "2026-12-24T10:13:05.436Z",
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
    "tag": "v0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405",
    "version": "0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405",
    "publishedAt": "2026-12-24T02:32:32Z",
    "reconciledAt": "2026-12-24T10:13:06.194Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-aarch64.pkg",
        "size": 21319913,
        "sha256": "5092dc90dcfaed8045f46369d5d4301569d955fa4d88c37925535b91f4940e43"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "956846c90d0131da238106a19d697b052c99821c315fa3a9ce85f87cd539fef9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-aarch64.tar.gz",
        "size": 28734694,
        "sha256": "eff3b1e17bf88f8badcfd47ca5404379289baea32bc170e3cedd5b7dfc516f08"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ad83aeb0f4b6659c85f7803e8ceae1761464ef898d37dda5b9439b092c130931"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-x86_64.pkg",
        "size": 22192449,
        "sha256": "7c938f760da5184363aa527108749e4ac3344711ca49f374115a0464193b300b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1c18c14825d44b0562ea568bf539bc651da6e3bd807d751903e5b51730adc012"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-x86_64.tar.gz",
        "size": 29868393,
        "sha256": "2c46848e9452bf66cc58fe68079606cd825e376e0223afcc9cfa91e708040d4e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c41d4ec7c230d218b68cc0f1118c074604f822f8a30ecf75aed015227f4c92fa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.AppImage",
        "size": 35031560,
        "sha256": "5fb597f478e0ca4a7c51969d17f445768089910754b17540bad76aa619c3c15e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "95395bfcab7d8805419c1040468c35ac84f1cf1583b7f10f7f2b1f3211425055"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.AppImage.zsync",
        "size": 120077,
        "sha256": "c8ea5b1a7d46a44595b9c7c97a59b2bd53c37d6d60ac48b65e3648841f23029c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cefcce37674f6a69f0ae2356289a0c6f5e2f4da2e0c39f4385be0ed63d29557c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.deb",
        "size": 38712566,
        "sha256": "161df58a9c0d419e4ea691b83bb9c1fba55ce8a32c6dd68eb274d1d20de53c22"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "1e6f1e319d7b0049bab4f58f0d2e03edbf947e10f268ce4606cee95ede27117c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.flatpak",
        "size": 25131600,
        "sha256": "edc61677da0d904a2c3f684ab3c250c767e17e62c5cc1af7d1ceb402b3030b05"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1d27d24715eaad7bc81ba0bb9149b968aa78136c6523f40f100f3fb4a8a0ccff"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4844bc93cead53468d229e583d72dc351681791628d96c6e69f072e1ece02dd1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "d4a8b34f1a46012cdcbc49ee1efb546079f4c29b90974807c030191ab439f034"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.pkg.tar.zst",
        "size": 26008866,
        "sha256": "35086ecb3a8b39299034e547101676815e8dc9e1066522e281f1b20ffbc98f75"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3c1e857f3176f9800c69a08a9ea118839ce50e67e6992a4a9b415eeeaeb9a066"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.rpm",
        "size": 38288990,
        "sha256": "a250b9520f872e81d071492b7943b0f46bf1e08574eb61b72eee56f5c2e87eee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5ce50e3627087ca6fe5f76d8166b600aac806a340d3d82cf89d41bede68b817d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64-nightly.tar.gz",
        "size": 25943184,
        "sha256": "62cfcbfac216d9f3511fd1d8750cb7d8eab16ebe2e075d3fbbd08be8b713f0ba"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e8dacb879a50c965e7e8bde7c33e3b7deb88a27815d6c1dea680119e8be4c07c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.AppImage",
        "size": 37349880,
        "sha256": "2c347ebc6827eaea3a1511a25fb4aef46e3ff824ce73d01fe51c051cac8c5df2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "bd68139b2560ab790282bcb71e2281cecfbfd8d084092cb7fba6df5972a0847c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.AppImage.zsync",
        "size": 127999,
        "sha256": "2228b84745c7901e7cf04d686f0cb81dad48ed8cd58e81732f92790082726105"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7327f4d1b35f8ecc79d95d152d11aa9f23a3f0e99bd073791212e753304f925f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.deb",
        "size": 40370638,
        "sha256": "3773393851e82a200d0c2cab8650439acebfd97663b8900db229f48526cbc8b4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "067643c34dfdb49820f055f669faf86df79b7c275db96d735dd9ddb3cbfa0c49"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.flatpak",
        "size": 28165832,
        "sha256": "0cb8e697190216dddc4135e3303743e9ea5b1b96791e7bbb2a2f4ed528afbd78"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "92e64d1795f8df50ac48b6409a5bc6472f913bd9f9fe73ce4be0fb0a8997015d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e52eb021929355947f9182bd74363920497a5684e0e54ac2a545924b3fd9061f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "c08115ed69e8f69ec51449ae1baa8cab010f09406d5ec0ffc5aff741caa573b7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.pkg.tar.zst",
        "size": 29956936,
        "sha256": "2d759f2d70774271ce7463c68d338695256f63014fb08ba1848b25aee25601ee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "db531a82f19056ec21821cc9b3bf61b52cff48872cf35e5a120f74f5c58e5785"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.rpm",
        "size": 40096592,
        "sha256": "7b84f762121d5fa80f006c2faed6fc3b13789f83e928324ef7e3b9a544c09caf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9d17a1bdf9b419edb0a7bc2d2e684f7ad49e55beb21c6f8993cd0c56e27b4579"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-macos-aarch64-nightly.zip",
        "size": 23691160,
        "sha256": "ddcf116b8c1a3e68213775cb62860ca907899a646d32c6ae2dad1a952bc6bd8e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-macos-x86_64-nightly.zip",
        "size": 25380830,
        "sha256": "487f6e1b99133ea30eedab1bf1979f3d3bc1722e699a4321aca99895dc2393de"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405-windows-x86_64-nightly.zip",
        "size": 25068900,
        "sha256": "26030d0e9c842acf8f06ed9c2eb9dea301687e0ed3cb3ec941ace2d810a1bdbe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "70743528230cf011e50a82a94f9acc856af526cea7f0570e9670b99d535fdb8a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "1ad9bd3c726a6f7e126c6976e7d324fbac4e58ba8e1dac005179a7fce3d9f987"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a",
    "version": "0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a",
    "publishedAt": "2026-12-24T04:37:55Z",
    "reconciledAt": "2026-12-24T10:13:07.546Z",
    "assets": [
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-aarch64.pkg",
        "size": 85318695,
        "sha256": "360a2df52a864b2f1ebdc4f881f83ec6d0d6a6ade94e32fbf3b4f892f40db5f8"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "293b20fc111f2309775f80728d88778adaf0c717188a93b5d6528b0447216689"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-aarch64.tar.gz",
        "size": 121221811,
        "sha256": "71fcf76e3fdd12e776bb0b3a7377f5ddbfa7809ee9a2b8475bf7debc4b68cb72"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c440573b6f0e8180a0a41edc0e01e59f4c573bc604985d53b4db431f66d3f8e7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-x86_64.pkg",
        "size": 87536231,
        "sha256": "c4a1fd7a2a15e6ef72baec14645f0c3f9e7b4f21d9b107de107381056a938de5"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "44834b6e1e748e2b2a9045aeaee9cbb98b6148a167fdc46e47bed846d1bd342b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-x86_64.tar.gz",
        "size": 126359380,
        "sha256": "91b48b2d33795e585fb9e81bda7aced479440baaaa3f2eab5faf0c9dbd2a79ad"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8e50dfd75fa47b2ddbb4a0ab180ebdb69422dc1705a17091b5e94505ef7ab04b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.AppImage",
        "size": 172751368,
        "sha256": "9eb97c03ebcb9c5ea8118280615a40a9eab29bf13010cbb1e96ffe583565d0b1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a7405da7802933133d177d25c5611ec62a437648409646d17fffb29075a9337f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.AppImage.zsync",
        "size": 295576,
        "sha256": "6cfae632a43bc2b4814af022a7e941c0b9d06c944402fc862d306cfda6507882"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "297a6e383cdb59967a26ba5d83346d799159ef5dd2f9ca26e16f1095d025f520"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.deb",
        "size": 190847462,
        "sha256": "f116c5a8412892fdc2cbf5e3c4b7c02b7b55010183379fbbec46ced81dfb39ac"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ea904e46a68ef211a541e934d4b119f769b52922f88905b1ff4866167e206021"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.flatpak",
        "size": 114506576,
        "sha256": "ed9a00bb33ee01bd37e9ed01f54c53ea91ca79de58d51414f03dc87442393dcd"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "99fa2852b62373660ef884938280d3ef8e99db5fe23f9f2533bcdba5aee0128c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "335d934ff3f8bafc48cd77782cf38f607865f3c856b2e9c568af4b65e000a315"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "b1ada65ef0e3a4dda7093e891336c35a718fbba1ab6548c53548190085d58d60"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.pkg.tar.zst",
        "size": 128305818,
        "sha256": "42a0cb24e947c2900ebeb629a2e13a0267700a9e896c75c4d3f668054b023833"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "187a0c9f4c8cbc52c6885a7544f4fac035a35130f9600d5f7bf605cc2ece3ae3"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.rpm",
        "size": 189312261,
        "sha256": "a46f4ac8d72f35421bffc7d89181be74828d8af3e4aac1e6539fcd199f10f8db"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "dd63bb78409140e6fdeeab1190685734099acdd2e1eff1c8645d229b2e862acc"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64-nightly.tar.gz",
        "size": 126157204,
        "sha256": "a02136113ad378b225699613f97f8c7cfa1cde60371e435cd9005c1b4b27e8a6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d5e96eb88b1f67224fc5947e1239c7fed70d432acbd851f44927fd217f36a869"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.AppImage",
        "size": 183339512,
        "sha256": "ef49d8b62c6a694b9c61130e40114e5fc4291c9103afeb72c35d6ff8a2762fee"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a54c6a8fe54dfe0a37dc330bccf3b632fd056ca32869f7d429ae03b3f01ff1ec"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.AppImage.zsync",
        "size": 313669,
        "sha256": "aa6b29e3c7a53ed2548cb846a1fb9826a3f8bb93ee2f7ee245bb76293094300b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "16e9f9d9485bb04b2826e7a932135fe5991dd7bd8b037ee09e91056fed0a1daf"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.deb",
        "size": 199889160,
        "sha256": "9bce46fe3d21a0ece45cedb23d992d52921d3a8f5b024b4053167b9e612b89c3"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7a474e65083ff45bebdc9d460573ddea209fed5a1499a350f2c15574a0e364d4"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.flatpak",
        "size": 123023272,
        "sha256": "851e9ab5124e71509f449250e947d245d98bd0d7598af62a337821a4130a9c39"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0be41535231caa1629b9c86ee3675d4bd562fe81c61e2d1227a9de77592f372c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e3d50e942b517c8ad4c974f6e46170e7dad2e1bdc33b8c07c0a93c338635b8d9"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "9ef64f76ed43334823e45e8d27912fb70e7d96187325c43fd37ac2cab73ede9e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.pkg.tar.zst",
        "size": 133016809,
        "sha256": "6b911617b7a7c479f32e8419b4bf6d3594caff0d4585c1e32162a94ffaf074e7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e2fa3c0cc4947f4b51627bce75311c2886b9aa6f1f3a3a8b35fbc0ea9389a51a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.rpm",
        "size": 198612503,
        "sha256": "db22de39817f9ef67a000282211191c809674c98867793859527f7eb6c04b069"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "14538993b3fbf3500bc87c95a82394d479901332d417780e0f50ac6398eebc2a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-macos-aarch64-nightly.zip",
        "size": 115841283,
        "sha256": "9b89ba1bb27002083e7f467fc4ad8b67b26077340f610efc4fc7e4a4d31b1dec"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-macos-x86_64-nightly.zip",
        "size": 121550559,
        "sha256": "723fdf3a203246de58488bb9259fa603a8f21fa94e9b8777db8317cd04927922"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a-windows-x86_64-nightly.zip",
        "size": 115767646,
        "sha256": "eccc16066f183f88d19e1196424abfc0e2f2d344eff8a69b214917f6f0d7e25e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17337,
        "sha256": "c5c44d316e2e04d1897fe686bfd46c5b0815f712708c88edbdd11431aa72e200"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "7e941e77c6df59b20010db35deb4a56f924a47d4ba4c3f65ba6a2b6eec3f0324"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c",
    "version": "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c",
    "publishedAt": "2026-12-24T05:24:45Z",
    "reconciledAt": "2026-12-24T10:13:08.968Z",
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
    "reconciledAt": "2026-12-24T10:13:09.789Z",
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
    "reconciledAt": "2026-12-24T10:13:10.413Z",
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
    "reconciledAt": "2026-12-24T10:13:12.112Z",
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
    "tag": "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "version": "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "publishedAt": "2026-12-22T07:06:38Z",
    "reconciledAt": "2026-12-24T10:13:13.421Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "299030ee07a69dc33cb4e6744760b05365ddf394b252f0a1093aa3ba35d23fcb"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "2e6ce7f9780e69397b8a7277cd7d8199cd79f776508252d028907d214b2b7ca0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-aarch64.pkg",
        "size": 26619471,
        "sha256": "fac6d5e69bd803bd19faa3d187140f9ec473dceacab59ea701817a8039a2aa82"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "599341672041c7c647cffe0fee95ddb113b112322db5d71e7993547bc410f6c9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-aarch64.tar.gz",
        "size": 37265798,
        "sha256": "35841bbcb0fc6f1f0e5d7829f5686a36c29b5a518f58b1a596034f53d5ae3fe2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "497388c231ec91d471f15a0e0818a7ce53aef08b3ab774e9094892ac49b0c4e0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-x86_64.pkg",
        "size": 27599958,
        "sha256": "83f55fd1ea84fa3f405110bebb30e48bd71bb72ffdd947c41d04d21d21346413"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ef4e6f9b3efb286707e68b14c3dcbbbe770df42a4fc6703a8d874bb23c871381"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-x86_64.tar.gz",
        "size": 38597357,
        "sha256": "e6a82bc3700cb32f835ea1643cd8214e850d36d5bcb3368b2c00324c3e8e5e85"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8f2596049f2f90f9342229c63ebbc7f250e2236d396753fd6dd4c1b28ef661d2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.AppImage",
        "size": 37198344,
        "sha256": "072fb63d1e6a0e394c629e0dbac5abb8b58312cbd71e6e0e39dafca147fc462b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b6e770a76efd38645973ec1d09c7f286099ea5fe5256190de401377b15450765"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.AppImage.zsync",
        "size": 127489,
        "sha256": "977f3ac1d3c8198e572b46e46249a569fc741e7283e85640fb58b94b7f52b085"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8cb222340007f082003ae3d1a53e4eecc02e02d451408676e33ab6125b12666d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.deb",
        "size": 41920578,
        "sha256": "d97eaf69a510f5ffef9d4bde5782d45672bb44ea0781eb3c54691bc0ea4c979a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9b4e255e6e227d0f32363ea765ea2a0a2ea6dd1e38374aa83024eacc08d3bba0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.flatpak",
        "size": 24206760,
        "sha256": "6642cd7b2558374260d3ae57adde6fb5de145d04ba99f97b4fe9f7dd0000d34c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "48dde3ad688768c81bc352b4ba92e339b4de05005fddd4e0745ebec9a7ee1b96"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "09b91f47646581ebc504bc94d3d08ab2a0c075c68969e7fba81eb50d8e1182f1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "8ec255d479d105886d4f775e6d7588b1bfc9afc51b6aa23a2d9b08eedc35f912"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.pkg.tar.zst",
        "size": 26839177,
        "sha256": "ed322e5e185d5860f4be8c5fe2007cd8266123b417edd8774e25e48f2adf8b77"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "237aa4602a97c4ddb7d752420e3b6ce8df924678f70f6d348a65c64136a11105"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.rpm",
        "size": 41467162,
        "sha256": "ab0f3197a69263476b930df3fb4258284deed2842a8d87d095e6f85ac9b9585e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "d9f5c0107b3920b8f90e16aa7c0ccf4631f6f359347efd246785582dbad9e3cd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64-nightly.tar.gz",
        "size": 38778649,
        "sha256": "9ab565989e5ff2cc8f64e0f8b74229fd246ac103129a7703bb86aed9235b5e35"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2aeaa70f3307704f7b22f131b3302cae545bc62f45d3b4c9bca6969e8f7b2373"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.AppImage",
        "size": 39791096,
        "sha256": "b4b96da0e830c1b44500c4e6af712aea156c2124efa3ccb2da604f335e787bba"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e8afa3cfeb203c2fa98c5283ef8f3ca97da20dfbe4315ffe9f12459e8507a4e8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.AppImage.zsync",
        "size": 136349,
        "sha256": "0737ea07e78a1d5ec90e9b15e9c3171e709a399b1a41629a109313175013b18c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "16126c0cfc27b6c331b1e155bdfa48932d63517a765feb268a40090fcbccdc69"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.deb",
        "size": 43801358,
        "sha256": "79be84d3c8fc026d407f54da9caee5ad38754fedff54fc290c952155fd0dae7d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "47682e8d50c2eab690ab68112e610c64399907327fa82b85a7f8a1ca900f6abc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.flatpak",
        "size": 27488000,
        "sha256": "c873c8f3ae1d6c60bbfe1225f63bf84500636fd803904172511962921fe483cd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "aa5663349ce24bd134f75aadb2b4e91398753a30ae87f19e3bc0236c1c02b025"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3353a2bb7cdedd5ec70795a075b6745bcc963180c90984449170c607a4ba5113"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "cb6a0a647f3972ec284e0d0a6b1a19ddee5f3343f2a4f49db40643c7f5c06f5b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.pkg.tar.zst",
        "size": 28224604,
        "sha256": "5e055b4891a34932e4f97d6ae9e021639cd9a760d9df10a990a17482d9b28ad7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "719644071fe9730d15dc31d4fe5f140300f731104818982b9b05f08bf8889fea"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.rpm",
        "size": 43481552,
        "sha256": "c7f0c971f866e7649c4eee5c20a3e5523173b27478c01ab3c6a6924112589d21"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "083cdbbf8894ec2ab3660d2d57bc1b4124f83732eb3e09a705fd489afa8235c0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-macos-aarch64-nightly.zip",
        "size": 32756396,
        "sha256": "a0c63a2f1a0bb3b908ab204617ae02c1269d283c6371efb668ef1c1275f5ee43"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-macos-x86_64-nightly.zip",
        "size": 35275214,
        "sha256": "a8fa8fcace6d6b6533aaf4d3759ecffa0f5e5d79f41b3454f958deda897f293e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e-windows-x86_64-nightly.zip",
        "size": 32056806,
        "sha256": "f4dd61037fd7281fac3c6dc27a3e0d3bef68824492aa8f85d194d8bf5f3f0826"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261224.51478714591.1.gd188f9f87582",
    "version": "0.20.0-nightly.20261224.51478714591.1.gd188f9f87582",
    "publishedAt": "2026-12-24T03:27:46Z",
    "reconciledAt": "2026-12-24T10:13:15.492Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-aarch64.pkg",
        "size": 65547604,
        "sha256": "28bc14a5b6326159943f744a538eacd1363e4ecbdcde223e9b4a68d3dcdb5c32"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ba912a16cb598100dc5c1b5ad124dc7a944abfcfcbe4553cc7beb8032585264c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-aarch64.tar.gz",
        "size": 92229887,
        "sha256": "cb6e63d8bf3a41ef85c0528e020b6ebbdae632add5eb559d7a0620d67c27a67c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "74abd9e44ed23186f7a695ad3421b7c1d10d0b9ca2f87cd37ca3c4aadd261488"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-x86_64.pkg",
        "size": 67217635,
        "sha256": "dedf23050c830ff56ed82a9e8d150f3dcb44a167a4c7fdf925147a47377a5ef9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a15c86f825a1abcea6ef89fd1c4b783e71f6cd42c2a6328c419f5994cdf52e1f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-x86_64.tar.gz",
        "size": 95816414,
        "sha256": "333c59cb06e4b113280f073ccadbc22e02220ca483d9ff4882509186d9de4c22"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b3d136af695a5cf3ce67fe47b37df091a38066c856dddcd4c255e49196b038d9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.AppImage",
        "size": 123300360,
        "sha256": "0559d51541812e06e7223c6deb3b44d8575b98b10eb3a1a200ec48c742752681"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ab2d4e43b34b18bcc7f888c604b53a7844caa0889054d1eaf836b92131f62e6b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.AppImage.zsync",
        "size": 211061,
        "sha256": "c471e82d5fe3b424b9b8a326fe6170092085bec660cb5823adf345fa54bac185"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "91c1db1f900a0dabdcdac4a2c3f26bb78216225fca8b14055b04ea151e4e85a9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.deb",
        "size": 135497712,
        "sha256": "3941e2fea9a3059d11ca614408db92d40cc6ba75d6a8b273cad6cd32f0d94b46"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6971153544c310893e57ac323202924016eb36107d69e88f8dfafd91b12144f5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.flatpak",
        "size": 85292904,
        "sha256": "386b32f03565d057a158338fb9f5097b5e09e3ca238f0ba8bb9129c92bbc85b2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fc5841ad918374bfaf57ef5a253432826807646cc7a398b43db4cf38b73d5cb0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6081da9e4f437d327bad17b61c7044eefed319cf53020d97cf99da59d28329c7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "42d10f3fc07664c5e33d65309566ea7b1a23b2a1ca4f9b5f08b27c25d78c6895"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.pkg.tar.zst",
        "size": 94408495,
        "sha256": "58bda278700832adceae2ded8a61ad8b4a92ceb4517da346059aa14608be4383"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "36948b9208e618cddad5fb70b0807d6a60ec55ae6f55707f716b12b47ef8ac1d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.rpm",
        "size": 134723061,
        "sha256": "8c3f6f60787182f3ea11bd543731f339cf2f19241520b58bb09689e880236cc8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8d759ba8f1dda698b2c0f5dfeaccb508b687d27ba29d4b165e10f3d1a6ddc74b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64-nightly.tar.gz",
        "size": 95221437,
        "sha256": "bd7c8fb5632a3b55b220f64c9912a92695c60a27ee4e98b278871fe437a97f93"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "cf59cda0c1c6f5e411be27e321f31f12658e8b0f92b8fa4435e978ee629405c8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.AppImage",
        "size": 127699448,
        "sha256": "cd8e47635e3fbb1d8466d78267917fce8b54525e96b890976488b21650ecad3b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "edb9475dbf7f952a236f4f0107e75d7083dac7e72801350256861779405ab6fa"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.AppImage.zsync",
        "size": 218577,
        "sha256": "20a99f070895834711bad47bf39cffee7c08627ef50a3358d241ef20db99973d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5066e5f78f273a172c3205cdf0fee76017a08cf59652d90ed256fe44b57f1d51"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.deb",
        "size": 139811654,
        "sha256": "749fbd44cbeb79fdb99915fe518aae142af5cd945aed07ae1ff05f6ac5c36eec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "25fcb0709187e9b12d54fcbe1c5763800672942bd97067f9f684a80396dbfef9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.flatpak",
        "size": 90301792,
        "sha256": "aa1b9b0f814f2b4cae3324ffd4381fa4f1bf8326a6e3b5b50c755bf7e14193c2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "63f03122d05e0dbf9712e7e78985c43584c96741e387024e2ae32096750ab734"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3437262177d311c048f5f991f3b203a431b2764800b13e9861fdeefef319fd0f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "5abe04410afa0076a6f8e41ea8bfce9a32bc63b23693fb83b909b50c37f89dfb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.pkg.tar.zst",
        "size": 97285881,
        "sha256": "8d23cfadd500c993bd0cce24e2bcb40590229e981355441435001622b7418810"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "76d1f61564a8eb78f2861dd5e25b237749c53f64cd8564323947745a934e9b95"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.rpm",
        "size": 139177645,
        "sha256": "6213c221206a50ab15239116e3cff6c98bd7cbb0c4e74174f9f3a69cc2aa2fcb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b8dc66c5d5bc3136660fe8c377c1d85ecab9c56e20d5067ec41700ab96d68ec1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-macos-aarch64-nightly.zip",
        "size": 86358627,
        "sha256": "96e4afc2a03aa5a834462916492fa1b18394a4103101be860a8a6ad714b403d6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-macos-x86_64-nightly.zip",
        "size": 91482818,
        "sha256": "ef461f00d6ee01803c9640bec624e321ff05f9ee0d1685e7cef15a4bab8f83ec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261224.51478714591.1.gd188f9f87582-windows-x86_64-nightly.zip",
        "size": 86202634,
        "sha256": "1689ccd9e6a1e711385ed94aa9911c4db84be2eb72c5b13e4fce8331a8af331c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "2b183333232fc3f4c1b2379252cc49ff8770d207f890a057af9b01582737e985"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3953660a799ef5773255ff9b49f7dea69531cb41983fb67529fc60850c128230"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d",
    "version": "0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d",
    "publishedAt": "2026-12-24T02:50:42Z",
    "reconciledAt": "2026-12-24T10:13:17.009Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-aarch64.pkg",
        "size": 46083162,
        "sha256": "b44272e347f7495f870b657d8fbf6c369481af32b1e6373f2af5a5f035a90a32"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "30e42affe5267744868bce1d8060286c2967aba9513e7a3509b94dca82b45fb9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-aarch64.tar.gz",
        "size": 62892812,
        "sha256": "6c07740016cc5265ac21d31c1f52a91af69cea56b5cca4341e557c864aae1d5e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "408990724313bb0e999309d91bcc174739fbb2caef8b743ff0e3e626943994f6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-x86_64.pkg",
        "size": 51026969,
        "sha256": "f03f26e11684dda8c55996b857047c88be50efb0811eaa63cda7507e763f97db"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "81f0920fc74d14519de41788fe48987edabca7efa66f8059645e440327761b57"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-x86_64.tar.gz",
        "size": 69644534,
        "sha256": "9471dce1aae157595d82cff1fd63679a4e8ff4a83cc6ab213163c279e0f6af61"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9f473dff7f2a12a9bce4626fa05b4949d9c96fdb5dd20b52c60abcb997d240dc"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.AppImage",
        "size": 95013384,
        "sha256": "3691c5c6bbea5a0b89b51ba6a5028b4b3f46d649a111f2a9a6a562f25be9775d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5bfcfc11c629d9412601bb9ed2d74c81dde91557e0b9149dd87bf1142c06b574"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.AppImage.zsync",
        "size": 325095,
        "sha256": "18bd56cd282fe75ed90632ce46efb35b9473ab2756be4300e09e69d6a2e2973c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4fb1cd9e4c32414ab02a075f8cd2cb6ef84e0f505687b26bf8e2d816472acf0e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.deb",
        "size": 104780962,
        "sha256": "89e2b1a18b97d9db4c1e0ab3992559854b9083c8d774556a6dab0ed7d70377b9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "71cf78089ee5c528a27ac44ccb2479f156b15b813f7b837b0f7f0b838a539639"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.flatpak",
        "size": 66684032,
        "sha256": "78e85c675db66d6f1f169e3d22e8d41892dd2a89c44ac5fc2dce1759d8530121"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "42c17048c35bdc2917f211788f3aa035aca4408d023840d3ad0e58b1c0c6f113"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "874c4a27456bebd7d2cf5d08880b1f4a9c096e4a08dc22d0c7b45921fe49fd8d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "a47ccfd7dcc7ca115e663b68e9364a4004ea224f5c292d073168e944b930e106"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.pkg.tar.zst",
        "size": 74462791,
        "sha256": "d648208e8a7067995bffb90e6d80ac4223d8d56136d829c426244da1a61359d7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "397bc380e6512a1207610df405a2a4b84b3bcf9cd42548b201f5857fbeb3c3b8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.rpm",
        "size": 103892381,
        "sha256": "0afbecee6c1464b8366d571f2b36804448005eb9a94b35938b2dcff172b73067"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "52ca8d116194b63c3d66294e36f50cd721a1486fb9e038d70073dfde3498a563"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64-nightly.tar.gz",
        "size": 69502456,
        "sha256": "d3e3f661b97db75f4d01076331dec5bd438bdc9a4f7a2f472104c054423cb1ba"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "20f6193b75f8ce8f399cb1569997f242fc0a4286145086a9c20a6bc3df56ba60"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.AppImage",
        "size": 99662328,
        "sha256": "5ffa8a1c2c8b08f83c99ed374e0428a69276925e51c673709117fdd284ba5eeb"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5efa2387324bc357aa0dc666d1337de3d6fafe76ec0d19b2ce30e1d934181d03"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.AppImage.zsync",
        "size": 340983,
        "sha256": "119e64c782fe89af13c6dd680b940e17adb0042082343704278f03c44e0811f9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "90a6fbd8db85083dff34300d0d02daee8dd8ff8dd4c53bc28ed02e25f6873064"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.deb",
        "size": 108356102,
        "sha256": "835f19d6e503dd12a3aae699a107a2c2fe5185ec87f789127643c6f8c8cc0b29"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "87b14a945692a8bd2b88a45fd86c40e7754e5aa00ace6c462af0fdf14362f69a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.flatpak",
        "size": 72385072,
        "sha256": "5a1a6884e0143c5b2bd8123f2d79b23d8a0f1bacea9ea5352fb21325ce09a145"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "04663836639debf0f94dfe536085c7b1bf33232ca1178aded61a4d60672378b0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a592b381d1d4d59a23c33ecf393bdf3bd9ee2ce3fa2a376d43c6c627030a6842"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "74879ff3c23339d85177275df6abd13d48f556369cbb10ec60f9bed54be7b0ae"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.pkg.tar.zst",
        "size": 77863803,
        "sha256": "d0cee8e7e83fd61cc051ebf12f50c5a848ba9df3a99064cbbcac6b8dd5ddd4bd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "676e592e71b37a101762130e350e45c5e82f6b96d1105afcbefc0c1459a283ca"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.rpm",
        "size": 107643617,
        "sha256": "509fb89ebfb3e66ec66684f4ac7d42767cecee742a4380997b3f8364f14cf742"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "19264c9b396ab1f2778b917a46dd5fa79024016291ca4cb592f98381b7b12cd6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-macos-aarch64-nightly.zip",
        "size": 62724733,
        "sha256": "f7b6366c4bc4dd6019593e3d724f9654474dfc9c71071656f1beb2fba973ef1e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-macos-x86_64-nightly.zip",
        "size": 66272060,
        "sha256": "58561db57f9ab1b8eedb474e7a55cedd9cd4d44666f2f987cb2fcbdd0a193b43"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d-windows-x86_64-nightly.zip",
        "size": 63129441,
        "sha256": "54e929c750ad9fce2c18bca5ee048930bbaf12dbfb22aa2e622005f611d18661"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16968,
        "sha256": "3eb7acb8112494ebcdf917443d3b34d7eab0fbe433887d2086fdebd133d1b0b7"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "359d079a3b47f7550caa9e8ae73ad4514687b862aa1f08fdb85ea3ec32b931f9"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261224.51501147048.1.g75bd528a468f",
    "version": "0.20.0-nightly.20261224.51501147048.1.g75bd528a468f",
    "publishedAt": "2026-12-24T05:23:00Z",
    "reconciledAt": "2026-12-24T10:13:18.410Z",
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
    "reconciledAt": "2026-12-24T10:13:19.399Z",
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
    "reconciledAt": "2026-12-24T10:13:20.086Z",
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
    "reconciledAt": "2026-12-24T10:13:20.563Z",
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
    "reconciledAt": "2026-12-24T10:13:20.887Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.71.0", version: "0.71.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.70.0-nightly.20261224.240.1", version: "0.70.0-nightly.20261224.240.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
