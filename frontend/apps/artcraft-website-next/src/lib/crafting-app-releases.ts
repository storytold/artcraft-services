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
  "0.21.3",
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
  deckcraft: craftRelease("0.21.0"),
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
  photocraft: { tag: "v0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa", version: "0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.27.0-nightly.20261226.51996635963.1.g3b552152b099", version: "0.27.0-nightly.20261226.51996635963.1.g3b552152b099", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd", version: "0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b", version: "0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", version: "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261228.52219119362.1.gb2af70654a77", version: "0.27.0-nightly.20261228.52219119362.1.gb2af70654a77", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f", version: "0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", version: "0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", version: "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb", version: "0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261227.52072337923.1.gb7252ea96902", version: "0.22.0-nightly.20261227.52072337923.1.gb7252ea96902", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261228.52199333586.1.g4a677dae1687", version: "0.21.0-nightly.20261228.52199333586.1.g4a677dae1687", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", version: "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261228.52217949342.1.ge406936802d1", version: "0.20.0-nightly.20261228.52217949342.1.ge406936802d1", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261227.52075660328.1.gfa670de076be", version: "0.7.0-nightly.20261227.52075660328.1.gfa670de076be", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7", version: "0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36", version: "0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261227.52085732063.1.g3821c193d22e", version: "0.1.0-nightly.20261227.52085732063.1.g3821c193d22e", flatpak: true, appImage: true },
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
    "tag": "v0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa",
    "version": "0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa",
    "publishedAt": "2026-12-25T08:56:57Z",
    "reconciledAt": "2026-12-28T08:17:21.001Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17220,
        "sha256": "3b454ff841f6d2db2759999d0783771cc9f3d061c59f849cedafd274a0862207"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-aarch64.pkg",
        "size": 130556517,
        "sha256": "e939d2da7547177206f64510b27e812ae24d0ab82e160de1944f9dc97867c3a0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "bedaff106f7d8c5d52e9773988b2596878547c6ad258eb04216bb7f872aab6d5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-aarch64.tar.gz",
        "size": 178892770,
        "sha256": "2ef99fca8ce6324662631e7b216c0aa7339f58bfe972fc0c58bae0c0986a0c37"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "68d26172cf47747f0b4f7053689263232a850d047d4e08f97c7fbda54caa5e9a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-x86_64.pkg",
        "size": 135166831,
        "sha256": "e6adaab1153f5c151bc8e914a0673ae71754b03dea69a8e227dc6b4928d3724e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b7183d3e3056322ea0d5e340f8a6d4042812d2260d1586a5ccbb26f29746af96"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-x86_64.tar.gz",
        "size": 185065667,
        "sha256": "24dffa8d9cfc28e8ae1a4501c0c2d72e91b0df38edfed2639df6a8291e1f4dee"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "da37ad98e5e5788e1f4f38aeebc667a5cfc2ec3c28a7fcd3263e21ebb6a1b40b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.AppImage",
        "size": 220146184,
        "sha256": "83938ab97a671d4fedb90ac79aecd0552390fff307286051dfd0f03029282bb7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f94dcb6c5196d34b662a90cf93d9152fb046fcc39d6fdf130f55ed65440c373e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.AppImage.zsync",
        "size": 376571,
        "sha256": "a268a1233dee53c3c386d2e3eb783b2e0d2f809456b61706c2882c10acbd8401"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5321c8b141a7bab4df998e2643de3d02ef04652856b94ec1c8ee81d0f69be308"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.deb",
        "size": 243575938,
        "sha256": "4c5f0b88f5357ebfa4e2aec6e0428e52588522df1afa0db5cb4e9ab05b256c0b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9aead45f72b008875df9ad5d881b7a6ad6a85c18d97bf60e43b923423aa509f8"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.flatpak",
        "size": 157416136,
        "sha256": "f9ac371697ee78990399b95505b9112e88009648cbc4e5e2cd5da1cc231c8320"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "78a4ca26fb92b5dabf398bb1819432e1edbad1cb4945fef9b514b955bca28951"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b46383733081832d10468d017992a763e05d5fda48a5c6a296e6879f179da833"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "7eacd42c229805d9520fb684bd02f576042c1960b18c0de4ce6a9b051fd9d64b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.pkg.tar.zst",
        "size": 176039698,
        "sha256": "c0d804e1cb8ab3285f1ff2e09dfca98e97e775a3ccd08a8142bcc957747653dc"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f741d6d678d9b63d54c258f14a2740ad07774a5a1239d58868aad5eca1f84bc7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.rpm",
        "size": 241282214,
        "sha256": "9adc36baae59b7a23e020d73bf655ccd8fba07deb5278d099ae476c9aee0cfb5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9e328aaf75345705ca4bc24ebee79fe286183f8b7c64133bc1ded8c8a69282a7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64-nightly.tar.gz",
        "size": 170306682,
        "sha256": "8c4dc3dc19f88a67c4eab8846e016b03a49b1da9ae094e7f518b7dd263771b7f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e96907fb0a5507031f9993acfcddc1201e6367e34f44d2dd47c286ad74d285ad"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.AppImage",
        "size": 227535352,
        "sha256": "5cc5d5875e08e58aa2d6059aad2f49b44dd69ad3605646edd3562e15c4baf46e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7a7dad43c32bb9fa40f238f646d8c04f773315b28607a59434c8d31528a19c68"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.AppImage.zsync",
        "size": 389197,
        "sha256": "840a0c1e0d306c007388af5ced7df71413289560cb63039e2171165127003ac0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "22837a905926d44334a364d0e496dfd0d0275955af2f9d1f065ee96f92e545b2"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.deb",
        "size": 249265262,
        "sha256": "6eff4e21d251a331593643722ef358ef50830da02b2b0b0eccecc6bd112c5129"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3d4bd9d64ad08af3e7e52bc10c5822b0ad4c8b0477a8089556f8b7a5d07c8a71"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.flatpak",
        "size": 168398704,
        "sha256": "4359780e0bdd5d636c28dec1ff32dae495ae04dcc2df681382a444a71aa653c7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "dde9b5885ba85d744613639abc6d7dc0a4dc7422549ccb08d0f8ada776b83da1"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "58aaa2988bc811e45442b5387253bd4da57337289f5e079d7fe4f38a3a324740"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "3913a9232a714964e8990ca6e3adbf757c075889b08dc69fc6b025dc30825aea"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.pkg.tar.zst",
        "size": 180755200,
        "sha256": "b7467703844ba136bfebc8f8aee89cb2db1d612a917920a718b7f7ed98f9512b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e1ec992dcfd2acc459bf54cf0635c2f57f4c38848a251d98c59f5bd01e615d7b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.rpm",
        "size": 247525467,
        "sha256": "f5a77929daf2b370cc739469f15e3a3600679ff041b1e4f07c24392215b7d307"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "02d3b4261d0ac35330df1aaf510989d5bd992c3ef93da625ae3f245ae5455c78"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-macos-aarch64-nightly.zip",
        "size": 155467531,
        "sha256": "7cd23daeef3106defc4144d1156c39fd3c666260b95fa6a2a535b64e63e6abbc"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-macos-x86_64-nightly.zip",
        "size": 167568758,
        "sha256": "a3dccac148f5f64dc8d7006ec3449e57c2282e9bc5d2755adaa3d484c7133747"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa-windows-x86_64-nightly.zip",
        "size": 166728510,
        "sha256": "8edab85aef12eb0b9aa567aa627b45bc5ef95b982b5c914e96c740df646e1586"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "c8de91e3b9bd227bd4fa0c353ec634f4f503e98fc0a4f275ead018e7d2f5f11c"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.27.0-nightly.20261226.51996635963.1.g3b552152b099",
    "version": "0.27.0-nightly.20261226.51996635963.1.g3b552152b099",
    "publishedAt": "2026-12-26T23:19:13Z",
    "reconciledAt": "2026-12-28T08:17:22.198Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17339,
        "sha256": "702a298c56d8fba10bed63856fc927d958206ca1b06c85e9cd4ffb5d7018151e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "ce72f5945176a023b6ef9e638cbf6c8f70ddc24a309c328c487b33990bbcb808"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.pkg",
        "size": 139295263,
        "sha256": "f304f2dfd49bc51751a645bbefa523a408d41a4611b5012243726e949f63d748"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e730701fc4ef81145302591d96762b871a0f2cf00aed6bbf9fe3eec5b8e01d4d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.tar.gz",
        "size": 195924448,
        "sha256": "2eb6a6cd6e7b4c02bf216e64d07b131bad213bf11084a89d2658d4a65ecf4189"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "99347298aa8d64c90d56febabeae4a53fbeeb02227e1f81a58fe076dd0c5494c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.pkg",
        "size": 146959455,
        "sha256": "eb0f204de498c75e6f02040c5f9144423c11c3ad77cd37b266d498f28c22ba07"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "9fbcf3209bad3b999237556edd8c8b69e49df3d6f32f20097c88fe0277791d71"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.tar.gz",
        "size": 207064829,
        "sha256": "93f3521e50f046d724abf85f80520040d04196ae22b02bec55b6e097f0de2238"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7aa6a3cf4badd64e3272ec76a8879e8a23cf336da8baf831eef5483bace7e52f"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage",
        "size": 305740296,
        "sha256": "45854a4ce4547077524b7661d17473a4d13c9940dfea37a3de0706b68986d360"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d80cf85fc5889cc1ac3a3f45f077b7ddfb9b9e292c7daab25e27b80df628dd29"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.zsync",
        "size": 522852,
        "sha256": "2c7699f46ef790a006f9f7602c27692e78c0a766419ddb2a8b07f3a794fd6f23"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "71ac9ce2067eee82d65effd1d9c35a235483357139768af474556604a2573589"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.deb",
        "size": 344138320,
        "sha256": "5fd14564dda88380dbcc950cb2845082534aa55dce50b60b8f27d4df65b67091"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "79e61a3d345ab90bea21c4e51fea0e13d82b6dd34faecfc9000c545ab3a23c28"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.flatpak",
        "size": 208315400,
        "sha256": "d71126a1266945d5ae132e21dcf5b0235aa875a90adeaab3d950a5bda16326b8"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2c84d1d6ed5c906a1668159a98ccd043df7abe5ea62603eb0e3e8aa7f31f4c38"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "93c9a025bff72cd52d09169003a9fb5ef067602f34629299d1511c975d8f4d82"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "6cec9fce9f7060fbee39e46dd139d1d59fc6a59fb95d612450a5595f31af0ad7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.pkg.tar.zst",
        "size": 235612373,
        "sha256": "fbe313ff169e2988761f7f640b855a3cc265a5bd22ec1d8f84bcd815c99e6317"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "21a0ad87f8c6747e4bf6ccca413f9f986232d50b0e212529ec21f9b544c5d5ed"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.rpm",
        "size": 340818027,
        "sha256": "e796d68d6a49198314c2dfd39952bb205fc778cbeb9394486e00721bf66f916b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "af977af6b65902b4c841fc6fe69b190703b12cbc564cfab3e4dcae7f84a73875"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64-nightly.tar.gz",
        "size": 221741844,
        "sha256": "01cc7cf53d7c7703fa9993090afecac35e35cd7977092ae805c2530d838dab8b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c72c4b0bc3aabe03c1f601c9737be9a8958f862f25f825beb6cbc81340b26658"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage",
        "size": 322308600,
        "sha256": "f14d4d38c589caad1fee96333731685cf06160593a54a64056a0771fe24bff9c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "97deb91dc3dfcbb3d18a18b4ae71bc95ab2cf28d65fde6610d10a1ec0e77784e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.zsync",
        "size": 551165,
        "sha256": "c97a968ed9d3c9b035ca7382852d37b188f37d53f62525a9b3df89207ff0dcc1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ea10a14ae915874b465c38d29d81f871125e0d21de6dcfafbab9e14692a39a0e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.deb",
        "size": 356670216,
        "sha256": "9ad54dfbdcaeea9e8e3de1180269331dc631b85c3db87394ceb3e784ed52f191"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3ee197718962038ae4e7830396f271d26f3410da8437dc8d8485b3f266b88d2e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.flatpak",
        "size": 229161400,
        "sha256": "7bb579e55693e5a60fcf400887411b1e8f08c4ea5897fd697a4a33e2f6f32e01"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ff5c8c81f1d8e6b5a1633a3e3d1add5c40643b2582994ec0dfee3a509efb6d21"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d361f7f368b7b23aeb9a4ec17808c815aae7f8fdb4d74247769c564c7c41c60d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "3a98a26cad7ea8f84559e1da2f79f14d45c19a68cdda88b80cdb65e89ffeefe7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.pkg.tar.zst",
        "size": 247396488,
        "sha256": "0974c9e5fcbb37c67c27677bd7759d36b951dfbab64d8f9a5cd5f329d7548d24"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "74159ec1681e13466b1ebe25fa750a5187b047db2765882eb3169df8dead4552"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.rpm",
        "size": 354298045,
        "sha256": "73a993675a92387c225c8f49be54917cb878ef346a2f130e87b0954691e68253"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0b92677d130dabeff398e7ff115d180f388055f7c6aee8c4c2ba5de2810b39d7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-macos-aarch64-nightly.zip",
        "size": 220408809,
        "sha256": "4c3035ef9c96a0804157cb30b77f7b92c00585584a0c36cd93443cb2e19ab09e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-macos-x86_64-nightly.zip",
        "size": 238184088,
        "sha256": "99864017a7937b03d9711d54479b9a7dd3c9b639be191ad12c4b70452815b6e5"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-windows-x86_64-nightly.zip",
        "size": 222426057,
        "sha256": "96cc9505a14a3cc1aae8856ae0fd8e4dc75733ffb8266beb9a76fedac9987ccf"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd",
    "version": "0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd",
    "publishedAt": "2026-12-28T05:18:18Z",
    "reconciledAt": "2026-12-28T08:17:23.650Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.pkg",
        "size": 81971073,
        "sha256": "80920a363701d9d963bdcfb74e196ed503472e97f22fd7a44e2cc50fe7e42ab2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cd1ea0f1df79160140c6ee92aeeeead6b4334957f415717d6792ab4f888a9204"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.tar.gz",
        "size": 110612346,
        "sha256": "bf9444ccad0763e6acc60284280515dce52b4588febb53fb745e0069c806f6c0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e7d9046fc950ad51cac607eaffb460a6c8cd8e4173c4c3669ae04994d69a038e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.pkg",
        "size": 83187698,
        "sha256": "39aa3c5c60b705d0992c632a6c050166b548b3920fd3d89327e0bc908e51ed77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "36f95be56076fc2bb538eb6c15ac7f706cf7d237188802dec238e1707a417df0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.tar.gz",
        "size": 112404434,
        "sha256": "044903da8d5a135d37d1507ac6f0378c2d4ba16c4b13ecfca3ee39c2d566aac3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4ffc619da96b75cfd0ad952291e1615fe3cce15e4bc92cb762928eee24c8f3c8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage",
        "size": 145439240,
        "sha256": "af90f033a131830ad8d1a828c6239cdd78d73405e3e87e22679e97971da44e3a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9b711ed4318fe9b6e3fddacf06c39ce9455a1216c9968f4fc81528099d4da942"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.zsync",
        "size": 248896,
        "sha256": "c336c18d158524cd5dab5209b61582484c9d56342901522f5ee0fc4eab71d1d5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7cd9ef9b268827615cecd93848021d6e172522c7a2a7f3b90b38da4c797ce9d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.deb",
        "size": 159909524,
        "sha256": "afe7dd0a9ff45d581fd1a4e57a24d5857dfbc44f3f6b832bcb9968587946a0d8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9304fe3b294da559f57ba1e87d81b074471f14f082746d22a0a03d4c673ffc9a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.flatpak",
        "size": 104963240,
        "sha256": "fe4bdad3a1fa3bc0851a54c9efcf99519f55e3935d6f32ce8fd60a1c4729e42c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9f89c2f8be4d40fe5d7a2b75673e851502ba0bf83cae31d31e2201e5a9e78651"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b360bdf0baafe5a6bfa13862b464420f91db5dc924e8570b65260c151bbd85f4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "7a8dbefe3cc5effb9b2f258ade5e1cdb309cfac8891b272212f1a8118796f2d0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.pkg.tar.zst",
        "size": 118490273,
        "sha256": "ad43eb89de673e37d66977152371a9e1cfa106b287fb5b1dd52fdfd7a46afaff"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "afd335c52245e7bdeed37d5e1b5a9587e036b371dc28a94c7303c7317f53134d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.rpm",
        "size": 158474987,
        "sha256": "f4e124bb4bb7c2b7c8e022df852bf5358e4a133faf169aa83c3d9ad7e5f57a3e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ce6d23d27c4bf599b88df6fe62559e81ae304a52d5afab5b6ef0a36ced851be0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64-nightly.tar.gz",
        "size": 105914964,
        "sha256": "b726be86d670d7f30acb42b02aff8163483f87d3c3158b8e2a064063822dcd70"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8a2f3b0a168cb0d2589cb352e965822a888d08d91adcdb2e82f7fd0dc94628ec"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage",
        "size": 150903288,
        "sha256": "8561bf3b6b4067cfc574a7e65eedfe66d06bdbe6a1f79de0738ba85eb344d447"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "03c7a43a55fe31765681d29414cacc450536e28c86366b81842444d66054b8d1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.zsync",
        "size": 258232,
        "sha256": "24bbb0584ad9e2f14af6a0ade457bf1227a63ef63d0f66ea758cc750b518ed4f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "31dc7d2e1bf9fb089551996ab269e8487c8ff75a4bb8bb90d3d8177b86a9352e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.deb",
        "size": 163956656,
        "sha256": "ec6d6064bc7693073c6a2200d989374d0bb7ba523f0d0ce50a3257d42dc99579"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "687869ff38e13669b22d40400b5d110c4a431cb69c8c4018b8b12d701c06785c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.flatpak",
        "size": 112054736,
        "sha256": "bf19f88678d44001f98a317ef928e40571904bed55780130feb0e19b2c0e18b8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "39eb6c3a8294d664934e814819c5d796c798634be7224c78679dbbce5c046f30"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "bf2e11c4e3d7537ed8e8117d45a18a5ed9413f146b6eff2406f827f0e0020885"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "dca21be40ea74207698ae3f33286e56ee68d573dc85c071707a30915f07cb3fc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.pkg.tar.zst",
        "size": 121849164,
        "sha256": "953b030f9a8a9b48907944cab223e10b929caeded06434d257631c2970f76d9b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "24491f10aec25467c6c9492d8bdffd344f36d64ba8c355c56d847a9e07e3af48"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.rpm",
        "size": 162851754,
        "sha256": "d7753e74d5954f6146bab432a28d1aeaf735ff793f375e15ae34aa6fcdadaea4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f06a7c4c95136805a2acf6c794238f557e98a319a774e0bfed8087addbe06520"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-macos-aarch64-nightly.zip",
        "size": 97892462,
        "sha256": "692da88327e6b349597a9e1885816e84a1ee88cdb3f07b7507d782852a94fcdc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-macos-x86_64-nightly.zip",
        "size": 103412895,
        "sha256": "00eb8b2d65b2f132ce29e84a1f9046be478f74c98ec44d6a6aaa79c23f636478"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-windows-x86_64-nightly.zip",
        "size": 100767319,
        "sha256": "6a0bad75e56bb3f15a9df2fba72d7d0dc86bb43ac89ae440003bf078e5e5e916"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17098,
        "sha256": "26e3326ef982bf2c55edb6fac31a6d3fd2043f08596dc70e697e4eb91eccccbb"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3f01c6c251e91cd7b39af0d8898454f88889a93d7865a8a3461251808fae0d02"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b",
    "version": "0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b",
    "publishedAt": "2026-12-27T06:16:46Z",
    "reconciledAt": "2026-12-28T08:17:24.969Z",
    "assets": [
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-aarch64.pkg",
        "size": 185193893,
        "sha256": "3554fbacc23db042c42e669246d1bb636b9ce2ccd475c8908a9971191db5d350"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "49577063da3b35a2d16cd3aba42698826ebf3c90f404943d7bc06e6224e604ed"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-aarch64.tar.gz",
        "size": 260384884,
        "sha256": "f7cc5b50fb8cf601e0009f2065ad18942fd66185424741b2ceff547d6326d3f3"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "84ceff09c34741b6a3466c495534279f1ddfb3ac85559e2051423012876c6089"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-x86_64.pkg",
        "size": 182674958,
        "sha256": "5dee19a9720e6192a5b16411c587282110d51df011891eeb7941da16a22e46b9"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0ae6549086f8a73607ec5ed395da768d73acd814bceb1dbcd9bd16c0f0b6ab00"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-x86_64.tar.gz",
        "size": 257769331,
        "sha256": "aafe92c7e863134f3ea0492218afcd5293101be2befc02880be40784854d17cb"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8aac4df3b8153b3f65ef959900268717956615f9c962caac38502e7f19289240"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.AppImage",
        "size": 155720200,
        "sha256": "e15938c6b30814a8bcebf8fff8b0264a571324cd6eaacfd8550fd96a94a87c01"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f3587b9aa2a09e7ec77d5d8b9dd5cfd5b92c380f4bb4318fdf2dd6156645ad0a"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.AppImage.zsync",
        "size": 266468,
        "sha256": "3df97d7d19d905fa5c2d06a096bc76a6bbc3df41083022c93d164b49b57d6943"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb8a0787a805e9835add7aaf58f2db566ac503226ad80cca15741e4e084f4f7e"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.deb",
        "size": 171944516,
        "sha256": "132f41f5f7b58f2493a923dbb72a15487408fa29e5d6d801341200964a29dacd"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2b86a1e18c972a865c28fb7631aecf8d35b37362bca3c7fed0bf4d9a944454e6"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.flatpak",
        "size": 110859536,
        "sha256": "e1e9287cc8b208e87eaf71555a2bb77fab9d780e6ff08cf617b2f8c26ae95e5d"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "bc57840e428caeaaa93f534844e75b6add133d08db3eb27d4fea47de2db19f18"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7d4493ebe951d502f80afabac8029a32651460ab2890a187dcd8da5307b0772d"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "84e5a71b916025c4188796475152db309c9d6e3e5a7832616747ad480a8281d4"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.pkg.tar.zst",
        "size": 124671220,
        "sha256": "0cee5609bd148306b770d1a9f9f85e3f0eab5c424a14eb6a52832dba49093156"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1b27eaa180866e57b304616aac49da503981fb20c21133d78edba90b3d9ddd03"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.rpm",
        "size": 170605800,
        "sha256": "a965d0a0e24561b32be1a2392b3245acc125e32a2d90c858682caab07c4111ef"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "35a09d1a3a859179cee01bc59cb65befcf4e4e0f856546126b8b7d3505f07161"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64-nightly.tar.gz",
        "size": 95300298,
        "sha256": "386cf18a4bd12969ae7e457d27a1bedb2dd1f4058e4b155b1d9cc2532aa019a5"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0d3e2cda8c7e88e1bbb6be47652bded247eb3b143fad2c4738d4c5812a126197"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.AppImage",
        "size": 164456952,
        "sha256": "2b1ae2703e73302e9cbfd7ca3b99b915c1f22581e23fbaa9ba4702d48ba1df73"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "567ff740b44b48615e14f59e346ef6f0d0818dd4daf3594bcaf8b172a7cad636"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.AppImage.zsync",
        "size": 281397,
        "sha256": "a9e58dc9363104df898468fd94da6db33902c369a0010ad86b8e168257f9ce07"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4559d2ce03e80467479434a40e43fb5b34f49ffcb359e9d02181af38e136d5ea"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.deb",
        "size": 179364308,
        "sha256": "8689a6cf05653e7c9b706620573594cb8852125b545e6bfe36d47fd5242ba019"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "126c50abfd0899dd7e618598807f7233d308acc465ba7482b3d611d50692e85f"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.flatpak",
        "size": 120321656,
        "sha256": "f418a0583e0b99eccee1d2dbe5e68b0b663b8b20f884aa9e40b972f7039693ae"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8764b0da68cf082f9d7f7cf4b1661c72f4a0582fe7dd03be2e90568853ba7a6c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1809d3da9c42e2a6773098c72c9ef76376f46627f902d240b6cb5669374fb876"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "1833d54125fa4b555561d1a8bad2eb2784b7d01b7d81983c75254a2e9abac9e9"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.pkg.tar.zst",
        "size": 130850781,
        "sha256": "83aa9f35eafc6c8be603e1191d3f498e3e501a78a1112710e1e5173741a48e30"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "11553b8d45d623be60cd7bd1eedb3f648746b2831611f6db101f057c66c64b5d"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.rpm",
        "size": 178315877,
        "sha256": "cfd5f97304b35b0c7706c38468a63c92ded2e034152403958b8c42bd86191ba3"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8560b3156662cec7edb400a68c127b39c28c18edf2b2a947bba591739d613f25"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-macos-aarch64-nightly.zip",
        "size": 89902063,
        "sha256": "5f79c558b5bca94ac484a2c0ebec66b02d348c7419e77da5eca2e6f60a9b222c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-macos-x86_64-nightly.zip",
        "size": 94054708,
        "sha256": "24fd29625f33b834a4cecdf194fa613bf2a4ab74850bf79e8ecde8053a797048"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b-windows-x86_64-nightly.zip",
        "size": 87272013,
        "sha256": "bb03d7a50a07665a8dec1488eaa84bcbfd54f280365c4db291923fcd69436a93"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17216,
        "sha256": "38a8c3b55afc69e09253718309ef820ad82fe82273d8455ef27a2ec5885aa484"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "11ed2aaf7c38cda623ba502d68fb2c09b677aa5f1c5ce9c5adb0d7960aa1a2c0"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "version": "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "publishedAt": "2026-12-25T10:06:03Z",
    "reconciledAt": "2026-12-28T08:17:26.523Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "6e668fb3fa677eed241c33efec5d49831783928a97176efe852e40689841f2d5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.pkg",
        "size": 81417919,
        "sha256": "318e92227b2670e025165a9f25efd69beb6f0dd3fb9dd4931d514e25d8545d5b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7cca61187abe63ce6669a6ee23a345f70d3884c5e39af29e07d8eb3639c02015"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.tar.gz",
        "size": 117469569,
        "sha256": "7e15590e9df8331f6f2811014be8df820833e54643a25739f7a751ab9b32d837"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f33f1d0692ad356bdfa1ea352402afc2cb7b98abeb92a6ed991c36d148179738"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.pkg",
        "size": 83022916,
        "sha256": "73be0cf3eb076790685e02b0993c635f8ab6c46fb4c16d1cc1d7ba89aa4cdf8a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "83ac5842fdc99cfdf941fdcf59c918d6e56eb9a76ff619def0e2d2325844023d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.tar.gz",
        "size": 119219535,
        "sha256": "62c3b81a36cd806df6e7a9a7ce50b10bf9c615535d429c34d5ecb4778d3d0652"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "eb6c0deb9269d0d82602f34903e8deffb12cecdea899e1c81b1d0ac90ecf9de1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage",
        "size": 156400136,
        "sha256": "4e75a541af08c92e1095610d5f83838bc38118530f88f886a41d27e775b275bf"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d055efa777aee97c7c17d376232b39ecdc3451d5c4bf09c4edf2dbd7989a34db"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.zsync",
        "size": 267626,
        "sha256": "344b25aad9ea918e154f9f5bbfc4598cfc1ce3ae8b0faa3e1820ad3abc4c2a2a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8e84cebf20bbb5441f6892db0f8706ee68631a69cb38def685142c2d72cefd83"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.deb",
        "size": 172234774,
        "sha256": "fb45cbc3dec645c4fc631216ecc747d6efaaeb64ddaef598d53feeecb88e8a56"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ca5e78b7f9293f50f6bda4795a906a432f5859e8a9dc9b37311aa241e40ae771"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.flatpak",
        "size": 112847704,
        "sha256": "7d17ee5b785902941aa70913de00df70bdf8a71518232077ad969472aa0059cb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "00d79a7036b56a00d1781e0621fe389b9b1a655a9caeb5a8cb76153503c1c9ec"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "651efd8dc51b4bbd653d4af87e041ee99decc01d2451c7695bf6ac81423db728"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "0a4c3d26b364f3c2d799bed7cd1354322ff68469947962e0efeed1236b6a8944"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.pkg.tar.zst",
        "size": 123841436,
        "sha256": "bc47e2a8b405d10238d40d8c5a23875d2834c2cb210e0e792dcb5d6cfc76a31d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c9d6f9f7aa151702c77a55443651efdbafbfe0d1fa2267b9fa4c55f6559c9499"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.rpm",
        "size": 170987051,
        "sha256": "058198a9d214c8fbd81c56656c59d7da71ea5c6bafcd7b24dadd46276a5edb0d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5ac88f388929df9ca84df8e4c99276c7fe64533eb0fa0b1a726c319d71df9198"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64-nightly.tar.gz",
        "size": 114238745,
        "sha256": "b544183da15f4881d34fdcdefb9f377f4f8684bfc1afcde86634208a6786c080"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c62e6741915f0cc8c7ff75253246f996bc6b15288faf3b86d01b2af5cbfe6112"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage",
        "size": 162355704,
        "sha256": "d937a8ef8a3bbd1a07325d3c3306781d3752d9ba33c644e9b877ebd2af5b45bd"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d6217b06741f1c286283d9a21092ad80b74be142346f0459190e9ccaa5f6df9f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.zsync",
        "size": 277802,
        "sha256": "81bd824f14a24b4925bca913659e4158de45e170714984a7b799f8abbe437985"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c48479068d7a65e3a7341e3a60b2a27114657257ff5f04957ae67daedefa7284"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.deb",
        "size": 176430632,
        "sha256": "ad90d66fd9f44bd38c7edfcbceb9074e64efe56e576e68e2ae8bbbbe6b069d7a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4b893c27c86eb1e381157dd3122af30e8463595dfbf2f5fe7d7bb6435564ba0e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.flatpak",
        "size": 120974712,
        "sha256": "05659469cc721fc30b4f74197a3d82dab6e51c6f79f97383efe82f597ba4cf17"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fe18a47ddf0d16d41c65b82c4427ce0f942ee05803525be18b67b140452427b4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4bbf8855bd58265880a2583d627b7abb3282f73fa08094f46349f60281e09935"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "5a559de4a4149781829a09bf0e6480f919f7003eda83d8614a53090720ffd15d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.pkg.tar.zst",
        "size": 128088779,
        "sha256": "64f6542f0314c3872404f9fefdb14b070edc8a674da8c0ef1655caa3b7f89b67"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "6947bafcb1d8dfeedc9672df66dd1e84e73590ef8f89b79320bfe0a7630790be"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.rpm",
        "size": 175485661,
        "sha256": "a9d7d8d783ff09d879e7b2f3f7aae58b83f28b6ed4c9e8615a27a331bafa0a9a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a156b48d170d25e7adc53d9459ff4cda3f4e0bcab3eccb05c062224074f7957c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-macos-aarch64-nightly.zip",
        "size": 106469689,
        "sha256": "315282fa853628b4720980be4e8a2f8da592c9da147bb29a5d9e18747a0725c2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-macos-x86_64-nightly.zip",
        "size": 112093819,
        "sha256": "ea6dbd77c72edd7825806d712ff06e18a1e39c0b30ebb98f92b76de66b924463"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-windows-x86_64-nightly.zip",
        "size": 105233738,
        "sha256": "f066acb08016a0e631af5d98b255d29e7d94b3e61ace9ee7c57e9fbbf1c53fed"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "03ded096f704a4428bef1f62717202d01544ef2806d14fe1e24f631fff8d815a"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261228.52219119362.1.gb2af70654a77",
    "version": "0.27.0-nightly.20261228.52219119362.1.gb2af70654a77",
    "publishedAt": "2026-12-28T05:30:44Z",
    "reconciledAt": "2026-12-28T08:17:28.090Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.pkg",
        "size": 50251852,
        "sha256": "c91d037abef1cc2af349cc19ad54bbca8bf2155fa9e5071f22aa35f49f7e0edf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cef7adea3c3ad4165ffc38d6f9bff754eaf029ddd4387a43cdfda6930a795cec"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.tar.gz",
        "size": 70383649,
        "sha256": "e1003a5dab1520808900d750df1e4aeaff31c202dd52cf9aecfeb1aa4fd9a202"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0e93a30e84eae31167ea122f603d1f237122d869357d3f92aca9f19512438eee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.pkg",
        "size": 51276621,
        "sha256": "3d1dff4d81742c310e66d36fd7e3c94cf598c0df905574059659dd3c9fa64e5f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0ab92f85a9015c79960922a05b28c6fbc9a3b25ed62b44350f3434b6fc2da03e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.tar.gz",
        "size": 72010790,
        "sha256": "f9c46044485bd97b3eb00c3c45e0894740409b76ef40ff8701dafe6a3de38b1a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5ee08ff4a9fdc2e3fb26feae461aaf288468e3e0bb61d48d4b61ba1353195092"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage",
        "size": 103983624,
        "sha256": "32832fdbb5d019411e2c226ab6d4aa59e345113dcf6c46040f9935d2373789c8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "68efe463c7e89cdde974fc7a858c835501d22ac32e0a706d909033d71334729a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.zsync",
        "size": 178053,
        "sha256": "e0d7964c5fea0866d7f75d2e319b22c05e35af7a32615a679b13338a00331f4f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d1d5726a4ea70b62c088d8f69b8828cd85bc080bf12d0cade856312e7e337e2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.deb",
        "size": 118352924,
        "sha256": "bcfabd4944745de6a703bc9f5141261bdf41fd10e42276523329442c8e716716"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2a4f7c1ec1c486c07cd5c774b112582d6540d5845e8f9659153d4d74715e5279"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.flatpak",
        "size": 68918104,
        "sha256": "643b42fb394847e311f239bc9e9a19b72bb8063ea4869a3bf53511be8a2dbaab"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e6a0831efe94de5e65729a3bd49404f1bab3f70a70139b085123ade018b4b8dd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "79d5a1360634146462612450a090e9f87e15ed22f7229049c9e39653eac8c6d6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "ba66eff325ee3b299595dc5790a2c2a4610aaee0d8efe01c9472bc2dd8ff6f3d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.pkg.tar.zst",
        "size": 80356980,
        "sha256": "e061fa453bf1f57572a15dc3a6b6b69b1b3aa0f17299fcc5be448305b091a641"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cb07027e7497d69974ab847251d484fe5c9750c0938013df46b90835de916474"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.rpm",
        "size": 117055857,
        "sha256": "79d32eac2801c0dc0853bffa5076a5b02f91572bce6c9198d3248081b72652f4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bd1e58c59dd1a7cae03deb052db8bd8e083f91551fc0cdf2279e87909f1dc032"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64-nightly.tar.gz",
        "size": 65318638,
        "sha256": "037185f65e93c9d239f3e08c271a1150403f759ee86df69f299004b96f493d41"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "36dd8321b9b4d8b1b9967381ac82703c6609ba42c3985241def60c772462050a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage",
        "size": 110225912,
        "sha256": "c82f295bbcbfb221937dbd69e4c75834dd60f10f3dc54982a97496ed8369b9ea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "17f661b6a26a5cf5ca0f439e5184a4485b42a8f4e6741aff1ce755c95b4ceda0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.zsync",
        "size": 188719,
        "sha256": "7c94e20ff702f8e0c832c5513aca4802c302864340271211253b1693311e3abd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0f62484d1d147ac6445d6004e120f149c79cdc7b66eaa106cda93856bed46edf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.deb",
        "size": 122378860,
        "sha256": "f510470eac4c7b6e3a4925198d4130dba0abefdfffa99a552f1d84b91c180b07"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f16e197e75d195c2d853449bfba190dea4666da2ea74638106c3db10441e7619"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.flatpak",
        "size": 77207768,
        "sha256": "f4386fbff479322e572f309c0ac48c79074ce9d1b673b136c5c2c06e75812295"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cf842a29f047838dbb986e2d7f5f043170c69f12b17157e7949d7df3d0fab7ba"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f16ebbd3f2714c30067f87cc7160ddd17dee0290a607c0c27353a6e05ea072ac"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "547204d61b61fd239a2efe8ac8a7e8aa5d12b1eec277a276bf4aeea18c63082e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.pkg.tar.zst",
        "size": 84238001,
        "sha256": "cdd50e4a0d0e3ca7fd1377f068a5681e4a1c9eefd4d66ad3b62f84a225b792a8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "21b81a925461d9cefa2be9e658630a3d8dba1e1fe7afb70ac28dc4d29dc32688"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.rpm",
        "size": 121507548,
        "sha256": "ce0dd6d7c8873f13d930c60a7d9dae97fb980335da076cbb2edc5e12ded6a0e8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ed89734216ed97b40df335a6f8914b8e237f826007800d8dbb4199a56c9597f5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-macos-aarch64-nightly.zip",
        "size": 57643788,
        "sha256": "6dd070d89a37b31013a06ac57f82625abb894e3afe2bed763f186494c80bb52f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-macos-x86_64-nightly.zip",
        "size": 61696921,
        "sha256": "3baba3f894ce599786a666b75362d66baa3012a551a62f4ea343629d2a3abfea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-windows-x86_64-nightly.zip",
        "size": 60714768,
        "sha256": "172fae790b4ca7700b625f4c70858ae4c619c9a5c1c498f02d892f9cc53a2c67"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "84c5c72a02ed541525de7412ee147d0fcab8fed7aaa46dc1a4a5eb1e01341702"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "7fc4124b387dcfa4d8b66366f19fe0b36216c5a3b9a05929e3502333a65d1e16"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f",
    "version": "0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f",
    "publishedAt": "2026-12-28T01:28:45Z",
    "reconciledAt": "2026-12-28T08:17:28.810Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.pkg",
        "size": 21626539,
        "sha256": "f035f6ad1d879d35eb2ad05750556ccde24541d6441215a56c6c8bde57d25c77"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "28bd5f37d3ee37270874395c090ac9d62b525054232941a921b10dfb198dd00c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.tar.gz",
        "size": 29116463,
        "sha256": "fdd87d2b723c247bcd3c249e98a53f7919d50674ccb0b795d8689da4e7263908"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6f424f6bd31622bb6ea7abbd21ce3b784654aee7cfbd71a107642e95cfda3aac"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.pkg",
        "size": 22262403,
        "sha256": "bb5fa8d758bc11ce6021ca6fcfbff7f9e7c319d34db2e5a41afaaa2012ce1734"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cf08c5f150bae35b9cb5d462b0598a2b386395b92ba523d7762869eebba54d04"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.tar.gz",
        "size": 29967817,
        "sha256": "e551a6e7bc2cb21d7cae11d5a48ac6b42830102f25a64436905b4ff7336868e9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "237043750b945c0f8d91973deb0f726f03973fab12927489459b85c06a9d902f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage",
        "size": 35039752,
        "sha256": "3a20d6614cb516f2bf840a365c978f8f46498a6fc438dbc305bb05288cdfd217"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ec85640ccb1a7572359dac3df3b89ffe5cc81e95ac79b1d5d1beae3d841c83d8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.zsync",
        "size": 120105,
        "sha256": "6c58b425ebfe0ef44521507ffcdfd5d1452298c8306b5ef5831abc2f41086db2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f5518f88c44bf8b476635adc4eec930ca0b84f0b2a60766e0d9531791640c035"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.deb",
        "size": 38700216,
        "sha256": "69ae069ea52f287fdc53454d60d67192b00e2d231f4cf86077b5e501753286e0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "72fa932f2e850d7ded63f3d4ca684cb4103bd55234aabea78bdbc746cb1166f0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.flatpak",
        "size": 25091104,
        "sha256": "a53e3384d29da0539a85d88618279d4cab6b4fc10d1ae545c7862397754fccdc"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1e4d1bc104c63526bfe8c0fb5aafd794ba560533a762dd4ef960ec1637669c62"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "497acf2c90369967f0fc1293a432938e603c441d60970ea064eb48aa841cd3f8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1dc005b865ea7e0332d183c272033aaf9ca333fe5047f95df570b5e46d27c951"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.pkg.tar.zst",
        "size": 26053380,
        "sha256": "7a35ac34ec8fc11236f99197ec5c7a4981ca2582c04bfee56444f01944ec2d2a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "493d372226ad3dea6f2278091420b94dac2146b4a795697345bfccb465055e24"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.rpm",
        "size": 38278304,
        "sha256": "ee25a8030d02aa24b3e4b2c8cc40ebeaf87688d5e7bca56c570f36231b2560cf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "49409e8c44b238bde1ec123b867ab8b6d70abc9d1a97a6c0ef9e82f037176ea1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64-nightly.tar.gz",
        "size": 26052161,
        "sha256": "706984aa437bcc9efb9b7569026fa37bf103c1116a6460d47a15eed1a47a1d53"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "83baf24f9f01d2f47bbcd3d2555c826d98d9120fe3408f6c1b0863bfc045008b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage",
        "size": 37558776,
        "sha256": "8f0114d832c13740aed7e1190914201c33bd25779caf231d7a82430a1e64613d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6e4145b2904d6f3d201c649608267d1b966bc4fd26333f98195998ad366c071e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.zsync",
        "size": 128713,
        "sha256": "e015a351105e7b3cc185ff584c89982eb615191bbf03d1a97872fa0621360f41"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d9498a178c716de45a790c0e42508c161249dbe0f1015459d39e20dd7f530a29"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.deb",
        "size": 40554560,
        "sha256": "3d7cf718e50cc28af6da18dd76065f72635a326506c4365f02841de3fe8eabe7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6191e974905609d6691ead74a3d09be95b14f8da67071a51b1d61d0507a64814"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.flatpak",
        "size": 28263360,
        "sha256": "d422b266c50152fc4ef2f98f9569cbbdf6878e49fc057d02a170c84ed9d18453"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3e80dc31c239f82251b9c67670034a1e28d8684dd2fbe4187cf0573b35a9435d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e83e0909facf7f45c68bc26ace711919693c2e0ac717908e2f16b6e2d73d684a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "75d377fcbd36a4a6225c1776975cd516e1ca552a3185fc88ae384900a4271967"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.pkg.tar.zst",
        "size": 30044602,
        "sha256": "ef8d8f0640683c6932bfcd99ac29755be4ebef1ec06e623c31a5ca7766c32362"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "16fa42faf2bcb8c85010bab5aaec9a4abee039e2c39ad5b49195d57b72f1fea4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.rpm",
        "size": 40272846,
        "sha256": "b36368d5f6a270dd87779cbbf2e55e75451819cbd196f03097e6024816dafad2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "065956309d94ac87ef77af5f11dda5e788cff4605052fd9db1afe1a6d3e9afa5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-macos-aarch64-nightly.zip",
        "size": 23637661,
        "sha256": "9a0af1d63ca04143ebca7db5eda29c4b6002d08e1c28434c64d1fd86a13cdd05"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-macos-x86_64-nightly.zip",
        "size": 25568678,
        "sha256": "d22c122f97a187035ce07dc4e0cc1b686622a1f524414e2bf1a0d3f238f7a438"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-windows-x86_64-nightly.zip",
        "size": 25176806,
        "sha256": "42765f33f9c3d5b53d483362095a617f8ed3ad74c963677e6b5f5e17845ce601"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "536c574399b9c881bde8bc83a681ec126e71392d297ef5ac629303752b3fa714"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "761546e2c4ab617dc306ecf54479fd4df7c3962e478765e2d2fc1f95694f2542"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "version": "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "publishedAt": "2026-12-27T03:35:29Z",
    "reconciledAt": "2026-12-28T08:17:30.198Z",
    "assets": [
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.pkg",
        "size": 86148194,
        "sha256": "5e06526dbb1e0d3129f398db2c370749f0c499ac20e8f50e7980aa9c3894d1d1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b2f7cb89c3df1c9115252eaf27b36b113b5ed67952e5ccddfd13117113454a86"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.tar.gz",
        "size": 124056921,
        "sha256": "093a006a4c3f1b52c38ab46af9534c2bdd87c7df3a701ae11d37cc4bf036251e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "37447703957d14098466851f8ec6c8686097bc70ffb56ef497816763c7a9d2c2"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.pkg",
        "size": 87575444,
        "sha256": "950acaacbc401c944a9f716c6b4388c2c5830387240eeae34d2733a235ed021f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cc1364af85f54806a6926c995f84c9ac2b25790299bf5f299dcf59f74654a502"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.tar.gz",
        "size": 124154016,
        "sha256": "55e11e0eddcd31b9df20f0982ae886e2607401c19a329c59529a49ce879464cc"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bb3470dd877f557cdb3570a3736ad7cf3ec4c36280d1f5b3f7c83eb9641604a0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage",
        "size": 176806408,
        "sha256": "4f06f33e82afe15e657522d9745e83a6797f49e380c39ec8d3e0613a31e7d035"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b152f898832b62e44040579dd75b4bb6a2b72b90705fa7cc494819d5317ec097"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.zsync",
        "size": 302506,
        "sha256": "d43eb47bf22e3a28fd0f86492d4d9271f44f294c24f2d0696c75e8bf85670ea7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b6390ed7619f476b368c6463ffbcc2bb3e65f666fb8daca911982a37d7fc1d1b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.deb",
        "size": 195254510,
        "sha256": "817e76c230e043fcc962478b578c1f2c6ecb37421076ef9c91b2a52d310bca1d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3832270c84c356cb0091f2e205cd248fd78d6e98b1bf44ea03ff16fbcbc08918"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.flatpak",
        "size": 115181544,
        "sha256": "d095465b48a853135388ac45365f537d4e686883b1a4d53fd26e0857dd65943e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "92c8f8f96f993f8f6dfcc1c43fae2d88656ad880dc21ea9980f40765acf4ad7e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6977e1f1478d39aaab25945794b267fce663c1737a7d29c632ea363bf73aad3d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "da6fec331b60e63628845c6a63493a7a89a346eacd2dce57505b113486035767"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.pkg.tar.zst",
        "size": 128735306,
        "sha256": "90cb0d58392a0ff965f90ea796a42f13f3fd1adb3e19bd346d7bc88c8517565a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "94f4007bb874064d1add33f18b96507f8befe1f92dc96695eb236fca36229f87"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.rpm",
        "size": 193665348,
        "sha256": "9eb69772a62f61a09b880a25d791c45115f1d721a6c7b03119fee28fad738150"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "eb6212b4b7ed787be672f5563f7aa0ad244a74fc64482ca0a0891542c816e43e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64-nightly.tar.gz",
        "size": 123980235,
        "sha256": "e5600cea6693c283adedb6e52f07f92070920ac26ac77130045557e1836e55a6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d00d397055e270e956765c264328bfe7abb2cda3708bcaa9368d6723bb9d64ca"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage",
        "size": 179747320,
        "sha256": "5db08627c52138ed11627700033933a139e97fcfb2040cfa23e739522e528ce8"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "650125ce9d4b50a156438d6b7f998072093c561c0f259347cd517b4b1dc3dce1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.zsync",
        "size": 307530,
        "sha256": "5aeefedabf5297f98be482cc0c86553cee30628c48da82d656893437f7a01b1d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9a1f05c60563098d6ef1a30a232bd5ceb08cd613e2f8fa6a426252d4ca7ad94a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.deb",
        "size": 196063090,
        "sha256": "ff901dfca63e222b8d37eaecfb668a39d775bfb6d7effa67c9e7c605a41283a4"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "78c1a2e52f2a7aaf38025950a2bb5bb72d6689f31ffc9a8d99db526ce40fe7c5"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.flatpak",
        "size": 123016616,
        "sha256": "eb7538354dde8f0c800026608bb76ef8b511bc9def91ffc453a3ad7fb5f72f47"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "effc803e8b0e7339829b7b291ddd6d92c184c0c0512baa8c02cd8e46338a9a95"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e2c3487d2e7da0b5c7259808ba1fdccce5dc9bd95fc9e64cedc3916830138226"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "2ab68da982902f324124e8ca6e7d5e8534bc1a69345edffdde43d4fa0748b8e6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.pkg.tar.zst",
        "size": 132953265,
        "sha256": "9e3b28d6b58aa4f446a5379f30132246f1645cc91fa5b751588b633c3fecdc65"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cabea8844209d55e90f273c3db11485348fe5231c17ba9bca7eee108d6207029"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.rpm",
        "size": 194807393,
        "sha256": "dc55cd0af79ce874c711a0f41367351b9b86841d97c87df5fea91579630d6435"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "05a88ab9f987f9717eb655baf1e01b262d2c87062da6799da3ec469f33faab1c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-macos-aarch64-nightly.zip",
        "size": 118140650,
        "sha256": "8305b32890a2dd3dfaefeffb55259fe6e0c7dd2f0b52ff6ae9c32506751abd10"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-macos-x86_64-nightly.zip",
        "size": 121533618,
        "sha256": "9dfb99b8e2c0a00437da0b7b149c265aa94e58d6f958ce84bc2a9fa5195b7903"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-windows-x86_64-nightly.zip",
        "size": 113511351,
        "sha256": "ff6a7afe06e6e2e5dc42764cb597564dcde941ad79a921a7d75b63f6e3116b40"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17337,
        "sha256": "690c589e705ba7084651baf45ccd5ea96c9ef0e712be06d7750926f8a8b98984"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "21f7029084bc319b0a95be5046c4fc302334423a2afc30171478319fae9e2921"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287",
    "version": "0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287",
    "publishedAt": "2026-12-28T07:08:09Z",
    "reconciledAt": "2026-12-28T08:17:31.487Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.pkg",
        "size": 67891635,
        "sha256": "d2c74b38f3115ed225777bd64e9ae0a36bbdaa73ae54c82f1187404ec415a914"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8de52baf79f9a9b8fb3de3ff71aac8936731c9fddbcabdd5edfe978ac98402cd"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.tar.gz",
        "size": 91031422,
        "sha256": "80f10eabbf0088574afcccd1d5d2d8255c2b0ff32c072e176fabef233ef3a1c6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5eb07e5c1c34eb286db45328a0eae1b7b1ee3ad8d89a67121f5abd9bee933d3a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.pkg",
        "size": 69626828,
        "sha256": "84febe0d7baf2222d876f03c31d3a6a52e824148eca143ac3e89d6c8268965c7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "81a0c58981bf11da6b7f436c71eb2422027abeda121081ec6474a8649bf16375"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.tar.gz",
        "size": 93481103,
        "sha256": "be77b4dfe624cda3ecd02ed57457936d58d1f735b84bce81f26fb35525665724"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "65432c869bb639ec13dade84402f54860a07e2996c08fc53c742e939df3bcb2a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage",
        "size": 133212680,
        "sha256": "00a2c648e46249a68a1f1003c3ea1746373ab9cfeb5edd98b34df3ecbf2ef3bc"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "edd08e9863be6be49001bf166bcb0ccfcb06b2fd46ff719f8e4a5d07360028dd"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.zsync",
        "size": 227999,
        "sha256": "c82333b939d879c927504266f0b90bc504e30ce19fc3aeb47f30247c957f364c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ef096899d3ecedb297aab8185ccc482f1420fe5a086652013dec6087af879d03"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.deb",
        "size": 147268656,
        "sha256": "60ec796d6d241d0ce5585e5ce9da2895fa825c2ac4b8ab496a70f673be85c724"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "63735be3696c711b229b43a139f92037df678cab1657f8a1656bd321297bf091"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.flatpak",
        "size": 55493888,
        "sha256": "d58e6e7cb0401adf5f28e2ae8f8b49bbb0bf7261a81c594a6dacc7bb7f04093a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "08c245af73c495396d94aed67e78604f2a59a84d229a80b52541a6fb3ba23be6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "04a02b59eee987141f4c9f520d037d7e1e39e0c24dbf58c61fb472bf4c03e647"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "8debc2bfece0a6c68bf4b9125ea95afe5a1ae79d7ae3be218742326f50f3abf2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.pkg.tar.zst",
        "size": 107260141,
        "sha256": "8e6031c91ec7d2154c3fab8d287134239ec5f12bb312afc7ff29353b3f3a0459"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f8fcd4508379aaa749ac8ec0cc5287e1fa50d2de9a37421e5ea7da8665424448"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.rpm",
        "size": 146128877,
        "sha256": "db1466eab68d386e3720f040194770c2a23407ad271d313f71f77bb4db87394d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ea6a972b949ac606e8ea23dc777efaadf2831ebc5bc3d3899d5ff72d2930fe0c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64-nightly.tar.gz",
        "size": 92024758,
        "sha256": "40418b9d60fdf8d9368cd00dbe61ce362815eac2ab8c9b8394d44d5d631b01eb"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3513be45382dd890be43dd7e3ec4431cfe56e6a3e3cd484b667ac12a94b10302"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage",
        "size": 139880952,
        "sha256": "6991241f4c63c181ddb72e6672e04e4201f12a8f7670073c2460324d8811bdd9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ece3047c4fb7a1db7d8ebeb69525d0818f3ddc0a4e24b6fe16cf462a01b1ebd8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.zsync",
        "size": 239393,
        "sha256": "8e76dbd920d231705d20d2280a2edae79248304e18eaea47617934b3c1914e02"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4ab7b1e6ba85df3da6f74a4b0cac007671b65eb7c5aecb99d3fa31dba4cf1095"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.deb",
        "size": 152519522,
        "sha256": "b07423e9657d6393339294b00663df6fdc9affa0e0dc5a8cbac7b514f236642f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "db21d334a15a583d4c683f2969450e318eead717f3886b3c56601a797f13a413"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.flatpak",
        "size": 60303912,
        "sha256": "d017fd376cebbf4fdb7e404d1f1a132333c18b84ebf9c1f1f76dca148d0c4463"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "dc9db3b0adac4cb69d8abffda5799a942d8a7b6344838fbdb4dbea80d19e9643"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "44723106c1dc7f0d70627aa7fd63a0f3749d4dbc3af3046fbc668ad757255fa4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "b10963af945a6ee58e07eca6913feba2cc5a274d986903e87141ae0fb374943a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.pkg.tar.zst",
        "size": 112062788,
        "sha256": "796071195016aeadcdab871dcf5b793c74dbc149578e1ea8e24c415f37f52a86"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "73227abc61f75794ded250756ad0f95d202cb878e1c1684d75600f4c5adee786"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.rpm",
        "size": 151665554,
        "sha256": "7ca6693068f58fe01422aa1cff2de07587378a41c00e7930f6a7cde4b5c53d82"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cd9de0b95666728803362e2ab8d721de08e2c7a4bec2e6d022deba7960e35dec"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-macos-aarch64-nightly.zip",
        "size": 84769590,
        "sha256": "a81564170a0ea036959fb0d2e51788164ff783b338ed52c4bb07897a9b85ffc4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-macos-x86_64-nightly.zip",
        "size": 89249424,
        "sha256": "cda290994850cd3119970c61af6b1623b97dd24f1b2667abd4a0f6d37e334a0b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-windows-x86_64-nightly.zip",
        "size": 85837059,
        "sha256": "7510e2b59855f950dd962ef1dd8ea7b954e0db104176590491a1787fec538172"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "8c207818681ed20c73f3655a9b016892427d8066fb94371894e58aadf1d3fa61"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "b83a7b171b2476a6322aca08d12d1bd5c7580fb5afd6f731a4b9388ca37464f8"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "version": "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "publishedAt": "2026-12-25T08:12:00Z",
    "reconciledAt": "2026-12-28T08:17:32.223Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "a2e30de7eb7e3a90366f540a3b14efe26cb7971ea7818fe0d8185bc5e59334a0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "26bc802d3114bed676349cf50ca68a694c8ebc382ac8d096085a07079cbacaa2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.pkg",
        "size": 49107850,
        "sha256": "c554ab8bb001a874ff2ec7a94a7e43968dd57737428df5856ada4fac07d40518"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5108b9c9950c13866e9ec7b10ca39acf8b660569d70df23afc693de6ef08a7b2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.tar.gz",
        "size": 70074683,
        "sha256": "7a5ce83e662a84e2541794ee164c1f056c418e2bb7675854eceb09b41309f57f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "764a94bc3706af9aa3c95da2f8d53de432f0f163c2b17a90a6b6ff55daf199c8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.pkg",
        "size": 49841533,
        "sha256": "20d488c4be78565e2ece2c28415efbc8dfd34863d2151533e448e9f1b6bed0fc"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "39f8195c65e43c5bb4fb35ac8060345de2086609316b94005f46079a509db95e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.tar.gz",
        "size": 71343298,
        "sha256": "3f8e6a7979f398cf71305576d05dd79c4839e03341712163b7ae0aca530116eb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "0b7294680d6a7c1fe06893e0659bca592e6bd6fa4a73b210ca7439825abe66b6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage",
        "size": 54565384,
        "sha256": "fa81d1fe674f4849ed03b18e2c453ce4fecd7bfd9ed648f2439dc4c889df1d50"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7db131b9de2b84a48a9af00f7d14a2eb708c09b83ea440721dd961d5366f9421"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.zsync",
        "size": 186851,
        "sha256": "767f352317d709fd34e3ee16346422d430ca3fab2cf2dc67e72d5cadba28c723"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44526bdf7a24baccff0360ec4a1844f8727c635c30eac744e6db539fe26461bc"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.deb",
        "size": 61439676,
        "sha256": "7370e3b2036d73b2ad206d70ff46b95478b8fd2994a7abdaa787b4344214c1d3"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b8ecd554ad57c0d4bbb5d4b4aa3c3de06781e8b77bb8d24a92c9c5497070713e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.flatpak",
        "size": 34864840,
        "sha256": "94323e9183f3ae64866372d02524a837b739f54b5cb80b0da912ec182b86ca19"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dc7ef2f67acd0f4123071e9c0cfabb00ca2ff96b52e08c1e15a07190c8a8a68d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "872dc1507c527793476cd69100e5e93a56665a6eaa20a3f1d3def34901a09a38"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "f344440b1c7859f8dfe8b4213f6211a7d2e0d88febd42c636f6891845a1b3026"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.pkg.tar.zst",
        "size": 40512212,
        "sha256": "3998e74056db14ed0a0752eb7fb114df62ddc2422e152a5dfedc73c17093a85c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c092a5ae1301df0f53498d27127f133575855490b74becbb577074b10bff5fe4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.rpm",
        "size": 60822885,
        "sha256": "02107ba0bd75626140961017191f2695384ba7e20e89e2f1d922555c7319dcfa"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2d54dee2782772520676d7abddbf883952ed30fd17f698f64f4ff5a0956ca0a2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64-nightly.tar.gz",
        "size": 65635864,
        "sha256": "af1f93fa1f32f4c0e2e638ca664f1776abbf4c0bed8f29eb33118e3ea3ee8987"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "53e36c7dabfee8a162d6096d155db2fb722306547fe0fdf6f4538bfbb5d1085e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage",
        "size": 57059832,
        "sha256": "84540d7f88e6a63de8b9013ab9892b2bdd08e3e47b285e68082e5f8fa543526c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7e7c2bc997d5f5cce7dacb535ff6f2c0fe62cb8c2284dd2091f7f59aded6eb14"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.zsync",
        "size": 195375,
        "sha256": "c60eb0f05d48015329c9555f0068cd599aadde16b5a99b8f2d897b8955206af8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b4e4b024fb70fbb2117fcfef351c612fcdc27917df4f389b12233b0ed675c1c0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.deb",
        "size": 63374186,
        "sha256": "1c23c7a51500b5da076bf8740fcdec9b3d0b664e24692b49b5b6a2c808c2a899"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "39aa1fec551aff8e91362ea79e0c05ba3883e1b7d3a41933923add09a372fbf6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.flatpak",
        "size": 38608088,
        "sha256": "d4d6af993663de8b322cfa58116260cbd5eb2a72175151ea3619f2d89d7d1001"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "91f924c56d66381bfccd65bb522dbc636840a00e3224c6415a995d557cd4c15e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "01b0237e24df904a634cdc0e85930af954c5796d776ee2e5645590e1effb7cea"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "da79438e90d593f7e765f32edb2bb59c01dbfdcc6f66b2ab63ffc071f7bd3fb9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.pkg.tar.zst",
        "size": 42198743,
        "sha256": "24e757a3a751f3b2045b3ce84b4cc2d422489c9b66ddcf7e179ffddd30111555"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "955068adb9b94ad0212dfb0a681341e02461dfa5381ee9abb8ad0ec78c93b22a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.rpm",
        "size": 62953725,
        "sha256": "72c9bdb45c9d0d36f83006396bc13b0f36d0ba2cac66ea214ca995e830b89604"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fb81ada11092436aecd8d93cd162326aa23bab746257af0c62fe2990755edd12"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-macos-aarch64-nightly.zip",
        "size": 58567624,
        "sha256": "0286ec483e55e6cadd4f797c307ecdc4c710ddd90ccb8c2052060ea8a7601c83"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-macos-x86_64-nightly.zip",
        "size": 63429267,
        "sha256": "008afdab22d4386010149751e56bfee5edbc7cda4c6b4795dfa823b8cf3b2053"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-windows-x86_64-nightly.zip",
        "size": 63167329,
        "sha256": "c15b37f04a20b7d0dd37a17c5f31b86069d6f5650a1dc51bfa1cdfd894d9c197"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb",
    "version": "0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb",
    "publishedAt": "2026-12-28T06:07:22Z",
    "reconciledAt": "2026-12-28T08:17:32.912Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.pkg",
        "size": 73950499,
        "sha256": "b67d948da3b0e703a417fb80489ca9ed75f4fb29b17a9265c9700c5b635e1306"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "dd42f965eb2364bc5496db988d9b10df85af1740bf765e90e7c0da53d5f9fb57"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.tar.gz",
        "size": 90036678,
        "sha256": "62965323686fb14c71629e7f7dcd87703d06cd4d51074aed26786252c45ca2d2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "425ca1649401f328bd0643b5bc8e01303a11fa392a2c88d68dec33b5f2346f37"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.pkg",
        "size": 74879338,
        "sha256": "92026b3c509b5ad42ace743683394833b430235cf13bfc4acd45f03ccd6fe4ea"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b82a7fac7d28016af343c02e8dd1acbbde6e984943609efb7b1aa8a9f32e2456"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.tar.gz",
        "size": 91539876,
        "sha256": "bde73e92e635ab300537545417b99a0ca1a9f37df0c358c848fd37054bc1c090"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ebc35420a85c1bc4b47a17511540860b95e07027ca8304e3d5334e7d7c4bb594"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage",
        "size": 124312072,
        "sha256": "92ed758f49aff11bd8afcae43c567ada47bc481453e1557b99f48b081fa0c46d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "774b6253b6d57362103238cf5704fc17a9f01dc750b4216786955308484c082d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.zsync",
        "size": 212796,
        "sha256": "749dc0ebe3faddb23c772ecb1df23d58d81344e67c3f34f2c33797d9b6fe0c46"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c10775b9224802a32fec8cfe5fef7d5637cb8bbe5544a9b21f34be52f83b6326"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.deb",
        "size": 131247402,
        "sha256": "f329fa06e7129fa2fbf33b2385faf5bb9e403ffa234f490829c7593d10cbba74"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22241c9f4eb0f5f8f8cd456136f0941e8dbefdea1129aba96a7ea021b368f4ea"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.flatpak",
        "size": 105236472,
        "sha256": "a58a6f3191a419f65ebfd55c83ceb827f18e2fae4d7f39844c69189f22520e73"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2655b238aa48c8ea2b22ab3a5f5f1cfabb5634263ad835a0eef6cc6f4aa181e2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "00dfb156609680cc116e9b4b826bb5ecf424eca6651bb54e84e2f2913c4a7681"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "025c51edd56e4bada53e46a01992e6ae2054e64b2975f4f3d316e9b4385172cd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.pkg.tar.zst",
        "size": 111676571,
        "sha256": "c91b028d73ee9505a901c60811db1b79d4acdb4240740a366a108e88af3f43f3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1bc8e481556784d7af15bd6cb947f2e8c329b440e28983ba5d2cffb395b7f7e5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.rpm",
        "size": 130556818,
        "sha256": "72d9c031e48f5bd59cff884d78a59de9d4c2c23008f22c9d5002a7bf65bcb09e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "659cf9d2afda37ece839a31ff985a7a602903e40da2a9404404263fdb3dc8f81"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64-nightly.tar.gz",
        "size": 85797117,
        "sha256": "a2047a69d7d7034f7678238e6f47defa683763a984d3f669ea5043a35c79fb6c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "97a19f4b2e916de0df37f49cb697444fcc83fec4d17b58bc5d1a3616bedae71e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage",
        "size": 128031224,
        "sha256": "8dbfcbe2695ae0f949b804b43a32ad57a9a595a063ea542e21da61525d30d0bd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "06dbc0e4b5c8a674bcf8fee910c4dba729a7b081c25acc6fb23ee26445b28baf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.zsync",
        "size": 219150,
        "sha256": "ea3dfd5a76dc68ace87c5b329bad794b8f072697a2dcb5d6082b269b7ed721b0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b23ca1d508b6d7a6e41bfec2a4c6b2ed5e459caa91dd79c31e6929eaf8b34b74"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.deb",
        "size": 134217832,
        "sha256": "2c09672f3135935467128e80820e424691db9b8130106298c17dc0992e42814c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "93fae221aff5682588513b00b3d7097786f382bc8a201576d35299ed5432aef1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.flatpak",
        "size": 110135312,
        "sha256": "33abf0dd6031b67f1f6d52e4eafe3595450017c91e7d97cd1f908afeec7e068b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "69f494ee11c513e27eb138a3c5fa1e6c7bab602186395edbffeb855040ab4917"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3c1b4e6921b4fc0000a2a72fe4381b3bbe97268aa59b1a62e9d7d92d23bdedbc"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "79994a6cc135a2bd8e5ff667a991e2f96d5a16b6e42238d05059240ca12239da"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.pkg.tar.zst",
        "size": 114216082,
        "sha256": "525ea2c4cca188fe52f51086b22d24327ad94d4520beba21d98326d4355701db"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ef66f97df1116309ae5ffc23f83be10ad87ca27080a18f89aa56187c4476a0a1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.rpm",
        "size": 133740691,
        "sha256": "d442baeca822559fb8c789ee8221c4ce44f4c486eae469401a2620138c38e90b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b623d98f4644897ed27275d800e7cda861eda371d1426e803180c31d62bf4f2a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-macos-aarch64-nightly.zip",
        "size": 80976330,
        "sha256": "8ce2eefa6e2bebbb8770fb426c7ef90151753529806635c439a7918d79940f03"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-macos-x86_64-nightly.zip",
        "size": 84562725,
        "sha256": "e08cf2c3da239600377185407817c521a161a6a236493fed8e90b24887438346"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-windows-x86_64-nightly.zip",
        "size": 82889167,
        "sha256": "0279665c597b95c2595ed71257c7eb224449a9a0472087fda7f5b82e15f316ef"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "4d7189ab940434e3fb01d9a993a59b34a59438524d5a87b535236dbb00fadec5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6500,
        "sha256": "b6857d570b4f99704bfc90a5c1994cb820dff4097b1b07788003a00565851c2c"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261227.52072337923.1.gb7252ea96902",
    "version": "0.22.0-nightly.20261227.52072337923.1.gb7252ea96902",
    "publishedAt": "2026-12-27T08:47:30Z",
    "reconciledAt": "2026-12-28T08:17:34.624Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "71fef951562be73fcc883b16867eef170d46101dbefb28407b28d9a7c1194dd3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "d6680655e9e7030493a4126a40afd8e62233078173806cb16cbac5c62f8ea870"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-aarch64.pkg",
        "size": 90903812,
        "sha256": "46af20408a3d8b112af5951ca46a97f1976bc9bbb3b7e8ec8a682b835ed3d3f3"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e33473c3e87ffb95ecccf303894a297aaef23bd4ae839c8d11d8c4484defcfb8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-aarch64.tar.gz",
        "size": 129382873,
        "sha256": "41daefaba8202365689cfe6d1cc52f7d1ddf88063535004eecf256c48e1982cb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "41e8842507fa246794524ad3100116409497d6dbfed36373ed9b42044310f34c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-x86_64.pkg",
        "size": 92050672,
        "sha256": "2c6b55e63abf78424d5fabd75edbff73ee0e604095d77ec82d77bd72907e0ea0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e6ad2ed4fa446d831d5ba0d7d0105eb5f70a9864035d059fd2c50ebe21925b3a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-x86_64.tar.gz",
        "size": 130860142,
        "sha256": "653899c526c3cb43e2346e82d7efffb13c82ae5e45788b57dc091eb50b4f3b75"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "37aacea18eb12679a5482273458333cf1f032e40bdda493e5f2d64d86352b706"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.AppImage",
        "size": 166394376,
        "sha256": "8e129ad7e7af8245f3893f149775ce235b02ab8f2533a1f85eb700d8da9c9b29"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "369168bff5dbd4a503cc4b339f0ad131b93c3e705ff6b2f4ce9aa1335407da54"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.AppImage.zsync",
        "size": 284708,
        "sha256": "16a2d431a36db6118a828e4a9c94ab7e2482f3ca60396853b37d6647e24ed8d6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1e556a764cbeea9b87d4f8495ca2f427df03088a00eac7872a05a44a5443cb9f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.deb",
        "size": 184441530,
        "sha256": "73f1f970ba3503125958d97664aff273f9460560c98c4e746b39d6f68cc17c50"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b3c843d770e2959143e935931029f492009589dbcc1c9ca99d3cac3a2a71c69c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.flatpak",
        "size": 110730016,
        "sha256": "f31c2e37850e096241f0e9647759d23a4f27487fac7f3d16571cad00268880df"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "50641fb349d7ff2a9c2c00a6818b8c7608c40011ec7832e6050b06fcd00ccd12"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "4e694acc4860a802424c3049a91ff683a1e3693be3103e209c555b0926c32168"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "78356be14baf9524e2069ac25d593864c5f36b7facffb2e92880c4016cf12ba6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.pkg.tar.zst",
        "size": 123274006,
        "sha256": "fe527111cbcc5d3cd938e2b95c0cd2d69547d955f51dc2159fdc28076b25b879"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d9bdfeaf635d7090ba4fdb90e2430585e5318a687b559589f9b312c4aecf14b1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.rpm",
        "size": 183028103,
        "sha256": "4de8e7c168d11e7cc0ee9336e144532d763b0c1374ed1c9eae35662f5f5f8a8c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "76786b54eb40728de3cf8ef67073dff83878eacecf7947572ac8855a67c1cb59"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64-nightly.tar.gz",
        "size": 131087205,
        "sha256": "4e01a5434489252cb863b516c7b0be86b4f744b887ab062229a6ca5794c171f5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fde4d945f1355a8c9ed539e9e16304cda53184968b032c902a637fc9d938061a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.AppImage",
        "size": 172222968,
        "sha256": "46113ab0ed9aefd387c4869dc6d93040cd5b713ad583eb2a59fcf4c2a40f9e45"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b981a9968d42e0bd30e7464106e63a3e050a1f0718b08db5acf5ad0313da9edb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.AppImage.zsync",
        "size": 294667,
        "sha256": "a0df3e37eb5ecf419f00afe5b3f58db044a07b554d57af626ee871780069af47"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4b6298ffc7bf1cf15591c856b0ba35bb31b0ae4fccdfb0f5a3ab51ac0942a868"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.deb",
        "size": 188706976,
        "sha256": "4289988c4391bd623169552e01bc1ba21db697899c4ba771899766e7d31bdb75"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "bd6fc64722e867994c87fccbb846fc50f6d72581ccfb2b9268dd4090dd99b593"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.flatpak",
        "size": 117947680,
        "sha256": "d89aa849d1b290bda389ee6f0c46559b6f2dafa0d47f09a3929c50bbc2e85850"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e6bee89e3c3e1fb68bd0b2e9eff8ea8672ff559bfc567e574fb71bed554eeb3e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3fdba0f78ecce29a25d89fa4b949f0fa8e778e431aae62b85ac1e9d5dc3ae522"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "82e7f7697e6824481ae559e929d3371831da723933f7f7bb927fc62b99e6e00d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.pkg.tar.zst",
        "size": 127129816,
        "sha256": "dba73b3e99059ed2eff1b451df203aca72605e826b41005fbf9ee0fd6149d98c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "25dda6099a2f5ea55c2c76c3557e342ffaa27bd1d43e46ee081f6ad347956be5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.rpm",
        "size": 187624450,
        "sha256": "738a4c04e24ec1981800a1e563668fc446fda2f084efe1adf10a3923f3806ce1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a041a3cb977d083675383083fb7609c7f278b2d341e251d3f601752ba833bb55"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-macos-aarch64-nightly.zip",
        "size": 121092474,
        "sha256": "59f6b5c0528aa72ad712a0544bae30bd5c4f798f7be18a07705d18ce851004e5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-macos-x86_64-nightly.zip",
        "size": 126561183,
        "sha256": "c6ff1e4a79fa681db5764b0b5e8c4e8ec722488844a846fa3193726a8e445965"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261227.52072337923.1.gb7252ea96902-windows-x86_64-nightly.zip",
        "size": 118829491,
        "sha256": "ed95830de5ee1a7a7eca9aa339bc7d5f81798acafdf83c433aa0722ffa1c91d5"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "version": "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "publishedAt": "2026-12-28T06:57:26Z",
    "reconciledAt": "2026-12-28T08:17:35.955Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "6ecd24b7d840c6f3d9729aea7c241ebfefbb453ba2591931a2787734a303435f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "3b4238b027564de94a5e5d916e055a6cb770c15e953fd00dbcfcb4803c01fe45"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.pkg",
        "size": 30926195,
        "sha256": "8748d8a4c7b8bbea5b8ff76ab0f4f927f0c3708bb41af49ab840c6aaad4b19ac"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "326de129b72aaa571f08f0a44ae5e09a5888ead212692dad870c04011bc4b31a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.tar.gz",
        "size": 43554712,
        "sha256": "d003affd4607941fae7675a95f11adc7620103401b0ef0dbf128fc313f8c9b01"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1ef49daa2d4b557d01bcfbd8169536c46376c24d310b8f846390fcc99f5312bc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.pkg",
        "size": 31534007,
        "sha256": "ab35c64fdc40ae4a56989797be0192de3e94568edf7089def0a49489bd82013c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "19b4153defaa0961ece1a54a255546a6dc29eed84b37953d56fcdf4bde7449fe"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.tar.gz",
        "size": 44394692,
        "sha256": "8091a326d91192d710778c8b4b852f1201dcf4d456088c536e369a0fe33c2b8b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bb08656b1be7650b259e26f484cd1c2c27ca1a7868875aaf9feec6d9e3ef19b9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage",
        "size": 43575816,
        "sha256": "79ac6a4d8c19b63c79b06b932fda40d76cb42ccdfacad54ece77c63ca9885e18"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "aeaacbf8321108e21f542de141594ea3a1477c4bad3d86a092e2e647c236d6f7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.zsync",
        "size": 149287,
        "sha256": "6c7dfd3fcca876df8060fb95ea041f347f849b49fa9db4d3d5f07cef203eb7ef"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3a466dcb045edaa15b5e9e3798d42c90fd27d01a296ffd001323c6fa2b6d88d5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.deb",
        "size": 49356092,
        "sha256": "62db7e1881093550dd91c4da343423afa3d02a9fd57add1529dc5d99cd32fbd3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4e407b742958a3520f53863cff21793a1caf1f0416d7160addc244217fba3b1e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.flatpak",
        "size": 28112464,
        "sha256": "f7e361a883e799f15a97bb8daf04a9f2b07f24bca50cd165b72f6997665c594e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dd7bd6e561c8d18b365750b5854e8e42ac836613342067a415f6588f07fab2ad"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "48b899815cb348af88c988a2cdde9719cc6db9972d8cfcb4b907fb5a18c4bb52"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "1897ccf58da970646018a5be5e3e48f714349fa0f0d9b0e2eab39f1ed7835762"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.pkg.tar.zst",
        "size": 32190095,
        "sha256": "95b91a78eb85d5f186b0154a5eb60a00a742f883ac9d453aaea2efa47b6b37c4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4942ef7a925bed5ba6d56378ea9f5fdd3dc4094eeb3a2d3d6e229efbfea335e7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.rpm",
        "size": 48807706,
        "sha256": "c59c8a8d4f59bba3efa56041c0d4d3ccff24f9317743a9de9462339fc6ada02d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "64f04bcfdf50bc873bbf15b6db0d8970d5656790ba1a3bf0907d0c840c3267fb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64-nightly.tar.gz",
        "size": 44860675,
        "sha256": "9b64d6c70175c952908a07e96ff4770977aeadea9b317b2e91bf25500a3c3f7c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a1348f45f2ee6bda0e47dd9b5790a0da33c338d4afec1b662bd234d5fca2b5a3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage",
        "size": 46475768,
        "sha256": "b13d2d1e84763af1d6fc7c3ff7f29e6a0b754eceb23fa8ef472d691419ed495d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b595cb864e22d76f3939c6047e1aa1df02435d36c819f025de2935d0a426bd20"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.zsync",
        "size": 159197,
        "sha256": "dbda5647775ecf98d6d97813f1b979140e1e63b9e29146b6ec6ad782ebe0c51c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fe8ce69987a358a01fd6b21417a1cf914038be8fd7dd973fc2dcc04c29d26197"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.deb",
        "size": 51441294,
        "sha256": "a8059fb25e4a557ba6f47a0d7031f4891cad09eb0ff5f0e5830aab183242d148"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e97dc49fbbd7483981032896b6bf2fe2599cbf69696af2a498ce82f12ff18b39"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.flatpak",
        "size": 32016024,
        "sha256": "00d9ffea0ec7d0a952a7583aac1fa936306a8a374afb2c004a9885e55d4d4c7a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5700acc194988be528e32a274c46075c6e24b4709587e18eed51fb4aaf3dcf57"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f6115a5807b5268303affb44215296e46871d825f0b9bedd7f8d35baa112b766"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "badc8e91f770302b82c6cf0b4e30fec3b44d80d0c4b39daa7f84a20d0030cf64"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.pkg.tar.zst",
        "size": 33091323,
        "sha256": "ebf0a57c912a925acad4d9f59a1ecef530af6546791a5710d645981608a63206"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d2bd7bbab040d8e9b1b1462c1165b3019f3de1a8b4e1462c6373c449af0b00a1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.rpm",
        "size": 51053764,
        "sha256": "349944217127e4728da0716acbb2c887c8593b07cf78429ebdaa0296f0b14bc6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4880ce5feab77486b5e310a3888c0560309a3b626ec935e247375c9328e5106c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-macos-aarch64-nightly.zip",
        "size": 38514470,
        "sha256": "1366c7db738cdc9abd32f04d3b7d9c869edbeda507b931fdd7939d3bd9c8c117"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-macos-x86_64-nightly.zip",
        "size": 41281159,
        "sha256": "1609f729ac128f738a6ae557569749e057e978945d07f3546fa25004fc6d8ef6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-windows-x86_64-nightly.zip",
        "size": 37611524,
        "sha256": "171f4ce71c36a73eb6e8444d4e7d5d3587c6b301c9328aa005e1dfdeb730466a"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.21.0-nightly.20261228.52199333586.1.g4a677dae1687",
    "version": "0.21.0-nightly.20261228.52199333586.1.g4a677dae1687",
    "publishedAt": "2026-12-28T03:01:40Z",
    "reconciledAt": "2026-12-28T08:17:37.398Z",
    "assets": [
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.pkg",
        "size": 66213101,
        "sha256": "cb07847c9eeb667af1985f44b19e6371a75954a145b2f070662d3178482d2e4b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a109e600215765c05a28ba5ba82619dc8c5933e34e2df89fb465ce02c0550c50"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.tar.gz",
        "size": 93092495,
        "sha256": "33ebe397a5bc29ae12b708b11fab17cfd9b6f49d2818a1d4724e693cff1acb38"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "091a85d1e06f467a37e2d385b29ccbbd3fadc0b3f9e1a86b285bafb02c1a1f0a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.pkg",
        "size": 67050836,
        "sha256": "53c54561c103b765450ad1f87d8dbe288bc93121d9c3e14cf67487799308e77c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0bc80013f23e9876a25c788f3bb10f7e510c01fb2b9a338167d1e02e3d057f8b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.tar.gz",
        "size": 95527652,
        "sha256": "644a0d3904983dd731950c055383fe2f53907a2df6e03b01f4992519f513e559"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "827ece7ee62da31fd3ceacbfd9935b1ac724236520fbcc66e205e6d27839e064"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage",
        "size": 123443720,
        "sha256": "2ae365d3ee89bb1ebee85cda6614f3d9a988aabdc5d654d4e859cc35fc8b092e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9fa8d3a2c69e7a803f2300a862424eefe286f5a51f59c17d6ba92fc55405c6cc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.zsync",
        "size": 211306,
        "sha256": "39e5b954684bfe9e36a92d194b4bc055743dd164192e10f65c3631a1bd6e8ea4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "82d5361f7f0bef36cc3ff20dbd10880a5902dcc6a50402dfaa4f1cb5c592bce2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.deb",
        "size": 135645358,
        "sha256": "b7abe822b6bdebdb065e33927522983f275466b88af52330fd620427b6131642"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "12b60dc5178e06f2b814b77e86506bc512d5943f2570fbbcdc31150c895ec5d7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.flatpak",
        "size": 85152544,
        "sha256": "18f88dc719ffb2d02c761cf3d6640985d88c9b98bf39ca1df7f82930c98339e7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a99d498df7f1354b7b34019c4051634464c7950c5e2163ea00fef2b7daddd31b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a6ff9ca3e616cbd985d7b357055236add773099c3fe03791cd71846426f7632b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "1198d06aba425dec1b9f3316ddf56310de9762e54706bc61bfc4c92e1662c336"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.pkg.tar.zst",
        "size": 94260135,
        "sha256": "13f513f855a2a8fc8435ba0f2c426e8bc3ed3fddc7775c9dbe80dea414da7c31"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "49edcb8a305055fda5e6b0c060e7c79b2c9a4d2d0d6f98297d27bd373d9bdd51"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.rpm",
        "size": 134854179,
        "sha256": "a032bbde2a5a70fee9abcd00f68175802dd7381f78e16e32a663cbf840bd3981"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b5a52bc89b67487086944378d4ca35ce16dd7b1ef1af514e63d84fe3ba1da6b9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64-nightly.tar.gz",
        "size": 95124503,
        "sha256": "a1d39830e0b5cac9cc637468898b553873e0ec7bbbd6c6b61bc1e73c6f23d4f7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e46e092a517580849f30b6e6af95c69ac6a5212a7a2b703112aa8be78613a3e2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage",
        "size": 127621624,
        "sha256": "1f18368d03d42298d0ca82d4d6486c9d161f56124bc104c43b643d6589936f6d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "13e09804cb325a7658958047b755221c9ddd2c308f0a455e95ae6aeffa44c6e6"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.zsync",
        "size": 218444,
        "sha256": "fb6c7caef947d12330a20f262e7971606788e6d2455283856f090fdf79aa5003"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6fd3c3f8c295d2bbba54bc825c6530c5e19bda604ef8dce31b37495d0b2ebf47"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.deb",
        "size": 139739036,
        "sha256": "98c29b7c6d898a7d17ea272374835c8e07ad2fc1816684c81d46af7f550342dc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e833861d2ae7a3bc1100f82600395bd739c0be0840869dd995916738a06ccb69"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.flatpak",
        "size": 90398216,
        "sha256": "133983adcd13589c49dabdc12349e5da2555c75de5a51f23b3466c89da10869e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a6dbc4613fda308024c2cce5619b9ff9055231677eb06ad307c2740ee30154d8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ee862468a782a1b0376d7f245524bfd0eabe16587a86d6af15dc6a5c8d26d536"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "966937a4cdc1c9f128473e816edccff53f76281a49b892d10fc3779a71d9ed6f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.pkg.tar.zst",
        "size": 97384530,
        "sha256": "a2011c66c1ca2cf404282e4bb977b297f5f15a96daccf5bc9f64d4ac9ed582d4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "49642e5f000424c745e3aca785827f978f33da88fdf97990cb7512e237641e58"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.rpm",
        "size": 139123293,
        "sha256": "2a9e3483f6fcb33bfe86b3f4adb7c77aecffcc08cbe5235c6d3db19eee08463c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "703d1be326df66ef2bf5eae330bcf227fdce0a9958cd18d9d1f8b95406450df5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-macos-aarch64-nightly.zip",
        "size": 86526035,
        "sha256": "d8c5f25bf9dcf916d5d77214284588b898b779665275dfa4caaf84a5a113e911"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-macos-x86_64-nightly.zip",
        "size": 91625353,
        "sha256": "1e1a9e887cc282c2cae4e19d4b113cfd9d0602b4ca9f6258f7622cc6a4f3ceaa"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-windows-x86_64-nightly.zip",
        "size": 85844717,
        "sha256": "95a2ec8c5c63b314b74c86ef3e665961628f007cbdee7fa02c61b256e729667e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "aa8f71864adc3a6bff5d0166d89c94b1f71179d3d6cb36faa34865f71a58c63c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "4de9bdfedad808ba8a11cc65206c1069fbfbd5f1391653a721b7cc8e81020535"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "version": "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "publishedAt": "2026-12-27T02:05:10Z",
    "reconciledAt": "2026-12-28T08:17:38.747Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.pkg",
        "size": 47089501,
        "sha256": "641b94a1b7869a4e3eaec4a1a250afa65e43c49ba3ca040cc367c80789ef62d3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e977959c5f62279300aaf9501b28aeab6e5f8a41c9eae122c1f4e1381e223a46"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.tar.gz",
        "size": 64265613,
        "sha256": "5d977758c16ba5489c0518f25588624add741268d811f20c30115191254266aa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "58c9deec7d3df31769f7d7f72f74f3247ba63ecc6562faf706617dc1804b29c2"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.pkg",
        "size": 51692918,
        "sha256": "b243d9cb1f0408059d5ad0e1b4aaf5c91e4fe22f953ad97c304c19718eb66850"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "68858612447d0ee9e1cdc6a627a9fff6cacff91cc587b4fef84a026c3b18e42c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.tar.gz",
        "size": 70614869,
        "sha256": "910a0115763d6f08013c4029f822746236c694b9d594f2bd8594f728036c992f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "152f7c6a7f58a2e30feb40b18bacf917f42ad770a2ee9b873fb635c06448af67"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage",
        "size": 96860680,
        "sha256": "6ca4b15eaf582da77b23f21eb86e7a9882e34440153042e3f916253940c57a91"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a8d2cc64a490b4b07ccb0d1fc699bc2cb715199a965d1814e083e62308fd259f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.zsync",
        "size": 331409,
        "sha256": "d010ea969db15d0dcb9274298752bd40b8a62f056a4f9df9c8347134015e954c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6868a770f9190f09b468bfd00eb0c330334ed7d211741d29b328ef003b4729bf"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.deb",
        "size": 106840286,
        "sha256": "eaf150b5267ee8e9736bdd90934134cff3b0fbfe09cf92b07870a41a3266424d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "56f2ddd6fcf154845dbae0fc9530139a6c86276a399007711dd9fb05350c50f1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.flatpak",
        "size": 67771752,
        "sha256": "d543b1fa8bd1456a0846e7712a563c2b82999b7af7daf8e8b9eb64571cd98446"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5511d2a4f96e731ffaa84dcefde77c95c60ffe0e8e4eca4fe3937e8bc93030d7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9ce76c787b0ca1b4ffdf0706b5bfe12f2c355f20c6cfd375c5c659f561e56f57"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "3c0aa117de5485e172673f2b1522e48428370579113a590912b15d64624abdd8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.pkg.tar.zst",
        "size": 75704249,
        "sha256": "845947ff57237b87af3dd404bdc41894882201eebceea4b0dff2b8acd11cfb70"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "290387cb74feffb0dfe8f5c9adf88b0666947b22089080b132909746ed079d04"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.rpm",
        "size": 105915030,
        "sha256": "a0f6292ad5a046ead9629c005d9d3de68ccfc572cfb7cfe009026ad6f43c210d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c798ee6b33127755a697d1bb8694fd8cad761e9ccc20038b3d0f111954db7b39"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64-nightly.tar.gz",
        "size": 70467029,
        "sha256": "2025f539adc91bf836c661bca226ec0bb30598deb179ab1c2d6f72b1e5c9a04f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3cd3ba5d1adc7caeeaae84fb19c40b2b218725fc5ffde63df867cc3f5c85b4c5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage",
        "size": 101349880,
        "sha256": "b0f24352648c0a64b4a7dd89c350e3bd463618faec977700051c5aa0d3a13a74"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "98f9b4ca9382238036dea5c8dc597cbab508f6536c56e214ab36d783852f8b4c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.zsync",
        "size": 173544,
        "sha256": "f20afba444e3cc1140a72954fee98d36a5447a0f1836c23f2cc5444401b0bb24"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "02bc961436fab051d87103b5959ab6ad0d1c4b7636660a7db5587b30c6b24b4a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.deb",
        "size": 110316574,
        "sha256": "896b88425cdf4854f150fde51080cab097f60387ddf4aa79623b1d042f22d14c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8879aa9b09229fc628bd590115063b1b4d55b9ec008a70d1409014208ecfa8e7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.flatpak",
        "size": 73494144,
        "sha256": "59f52baf41946bfd4b47ebd2109b31663e62b18f33a6e9475e6927cceee912aa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a608ddebda978d7fdcaf929b4e155ad47523274ef5404ca11aa73af8ca88870f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "753eae221c398584ad08806789b63a8819a3ac2227927d35a532910b6209ff69"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "c6f8c9b7ba63656c26aa63991e7015f62fc01f4ad5a4b0ba4b7ad01bd16222a6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.pkg.tar.zst",
        "size": 79011666,
        "sha256": "a07878471fac135fb949ea0da867f2573ae2ecc28e8bfdb79e92916378b82ecd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "047bdef60183385059faf6837eaad309391879da92e6c7dde2267b7057425bd1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.rpm",
        "size": 109583479,
        "sha256": "6b0905e44d55ea0223ad861fe5545265c75fe67520b32653245492fef3f902db"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "38ba4b81eac05c06d1ea934400ba5374c4bf6c24611b453ce2a40240ca10c466"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-macos-aarch64-nightly.zip",
        "size": 63901304,
        "sha256": "0b156e8da34199bc0cf53c5b92c2c51f4f86ccf0bf2f8a4613db95ebac8861a0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-macos-x86_64-nightly.zip",
        "size": 67220121,
        "sha256": "6afa8cf674eb023160b9080479a8a17f9c2d32550dc93b6a191cfdf119da7b5c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-windows-x86_64-nightly.zip",
        "size": 64105074,
        "sha256": "c1b363c63b566e6330dc3a4ca5dc99900eb980030c9a5d8b1e42685cc52120cf"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16969,
        "sha256": "2fd68a7a53a1c86b0331170f586d26a0e362cd38f89a760323611dc9f88a7fe6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "93a63bbaf1a1b378480874fb2bf2476a02d33da124ac4363c89742265240fd28"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261228.52217949342.1.ge406936802d1",
    "version": "0.20.0-nightly.20261228.52217949342.1.ge406936802d1",
    "publishedAt": "2026-12-28T04:41:25Z",
    "reconciledAt": "2026-12-28T08:17:40.244Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.pkg",
        "size": 44895270,
        "sha256": "d530196b7ff1d1a365093e40379453f30c10fe84c3e7b6a2c25ef6e9ea04a3a1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cc36e0716124acf5fe6222ba65214659a0ce6cd43f75dc1b89dc18e42f012676"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.tar.gz",
        "size": 60458183,
        "sha256": "83eb7caece77c53cd3a05c542d301dd7b3246fcd6a73bebcf695ee0f21b9154d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "32e72aee3b288e7bd65bf536711661b5a7e9770f2e0305bd8c60723565a8b113"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.pkg",
        "size": 45550071,
        "sha256": "4812dce3fb15fa1bc64cd0791cc016c3e5f6a2bf546d4675bee577a3a83a013b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "01122ec55dea5ce562313395cac0a9998d55fb5be3e8509df2f73b0983ea6269"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.tar.gz",
        "size": 61081015,
        "sha256": "5b2f9bc1b462f04b7dc3920945dec9cac39060bc7734f20c4cfae4f6396b999a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "88e99c4bb7a185b1c889b8afad657d07ec452d91eab11adc5cdd204c4e045bec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage",
        "size": 63093256,
        "sha256": "e13d94b832bb8b3d61878c55cf05079e81ba979b2f72776eb5b3218e09aa924a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1666286343fe1f5a23811285688f758e65019ee79a342c7eb4af3fa46c0466e0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.zsync",
        "size": 215995,
        "sha256": "159e9403631b166dda8b61787c6b39be83442a431ab57d04ee9345cbe535b817"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c400475e35744275ce3bfefd2a982e7057a6c227abf87fd3ec6791f788c095bf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.deb",
        "size": 69143372,
        "sha256": "dd612c8e2e3e9272ea551cdc2824cfe377515746b2ae3f5cd418d6d045553602"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b09dfd7ba75cf1b67098b95fe83590342e56455f9d346a12ffb07340a91de7af"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.flatpak",
        "size": 44805192,
        "sha256": "8c83acdae57aeeb9b385e8cdeb3c510902db047c859ac961158727d2baaf61be"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9fc91adf0a8aa87e7056cf38cd56816c6a4b3047c1a50ee5e1af9a1b5089f986"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e84d7199740453a7e21c9c6dbafb044457455082d5478454ff908ad1f5a0c5ff"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "eb880b82b47f297c8550340a3d78e610bb9a37ab2f54f00901b9792a992c6217"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.pkg.tar.zst",
        "size": 48269487,
        "sha256": "ad5befdfa34f00832eee7abf1ba43bab68862379ce658b40e0f97b5f81d25de5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5062d1877e20cf317d59815a502da33ad0fc479f8d85e87df1daca0daf4344eb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.rpm",
        "size": 68576532,
        "sha256": "9fd6a46bbe41251e9cce77b65fde108d865b86ec6d631f2fa9aa90ba27e0b981"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a913f87edad69117df4751779226d4b1dcb79897a2d9514a0bb02d4e830ba7c1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64-nightly.tar.gz",
        "size": 61168897,
        "sha256": "a4eeaacfd2347119160f99ca29f6b386c7e75ded706544cef279969fa56caea6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1969dd33c9286fcc79bb22311a43621b7f9a9a8e87244c25f013526156dc97fa"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage",
        "size": 65649144,
        "sha256": "f767957c5021cb81c82d87daba6736207ea51ec1288d2f78c92e424c976e8579"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b151f38e49f12219f686c55d0bbdf73ff7370126e6ee467c95f58aaf50a2ed1b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.zsync",
        "size": 224729,
        "sha256": "8c394d61ba68a7daf1fff957c74d60885174c5ed1416e7608a5a5681aedf1e80"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ae140592aa704ab6b093cbae33d382a464066564fb03bf76d67db5181f6bc355"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.deb",
        "size": 70954120,
        "sha256": "df9793e2045dc708d5fbaf9a411bc60e6ba7a99325d5e11711a22634debed09e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fefa6e943572cdfa4a0182ae33eb3e95d48a2d76450f5396bcab423ae4f7a48b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.flatpak",
        "size": 48506376,
        "sha256": "015ef29dd3ab37ea0e6e11dd06c2d25da5ef2c1195661481e098546cdf25d147"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9da167f0e5167b197cc82b0279b4d0b7450eae69f062b22d445838f2b38f29e5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "703dcace7f8b732709cb044383dececf655f2bcde0b0573ed11a9fd44d85caaf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "41e22747c64b70715b380c5ec7a7a6186037f1b220484993f307ecac09b1d622"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.pkg.tar.zst",
        "size": 50294560,
        "sha256": "aba7a5f6c2ed2539d0309878ac6687c594a2b890d39ddfa5b92fe96ec4b8a154"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "df7fbe818e66423fb6292e154f70f89d1df50b57a4d252a24d6f12572e867432"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.rpm",
        "size": 70541126,
        "sha256": "23381fa04aa194f554262d365d2ea981000fa10410955d8ff903d3686bbc732e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "278d00a0d9ce05408f470b60b0a720c2ad3ab85925f3b775b6a9daca9b309bdc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-macos-aarch64-nightly.zip",
        "size": 56439638,
        "sha256": "030e1ecbda835fe04f77cb8d73bb5e97ffdcd58138edc26dffa5be0257b4d459"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-macos-x86_64-nightly.zip",
        "size": 58479158,
        "sha256": "cb7236ac2c8840a09e1572921da06c4bfec5d9bbf839ee2b6ec79926dd7ca1b8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-windows-x86_64-nightly.zip",
        "size": 56558757,
        "sha256": "8307bc1c7d307ac144e12028c695d4d1c1eb39cf5bf356ba988802f29f8f968f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "4011b432c36cc698d022d567c1ad637f830aea986eda7206672678b4683133c8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "4988c164d8f370447f9f46d3e1cbada80b09c1725affb43748df684f732cec6e"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261227.52075660328.1.gfa670de076be",
    "version": "0.7.0-nightly.20261227.52075660328.1.gfa670de076be",
    "publishedAt": "2026-12-27T08:49:05Z",
    "reconciledAt": "2026-12-28T08:17:41.193Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-aarch64.pkg",
        "size": 48371859,
        "sha256": "0db9323971adddaf948a2bb4a5602d013ee7966086cb6d16985c585f492818be"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "720c8a9a45041c54b83a75aed5ad164d8f79e9e86880f6373d8aa9645726d3c6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-aarch64.tar.gz",
        "size": 60872444,
        "sha256": "6dc2b65a9d4108e924e4316ca08c98770c90c635574b4e12faeddf2f0e2622c9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "84a4ff7d5b1c40719e1e8b20952d02ca544744742241bd202d05ae9e493c074b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-x86_64.pkg",
        "size": 49097066,
        "sha256": "05aba3399e8c4a90505804123f706762bd338b479ac3f5f5745041ef33996f1e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e314c8a1514a795c2b476b12483d99dcc9bf13d30fe81f739eb78e802f1b794a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-x86_64.tar.gz",
        "size": 61971064,
        "sha256": "2349132a07b165f92685b08af726b55bd81af3367558e6e27badc770129b8636"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a8d4a956dc2ca6d9e6acb0d5d5814464fd74d4a48774265e25122d0b446f6259"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.AppImage",
        "size": 69192200,
        "sha256": "bf4826c79e5e706be76bcdfc335d53cfc6e3601f883deb0573ef1e5504acc706"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a128395827d4af0ea4f135e3394c4a064815ce0ef17aa4c07a71bd4006d4f58f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.AppImage.zsync",
        "size": 236849,
        "sha256": "176b1c84ff9eb82a71fc2ebc78a4a8c7ea3a19c63dab4f960c0f52ea5c844ba4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5c10df8e0146c00d8133fa58a86fe3f6cece0dd57964f7747322d1b5149d49e7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.deb",
        "size": 75175040,
        "sha256": "7bd438261df9b499db5352aa1484d87e5bc73ee99303ccecb47769a3f8bbc43c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3b6a314d5cd43e1f17990541065c182d6d082f07ee80e61d9c785da58745a304"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.flatpak",
        "size": 51765232,
        "sha256": "460068b14452ba40194508a242028ea5fe954d6a28b47703ee32f52dc4a1229a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f22ffb805761597004884ce06f9ec133c061de2959214cb53204f40cc5cb357e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f436133e5e2500d347a382734ad4523f5b6472fb9e2682317934188a14bb2a89"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "116ec9febf09a7fd51bbe952fb19745873a30a46f3f528c6431be1e0fa851044"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.pkg.tar.zst",
        "size": 58041624,
        "sha256": "ca34f438d2d0ae6b635ea60c8352af27dc3f053c50deeb406f05befc44df427c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "16abbd3e6dbea009e6ffa2b9755f070300f4d17bca1accb3b683cd7bfea8b19b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.rpm",
        "size": 74433120,
        "sha256": "7173f8025b5a03c0d44cc432e555d51a44a24207ac10b61a11280b6e7b76d1ed"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2bb5a44f7487b5d506715ce58ec0273ab985bc2e59c36ef2e9ab2f691ffe5882"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64-nightly.tar.gz",
        "size": 60905146,
        "sha256": "cf3c6d71aa62be072c9ef787498e51ede2f13c39ac12a09126b1299d5d021842"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fc21ffb975e12ca2bfe34819b52f1c5b5c5614482ea39422c7df31e3ab49b6aa"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.AppImage",
        "size": 72550904,
        "sha256": "8054c24462f37678f7226bc1ba4bda350d77369403f289ababaa57ed37dc2177"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "16b0808778c8eb3866866ef25707841fdcd53e485e193cb2945892c65ca09f3e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.AppImage.zsync",
        "size": 248327,
        "sha256": "65d41465d01c58f0fa67742932989bd054bc76ae454c045decaf1ac7e8a32a06"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "18406db346829f83204445f6703e1f4b0b732362bc7e53aa9cbe3956229b83d6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.deb",
        "size": 77913528,
        "sha256": "95e38d603b0058af41ef8c85d22e854d2544f2983600797af209055b4c42c3f7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "03e6dbf32ba4772b2491358b0fbd48431484a6a7cdf1f8c3374ff9702b7a0fda"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.flatpak",
        "size": 55762480,
        "sha256": "efdf59d85514188ae33a67160d49fb77b74fe6a751ec3d3825f92e42ef87574f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "666241152d1ea7e2f2106e68aadab64a09a789afdb22e91eadbe1549a14280dd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "731bc38b97cec18a723c2767c35cfed8fc6be2404a879f37b88116d20d5a0e67"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "7736d07f19a238bb0f204debab01d0cf22b22b8487215526302a8fc7af743e97"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.pkg.tar.zst",
        "size": 59983354,
        "sha256": "a4d05146f906d68adbe307eff9fc258d92db9ab7aad93f7074f3589eae315e40"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "edc2aa49563850e6801238c66120f019cf7028056851cc78744daeba3c51e88f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.rpm",
        "size": 77410637,
        "sha256": "a8e80a607ff11f2284ec6cbe7dc52f2a1bcab998127fa0fcc2406d6affd82e9e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "568e3b87177ca1c460d51dabd246a460e60e0a19ee090cb4aa6345905828ac38"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-macos-aarch64-nightly.zip",
        "size": 56059386,
        "sha256": "7606fce73bc006870cdf14892503ddaaa94d090c2d937860d0b6ac71b2796a8c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-macos-x86_64-nightly.zip",
        "size": 58330039,
        "sha256": "e5273e47b3890e9892513d9914a11e9174372aeaba38b943feae3c143ff6cc2f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261227.52075660328.1.gfa670de076be-windows-x86_64-nightly.zip",
        "size": 57542848,
        "sha256": "3503a4ba02654bd326b19f8726a32b85e5fca1c0467933eab4a99e9b8b6824ab"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "da7a1eeb8ffcb844217579d84c3bad7cd8c8303608af489bc42cbf52a7d91cf0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "a8cca44239f4d38f70d4f767793b087437093817e1417a6f923d3bd5e2d2fb0f"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7",
    "version": "0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7",
    "publishedAt": "2026-12-27T10:32:32Z",
    "reconciledAt": "2026-12-28T08:17:42.018Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17353,
        "sha256": "6a6d0fa904175c93be397b1d387efc6387a1212cbe6308c79fba479db78f953b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "684d4e35025c63f26fb0e16221e35527a653db87d8dd1a85d6d6b7f38e1651f5"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-aarch64.pkg",
        "size": 75944727,
        "sha256": "cbd916ff8e05e02fdbe347bd6610da9fcae7264c40aafc057e3e900147a74c07"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f166e6b092e1e25cbc52f22f2f915c87c752f26eed8df09ce277d30331c746fa"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-aarch64.tar.gz",
        "size": 103869830,
        "sha256": "e12c431f8fc3463ad9804a5edc3f3f1057b9af22ab412ee0e0cd11b286816d8e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0587654995950bc81f5da2d43bf0282265cda1979e37bacfa9ff55b1a36f31ed"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-x86_64.pkg",
        "size": 77809215,
        "sha256": "c99371e1b4e4ebcc2c111aed6afe07a97bfec4cc8d387dd00eeae6dc01ba425a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e365482072028976c4b7f633a3a3bbbb120450679c51c7ff526392d2ff5a9573"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-x86_64.tar.gz",
        "size": 106314074,
        "sha256": "8378739877de45199d55969139ca127c6baaed2fb5515eae9365733f85807b33"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "230e3e4c8e2f0c40587de3290b18cc1da92eb93aa9f2e974eb24849ab7aa91d9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.AppImage",
        "size": 145594888,
        "sha256": "7703fdfae801de99b83b2c04d2430fe56c758aba18e631d93c51d44a9c5d8b82"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0c0098e30e52b9ec6730fb99b832fb597c7dbe833d6a05479e1fce2af2a0cdfc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.AppImage.zsync",
        "size": 249166,
        "sha256": "b1ca3ef09487009d2c8fa1f81fa43de2610f7f6c7ff071772464070dc59c5a3a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "832fc0a3b33a300c6d3b7e75c907965c3451c168e2cc41aa27e87f933fbea847"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.deb",
        "size": 160818612,
        "sha256": "ba7001f7791b00ecfeab2ce3bdffcf21a5adb32a82fabb1b752d1d405eec659e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8598dc562c1e4a3b4b5727fcc67336c6a601e3023eff95f5cb073a522924f5a7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.flatpak",
        "size": 102788368,
        "sha256": "b01a736fec7ab0de21b9f530e6eaefc35b64c5671e830ec81adb9b82857194a1"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cde1b3a7fef02bfc798f8eaa01359a7bdc2674880049322ce223042d19bb7e7d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "2d14febdf17a8e108899b5f6883ce0e8024fb7483b2d3c5340c6b134d17851b7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "4a26fc944eeb39665bbf645e0b09ba51850cd43ec7128e878321a937719e4c96"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.pkg.tar.zst",
        "size": 115739848,
        "sha256": "e108fb31a8587724d4a66057d93bfd0085b70ee993541be45b1e8336366b1b27"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c5537c4fa7115de9f0c2eda1557f1472ca1f968efcbf6f6d0ba63b4519ff0dd9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.rpm",
        "size": 159449905,
        "sha256": "29a2bfcfa8ce91cbbfd87ab9afd639cf00e7cb411e86ff71e5be354f6772de5d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "13e0cf812f99b5e2063b0e64c06eeb6ef1c4d8972da1d1abeb0c92c1f467adc8"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64-nightly.tar.gz",
        "size": 103861722,
        "sha256": "a6602469c60a02817ec852f3c9d3e5dea30776fc87d36eb09557ea79c26fe580"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5e4bf442b3c0d163a5dda1629903886c673413e37def1f26ab46d9d3d68325e6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.AppImage",
        "size": 152594936,
        "sha256": "1fa185fc8a4ff6067ef34ccb847939ceee3a96b27688e8e3ae0d47c9a4fac3fc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0b420a03b9e4eef6730c088c5b2c8faa2f1171d509fedf701bc5d262de912e92"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.AppImage.zsync",
        "size": 261127,
        "sha256": "9137b0a869c4d9ad169a4b235b509176fc9c3b0a8b32a01bca286010cf016b93"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1b0eb3b232c87486fbe8241e211d34a280d96d3c0def5d4e03572614eba6f2e4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.deb",
        "size": 166221452,
        "sha256": "81c74f86c2036fef08ec34221fbac7d2bb6e430a38b8adb7d84163f7eb53708c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "85c24d7a9c6d0ac498fef6034e752b9ff5fa15782c8f317632630ca060497a40"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.flatpak",
        "size": 111461240,
        "sha256": "78defb9919b5061f53d60974733a31707282eb055ac0d660f08cc2ba79e5a156"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d07c75e21670fb4c573d621c074244aaaeaeb15d6111fbe049d5463d1f1691fe"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3c02aab3ed56390c93cb40c72022703ce114500b757ba7799ea20e8985a3e986"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "13f6591f8937c376104e1f766a6d28c1e0c31b7976aff843660476a9376988b6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.pkg.tar.zst",
        "size": 121036663,
        "sha256": "4062e6ca15e3de0da54cb514952ddf0cbda61540c0656adaed970eb32a9ad846"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9d143b755cb3c72b8f1c3ffa38eea90534f9f02c7c10466208b119be37c46e23"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.rpm",
        "size": 165172475,
        "sha256": "85fbbb3ff2f1bdaef6a686bdea0acf9d0334f6380a1746a3da81fb71db273806"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2e323a82773b7996237462f33c1cd1f3acdbcf8cbcbd0d66ac2acae7b2af9ad3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-macos-aarch64-nightly.zip",
        "size": 94481883,
        "sha256": "580020c68faa72ec351dae6f4d9eed7481da5def015c28ff360816325b2fc4ea"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-macos-x86_64-nightly.zip",
        "size": 99776944,
        "sha256": "82d2a28c27e5c6b769e58db4e14d162a5c8b5dbbe750bb6f9df651a283c18f7f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261227.52082302808.1.g64aa238b1eb7-windows-x86_64-nightly.zip",
        "size": 95793243,
        "sha256": "8a5f6394db81fbd1001bd3a22e20f8024fe4e63f5ce3384ab6472057ffd2cb0c"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "version": "0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "publishedAt": "2026-12-25T15:12:19Z",
    "reconciledAt": "2026-12-28T08:17:42.509Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-aarch64.pkg",
        "size": 46951051,
        "sha256": "2451ca5fa78a934de0eddb696fee5100702041d3955bbff79884deaa1f0cc369"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0e99aa6e385f1ab87d1e08a22e5b9ea7e7ce4af500ce15be1bd55b1d0b435b78"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-aarch64.tar.gz",
        "size": 62788783,
        "sha256": "0e300bcfab9000c2258cf7a32dd24c9b24785175f308ac3a91212413dde60863"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ee3a31b830dbd9dfcd2cd1e4358c36a3ac2938c08cf41c0e26d3c849e7c03b97"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-x86_64.pkg",
        "size": 47323433,
        "sha256": "4e2f4921a86fc2eb3f143a68123d9a1a7e988706fa32ff9f934fc571dafe37cf"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "9a72a5bcb545c6c6abcc0aee8112f3a92d003884902323c878ab63a0d5aeaf62"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-x86_64.tar.gz",
        "size": 63431155,
        "sha256": "a6fc6f38b1e87b8b2cba46247bc53f817ca15961f8e988a47cbc595fcc43eee3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "167b850e2352b2ec6244726483beff962d24d2120bbdb5541bfb535caa2c6246"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.AppImage",
        "size": 55835144,
        "sha256": "d1c2b126536096e803764321776c803d87e53f4ec81bd932b3a94038b11ffc2c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bd027c2a94af515edba93eafd99642cb067ae4330b22bd0ce142e3527e93fbdb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.AppImage.zsync",
        "size": 191185,
        "sha256": "cb12299d49c9957085d77547a47a79fb7634e07e9c0c44916146f44fe062a606"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "53b08e0aa9f64a4749b18247be41b700d014620ed55eb7993fe375d62640e3db"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.deb",
        "size": 61227888,
        "sha256": "78fc68c8eacfa1d3ca72d7fd762c3aab39dc7d8c1c58fa23612390b1b48ef03a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "09f1fd424a28005ccfc7488a819baffee33f38f7c1acd09d9e5e9cc98d8aea36"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.flatpak",
        "size": 38847840,
        "sha256": "1d8bd97b8938e01692f72728b10480dd41a4eb2d95567c799c1e3f8258ca77be"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "91eed50d777cb5e7c51fe5682c6ac8ff5ca6f778bbe2990f185106154d877cc5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1b6d4df9e31d4d54ad6b317f97ee3b752423de2c45f506606917dc96c6509200"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "4a6ce3283d18d362d59b997e69c88eb7a5613682510c15ec7e75b22903d9db90"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.pkg.tar.zst",
        "size": 44212579,
        "sha256": "56e0552d88817a7addbae006652bab8356abcd306e43ffcb7fa59f157aaa5bb3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "38ada3b8ddf2a6d6dfdcbc2ac56be5da0fdf19a552d4c98469605a0404d05e8f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.rpm",
        "size": 60636127,
        "sha256": "5cac119a5435708863f1a62241dfc100848f7eb32856f22d6bd104bfe93de558"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c712006b2736ac5c4e98a448915bf931ddf34ec4b2f2ba8d735fc8fe7dfc3e82"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64-nightly.tar.gz",
        "size": 58808200,
        "sha256": "6c3aaf23a79b41d141087f78a51e7c564bc0ba4e4fc67978cc93ad7b15c9bd71"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ffaf49f0cfc78f8eb9df5e969afee438fb9de44a1f50a95de02189fb5eb4d37c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.AppImage",
        "size": 57711096,
        "sha256": "e8a196e06ac7886fff4e5aaca370fb87a653cf7a242350cbde25fe342a588b0d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c229587b60305f9eca9cdc6a1351f95db2014f7f4738d85df50528e68474ba4f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.AppImage.zsync",
        "size": 197595,
        "sha256": "469a23277f09367f98ae3cdb238864b955a4d2d26d01c80423ab18c8b899feb0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "922077247923b85d19a6d8f6e91c90a6a76564c5cc782791160ed211fc34bbe2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.deb",
        "size": 62530448,
        "sha256": "984210ea588ee5221b1ca4ea0113b6bed23f4a77dc5e626ea32103ebd57a92d0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7aa57db246aa3b304bc57be9be22f4c549b6f01c98081e8bbcdc31d6d02be75e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.flatpak",
        "size": 41654392,
        "sha256": "83f08fcfa47c09b2ef33b76dd1fdc4b79de1d9e29ae2da065f7df2b3daab26ff"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d2f0c5a4c9019098cf473981fe3c623651559f673b7bfe1f3b5a44f5539debc9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d5c0cffdf9416b43da6556f742b3cf4bfba88a90695f7abb5d9b9b3c8058a02d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "61ebd1d2bbd8a7675237902609690c127b90fec40586d73cadae26e00eb31d09"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.pkg.tar.zst",
        "size": 44908920,
        "sha256": "e6cc6cf6db37601920339aa6e6eaf87d5b8895aa5e38f95ebb2de5fea2f7475a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "270d621202d8e5cd90fd517c4217913327ddbaffc7d58b6ff5a8262918f64005"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.rpm",
        "size": 62111988,
        "sha256": "e5fffb5080c93227b412eae767ee00f14edd42c2ed46f20fd66bc0edbebdb815"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "69fabe6bba62417838d42fe55570ca163780c9b20a32ec7240d08396f8a9abfd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-macos-aarch64-nightly.zip",
        "size": 54007692,
        "sha256": "b865a6bf484215aa0a482500aaf579e49e6b0df1152cf9d0687997047de154f2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-macos-x86_64-nightly.zip",
        "size": 56800463,
        "sha256": "e71ed4b11fc4fcbfe228be38b7274758470fdcee7210926c60dae414cb32d235"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36-windows-x86_64-nightly.zip",
        "size": 54998957,
        "sha256": "e48631928c035b27a9791a41c8ccf03cef00c9e5d9cabb4c68d0fd83313e579a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "a67fb9fb2df150893f75dbc10822d84c9dfc1b54eefaddbd4a0cdfa1276e85ad"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "4933027fa6b488f4b6590264567218841d8aa8a687705134b74a8332d205db62"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261227.52085732063.1.g3821c193d22e",
    "version": "0.1.0-nightly.20261227.52085732063.1.g3821c193d22e",
    "publishedAt": "2026-12-27T10:07:15Z",
    "reconciledAt": "2026-12-28T08:17:42.938Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.pkg",
        "size": 19251361,
        "sha256": "147c229ec743b1c9c5c4a42144112185d0292a1c1032e407a6a950dd536c25a4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d2c947f37387bf55a45b84208ae7908d38ec83bfa9bcabfe103bb1d0177fa087"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.tar.gz",
        "size": 26935393,
        "sha256": "fb58032562a393bac82b6aefefa41db4be1a803aaacdd80a11e7289c57cfa968"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e47ee94c67e9940b593df5bf492a5acb5d3ca065f13debcedc632a0c2464e5cf"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.pkg",
        "size": 19486320,
        "sha256": "6f48e112f4ae61999612dc458616e59f632a760e474f1e18a4a92aba4c2d2c88"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f3819c27aba5f84c389854276bc592656a82221603df8cc483bdcaba16dccf2a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.tar.gz",
        "size": 27353945,
        "sha256": "2f40a5baa4d3eb574230b848fc2a47c5813ce96bcb071f9642aa6806c7d71016"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "571b6152f8ca55b0bc4ce9fdbae6362cda4ceefe3e07b5ae2ca519eb41b11eb9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage",
        "size": 81336840,
        "sha256": "9d9562a0a0ea19b4c66a832fba6b785e695034c8bcb5829a7f48cd47a096ddf1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0337330fa1addb379433c9bc339a8495a1502dc549f993ddd9c49658e4a93036"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.zsync",
        "size": 278347,
        "sha256": "5cf9bbaa4cc1716d7ff01bd79f3cdb960d24e9793da0e5e3aad7611559d14afd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "606641f02a07f9e35ce0b60a6984aabf9bc98ad98a4241eeca84e62197cf6312"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.deb",
        "size": 85338584,
        "sha256": "e0125941c49f6862b04322699f561e982fc3dc243fee82f60baab890ba57eb6d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c61ac4c8a045a8384856345e323f16b4310a01ed4df526d37752a4aa34d05f09"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.flatpak",
        "size": 67687312,
        "sha256": "2a56d2124ebfdfd9545b261c75900a5749f9505e180943be5bcb9f3bcc8e58c6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ddd53d6e31b268aee8441f97ac984e601cfde4cfda55a6bc7dfee945c16004a7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1c71007721351c79f666acdf368c177ccf70cf78cb0b789b16376f096652c17c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "0a689dc18871afd3274f5f1115ee4327cbfd0898aa19808a72a72889527e43cf"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.rpm",
        "size": 85092375,
        "sha256": "c05218842e523f56ec300db43c34a75222e431e7594c28f418f07c20bc20fe5d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ea1f4ea602d3f8751dbf0b416c8d4b2f8f1349a5fb755d7178a2cf1bdad522d1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64-nightly.tar.gz",
        "size": 84394605,
        "sha256": "bc9f48bdf1fd341c75279db23c59056b54de70819bd579b5cb0a50d474a610f8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "eb28c29189c179ccb50f0c98ca297b745b2bc0b2189437e5525179447ced527d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage",
        "size": 86030840,
        "sha256": "0d4df84aae75f470bf73de3ad2189fa292d795cd369265d522f3d73ccf1330cb"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "532ee6a54222a571c947afb522c5945e830fcfaecfaee92fb27498930694b450"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.zsync",
        "size": 294389,
        "sha256": "45db8689516b89e0b08021f2b3a8abb77c03fe6f6ea74713906e3d72a64a6bf8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "aa1d20b347502385eb7f2cf9ec65dea772c9aa3f43f881fe8ba7d8b44fea878f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.deb",
        "size": 89994040,
        "sha256": "8b8d07bc3725d97fc5868d6ad88381b3169301a1f5c617d8895090c7d152d942"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "722f87a7bd420034049f21ae972f60ab2cf3ac2bfeea7c54621fd60e5934913b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.flatpak",
        "size": 72557568,
        "sha256": "c4d6af9795f01f816fa4003cf45c4fef54ac46d6b4414dc6ac0b6150951ef25a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "24eb4370410c1f01894b18ff733a5bac84e93bb567f03a3d719a5ed4288aec64"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "76d310a009994bd9e7c97c044df3d790070471b046ca5046040141ee9fe135f5"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "13fbababa36f4302abdf2f75477de989d0935f100ef8edc91d5c43037ed20022"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.rpm",
        "size": 89791377,
        "sha256": "31707ad117491ed45da7653d916274f1f13b472f37ae95e8b723f05798058d9a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cd6155f6db95ae25f15ab2764fa7830500955b8808468ed417b3411c3743d0f1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-macos-aarch64-nightly.zip",
        "size": 81760042,
        "sha256": "ee0d5d5aeedfd2e9a1889a9ff9f4c1b040785a43982476317c1a6a236438a0a7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-macos-x86_64-nightly.zip",
        "size": 82125957,
        "sha256": "0eeaaed4a02366755177fec81317453da14c530166f6418543dd19407149353e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-windows-x86_64-nightly.zip",
        "size": 22915159,
        "sha256": "397aecbe5c3b5eb89d2b780303b7c76bd117f23712b6f8cdca94c2ddd7c378a9"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "de430b4e23a286282b791dabd407ce48174b9b912de1c20a11b7b1071d068682"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5677,
        "sha256": "e3f074aff4566065ac79abb11a06935aab588e95e560dfdd51706aa722b924b1"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.75.0", version: "0.75.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.75.0-nightly.20261228.250.1", version: "0.75.0-nightly.20261228.250.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
