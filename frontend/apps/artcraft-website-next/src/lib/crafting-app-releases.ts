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
  filmcraft: { tag: "v0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82", version: "0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b", version: "0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", version: "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e", version: "0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261227.52030459481.1.g411aee74c584", version: "0.3.0-nightly.20261227.52030459481.1.g411aee74c584", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57", version: "0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", version: "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", version: "0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261227.52072337923.1.gb7252ea96902", version: "0.22.0-nightly.20261227.52072337923.1.gb7252ea96902", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae", version: "0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261227.52035347061.1.g5231addccf8a", version: "0.21.0-nightly.20261227.52035347061.1.g5231addccf8a", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", version: "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20", version: "0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261227.52075660328.1.gfa670de076be", version: "0.7.0-nightly.20261227.52075660328.1.gfa670de076be", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6", version: "0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-27T10:10:48.002Z",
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
    "reconciledAt": "2026-12-27T10:10:49.504Z",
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
    "tag": "v0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82",
    "version": "0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82",
    "publishedAt": "2026-12-26T06:04:00Z",
    "reconciledAt": "2026-12-27T10:10:50.999Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-aarch64.pkg",
        "size": 83160412,
        "sha256": "c82939775a82ff2009fe73d307bca5eda0a665ba690560d28cfe0cb58f3458a2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "99c15cff1559883597c3f9e506dde2c419d242d6fc64b70eb7d36ed2f38fa09c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-aarch64.tar.gz",
        "size": 114649218,
        "sha256": "49c8058c93aa4cc34533deff702cb70c72cd0e2f7ee6902f684f62410f2e8f4f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "76089295fedc86603c16bce1a274abb2f7049a65ece45ac85167011cde79c9f6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-x86_64.pkg",
        "size": 84506952,
        "sha256": "f199f8fff5f5bce9651b8debeb0b7ac7e45351f68413f708d5bb9b23d821754e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "51946bebcaa3f7b5846194653160664ec706a78c16da4deba8e835dab754faf0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-x86_64.tar.gz",
        "size": 116512381,
        "sha256": "ea6e239ff5ec32c1a722055c8fc99cc69df823906c8946aa3d6272a7ba12717c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "abfbec744cbcc0759b5187ef728f40e4612c98aa5570442c5bcc52b7b70b63f5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.AppImage",
        "size": 148449800,
        "sha256": "d46c68342ae8b46edd8eb0f972332c5a9ef14e859e0d14ce69e062450db1a4aa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "93f7f011698d8a55c11e5606324cd6559787563563a0285981611840d5363b5d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.AppImage.zsync",
        "size": 254041,
        "sha256": "7cc4edc4352fc8e88926b54b0d3df816f71e3811341d88b19c8f0320a800ea81"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a6a465d5a732417c99d65a36b9475033cc2c1bae28cb84f13fa74afa497c4879"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.deb",
        "size": 163450856,
        "sha256": "83ce4371e96a10c45b174539264c78d7ea992107daf1a3fa01806b4c785580ae"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "017f6ae49f17b5ebd51de211bb2d889c4f5fbaccdfc4258e58761ed10adbe830"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.flatpak",
        "size": 105242520,
        "sha256": "78f0eb7dd7b1c400e1af2341439f3d0f16dca3b003710985f34f02c5f08d7628"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "72dd27cdf3e1100b711d3b837db5c326fe82e3fc34c96a1d6cbdb0158dc69dc6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "48bed604d98ddb34344c497b22545e48d3a2778ce5bbe39d111a3a8b472b384c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "e640d3578c7063945eef5ad8b573e580aa3ee40292f58af39f1449e0c34f4f77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.pkg.tar.zst",
        "size": 118848151,
        "sha256": "b1f56f40953204cdd91036b914a474930a7739bb966d1230ec38667893bacddb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e5eafb7de814fa25c82990229ffd14a27b76f47dd2baa33efbf906d56b5516c1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.rpm",
        "size": 161999853,
        "sha256": "03ccadf6675065dfacdb70328d570268a4f629a482574974deef158fe35b0a9a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "27a6aedbb7df4df9bedcf8d3df22c471ecb4e86f1f95052ff1156b936f406961"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64-nightly.tar.gz",
        "size": 109826569,
        "sha256": "18ce48c5830d91ea727e30328cc5c4f915cd1657b4dc9bac443e2e51e93f6b0e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "94cad5bf43075f79711bf12c0c9fdd48d098b3b9126015352ceafc884864798a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.AppImage",
        "size": 153643512,
        "sha256": "6b29ff8396ffb76ac6217786966df7bc5e0af2c6dd198e8e434d67bee6b76e4e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "202057e2e094a7e495696ee19b721ef6cad707bf4c4281737c91d88bc610496f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.AppImage.zsync",
        "size": 262915,
        "sha256": "5419f9f4dcb4959b976d0c63150be7c4d222abb5eee0c1745674d0a1da0a0779"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cfcaf96a8ffada725a0ed7bc096559b7ac455f1deea9cbb95ea3bc9511b02224"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.deb",
        "size": 167493868,
        "sha256": "4378875deb31f60a120a90ce228e5f617f3739abbdee0c5f15a035ee93217c95"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9dfbbfe4c1fac9282ddad64edbf0ed1a1c2097c83fb243dfee732582621160bb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.flatpak",
        "size": 112381808,
        "sha256": "2801be857cd5df2edb79bbad9b730921254b57cd0b0484af11fd54328a790a1b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "650842a288893a7b3cc621f042c3636600093e4e736c427a94c18047a6ba3376"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a82ff3211c53b7ed72509ae31f823c08498564c31b139c4b07923667f02d8c20"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "15b60a246e4b426e7043909e9a2d7e385ae223ced269a71746830cabd11507ac"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.pkg.tar.zst",
        "size": 122323074,
        "sha256": "61cdece99f9b2044700c316ea00e053f17ac443669cc46d837fb04d13fbb262e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8b9bca64a8955c4403992d3e629a6418279586cc689f4462ca00494db7ecc65c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.rpm",
        "size": 166362376,
        "sha256": "3e0c05b262bec5a702bac029cb2640cec7f4c15fc55f71a98039168f25041660"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d7fb14c83b48ad083f8f6e99675ae7b0bb85c5f132f189a7afb9cf3b5ef72b81"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-macos-aarch64-nightly.zip",
        "size": 100820070,
        "sha256": "a6b82f7819969f6abba2f76ef0e7b6ea81c26731dd33ac46e1e6a1a609a7ad21"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-macos-x86_64-nightly.zip",
        "size": 106927277,
        "sha256": "709ffb9c67973a3224845823af25463b58fd9ce895f7d16de7ff1a92d58c10ae"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261226.51887914597.1.g4ef95a732e82-windows-x86_64-nightly.zip",
        "size": 104538552,
        "sha256": "d7bd88726d512e9b29ab20f3c58d1925ca50b8be9483723ab0f3094d296d7c7f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "c750d8c7503992927d44a13cb7a136846c0ce3b95f88873ce0b7669b474c6142"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "eed8b4706b1daf41910fcb39058c742030e39e82763dc2e7138510da2f875383"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b",
    "version": "0.24.0-nightly.20261227.52055182282.1.g1a4ee986059b",
    "publishedAt": "2026-12-27T06:16:46Z",
    "reconciledAt": "2026-12-27T10:10:52.409Z",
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
    "reconciledAt": "2026-12-27T10:10:53.898Z",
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
    "tag": "v0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e",
    "version": "0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e",
    "publishedAt": "2026-12-26T04:14:26Z",
    "reconciledAt": "2026-12-27T10:10:55.543Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-aarch64.pkg",
        "size": 49342262,
        "sha256": "c25ea1bb397415fac35ab47650d02c98c4ea9c3fe06b3dc1fcbaacd90a6eee93"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "fd4750734812c106350cec7905a4b376654dc361a86af51649beeb470432d03f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-aarch64.tar.gz",
        "size": 69205860,
        "sha256": "7b399c91da178b51c59cb2952200805dd9a8f9d97c13c9b2aff7daf648225ae7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e5cf942a91b7346dc3ce0f1f6432797b2e0c62f23d6fe6e95725188328bf531a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-x86_64.pkg",
        "size": 50574862,
        "sha256": "9f0360e0178897f2c709109cc6ef41a457def2d8d33c419d7a68f7c06477ef6b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "6f1162c356d9b1db773f3e4262f76518bb53cded54be3373120f4fd5622cb763"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-x86_64.tar.gz",
        "size": 71170404,
        "sha256": "a1acd47e8a1235746f1068478a1c036fb8e68a90a3b95096c312bb05be75e5ee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "631e27e62825c7510e6c718990f6da203fea2d7178a1892af907439b447fb910"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.AppImage",
        "size": 102533640,
        "sha256": "d652f090606abfc53dc9be425ddff99ba5fb9698f38847a284ca5d106908c10b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "253979f17e695078c0fad0fa6032190de372cd4213969b346e6848162022a08a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.AppImage.zsync",
        "size": 175575,
        "sha256": "cdf580f33f9eeedc9f740cb90c93ece51d8de1a0ce434414270d4ad9b5a85c12"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "895a793cb5ded00355b01ecd1dd8cc77c4f97e9d4ca7a9a18f0dbb65ae620eb1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.deb",
        "size": 116610084,
        "sha256": "d5baf1be990005afeab3fa1e53bf82aee537ad5ca9cbd0e572fa07a2a877567f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ad8de8ee103ad82686373d53756ad805f62c89c5dcfed6d7a5ee02c4ad3e7a09"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.flatpak",
        "size": 67117072,
        "sha256": "70cca6f9f910e139612627e434d03ab4a6284b71b3741b86ecfd2c643663a9f7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9128b669768050955a1726ae77c42a0c4d28f4b0f68986f6182d091b5ad0c8ab"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f52f8f2a0fb71e12e5ec8d7b90768be2eacb77d29cd522f7a1339826547d6f0c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "0b91c2eef077b1ed5565f8a0155c227dacb2125aa7742cc7ed00a2b4e55cc7ec"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.pkg.tar.zst",
        "size": 78272958,
        "sha256": "242ae527d75f4bce4a6ec453c4022fe1044adc2f0ad7b8ba458bebf5cbabc2e3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5fcacde0ef8b073f6b83912d56181e296ed47ef884e59aa09b12abba709a3501"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.rpm",
        "size": 115341520,
        "sha256": "e6d627d0b6093b60879e3cec1d3b34872be48076c0e6ea35bbdaa4b8e691c413"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b394ff1b63779ebb22b719fd0234e136d78f8629f33a27d9fd832247b12d988a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64-nightly.tar.gz",
        "size": 64384064,
        "sha256": "dead6097894d98ff67779a378b7827abd3c537235e0a8051220913839092a3de"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8c9a75a55a8c8ba72d020a13bfb2b668e035f28bcd20d2ba4825016aebbd66a9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.AppImage",
        "size": 108521976,
        "sha256": "f02ae1d188e72d89fe4f6a669e1fda7be7c673df7b66501adbce689c7861ed10"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3ad9199856ce1511de4b8c6336721a74add2a2dcf4ca135755fd79a4ce7802f1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.AppImage.zsync",
        "size": 185807,
        "sha256": "397001ef8b1feef6db16e5594a27abbc0d57412d996bb88f239efd77a707de19"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6ecb226b7db3bc47fdd85f8dbd19f2ef626e9cfaa5ae126fb3cae98521a4adb9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.deb",
        "size": 120573504,
        "sha256": "101d874cc6fb2c706a1b0f9d636fa88ac23e1ea31da1e3c5ba9b5237245f4930"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "15456b76a11a4e4d9843af83f00ae4bcd075efc0edae9e50b4cbda4adddd35f2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.flatpak",
        "size": 75207048,
        "sha256": "48708cbf5f51c3c556de8e3acfff29a390de2fbfef36ebcb65544d4297483589"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9a7e3466083f2416d596bc9f4552f37c2682d0d80653cc73caace1926312610a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "b064abec1da0674929b5367b16efa6a639a1710ca95cc00fd4e0766122e3a67e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "f22f1c7b7602ad32ab5d4495bc547550548e550f9f18e30319073a1b73987f28"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.pkg.tar.zst",
        "size": 82073910,
        "sha256": "dbed44a8c0c08ca97db4ce64d8833b05ac22f9355a86f72b718fab4f3d96b56b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "27d6e39f906049f2ac50436c5797cb8d799d40c5d03f557163e1418400e441e0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.rpm",
        "size": 119713089,
        "sha256": "faf300e67d3f353d303ce9be689d30b647c7dad9a17918c87ad803b3c4a8d0c5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "86901e2d38439bcee86c39f8b847fba750444b694bedf6be0f8434b2eec63cd7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-macos-aarch64-nightly.zip",
        "size": 56663361,
        "sha256": "2caf40cf0edbc52673e4e936db010500da76b9affa7f53113f9eb4fbf7959cb2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-macos-x86_64-nightly.zip",
        "size": 60689518,
        "sha256": "fcf7a1df7008ca4953f82372ef62c8413c58359472f1e4c0f6d8343d1d54b4f2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261226.51881104258.1.g7433b23e9f4e-windows-x86_64-nightly.zip",
        "size": 59795925,
        "sha256": "d6a350ebebbf8af0de89784e6db60329049970968f7ff87a2bdd3f605d110727"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "6d6405e9f9d8edb841cf02a0ff2ed3d981e21db9893c7b98790693e0ff909624"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "8695edf3f6776ece13ac7495d53ef91d60dbd612b4995d80499c9e11fa43cf95"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261227.52030459481.1.g411aee74c584",
    "version": "0.3.0-nightly.20261227.52030459481.1.g411aee74c584",
    "publishedAt": "2026-12-27T01:24:34Z",
    "reconciledAt": "2026-12-27T10:10:56.419Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-aarch64.pkg",
        "size": 21569321,
        "sha256": "03f4d55ea6cdb365c910dc5acdd9be15c94071eb019bc94fc882d12f02d646e1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1180b098a2e6299e30098bd9889883feeb61e50692dd2c8df0740a7d31c683c0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-aarch64.tar.gz",
        "size": 29019705,
        "sha256": "885f1d51dccc7f402ae18af0e5241e02d531cc375e1fb086c0960e7f370e3abf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ed00908192cd3859caf05b6ebc1a1c584922d28d4e77abfef07f93b43b91f31d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-x86_64.pkg",
        "size": 22135904,
        "sha256": "c0c4a039004c5b60c3da31cee2ddb1ead7fd96f14e221b442627eb7be771cb5a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7c205b18a0bae7af5144c4269fb830e208fabe0538ed38062522f7355f56e73d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-x86_64.tar.gz",
        "size": 29834326,
        "sha256": "61605f9765cc368a2929532626375e9a551be2f4d02b1657410dd0643c1feba6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c1d801a28bd3ebd313bb861f611706d7bca1c85dc868d95001fe15709e4e4af2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.AppImage",
        "size": 34884104,
        "sha256": "1f76bf1dd78273656b5b05c06b1c2cd7e6fefd316b8ec87c67c64436fdac3da1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d5d370bc7e91b45d61a795b877f0b89c178a3b44f247ba4841d5bf64078f9e06"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.AppImage.zsync",
        "size": 119573,
        "sha256": "b550355361791d459602c7ff46ee835cfb415350dafb363b159f0796a37c2522"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "36683de8e49a6ac873f9459eea9a876e9b22a5d7956bb85221a4c704390a3d10"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.deb",
        "size": 38505030,
        "sha256": "e24a5bb6f0db35303b57da8aaddf0f6a0f84b9dd9d833a1e72e2551d9ee2d028"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c13a26b5ab9a28033de3e5cbe05be99ae0d2313f9478bbbc46f1b9da009d38b9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.flatpak",
        "size": 24989096,
        "sha256": "2d3410a9087b8cc416813d0c0ca1aefd307a2ce3ffbe0ca2598ca57b853490ea"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "43f51921e4f158307f1b38d4f80e9c1ea9b17ac18c843afff6dfbe4133e45242"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1d0258b1893f53ca2d31ea450f1c1a33b678328768e6fd2a2093b91e25024f0a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "e8761ef372e544fc12c17306ac9ec8dda7a74fd5e59b68807c0038c0bde97693"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.pkg.tar.zst",
        "size": 25900317,
        "sha256": "6d69ae6dd4b23f03b91972cbce01009ba75c8b9765a48152a8f57d3f3d7355b0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d8c7f13bc122c960a990e1f2ac63554fec724c06cc269cd50264f26f52f61941"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.rpm",
        "size": 38089837,
        "sha256": "6afee9565fde3a6313867cee5cf58f626ea6c438fa9ebd1f4ddd07be01a032b2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7d5a395b8fe9fd8198c7181b6f561a4cedbe31d6404002c4e437d55f42e4f09e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64-nightly.tar.gz",
        "size": 25933937,
        "sha256": "a714bf485984db0256236282b26f46e4574610ebd619b066225cc54076d25de0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c79c7f55df2e7f0eae8a6594bb13fb627257aae4b9b1e749e5b5394f78d29be6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.AppImage",
        "size": 37345784,
        "sha256": "9268e6426d78c006173fd919f3639979a9288d8d67e4c1e4f191a2f9607b2a38"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "640adf2d52b54ff9cc38db93930b15ebeb4b33aeadb6101fb78483466abc6527"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.AppImage.zsync",
        "size": 127985,
        "sha256": "cd1f9c3d740305ecf2cfb234e33005b8cbb6b27e4c3929bc426dd73dc15ff537"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8dc57c962208da4b92c2d49ec5d3c354d8c858bbe25d2474cad5ca698b235aa4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.deb",
        "size": 40354426,
        "sha256": "ca957c4612a64d87e834c4cfc618a35da6fba597b80ffff9857a9755a57b3f3e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "06c369a49ed21f4ba7fab716a92a7a051ff3b1da04b4acefcc7f2cf3867ca1e9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.flatpak",
        "size": 28136152,
        "sha256": "01ca022e68587511022c6aac21cc1ea50f6703ee15763afbde978d56ecf20d1d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "32a3b2dd289a7a60c7e35e950dbbd4684f71d29147710b6a377e7941dfc6501f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "0df9c97ae63263a7f080f2cfeba634bd8ac7308612e435a4d635de26d08483db"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.oci.sig",
        "size": 378,
        "sha256": "8a938567385db4db474e2dd3337f8673b602b2ed13ba36df4b7fb756df2d7595"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.pkg.tar.zst",
        "size": 29910152,
        "sha256": "b6737fe000d56224b55d4e27d9dc1d514c338345a7ef0094d5ec795c3dec188b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1465d6e95bf8ea6d5e5e16d2e79d5d1a6e9f50cca42dcaa14ba142aee1b00323"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.rpm",
        "size": 40078635,
        "sha256": "64d7935d38104b2302267618a86efb5531d84266cdde1cfcabf93f668ed7824e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0fcf6650d1f7069fa4b96fdce0fae7dc3c94e76433863da19cf6ff655dd6c0c1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-macos-aarch64-nightly.zip",
        "size": 23513576,
        "sha256": "b2ddab738d71fa2b85044e9f4590e1c3cf223bd861050fe0ab1768b1c5ced555"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-macos-x86_64-nightly.zip",
        "size": 25441565,
        "sha256": "524318fecef0ac190d9116546a5c89cd0917543c4a958c5448056902dde4dc40"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261227.52030459481.1.g411aee74c584-windows-x86_64-nightly.zip",
        "size": 25048732,
        "sha256": "3cd81003e0b7a2deea61caa3e1ba3f4c8670110bd702bda4722d680ead858528"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "42da31ee1997f336274a8a58151e766d156e57df35f948a03251017534d2be48"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "179d2525d5e83cd67a31ab46b8d73f233875a5c19b6fb54882cf6bf05957f4f1"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "version": "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "publishedAt": "2026-12-27T03:35:29Z",
    "reconciledAt": "2026-12-27T10:10:58.067Z",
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
    "tag": "v0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57",
    "version": "0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57",
    "publishedAt": "2026-12-25T17:30:55Z",
    "reconciledAt": "2026-12-27T10:10:59.443Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-aarch64.pkg",
        "size": 67793158,
        "sha256": "b39963711d24bebd6621de59eef617c0dd1e7ae16d9dcd9e906aa81bb14ec168"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cfceae12c286adc340a164e39372842b4e012a9a2c279fa1bf694e845d92ba0a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-aarch64.tar.gz",
        "size": 90932391,
        "sha256": "a8045fc0fa1217f7c68b2564f610aa19d28821d0194f421298d792adf71774cc"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "93ef7b280d43ad0b4b5fe21532e8839da3a225d68b4b0bf08c06745995f97e9e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-x86_64.pkg",
        "size": 69452543,
        "sha256": "442e159ccc75ec3c026970d0c111ad6fc1cebc1a34a8726115ce7657c5c2f5e0"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "12a4675d2e97e404fa0dc86c5c64e0a37fceb1af87986f22e4cb54458f0f1dfd"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-x86_64.tar.gz",
        "size": 93360779,
        "sha256": "e518432866f881c75e6a7380422b662cdf9c39750e377f83193726ab6abcea3f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a6cb1b9aba3043c10dfe9af8b242dc2f4ef82c22743ca7bcf16c9c43b7e37245"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.AppImage",
        "size": 133175816,
        "sha256": "e9fc4925afb2dba22b8dbfdb749c4003e850036dd1d77ede3bd1c93604eedc5e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "388028bedce6439653a5abff84b5c3b2cec4c043dbf0f5fdf8063fb079e0a99a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.AppImage.zsync",
        "size": 227936,
        "sha256": "bd296ae1502700a53a1ccb111513d3c711db3d0f440dabe6773e0edda986a470"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4cfeb913474b3ad7b86dcb4d3187499713b3a136e6391d0668104ec11ec23c28"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.deb",
        "size": 147162480,
        "sha256": "673998e14e4a99eb91eba6f59b0ccfdf62326c98872260d0bd7aca15406b5447"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a29a00737fc80a8ad9dd4e26fa4e0eeb5b24232171a195fe1a9a9971bd94e4a7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.flatpak",
        "size": 55491216,
        "sha256": "aca01efd7a099a8c5642fac07d2a59b9af2853fbf3db8262f050e8f365ab15ca"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f1030e8e75adc4051e012b3dc6ac7571818a7ceb4467942ef17d9a843bf83152"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f92cf632c11fd3ed00a2aa97d078ee5e6d45a347d4e82248ee67d90b1bcd3778"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "ae82a777527c6f4bbeca40226d21f73e1b6ccd5406f1e1af449030cd27822db4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.pkg.tar.zst",
        "size": 107261720,
        "sha256": "1d99e22116e0b3417823fc79cbe0066250f29e0c156c7fb9921d08901b4a0c7a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d1eaeefdaf32b42fc58ef4b90df2b63cfa27da12c2f74bc966ef9ba965a588f5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.rpm",
        "size": 146002202,
        "sha256": "91abbe5980a122d6e2401bbb5af6e2eaf698641fc0fd0046f803aaded9b6fb34"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "6b807776d789c56a67c1b6073e409d42400ab06554a77ec7647cb9264e41cb10"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64-nightly.tar.gz",
        "size": 91929427,
        "sha256": "10a8a5bdadc109b814e4b8fce73a9f8a0fc4973cb6e81d09650d2d5b7f96432f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f5602205c1ee8ecd1a991fe524f0732d5ca35cc2a77df556027aea17b108b2be"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.AppImage",
        "size": 139725304,
        "sha256": "9539d57799cfe42054dab71865dff40dbba10bcb569c6059b90b817630b2c1ec"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "70701b907d0abc3e2005d6397e2bd879f743659408a7a3b0df0cc32e64831b35"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.AppImage.zsync",
        "size": 239127,
        "sha256": "d97f6c4caffc6bc5341599ec3b5c8d1606cc0e0d30ae8c7b40e328b11c1a3a1c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "14d64a78b39ec71aa4ab420ced876b54ae54653d5d258fb44f40ed0611643522"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.deb",
        "size": 152349198,
        "sha256": "9ebd5dc781b36f699bb8692ae3fdf8b9787f6dd43cac49443c178da1725ae693"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fbb74fcf7d434ae7d50a3e4380b0ab3a4b0dd85c70696a145354440d2dd0708d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.flatpak",
        "size": 60256288,
        "sha256": "dad47f134d5ccd81b57a9610fe158c9ee76ad12d5e550c2f068d8f91cbde87ab"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e4a8062368057a052144a586d8bf736fc23f00a22271fa7cdf342743865aee65"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ba34c4114550d948f1980a7b2980e2db29611f19aaa636861cfb73e719411f5a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "0c0f93adea49bd24cddf92628188e8719b032fc9e62d259f635cd7752f046617"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.pkg.tar.zst",
        "size": 111970125,
        "sha256": "c142144282b7cbd02d4b0c9707d98ce31b621d8136c16c8a53f810781946f385"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ade6ddf4c65a5c614b89c37c7c3dc5e248477e0ebb324403569512ec38bfad1b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.rpm",
        "size": 151488989,
        "sha256": "9a3db1ebbf748f256c881e20bd851f8884113c19799466c4e2e9b493e90c0677"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0e6dde5c61fa8bb30c6d2ce3b3f83f056b64d94575671c6b188f95acb1b328ad"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-macos-aarch64-nightly.zip",
        "size": 84765229,
        "sha256": "e397ca83668b41a664ddbd6684e3f431979291efb2746ddd1f74e5f70622c0b7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-macos-x86_64-nightly.zip",
        "size": 89131672,
        "sha256": "0a942bffce8fe18ad932702e88bfcd5102ae682e35c9ee73c8a03db6c6d44706"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57-windows-x86_64-nightly.zip",
        "size": 85659550,
        "sha256": "4700ba259ed9a410f09c5f87d907bf063db0e1393420a6a2bd3da49396ee98bb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "39fd1a51b9eb0b52c772288421031c9b848cfacbbf807a051f2ee0341d305444"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "92bd40c868978f0bb850852ce3ea4971fdec2eea238fe6bfcd3207adada55b7c"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "version": "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "publishedAt": "2026-12-25T08:12:00Z",
    "reconciledAt": "2026-12-27T10:11:00.399Z",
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
    "tag": "v0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67",
    "version": "0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67",
    "publishedAt": "2026-12-25T06:27:30Z",
    "reconciledAt": "2026-12-27T10:11:01.057Z",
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
    "tag": "v0.22.0-nightly.20261227.52072337923.1.gb7252ea96902",
    "version": "0.22.0-nightly.20261227.52072337923.1.gb7252ea96902",
    "publishedAt": "2026-12-27T08:47:30Z",
    "reconciledAt": "2026-12-27T10:11:02.666Z",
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
    "tag": "v0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae",
    "version": "0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae",
    "publishedAt": "2026-12-27T06:38:21Z",
    "reconciledAt": "2026-12-27T10:11:04.211Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "292331a1db31540dcc425efc976ccabdb50ab4c18e8d78b09a788d6ed35a72c4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "87d1a9af9aff8a4c4c971f766e237e995f93b58a4c2139db1827f302e4dd4f71"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-aarch64.pkg",
        "size": 30750499,
        "sha256": "509f7e662cdec55bb55febc294368b38e10157a93ef388fb51a5bf3967ad58da"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0274715a57e548e0b8c58ea98766c7840db8aa2c57455da205b389d04cf89d81"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-aarch64.tar.gz",
        "size": 43304014,
        "sha256": "f3af15a1bf07dc4ac871e969d2af31cf586deedd23ad83eb0ae573a673532be3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6e1ca03d6dbfd7c932a77ffed87f189a292ced55c69ddbd456cbe304c845f53f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-x86_64.pkg",
        "size": 31376082,
        "sha256": "098df013b4362970a00b430ea1d554a9287ef0d99ca12091dbd413c664bf2dc0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cdcc72f112bed16039d367b51fec2f87a473627f446c676e79193fbf7e27a210"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-x86_64.tar.gz",
        "size": 44175542,
        "sha256": "88ad214290786522a675e70deed05bec614d3a8f0f31137d88811b8182e5f0d5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bd2f46dabdb8c9deb94d080d425691896a70ec24ae06ab81689d3325cb561366"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.AppImage",
        "size": 43223560,
        "sha256": "4bc49de2a2ea7fc1f989193568f321853728afd466853255f288bbbf6dfd041d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a5c389faf5fcaff9c32af72aff27cbbf48f398216cdb6b3c4c378b9352e7339a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.AppImage.zsync",
        "size": 148083,
        "sha256": "54bb4b468841faa3f0a2791f670f3a4f3be328ca51ae70ccb01f347d2d4057f0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "74f4d0d59830158622745d8b965bd9f71de4bd100ed61b64c1d6e74c54884c88"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.deb",
        "size": 48942884,
        "sha256": "0d07d99514138a284a42cea203f8fb393a41c70d84fdff6a4afae74588112f3e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "806e09c116a3e18ba3641f1c7e39cb81b74b1833533e5f3e4d2449aeb0eeceb5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.flatpak",
        "size": 27881584,
        "sha256": "2db52ab35b892e4263700a12f9a3e3b934e9469a6e94a181a11cbf7f15f4881c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b2876070379d3452207d69aee4f40d9bd4c945d6b2c5484a614eb31c344678e0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "da065ed2440e6496cad51237ab2be411b24d79d5a9eca3acced49c6d71f735d4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "0a0474af44165cbe8da33793334ecf334926625f64c82cf14176a9d18e891c1e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.pkg.tar.zst",
        "size": 31920964,
        "sha256": "fd93cf460a8d2995a3608b99bd93c14e76a33a78008305db7b094bfb7ad11cfc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "db197f0e10e69937552e330899363cee965612201d10549fc30b2c7fe45393d5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.rpm",
        "size": 48395653,
        "sha256": "2379cd239cbecee481dbeb8204e6987fdfb371fd8cd642e778a801c3694df17a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9c9fca5cb4334a004cad4dbbed816d94372145efb8ef3c768eee9f7c18238387"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64-nightly.tar.gz",
        "size": 44364245,
        "sha256": "b967c090f3e3116256786a0927eeb2f832ea73e22cab35b7892d186ed340fd0f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b5c363e037b021da245a32541a1d4ea4bf1bd739bea3195ff68feac5818c4073"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.AppImage",
        "size": 46029304,
        "sha256": "2eed0465b7cd8ad3d8d406f217a93473e836ed094678337ab7e0c4765af5bd9e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "32eced1eea0362f89d695320355c1234e93de4624cefde2ca89fe1fc6c504b3c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.AppImage.zsync",
        "size": 157671,
        "sha256": "96f6c131fce2a39dca7767ddacfd46a133786d1e286322760e403404db3cd5b7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "dc99071357cdd902e98c96e98256ef0fd51de48473a873ee0020eb213b1a6855"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.deb",
        "size": 50908154,
        "sha256": "87d312fceb11b3702a91644b50da80fb1a846ad3c8fbe497fb7585557e0d74e4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7fd5b0d8c90294990bef06d4d2ea64cb05f2be7b59255711d4e41e127326dbd0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.flatpak",
        "size": 31690928,
        "sha256": "6fa3f2fa7b9f62766e586c157071fad1d2df658882dd20db767de47c96ed45c6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "bcfee7f806d7970e74ae3f6e67c971bda79682271bf13936e4810f92dc6ad3a3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "1525c684b1425c7eaec1cd251f2dd93e9a4a4a365d17a932fb44b54486a6a0f4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "3cebc89f742f3f3d2d15c74ddf37dc422473fe336fa1780f78b0dee2b6b6d2bc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.pkg.tar.zst",
        "size": 32732291,
        "sha256": "826f3b764d624145ceb18dd04019edbdcf46cb4c0e0cb30829413fb10a453c35"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "504d01af1b75b94d9dcb700db8a2e9c6226bee1b8fd07de052cf2c001ec913c8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.rpm",
        "size": 50518915,
        "sha256": "b38eb0cae732f72873add41b4882a01fdf42d9234377a4de708ddcbe0140f48b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "16cb56f6782a28ec761d72d44904be641f8d69f8998369ed057d85282a26c04a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-macos-aarch64-nightly.zip",
        "size": 38130357,
        "sha256": "1888714c789ef76af062e1ff26ab25bf11a1ce1d583fffeb55b75af54e997e71"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-macos-x86_64-nightly.zip",
        "size": 40855598,
        "sha256": "76d8b83c7c846c4496dd235b30cfff41d32225e072dee623e6c67222852e774a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261227.52063281721.1.g3f9992e5daae-windows-x86_64-nightly.zip",
        "size": 37172703,
        "sha256": "d2ecb5eb55d4250e612723ab9730cc5b5e0b0e333fabd49cb0767b86b7947830"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.21.0-nightly.20261227.52035347061.1.g5231addccf8a",
    "version": "0.21.0-nightly.20261227.52035347061.1.g5231addccf8a",
    "publishedAt": "2026-12-27T02:43:49Z",
    "reconciledAt": "2026-12-27T10:11:05.910Z",
    "assets": [
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-aarch64.pkg",
        "size": 66177607,
        "sha256": "11105297ed1b420df949f593a2fa9336a8011c956d48870522dd1ef2aca9eb7e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "be726cd5af5136777ae2b5295c0b481e341b2699323e657c0a3c85ba4d69dfbd"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-aarch64.tar.gz",
        "size": 93080022,
        "sha256": "c96fad2617c6573c1276853be01f44956c195cdb4a6b9be4f263ced7cd462c87"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "cec21d2117ae1fb663596d89792228bd9dee53ccb114c45a38160698b584206d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-x86_64.pkg",
        "size": 67072593,
        "sha256": "5e8466e66682d49d1c896e040e752acbcae6df255b514abf5b30b4c254e8a2e2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "006e35d5649535c9050d3b334f91a44c9325f6c5c69e93497b1e67fd8f31f12e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-x86_64.tar.gz",
        "size": 95563121,
        "sha256": "1cdb8c6b304a5210e4e54f7c8420b4ab9d6c96eb4e3343c8483cbb8ebf901cce"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "492a546b7c5248b3d7ac9a3fbff1e76b0bb6c23d51a0aa16ce76795e57c22993"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.AppImage",
        "size": 123402760,
        "sha256": "ddeaf308f4540a547dcbded64bbea3e6d92b6bcdcf5b7a23ea7aa7389f533a8a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "67f9f5f736f47bbdf09e5475a1fbf6fdaf42f8f2d73b48e89ef0a2dfa2c4e1e5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.AppImage.zsync",
        "size": 211236,
        "sha256": "38a4110b91b91f8d62990a89ac5c0d30e3f3de9af14907163ba8e71e67cb0467"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0f94bdb39980f46431657f75fc712b144c9ab3fcb534c5943f41f2c13c922299"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.deb",
        "size": 135653174,
        "sha256": "3177925de177ad7537e76949c622bb30e3505387395d60f7956d9c768d6ebe29"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "daeb348e3592ddd41a4f54113510ba3de1f25a997f7a150228e08861f413fab5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.flatpak",
        "size": 85141792,
        "sha256": "9c67034bae68caa81d4615439b8e1cd51c8e8c640955a7c0102f62b7e75322c4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a8ecda27e3d24a5201597455de86b51f8f2ff27db33a2997f118e9c3d08ad320"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f5d97656d97ba904b33ea16a8c43e6e255a2a41a16db57290acf99e311d76ef5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "b52f09979ce0648aecc0043ca8e79d510e38054c69cfcc888aad2948a1c99ea5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.pkg.tar.zst",
        "size": 94240450,
        "sha256": "dc5fdbf327215f76481b859d2f82731ded052f9e4b89e38b7b59a36f84197732"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6cefa222d3f9e61b9531bf09c62a9615cae64a3be106ac2adb98a1e08d08bfe7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.rpm",
        "size": 134844283,
        "sha256": "47663100f1bc052a66d1c40857e982c42124cb23550d1887cb7291e3dbe79ee7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "84ef0da5d06c4720b6d46c0cda4bfc8fd460f536eef36680d6ff352a99ecdb0f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64-nightly.tar.gz",
        "size": 95162985,
        "sha256": "8cafa6ffd78c3836fa46f9ee52eec57fda073db6e522e1b1afcc54e36df511f9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c88e2d021f457f27818345fc19d209421fa7451bbaeba1cdbb911209723bb8d9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.AppImage",
        "size": 127691256,
        "sha256": "f5a747d185187a466c09484bcb9829b6097f9cc697bc4978e51bee54c7b699c8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "1e1f92dfba2b4c993982cce424599d3ccdbb08aa73469c5a36c2997dbf8b7d0b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.AppImage.zsync",
        "size": 218563,
        "sha256": "eab9c5945906cbc0c24879237a1db70bef0c525fe7a446323129192131ef6d54"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ce6e26764bdf8faa16848872204b7417a308d8e1877eed7c718513dfe20fbe46"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.deb",
        "size": 139821318,
        "sha256": "b21b2adb5a390099eb7acffc50508ea769f8b65959da78813932502c19dccad6"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c37339b84c435754807b82338edde946b42cac1a737bfcfde323bc48bb2af89e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.flatpak",
        "size": 90435792,
        "sha256": "7efe7770cb9df5a309fe27ad80fc33957c34bd7729fbe1372ac80f72ddef325a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ac319801834a177fceba7b3c53a9a49d086e41be67069bbb542f8f1a79d6e566"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "98b3e3b95373239ce2d0167b6a78d81bdcef0b0c600de950ee7cc5eec528dad7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "8deba9d9c3933dd3c8c10a6208336a8326c87c2987abd27d2539574ae9c5b278"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.pkg.tar.zst",
        "size": 97423973,
        "sha256": "5bcc6ddf81e9b07406088ed9e899b7df6bd118ebd60d007c9c6dc49e4c5f4c7b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9745627978328254ad43db5dde5be713c39067a937fb4649518fa8f15eb04d1c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.rpm",
        "size": 139185950,
        "sha256": "8b16d20efc5c0bd1e64d1d961f6eb92d4c5e0ddd2d7b26d67a4905c940bbfc27"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "14bf015baeae3227fab05755b902619f30a4fa7a89240251df8b430261cc8482"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-macos-aarch64-nightly.zip",
        "size": 86521947,
        "sha256": "7e5a24932395517af854f7523bc8bb74d5cf7c6c849b86159bc14ca6937ad3f4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-macos-x86_64-nightly.zip",
        "size": 91652772,
        "sha256": "df2445b790398ca756a491655d743d5e994349e46d70241793187fbb293c84a8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261227.52035347061.1.g5231addccf8a-windows-x86_64-nightly.zip",
        "size": 85865742,
        "sha256": "46c4666e152563acdd6d2569f6c2c76cf1b08adb4898fa4a97bc214ce3439a4d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "e271980490460a7fc72aeca919ebe728f9a1618f9431a6c7a1db14a2b536c366"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "e1645ec8d442b8041157b9c6d437da6cc3e21c1eb127de64311e4809672b6f15"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "version": "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "publishedAt": "2026-12-27T02:05:10Z",
    "reconciledAt": "2026-12-27T10:11:07.368Z",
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
    "tag": "v0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20",
    "version": "0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20",
    "publishedAt": "2026-12-27T04:44:48Z",
    "reconciledAt": "2026-12-27T10:11:08.803Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-aarch64.pkg",
        "size": 44868048,
        "sha256": "48f956e53055990ab6ed4923301bf26e48d060a4fe3f0511385f99a2da5cb03b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "65612d5c21a1d7517bf15c97fb41b2849850c5f95976e0afe6c1bafb5fe44a88"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-aarch64.tar.gz",
        "size": 60434973,
        "sha256": "64a2335aea70c799689ce6f16e1fba020c160dc126b3d32b6e262e920ddcacad"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ff953b5657cc94a68493ada9ce65ee33d276f19f9850640504b8fa9635bf06a6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-x86_64.pkg",
        "size": 45548471,
        "sha256": "54458f460d89cbdf4298edf1ec1d07ccd9c38c056f06799a849f120daabe869f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "af88d9c698a7d7b0616686579589c31ac2d7f4d74938418f96ba0a2aa347de8d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-x86_64.tar.gz",
        "size": 61048369,
        "sha256": "842766a472af27026ee671754593616a97f747e3353eeadcd867058e2f2502d4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e3ec173a22225be720c1e3caaf528a2b97f99fc864e45acef00f06ff99aa9ea1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.AppImage",
        "size": 63040008,
        "sha256": "75e3c5800ff51e20c137c335e187f3d1f242197c5c7016a5e76890990579cb4f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a674c49f896a7778569ce5e24a59d70cedb924b460e3c6329bb2bd6b3fe70f82"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.AppImage.zsync",
        "size": 215813,
        "sha256": "29523099e2d2efac3e846b084e039e4de955bd3e2a1a7abf1d0ecd602c2b472e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "47a3f7dd3b9d6d46d38addfbdbbe442ef4ced8e4c850c695b38fd3a01db5995b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.deb",
        "size": 69092964,
        "sha256": "c0501b59058113648c232b30d69384ef570f9452027042a18e17ef33f991a4ff"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "66f9260ee05094faea9ab7af9d566f6a25e0aa5ba696955873ead83fde007aed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.flatpak",
        "size": 45096264,
        "sha256": "dea889358b8ab5e73419d87c528cfb540c70ab3c41382236af9333d54af226af"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6e57c35b0d67d82b1d04c0f37724831f76c08b4a453b47eadb59daee8538bfd2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9f19137e50f672b5a12e0d4154b6f4c132ea6e5b8e6c7202b49fc1bf130494a9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "20887e46e277118add3ed7640ad4ce0a8554a0d6632850b19080d249b02724bd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.pkg.tar.zst",
        "size": 48230241,
        "sha256": "afd6bd44e2a98214cf497897a584489611b0b5c903421337029e7ae6675cccb4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9c03827e5e4f0d5df26ea0f1aba2cf974e6de3943b5b70a7bc41a933e52622d3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.rpm",
        "size": 68537815,
        "sha256": "b68847833c1e5b850150619843fc69f047294e3eec597c3abf8207dcf1ff3382"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "95bd868a3da35a5724f224a8047321b1b09bddd869e672e6415242c75056a811"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64-nightly.tar.gz",
        "size": 61126676,
        "sha256": "792a4adfaf158100c57d2cdceff9ac368f78df4a72ecd85bea2d49c1c24fe174"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d1924160f3ccec90a1fc29e8d2944bf4497ebb02ce3f44410761f1b297c590ee"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.AppImage",
        "size": 65579512,
        "sha256": "7cf73dfd1c0c6af50a78bc2875cff08656df436aa8dd5fd666b48babf2bd5fd8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "65a9f7832b865efffc0e0c18ca2ba66cd478c7b2abf8cbdfcd0614b4c8e1b140"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.AppImage.zsync",
        "size": 224491,
        "sha256": "ff4b22be6e849e47f5f381be5abe8963cff5c680eee21dfaca159d34c9c0aca1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "13175793ce12f3a32a6cb3a3b6426260434305fc75ef2e91deb087e31cb97a61"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.deb",
        "size": 70871604,
        "sha256": "90b0afce097ea9b37d19b7ad46367e07245e7f881585cf05eb3c5c917518c151"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0aaba24c069dc3120a33926cef5be0dd1be53df0f7c8bba1750d4f8633b28d2a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.flatpak",
        "size": 48455096,
        "sha256": "58d772082a12773828a5968c0ca14994ed4955c7e57810be580263332f917150"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d74191f3dff33520dfb58d369a43a405913fe24b52e8dec841a41b62e1a9f513"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f7a1ccbaca9f6a935bc240bf5fca0bd61fc31c545b647299be0b871578c349eb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "88e6f986efd28efd753752e52cb7a0ceb1cd01561a82dd441a3a070b2f6f2cb4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.pkg.tar.zst",
        "size": 50226640,
        "sha256": "1a97f3db6441f3e20041ec5d1c289bef3ea7fc508de5261471884a9bb2039f72"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "de9dc1bcb5b5a93dc34f37a8f7213aabdf98dbb84a35ca69ab63a9845bd7afca"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.rpm",
        "size": 70460371,
        "sha256": "960614521737e60a39048882d48047feafc93974f0a1b3a83da4bb98271479ac"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7e7e27394b986f390a0d0ad6f242a813d574d4c7033cdb9190c87eaffcf28451"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-macos-aarch64-nightly.zip",
        "size": 56420186,
        "sha256": "8feb495193515081d728c84cb538b7c9eca16ee15126c0caa273c6658a135bb9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-macos-x86_64-nightly.zip",
        "size": 58453227,
        "sha256": "193cee22a53da3feeb7915e97cb5bb185d763bb5b69a4281b24a8d84dc90704d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261227.52051118641.1.gd9eafe113e20-windows-x86_64-nightly.zip",
        "size": 56524849,
        "sha256": "b4f7f663d006a6f0689b38d6582529b6ccc50ff86b89b097124ec45bac6ec88a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "69ae5b014bc283b2e07c6ae885ccc66658e12957dbda1e36dfe4d18eed340533"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "9533a0ec9f889d9b778b1f6dd7f4a92f8d75920140130e0499628509a023b678"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261227.52075660328.1.gfa670de076be",
    "version": "0.7.0-nightly.20261227.52075660328.1.gfa670de076be",
    "publishedAt": "2026-12-27T08:49:05Z",
    "reconciledAt": "2026-12-27T10:11:09.818Z",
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
    "tag": "v0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6",
    "version": "0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6",
    "publishedAt": "2026-12-26T11:04:06Z",
    "reconciledAt": "2026-12-27T10:11:10.600Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17353,
        "sha256": "903157f658c0a261ba2f9bce72d1501ad8cff407d32dbb0094a6bc09a5c9f62d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "ee1b052dfa6d7bbc14c28296530ca433fd1e6460afa3d3ca1d3444750b868c2d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-aarch64.pkg",
        "size": 75939654,
        "sha256": "db01c443b5c678e40d2f500defff2584952911272b89f6edc91e39a8e10a8209"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7efef459098555129106cb0a15128f27d80a8f74a0eb92919ec5a83d856a850f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-aarch64.tar.gz",
        "size": 103869903,
        "sha256": "7881f39564b26b725a328f637c4cbe1188afcf263f10f860aa69764b51b1b737"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "745060d474f5f2021e8d96ad0f1e742ce71d1de80cb3c403b9b03e1e744d8cd0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-x86_64.pkg",
        "size": 77809217,
        "sha256": "77e901c4baf3c347543a903f2a5254863d6513c533acd6cc35142eceb2d529c4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "55dcd1a478da8abab293f79e6773bf39372aa4572e8ab9ff26232698beefb504"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-x86_64.tar.gz",
        "size": 106314038,
        "sha256": "646487c94c853f86841d56a8786c24e17d74e844d123b32149554106cbea3e1e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "428f277db9264452b74b7d89271b0ea0cd6e396f2c3137ccefbd859eab6f4967"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.AppImage",
        "size": 145594888,
        "sha256": "1861992b041e1f51489cb41af206002e14872005bbeeb952843def1db8505225"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d3e55424b813db75ac723d2d8256341c7695e72c9ee920a7b799e4b2701c067d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.AppImage.zsync",
        "size": 249166,
        "sha256": "a33078e7228f57d68511a79dd1f1b178bd72fb4b77a857b6291a567ec4dcf94c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5b8204cbce267bf9dc5682c24c63ea8bdeaa1ef1b31ea627591ddb7aca2d899a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.deb",
        "size": 160818596,
        "sha256": "dd043e390dd3e086e5a01c27eca0819b76efcdd25edf6b2b3a6ad799d55784d0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a90a7db1a26e0a961bc44dee174a70e4188dc7c4b6993b219c22a11783d4cff9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.flatpak",
        "size": 102786984,
        "sha256": "fce905e012365564fe84fbbba54e4e705addf0663b7186588f48326af90fff5d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4f65ffacc08d451630b50230bd2615efe47c4d5284f8e1cffceccbeab03e97f0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "3ca78aa8b06cf7a625520e02fa7d9fa350a90d705a01a2966600b8211b0cd7b9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "b8158e35b0b522859fd0f610752972c175c28a8fbb48669d49a0198d97b22fd7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.pkg.tar.zst",
        "size": 115740137,
        "sha256": "28ee11533361f75159a291c63710f379ae2d5612314c92ee43085849451b8742"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bfc2266ad328488190cf219ffc59731db8e12dad5871787ed197ae103f9387c8"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.rpm",
        "size": 159449909,
        "sha256": "d60187a04a55cf561acf66ce64ffc66426607254e97c7a0e15f59963f45d2d91"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "d8b15906c0ed00fbe74f657cb39daaf782aa9f6568f975ba4a23a0e814e1d795"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64-nightly.tar.gz",
        "size": 103861450,
        "sha256": "06140950a3f4d3da110db3d0ac23da06b0ea1c7bcccc4e3db83594d8c3ea490d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "19d4c0dcd2be4c6a947800ebc5a75e19793c2e2ea653a12f808ab359e293811a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.AppImage",
        "size": 152594936,
        "sha256": "d134b3b411caae00497c049598809715b0a97f2f2efd564bfcf783d4ae536103"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "932a8fa0895c26db59be69fd2eb1a7718b9eac88c2ebb612d3400b3b7afe9336"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.AppImage.zsync",
        "size": 261127,
        "sha256": "d5fa080284c704164ca195955f974406d5da72fdc989726a615d62a2de8a32c2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c9e29bcd0f898c5a1937d2a8b75f9a55b2e423dbed8f5faf1fee71522b73d1ac"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.deb",
        "size": 166221564,
        "sha256": "f8cc3a953ddcc0ac34ea6588d943ccc688663883e9e66f73bfd2deda14dac5d0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "492566572a1e002e64fc9a9d263390c8dc5d3912a06f4d186eee7601fcf588df"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.flatpak",
        "size": 111459112,
        "sha256": "af78cb48a8beb8775daae623b019ec67ce072356959b219a5bc9b7cbb2d94bcd"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "246dc7699861a2c4fe67e4b29031382e078341e9e72d1a0fc25c50835d118cce"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d8fc547970511d92878174d8aa6279950bdb6386b777db2ca5aad0e904dec33d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "9654c5016fe63714b544182069c1592a644fa92a638b9afb58cc5e25bb92f959"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.pkg.tar.zst",
        "size": 121037477,
        "sha256": "05f603c7bce951cbce24a4dcd3e79cb78567346c0c6200353c316af7b8a610fc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "72c60dd32064db20dbbedadfa7a71e3e7e8d09b8e22e2b6d46f2e68cfdb402ea"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.rpm",
        "size": 165172481,
        "sha256": "000d07576aabecf11b686c4cb7d489b416e9303ff56ac2666a37b21c9abe2e45"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "632201af7c47443e30a76d670f7a0a580b50589336fc607348f4394c78763b5f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-macos-aarch64-nightly.zip",
        "size": 94481853,
        "sha256": "5ae056c8b1c325c918c1b8b84e360b09e38b6016a7715749c3d5ff6aba5bf018"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-macos-x86_64-nightly.zip",
        "size": 99776914,
        "sha256": "54b24c9f659e92d201edb741993c91b63c60d6f07016bc5ffd387756c7cc48aa"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261226.51922623724.1.g2df1377b89f6-windows-x86_64-nightly.zip",
        "size": 95793263,
        "sha256": "efe016dd709eb8a5d402de24f6111f4c897629cb6e4fc7056c38adf5df287cde"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "version": "0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "publishedAt": "2026-12-25T15:12:19Z",
    "reconciledAt": "2026-12-27T10:11:11.215Z",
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
    "reconciledAt": "2026-12-27T10:11:11.562Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.74.0", version: "0.74.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.74.0-nightly.20261227.248.1", version: "0.74.0-nightly.20261227.248.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
