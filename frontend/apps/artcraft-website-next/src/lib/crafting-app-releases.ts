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
  filmcraft: { tag: "v0.21.1-nightly.20261222.51014840392.1.g323d3456cd12", version: "0.21.1-nightly.20261222.51014840392.1.g323d3456cd12", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", version: "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", version: "0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", version: "0.27.0-nightly.20261224.51487635433.1.gdfa38e9280a9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405", version: "0.3.0-nightly.20261224.51471457727.1.gb7c4984d8405", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a", version: "0.23.0-nightly.20261224.51484162675.1.gd0e508ba117a", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", version: "0.21.0-nightly.20261224.51492752730.1.g883e359ecd0c", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", version: "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", version: "0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261224.51482857216.1.g500d00048df5", version: "0.22.0-nightly.20261224.51482857216.1.g500d00048df5", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", version: "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261224.51478714591.1.gd188f9f87582", version: "0.20.0-nightly.20261224.51478714591.1.gd188f9f87582", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d", version: "0.22.1-nightly.20261224.51475478105.1.g3f4eefcbc55d", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261224.51501147048.1.g75bd528a468f", version: "0.20.0-nightly.20261224.51501147048.1.g75bd528a468f", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37", version: "0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261223.51288253927.1.ga211239a4af6", version: "0.1.0-nightly.20261223.51288253927.1.ga211239a4af6", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261224.51482852615.1.gf1c517b70640", version: "0.1.1-nightly.20261224.51482852615.1.gf1c517b70640", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-24T06:19:35.492Z",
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
    "reconciledAt": "2026-12-24T06:19:36.920Z",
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
    "tag": "v0.21.1-nightly.20261222.51014840392.1.g323d3456cd12",
    "version": "0.21.1-nightly.20261222.51014840392.1.g323d3456cd12",
    "publishedAt": "2026-12-22T16:07:09Z",
    "reconciledAt": "2026-12-24T06:19:38.323Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-aarch64.pkg",
        "size": 82434486,
        "sha256": "50130c0cd286377dab3147668f6e2881aef45ff3fc1194ed2486e020451dd1c7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "521692ae52e9523186546bbe5ec079e104ef7f15c9458c9a406666abc0294d7d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-aarch64.tar.gz",
        "size": 113750650,
        "sha256": "c01290fd9e2f49ec9d78e6526b4405cc20a5ef8c02d8c1b83fd16cf4556c548d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a477220f4df9f060fbc5ba38ec75674bfe578d8ca0ee533c64642fc3ed5aa881"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-x86_64.pkg",
        "size": 84833580,
        "sha256": "1bf561469168e5d1fd7912b649f5ad6a88cd1b5028eb6b67a3f0612d71ffcf76"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4593e7f773be4b09af370106f8132879c86e7e4900864420ec590e15f6e04353"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-x86_64.tar.gz",
        "size": 116976270,
        "sha256": "17a03a0249eb584909732ad788987bc3d8c01497f98a57dbed6c6e2e47c95ead"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c63fe5bdd56d071e018e7c23eb62c3284a401a6eb194b9cd13b4616a65aa2c74"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.AppImage",
        "size": 148216328,
        "sha256": "92c83e924cd0e93c904a8647c6e9ef3c475284bacea334e3f3140e6bba8b7cdf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a8db37b727ed07f402925b72742aa08d711ccbaac90947fc9e813aeaa70ee046"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.AppImage.zsync",
        "size": 253642,
        "sha256": "bd1d3d3306c0d79b20c53aa3e6aa2d760dcfae5c0afb588a3d0b8ce65943bbcc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c4d78c8cf129a1417ffe995f373405b27609bf1b9dbfeb6560728c02e4bf9a68"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.deb",
        "size": 163077936,
        "sha256": "e26f370ebabf6743eb983492b557b126a9bc1686d5d29b6f202ff14aa1080874"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4cc4c6020334beb14c7f2121fd4ebc5299582ead86f181b7564baf548e80d5df"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.flatpak",
        "size": 105055624,
        "sha256": "ca7b5098a4867ec50f4250a95cf51efa2d8ba926bfb5805a3ad30921fd489159"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "20ea89ff34001f08f6a6dde2927a32719e4de0b45bda17a64cf4b8ad444f72a3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "4b8e5315ab02fb97f72ffafe3438572f1583bcd9597c2066c263042af8724737"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "55cf110e55becdf79907c45f8178f032d901ea7e16dbef6d3290f53c8262d71e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.pkg.tar.zst",
        "size": 118689290,
        "sha256": "89b81114a621025785a2ab720111845b141cdd292ee99e6147058c61c466f655"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "19212077b5578365dca578c48dcf30de50ce0ca1b46f4c0a6f6d21886476f430"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.rpm",
        "size": 161619018,
        "sha256": "f5f36cefebd1679d23b1e5d967a7b46381ee54f7e2a52846ebca0c7ab81136dd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b1a9451e2daf0da6ba610efe6c8954c67d1ecb3d5e08d65438b7d2f2075ed008"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64-nightly.tar.gz",
        "size": 110043006,
        "sha256": "20408224a24b55492be5699b31d746d669c103abc58f43c7368a5f83706d6dcd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b866a3b278e728b556fe90a8bd1ef36132b52a7a002159c972246de1ec0199aa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.AppImage",
        "size": 154020344,
        "sha256": "d52d355655368fdc72114ee05e996ca896d6a37e27fe030fd0ef6eab682f9bc1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e786e4cd3c73f42f6e436fa14454946a0ff81c8cb3fbbb2e0e321a10e3812ded"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.AppImage.zsync",
        "size": 263559,
        "sha256": "a0c98f6b8c5ea8a7768bf7cd0e628146dac02292c6e70cc095229a0cc1c428a8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7ed16465caa82de50d085c0c8bde17d222e5477e3a72ff11959faeec6eb0f4a6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.deb",
        "size": 167846196,
        "sha256": "a34a1b2b91ad2f94a6fdef7ae077b5a134ece8757d8258af8fa5b07b1a320fdb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8638a2fed06e08c5003a1759f26bd82d4b86188480dbcf831a2b4d0536eb10e2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.flatpak",
        "size": 112645288,
        "sha256": "478544ba722dc7fc33dbbfe68a4cd094d1c7da0d8549e4b8ca842150fd4bd621"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "135d66acfbe3d22ebd192850139bbee90c28e286a07bd81828ec9e90705b1195"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "68dc66db5933e519e986645b662ddf5f1c849826fd903c15fca79f618a3acbf1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "29d0b94400908ed6e996a9a40b94deac5f24431e1ea2d885116f562faef3843d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.pkg.tar.zst",
        "size": 122618153,
        "sha256": "42c5f83c476a2693369aa79f7b1e720b93b289c4ea57d7a8deb07880237c03e9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "edbb91c558190c530fbf83b17596f509ee3f58265b3812b97d7f7aa0f127d7fa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.rpm",
        "size": 166714589,
        "sha256": "8045a74deb5585fccbb8a83b6413aa101a8eae68429d03d98aae9ea17eacb63f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "85289f7d2913ebe88909576c7cee8a29c647c85f9717471b2e5dd9010418ae68"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-macos-aarch64-nightly.zip",
        "size": 100361700,
        "sha256": "e162c64d1017e9fc826ac476794ac2ea9e3f86ed47fe4978cc09f87e6d90f6dd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-macos-x86_64-nightly.zip",
        "size": 107068299,
        "sha256": "a11154764cfb88e791a8e0df7fede3f3e700b824451d4dca25cb085f9057c8d2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261222.51014840392.1.g323d3456cd12-windows-x86_64-nightly.zip",
        "size": 104753894,
        "sha256": "f00dfe477a1aaa7de59e600628e5013fb2d677488786e950144be953e5dec29f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "d02ec7da5b5f4408711699c8cf33ad547bf817b5a59e7df1d686ae6e641905cd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3cea44b7cf44215e51897594037337f8507376050ef73c725052156d495249a6"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "version": "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "publishedAt": "2026-12-17T05:53:35Z",
    "reconciledAt": "2026-12-24T06:19:39.678Z",
    "assets": [
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-aarch64.pkg",
        "size": 166618347,
        "sha256": "0056ae7414b05a17497a75ec0f14963baecb5d8f227fab8475dbff9949216a0a"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f37d40abb0bb36e904b4cfd02b2806d17b594b98b3dc35fd3f34df99b65816ad"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-aarch64.tar.gz",
        "size": 233493340,
        "sha256": "597b7c6331eace18c6096d34748229163f2075585a21582f2b9bd68e6a4857ae"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ab38ea5a93e02c8038d1bd08780727f4376ab0a73862d0f0896f895738dc966f"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-x86_64.pkg",
        "size": 166258575,
        "sha256": "e98b20f39768e6c71574900de3e5b4dc18f717b32bcfc0e1d3c7c34d96522343"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4b00e461308c2911e1e0e023eb02f5d5fc45dfb641c2fbfe1100fff064f45237"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-x86_64.tar.gz",
        "size": 234196577,
        "sha256": "bebc2f65c68be9ba025bdaa71f16264319212a256ce6bfe6aca28607c91aa700"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e59258834e98690188676717c6381f66653c00729c0b591750b13147da643b44"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.AppImage",
        "size": 142924296,
        "sha256": "7c8de3da11ff4033cb9e03716fdca8b422930b30a88153142247a93832571873"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "909e66c4a004cea533cd99de0ed2e2b8fef93866807878b2b7c33f7db74e4cab"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.AppImage.zsync",
        "size": 244600,
        "sha256": "0e29ef1ee8af63b2a78ea45c951cc8c8b70117ad5e3d917d8908afe2ecc94535"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d0cffcb5becd32e285fecb0d1f6406941ea455c34010ff97fb2b879c1d6ea49"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.deb",
        "size": 157022100,
        "sha256": "559cb5ae224b3fddb7203f4149ec1d5cfbe1e5290599ccb76acbaf4386bdf3e7"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f405fd85e2218ec75e8b499dd0a042099ab12e7f6411f84ba4aaae8bb56f6322"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.flatpak",
        "size": 103481528,
        "sha256": "dd11072f24a1dc883ff2c3d10f03f2502ade47cbd3936d4f687a0a1791c49bab"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fe72bc4bf3ac4c529a00df0eac675631254ced69927e9b12c5d26afe8f598f07"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "2026dc0be6e025c4455b4c304beb6c71ce396dc98c974a85f33dd83d9470dbad"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "e0b1712367ab168f00c8e9196baacfc97f870a7a689818ea124e62eac4d4da5b"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.pkg.tar.zst",
        "size": 115770107,
        "sha256": "0bd0dc95cce96f128dc0c8cd552f55596366be6a7c4fd7c4d07f6f9dc75ce4b6"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2eb6b182335a06cdadd8c23c5b46cb23cd83c35b73459b9c19df48cb9605ceb6"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.rpm",
        "size": 155872052,
        "sha256": "8e036e58e036d60cb358eb46cef470d3dd23ef9ae0059fc77748d0bf82fadbf2"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c83c012ca5224bd4b8a2ee08feb74cfd188dd036dae513745631bd29f4bcf8d3"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64-nightly.tar.gz",
        "size": 87834877,
        "sha256": "52bed41f6ee497c6a766bcd300b76c8c56d4726685931c8a7b52c151230128eb"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f18a890c9783d01f4a2044bc60ff03ebd29c783ab2bffd745e54bf2dff0d1077"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.AppImage",
        "size": 151214584,
        "sha256": "e51783028f4b837df6b2e2a04e04f242718bf3b504b016d7000de2e0b281d692"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fcff05002964579b5a6bf6e76c96fbb1ab0b939d81c2901f3072f6ab59b466f2"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.AppImage.zsync",
        "size": 258766,
        "sha256": "1352e0850b7987642f622348c1188b0cd3d7fb63e608fb4f6283b78c4d5799b1"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4f41c2935652a80519a8f7351699325b1120db49fdf2a0eb95e14e6ae067f503"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.deb",
        "size": 164376968,
        "sha256": "a5b5ff1fecab878955f715a67683c4b47dfe408a3b500346e753dc4c013710cc"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f00575fb6b6677c4e6fd4c08f658fda3fe70aedfcd4c35c3314536bfe9145645"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.flatpak",
        "size": 111633608,
        "sha256": "4fd18f6c991c8a2724a6a5eef8420b58922ecd105de6bac2f9bd11d7bac31a04"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1f037ebbc6bf7afc959abc4d055aef3a7eb063f7ae3143ae07f75c9574b0f262"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "028e9fd1f5533080a0606d249d88535c2d133c1b61f69657f1ae9c81a10c9bde"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "3d56b4c868ea5090c61dae30926b46f00f24481444cffc742168c3ba00a7dac6"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.pkg.tar.zst",
        "size": 121107844,
        "sha256": "54d48c25ef83a2e3f9e80cef3275928bdf88f9899bceefe73a70733de10dd4d6"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "65cc0509ba496c73548ac75801257d9e3c36a24237355a4cdd384b8a587562d2"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.rpm",
        "size": 163454023,
        "sha256": "4f4fd1f5e6f7dc449a4b02ed95c128e5e8af00b974a6595536f8cd5df3787c6e"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a877a75e554aa9780e14d5bdfb91de2f84c0b0c24d5e731fde8578b3432bb3c2"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-macos-aarch64-nightly.zip",
        "size": 82142708,
        "sha256": "a0d5fde0e6a14246fce6f3a9be4e4e825b47986eea377a0426c9a131c96c68bf"
      },
      {
        "name": "lightcraft-0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3-windows-x86_64-nightly.zip",
        "size": 80432212,
        "sha256": "42de078c0a5dfb83d6facbe47b7e83b61d61a0291d4de5acd81568df778b0332"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16604,
        "sha256": "d24c0b26c6000ea6a11c8f7b231666e63cbd2b888ef91630901f584a9c8e7570"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "2939c39039ad4c6cf606f821b590fb821a4ce1a48a7742a2aea1e00e07fe4566"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c",
    "version": "0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c",
    "publishedAt": "2026-12-23T10:34:19Z",
    "reconciledAt": "2026-12-24T06:19:41.237Z",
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
    "reconciledAt": "2026-12-24T06:19:42.874Z",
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
    "reconciledAt": "2026-12-24T06:19:43.747Z",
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
    "reconciledAt": "2026-12-24T06:19:45.301Z",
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
    "reconciledAt": "2026-12-24T06:19:46.667Z",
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
    "reconciledAt": "2026-12-24T06:19:47.494Z",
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
    "reconciledAt": "2026-12-24T06:19:48.232Z",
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
    "tag": "v0.22.0-nightly.20261224.51482857216.1.g500d00048df5",
    "version": "0.22.0-nightly.20261224.51482857216.1.g500d00048df5",
    "publishedAt": "2026-12-24T05:00:53Z",
    "reconciledAt": "2026-12-24T06:19:50.073Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "259cf0f7e892034c7bffe08f106069af867b0a0b2106547520ac5dc54d40b88f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "80def35b4cad7de2ae9be169e7e94f9df03e1b1ae1e452924566c3eaf715b7be"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-aarch64.pkg",
        "size": 87130391,
        "sha256": "9c3c9123c4f15da74312e70065af28fe015fc46bbc07fb0599dfba9345f22afd"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "35a5b44082fbedddc9e07a9c354e3369caa999d2f6bcab71ef5969e8f0a41480"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-aarch64.tar.gz",
        "size": 123569229,
        "sha256": "f06aecc812e6898db2ce9566f398d8f3a4fe27442d07284e602b96c9a6aa9501"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "dc9d0c68e3c6e431fc03a01ee55da33f10fe278252902675fae89a4311635c54"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-x86_64.pkg",
        "size": 89119106,
        "sha256": "56fd8ac3d5c44b53d965813734284ddd7f4697349b156872ab5a2e34bd774d4c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "22bcb734af80863be245d91c3c51e81d972e95d5bdb18f2a91e5a7ae6e508cb9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-x86_64.tar.gz",
        "size": 126596766,
        "sha256": "b1ffc51152744d4cff4a07334a89c0f72884ac746311f11188d6582337fe4f10"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8af4ae528b45cc429300183bcce8b2cca4f0e729ea02f08fb86e4a441f31bb2b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.AppImage",
        "size": 159406600,
        "sha256": "45a0dfbffb552befeab30dd1987860e8637fb5412092623feb15fe540f079882"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f1247ba0f580ad8c283dcf549d408dfeacba66768cfc7e19cd775ae43285cf85"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.AppImage.zsync",
        "size": 272766,
        "sha256": "ce2d12f10d306415a2ff7e61ac4ee4a8a308b66237752ed6da6409221b60669a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44a651794cbd950dec074c36c1732630db9308dc13637f2df33b1fb7a7ccfd1b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.deb",
        "size": 176836448,
        "sha256": "e355cfb97bdac318655bc20b81890e4ebee338bf2ca3fb80476438039b624e5a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9595ea7c2d0908fbe08d2c180aed84d193d17fd060c22d1384173bd84f6b1cf8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.flatpak",
        "size": 107742704,
        "sha256": "4d794d74874de3542071d479b07dd3ca9e81244fd143c7dd2d5cf46f374291d9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9514fa168374a0ea56c84db2e08052dede5c7b4f795d570d454cad16c52479df"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9509df54cd85e0b6d9e964b348e2e2dc317deff64f9d3a3a6dfa31ef75b8f049"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "d2be1626fcdee046941c84f57a3630e49c5a00454353793becee89f935b85005"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.pkg.tar.zst",
        "size": 120238736,
        "sha256": "83023491ea54b702951c713398f2acbc3a03e0fe96397388c4c180c8bd2b3b35"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e1cff87586188d962323d0cd9ee6880a25a91d94c2e4d69bc11245d01d59aece"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.rpm",
        "size": 175497605,
        "sha256": "533dc8023810af20c2823c070893e2b657ec791d719af4609df8eb87bcdec27a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "6081f6889880c81a7114fe691a2e77a0352c4848ea168bfdaf763dee16f15b4d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64-nightly.tar.gz",
        "size": 126400038,
        "sha256": "c5aedb12e51689d3b696e8dcc363c40e8f2ac0dfd3986da19765420e0cd6d46c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3794a6283299191a5a3da09473c075958c752347915ab51375abac9ced6efa64"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.AppImage",
        "size": 165644792,
        "sha256": "d7dd73f029c07a7088f8dc590034c53d63858a90989e1b1e46c90655ab63e5c6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "dc9df945e05a1f278924891732b5eebf7ab94d091054e48ff652b252b4bcedbd"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.AppImage.zsync",
        "size": 283425,
        "sha256": "aef7aa7ec508dd1a2c6801ecfd6ef21584acd83a6a9b7582970dc28e15760ada"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "466ff01fdc124ba98536afe678ac332882f1d990e6582bda7706a9b16247a7cc"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.deb",
        "size": 181398706,
        "sha256": "8cc8636231bb82ae5c77ed21b9e9beacac29d4d1f26cce1e4895fa3a9721dec1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2a4becf7bbdf3643c2dd403ac6cbe820cd8a0911dba2c7e1519f68ee0ee76fa1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.flatpak",
        "size": 115306184,
        "sha256": "975959c7f311d7f1c3ccf7a628aeb5d51c3ce4c01de4d4bfb16103fe4dd98806"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ef51a92ee642c13e021d0974a46fc67876d4ee744528fb76c2a79cf5861ae872"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ff931111f1a24cd1c482196da3df476253dd4e8bc66391e2aa239d6cecca4482"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "bbc3c69d6752a8cf065674d1a7a6611f471f36f13047288202db43b9bfbbc803"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.pkg.tar.zst",
        "size": 124168523,
        "sha256": "7c8fa591130e059e8fbbf5368e185b65484b7ac58afdb27aa07518e47aa5bf0d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b12deb755834952effd936caea5fd33c5873cd565aaefb577086ec1459f13b84"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.rpm",
        "size": 180355250,
        "sha256": "40091bb68d376cb2646b0269d1a9613b3b66d833f42ceec4456e975c742a059e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c42cc7ccf88592af722e574284d340e32b1fbdf322f57cc3e473b5b39970bedf"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-macos-aarch64-nightly.zip",
        "size": 116281059,
        "sha256": "8b2a575284ca6cbd3e73a57f81cd661b4bdaa92b4fa973b455b1abcce0974359"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-macos-x86_64-nightly.zip",
        "size": 121891372,
        "sha256": "0261acad7891df1e088c9e9dc8c6b499734823431ab65dbc32fe9c276fcc511a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261224.51482857216.1.g500d00048df5-windows-x86_64-nightly.zip",
        "size": 113843732,
        "sha256": "e30b968f992aaced2da960762736d358e58edf888aa27a402728f68d4db8c0d5"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "version": "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "publishedAt": "2026-12-22T07:06:38Z",
    "reconciledAt": "2026-12-24T06:19:51.333Z",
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
    "reconciledAt": "2026-12-24T06:19:52.814Z",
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
    "reconciledAt": "2026-12-24T06:19:54.203Z",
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
    "reconciledAt": "2026-12-24T06:19:55.488Z",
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
    "tag": "v0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37",
    "version": "0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37",
    "publishedAt": "2026-12-24T04:27:57Z",
    "reconciledAt": "2026-12-24T06:19:56.649Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-aarch64.pkg",
        "size": 48154012,
        "sha256": "323a835535a8ec6475fb7242fc9e4cb926402b18337c8794f142899417b2cd4b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b07829cd25f0b3a650a3268a3658558fae4e3e5106cd56048d702837cdf0af20"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-aarch64.tar.gz",
        "size": 60693480,
        "sha256": "1e0a757cbd414fac680ee59ad5ba5725934e366e31ef7a7ce060e1874753862c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "cfcfe1fe7979d7240ef874cd255a7cb0f2be53e8950aa9c503e6e917c26efb9b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-x86_64.pkg",
        "size": 49022833,
        "sha256": "b49be28f5409c19109c6c056642334def2cd8a177a09529750b77124ab5996e9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "43a14727662239db55323ad33ec276cbac92670db648ee8702d55bf9f71d7094"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-x86_64.tar.gz",
        "size": 61951785,
        "sha256": "834359a6db8dcea327c35bb7541b05bb5570b9f2dac39476b7e253e19416fe8a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6b2f3a47c773e2b55c6d7998fea24c2f7ad5d0328e230c0704653200b03568d4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.AppImage",
        "size": 69036552,
        "sha256": "90b24b5bdfda6da8dee695531d576b19c000f146659894196126643272f0fcd9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b188218144157ae971df2eac3d4ed0888b58332898a296b6afc6a3bc2b6f7f85"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.AppImage.zsync",
        "size": 236317,
        "sha256": "4d323bf289365598f2210d18da90a15a94ba912f39f120f846112b763d5e5f6e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ff099cf8e5f7285f81479ce703065e4f1e9bab315445df633bb59a8dbc9cc9a4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.deb",
        "size": 74965102,
        "sha256": "b6ef136470e344889f5808d885452620d8d47a835588e11df16058c459bf4eed"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9b0c2c73011004027c1f9f780dd3185dfaf70af12a9207993efbff3afeafcb59"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.flatpak",
        "size": 51627352,
        "sha256": "512890127986840c864bb382656b3320f93001cdaacf638b9cb701aba348c5ab"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "850a7e59f84ec83b40bc6ae5ee34356c05a8dbf47e4973d59cfc023fb29896f4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "d67266a0857b8321fae578751aadc44a65e41bf928377429ea5f1889170064ce"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "4d7bf29ecdd70f41c8e732d1997c315c7278fd7aa75ab794499a0dcd7035e2ce"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.pkg.tar.zst",
        "size": 57871846,
        "sha256": "64a24ce74700a0b2cb2a179ceb2558ecd7b1abb294a27815a57c07d6fdba6a41"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "17a9ca1540fa7edb480275ded6f6b0a10f8aa395f121bc41efcc79e0c4b9f27f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.rpm",
        "size": 74244656,
        "sha256": "ad11a5d657818f5b8181cc0a69079e1a096b50eef6fdc1cae6b9886930eb7091"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "84e662147c5a9c0b73a9c1d1ec95be5d6843418f1e761185c4d88039fe1a8be6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64-nightly.tar.gz",
        "size": 60853563,
        "sha256": "ded6e57570ce14d9829a4b60730db28584483ea0f634b963ee6eebec1e9be4f2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4e590cda3f433f5e07b0de0a631b24b1d3db2b0b6e0eaf4db058af712df91210"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.AppImage",
        "size": 72329720,
        "sha256": "12c567f781b50ab1f3664ccde6d4aa173d6e908953018ed7fea6b9d244c58edf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8959306a5f78a92122a5accd22cf12d47ad568f9954cf0a8dc5640c98127d609"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.AppImage.zsync",
        "size": 247571,
        "sha256": "28c01841c9b087954c14dc434ed12443f42c39fa1abc04481e2061f28c6f5249"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "029ecec8c45682bcf95054d857ff80d7f01aa475cc27185d79124cc3a060ff5f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.deb",
        "size": 77672128,
        "sha256": "a8f54122e00d4a10ffce9074414c050d525610f6fb2907e3366187747980dcf1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6651ea5229127047fb6a1ee0397d89ec3fb201995a655290c4c61de7f2c98806"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.flatpak",
        "size": 55630472,
        "sha256": "c6c03cf7e7ef2065c7190c631b365738b10b8e182d83dde8945e463d08329261"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6123800c50734f7f2f68ec9f9e98d7649145d7ce8e9e616161a2460e82e7bdb1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "a6e45d694b07b491143c7a9ff36fff8181ae06994487135a286595310847edd8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.oci.sig",
        "size": 392,
        "sha256": "1fd43d52ceb0a7a182ae04e3ec96ca80076afcb848a2e6217fa6b099995c985f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.pkg.tar.zst",
        "size": 59869223,
        "sha256": "cf7b5e296a4f143cac87be794b2104d75928bfbf96338b8a02c7d62bfd370761"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7622f8cd041076f326f7125ad003a622f45e6358b8c5742214fab589786127f8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.rpm",
        "size": 77174599,
        "sha256": "f7f70164d477ff4becf6205602e356a7ad1a5d9436608d7978d93680c3d461e4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "08138cd40496a99d96be7b901f82802f0a1675a91a246eb840719b3c31559dda"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-macos-aarch64-nightly.zip",
        "size": 55975788,
        "sha256": "8b59ffb956f9b86612317868d045dea300feaf950421d8fe11104d53deeae895"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-macos-x86_64-nightly.zip",
        "size": 58248921,
        "sha256": "df4057da6e3f0ea5302f8c73f93ce4760c3a9542ba392990549c3cdf6db078f6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261224.51482822321.1.g7d7a8dc8af37-windows-x86_64-nightly.zip",
        "size": 57568679,
        "sha256": "bc30ed1670bd9da889805184f8f35d517ac8da5f86a7291672ff85220adf3265"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "68e470a8ddb053ad4e7a7af5bff7655780593625d89699ff42d3c975688ca31c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "27ab4b0b1609e9d8fe3838ab6180b334f9ac0fdbd2d7be4628085be97a7c9b2f"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261223.51288253927.1.ga211239a4af6",
    "version": "0.1.0-nightly.20261223.51288253927.1.ga211239a4af6",
    "publishedAt": "2026-12-23T11:30:24Z",
    "reconciledAt": "2026-12-24T06:19:57.466Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17353,
        "sha256": "17c8bf97576265bf0590a7e357dfe511bd4fb7c282f1a3afde74b04662024f1b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "abc60f647a4492651539d5797a0eb89edc4dd1780a7519a808045621aa657f91"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-aarch64.pkg",
        "size": 74353371,
        "sha256": "8f984b0b35fb047b5e8261223bc38ea255d866c38d411ab97d9429a8938ed89a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d61d2596f6cd810c7d32615ff40dd858b462c05bd3b409e4084b6baad718093e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-aarch64.tar.gz",
        "size": 101740941,
        "sha256": "1e36a590acfaaff39b423c7cbe8433ab54e002b13eafeca8d6fe47ae5db4372a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a8f320c30b261046562da3b1caec37f76840a6bf1a1e853916adda3c614c3004"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-x86_64.pkg",
        "size": 76602020,
        "sha256": "fa49c9a4dcc3d01962dad21dfb769b35f07a05f76c8d1df9774dbb89fc712d05"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f1ef911bd610cf9185129bb656da90574b47aa6a37e20dd36eb9dae066899436"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-x86_64.tar.gz",
        "size": 104847369,
        "sha256": "7bd7d6f1297e6369fe243e202fc324b8c1dd7acfbdd0c1f7129194faecf0a2dc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9b6b3825fcf88fac76977ebd528b4965dd7ede371103db9b0c483c5f645c5765"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.AppImage",
        "size": 143968776,
        "sha256": "78c917c8877464aca5e72a1a7c3da9a43659c6209a12ae4d0c1f6b22a29f6b7d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4550ffe7314036a8a391429b3f7fcba0927dc4afeb00b83eb7794e9427b4e758"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.AppImage.zsync",
        "size": 246387,
        "sha256": "0e2ab41bed4221dc47c1392c56d1e3371e72fdb6567a404a6679413198804031"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9a538bb930c75a1604a2d2f6cc9ecda91fbf9dff373b5d0c9beed5bb54ff8634"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.deb",
        "size": 158949948,
        "sha256": "c4ee21fd36f7aef065d0ef09ca799f793b1131bc0f1f11cf452436a3beaab459"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a4066bfd1373f3a76bbd17808adaef5b9f8a33218393edfe2aa7e28e38c56c0d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.flatpak",
        "size": 101748808,
        "sha256": "7b5d5842aef5ab7b5ef1a52ea60fc9758eb11191eaf51c73eccfe5a90334f1e4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2403ee27f113611604bbd51f4a67b7891086459c14013ea27b051e0d576c1221"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "cbf2614f67e1e4c5550a584813e7f526388274a1bff5f635fc505ebfc62c4684"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "f0bf6be394a7fadef3346825308b422e557baf760b98e2c05ac0da6e63d6e1d4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.pkg.tar.zst",
        "size": 114514426,
        "sha256": "eeef1accc49a458de73b619783a26fb7af458b01f35393b4ba51b31019cbcc85"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "774ac4445d35cf4dba5ccf4c6d8d8a2684d59ec7f6e7c92ce9a8ff14491625f9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.rpm",
        "size": 157608157,
        "sha256": "a8ef1e277d3806150d638d254f1f1e0a040332d4e86c10ecff448c6fe7774df3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b3750e02a9c08b790fb738a1d3cb0e5e627e2f96d781bf201477de0f0a9993a3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64-nightly.tar.gz",
        "size": 102569093,
        "sha256": "84a53a924ba1356a38fd6b2faac95e460bc2086ecae79357d57ec48fe517a58f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f8a0f8e511c5134564f2f46a015a2a53fc1949b6ba8b05e0dd6d42c5a21169a4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.AppImage",
        "size": 151185912,
        "sha256": "00b8a64092a1c90290b3f01802a8797ee0aac9f86544773fa38da4840b7ee4b9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "309a56e477e166d8d119c62cd2b9ee594b9bce26cf2e518281da53c3a27114ee"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.AppImage.zsync",
        "size": 258719,
        "sha256": "3fa58d4ed31bc4925b7c2b73a5e2a23aa2a19cfdb2f552bb81e1dae66282c6bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "48d3f7b23e20f0af6246495033777042685bb578a334c2e308d11be0ec6c0c1f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.deb",
        "size": 164717612,
        "sha256": "c15685e852514b1f48fa23c1d9906b1eb511e7ce367fb673a45ba6f037b0e9c2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6cdd100cd0b952caf21afa2e8de02a1248ec22fdad89770c73f43d246b3f96bd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.flatpak",
        "size": 110333272,
        "sha256": "04e7717e0e2de8c78955be8e78f0e264bcd9128ad44b47670d877e4439bc1508"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2fd9c187a540dc6a840a818500becb3f5dfe5d318ac6102da92bbc5eb02e063f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "45d239c01e3ff67706edddeffa82b6f0fcf1314cd2216984584002b794309243"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "55e32b9d61fcfea4c408e647242c32cdc08767723cccc90820124014963c51bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.pkg.tar.zst",
        "size": 119826258,
        "sha256": "9a612baf461c5f7a9b2f927d1672db19999259ba99540b3c0dabc8bbf8d36d5b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a4e0ed5440d8e75330c464fa09bd65800eb7a3b0a91414d54a1fefd4524d43fd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.rpm",
        "size": 163696508,
        "sha256": "44d80e56e09bfe22aaebc0eadda4b8f5dfd1fb997f0ef1cef75988494b257bcd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "af3ff4f36b2d119b8e9792456bb91a0c7e17153413725b1eff5dc4ff32917a5f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-macos-aarch64-nightly.zip",
        "size": 93029142,
        "sha256": "28f0f96f1ec7225ff9f744b77953372a2ffacc73924f60f74cd010f4d85fdd4e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-macos-x86_64-nightly.zip",
        "size": 98587602,
        "sha256": "0c4f5f3401381a24577a67219d44a4c0c6d48a632765aec7841d323f8b6ac5a7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261223.51288253927.1.ga211239a4af6-windows-x86_64-nightly.zip",
        "size": 94467683,
        "sha256": "a4527008e834bd1b653bb923ab19ebf13ff4c474d266ccbcce02d7ac1da9469b"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261224.51482852615.1.gf1c517b70640",
    "version": "0.1.1-nightly.20261224.51482852615.1.gf1c517b70640",
    "publishedAt": "2026-12-24T03:51:39Z",
    "reconciledAt": "2026-12-24T06:19:58.003Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-aarch64.pkg",
        "size": 46432158,
        "sha256": "ba7c4e521d28d85b39352717bce896cf79c9b174c3775769e41be2681cffda92"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "27a323c81185d303237acda2e30a1c32e4032ecf43f4479400a71c10acfeeb32"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-aarch64.tar.gz",
        "size": 62156473,
        "sha256": "b80cb0b2a7499515e158d6dd302b8b5d16ce7ffca597b5084ecfb693729a5cfc"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e4b09fb3a6c14b12a027b9d52d3521e3a91a4fdd289a3050e9ae7af16461cc54"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-x86_64.pkg",
        "size": 47423325,
        "sha256": "83a06b85479a966df69bbff27d64c297b2bbc52ade31f4b592e4c951bf0a2c9c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "db6c96415ff24f79c5924ecaeb00830f4a7f8bb82d182c32dc04ef9f99663709"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-x86_64.tar.gz",
        "size": 63627334,
        "sha256": "73423ab545e42305ab9a464a4b9321a6a2d4d1e65165fafeb8d23c5f026ae161"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "39287399033a3e6d079fa8338f859701da3ba84b23d0ac1aeb94cc047de03b79"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.AppImage",
        "size": 55495176,
        "sha256": "5134aa9e64aede32d53d35ae982bf002304cb52c02108783123d9c2588743056"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5c18e6e01307d2aee68731e922ac2127afa72714f5e6c86f3f7f0ad43cb4f6de"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.AppImage.zsync",
        "size": 190023,
        "sha256": "88940492f1ccdbf70f6694469e4131c909dac28a2f2e736b08d77695f88e640c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "aed7a06b4d3f6a6257d420ebec1f5c4c11e07d7b71b669283c612a2ae6862110"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.deb",
        "size": 60758686,
        "sha256": "32bf34aee0a7558b9c4b0fce2142ed179e52e4fae0a3d47221cd936d63679faa"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "de5133cafb6dcf897a54b147ab0d4172def4d483695185251d859071a1bab3e9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.flatpak",
        "size": 38618472,
        "sha256": "c31e8f4b2c5dd17705e0ff665beef84f3a6fcb4afd69a079dda5369a2a00e6b2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b1a345e29cf37d122bb3a7c5188f96c4ed37c33ce28eb85dff85b23ba51c951c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a4680988914b63407610b01a21a2d9d80f1afd1150263ec275cc3afbade6fda2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "c1a1a9f34971840dfc664eee2cc9ed4a9509361f1d4c40038ebd4c041534f621"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.pkg.tar.zst",
        "size": 43951881,
        "sha256": "c3900a3820b68d0f6906e87cb573bcf732e8e5d15337553b988bbc4224f61506"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "caa4c27789dd037e349708efd7d7a245c7dfb04d74d1a60cac3735c727d9fcef"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.rpm",
        "size": 60191842,
        "sha256": "1374f60d4192eb471015798ed63a302131b53ad353d353c3ad1acd3ad121d938"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8dbbd1f22c845e325733ce7b051bd32cb8b8709ff6c3b1cf7ffe79c3a2339a3d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64-nightly.tar.gz",
        "size": 58805305,
        "sha256": "1c4126e0aebae2aa188187abf7fbe2951b2fbe995d0e82c10540f5df0d010c6e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "53b2fd009a226f297aeb23ced3b78d8e671f8acfaa58da3d7e31e262cd846b7c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.AppImage",
        "size": 57600504,
        "sha256": "af5db03103a2798bb7442cec71c0e15f10464947e646cd97a777fdcc5630953a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "dadceac5a4fa57b185040be40a9bf6aa0cfe41b9d6c5d9b2f86136d8058dafad"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.AppImage.zsync",
        "size": 197217,
        "sha256": "f10007e418f111a6dc03124be0d14a17d1eb55583e9fbe345370f448db6802ad"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "298ab4accc145716025c0aa1563109eeda131184cdf904644a05d526c7e541f5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.deb",
        "size": 62425304,
        "sha256": "4b55264fc6a988fe229a1f9b52f6037f2ca7d61df70a5a1a9ed65fab99c2e60e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6311fc78962c5738d59b544b9ff57418c9f8fa38ccc2536a3a25872c863fac37"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.flatpak",
        "size": 41524736,
        "sha256": "2911618b80d06add381a509e579f7d649388d60ddf0824c1a93db878e14dc3d3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d2da7bf330d4b8fa536762347839ec4673840fc9387e6d1fe4375ee3e46b8e49"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "9efa71017bcb3c563928df3bb7cf0704c6b75517debe2ac96f07657441f5135e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "7d13c04894cc305f60a412a4b0a49aebf2dbad05524b793e29683305ae6b802f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.pkg.tar.zst",
        "size": 44780999,
        "sha256": "6337ca149c2defb1c9efbdb206b2cc889a8beafac676b1dbb80190a03809dcf3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "33fcf9b05e2c6f151d659f61896369ebdee8bad9e3c410b3210d7a89a3439be0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.rpm",
        "size": 62005536,
        "sha256": "cc0e9ace63dda77b556022f2e1952f24bd4d7410a8ec6607bb206e637bdcf679"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6ca5523640527c31040c47c82ef10d4bc09502f525c2081431bafba0a8b57c51"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-macos-aarch64-nightly.zip",
        "size": 53583716,
        "sha256": "a540c400b602ca1dbeaf9324ffc06f532393fe6ec5e2978ac3215b94a57b0d62"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-macos-x86_64-nightly.zip",
        "size": 56748281,
        "sha256": "cadb0824ac3eea8272b88a6cc934e143eadfd4a911b45ab8652d7f9dca95e223"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261224.51482852615.1.gf1c517b70640-windows-x86_64-nightly.zip",
        "size": 55069948,
        "sha256": "9327aebdf438454ead3babb628d53d4c44f6342b5f84e64c7a05fe4ee74085b4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "92458219d0c952fbf5fdf5ab4f297cb439cfcaffcc431497e4b3805caa424af3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "87bec4c29980132d0450069f9c0fed4a813574e292148c08749929162f741565"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "version": "0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "publishedAt": "2026-12-24T00:30:51Z",
    "reconciledAt": "2026-12-24T06:19:58.317Z",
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
