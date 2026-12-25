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
  photocraft: { tag: "v0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa", version: "0.24.6-nightly.20261225.51728791796.1.g3d27be07e0fa", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", version: "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261225.51714183710.1.gf34bf1353227", version: "0.21.1-nightly.20261225.51714183710.1.gf34bf1353227", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67", version: "0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", version: "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b", version: "0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261225.51719926122.1.g863aabceaca5", version: "0.3.0-nightly.20261225.51719926122.1.g863aabceaca5", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", version: "0.23.0-nightly.20261225.51703166280.1.g2031c067ee96", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57", version: "0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", version: "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", version: "0.5.0-nightly.20261225.51725143843.1.g90845e4bcf67", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430", version: "0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261225.51732600223.1.g50ead0331726", version: "0.21.0-nightly.20261225.51732600223.1.g50ead0331726", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", version: "0.20.0-nightly.20261225.51698577701.1.g9b308ec5f201", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261225.51719955690.1.gad582b308112", version: "0.22.1-nightly.20261225.51719955690.1.gad582b308112", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26", version: "0.20.0-nightly.20261225.51717638207.1.g88c5a8e30b26", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261225.51810730899.1.g1ef349279e54", version: "0.7.0-nightly.20261225.51810730899.1.g1ef349279e54", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130", version: "0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36", version: "0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d", version: "0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-25T22:10:51.246Z",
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
    "tag": "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "version": "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "publishedAt": "2026-12-24T01:49:01Z",
    "reconciledAt": "2026-12-25T22:10:52.666Z",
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
    "reconciledAt": "2026-12-25T22:10:54.038Z",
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
    "tag": "v0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67",
    "version": "0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67",
    "publishedAt": "2026-12-25T15:21:53Z",
    "reconciledAt": "2026-12-25T22:10:55.370Z",
    "assets": [
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-aarch64.pkg",
        "size": 182915905,
        "sha256": "b92b56eecd4f3f8cb67a4b6f36193c0305c8a7c6857ad2cf4496c997ba787b7a"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5d23bf327b8cdeebad06347c3d0aa996cb70106506539782d1d2e0c05634ff77"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-aarch64.tar.gz",
        "size": 256377963,
        "sha256": "8be80aec89a17ce9837c857be1aaf1479c67ccca680f568b82175447969abed6"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "aca3d7c2ee552b882572c5a20e11e6fcf141f88e057dedc3354855aab212fc99"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-x86_64.pkg",
        "size": 180363996,
        "sha256": "87b4ca5ea1350dce64082b761078097818dea2f5a65efdc46ac90e19f1693455"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "50372348ada7db035724f580df4a4d0b45eed61fea8e91c1b565aec465355380"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-x86_64.tar.gz",
        "size": 253721185,
        "sha256": "41abb70999ceee2a1da77b42eb4d33173714aae6ff620b3bbe1befcbf4b8cb68"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c941f98eac059bdbec30ca4226b54177f90305847b261f5d11f895b58aa9ccd7"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.AppImage",
        "size": 153397768,
        "sha256": "c25c9cfe6c91c10e1bdffe7b55c365c2ae3dce3bf77d5d90cf6557e9216cb8a4"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f3bbaea0150ccd3477422c6b26ccd382bc7538555b2a67205d1eb447a6dcc944"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.AppImage.zsync",
        "size": 262499,
        "sha256": "ac9d2bbcda86dbe39e770b39db8ab7afc3248db22ec9ed947da961950018958e"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "db7494542ebdbe1a351b6e815c3a9e6a50940f9f8bd0919a6a38aceaf8adf421"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.deb",
        "size": 169242682,
        "sha256": "c82f2451915c196af85155c2f6ff925184fc249d1551096bc60271669f4e6cc0"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "aad72db25062779f497d1364767f960edb62925e703c17085f3f7d1e12f47fda"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.flatpak",
        "size": 110148360,
        "sha256": "e6a60a419b5d6b71edd5864bc2474908eede7428070b8e237c87370f045e73ad"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "255e3adf09ccfecee851c40f16664a37371eb26053de93e9e7073c71ba223704"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f783be3ca9b6da69e396f20dc775b01278f033be897dd491902b846d1f887c3b"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "4cf57f67498395fbc505c3b319371d26ad8e338adbe077e95dc9a4bbe30b0fcb"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.pkg.tar.zst",
        "size": 123853289,
        "sha256": "15a5e2c8a056abda3dbb3f7927a5e45b72ae4a0c308d7b1f5e886b65a07fdf8f"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0a86e125d9eeeb83d6658fea5656a8e650838a27a7018dbbf13de91d5ad4fe1a"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.rpm",
        "size": 167938659,
        "sha256": "41009e3d317a129120d1b17785dd888288564d683420aa4b666bba0522f960a4"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1214ac3cbb3d7ed40eb355a7de097e0ceda95097e5639b7118cc099a8e3c1b1a"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64-nightly.tar.gz",
        "size": 93971248,
        "sha256": "d1c1d3084e2835d66661b9a0150b118ca9b49050d4768d280bc546e6209722bc"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3d39dbe7211f6662b0e1b154329e5579d0024fdba7ba8ce041676a44168b1793"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.AppImage",
        "size": 161597944,
        "sha256": "6cc21c837a04ee3b74dba8b3a03521e8a77246ee198d22be963fdf7a8d91729e"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "48c70f2153c04e9134d107a4bfc8a9b31d71c8ebdd62bf847ffff408d85e910a"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.AppImage.zsync",
        "size": 276511,
        "sha256": "f558e5f5fe312431f4bd740b17dc6c54d4db3e41c4196c8a69cc116528846f81"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a2311b45a2e028db7cbfba0d2a63fadda66606172b41f41a42509fa93c8feaae"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.deb",
        "size": 176296536,
        "sha256": "7800f68d5e74064fc706f97184c6cb7989a0c70d72ce163146fb8f5012dcfb61"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ee142c4e272a4494c7cc00f55032d9534303473a166fb28e6b15630f2267fdad"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.flatpak",
        "size": 118636448,
        "sha256": "f115217e1c508328f4c155bb677cb5b97036b4ec66306bc6b6bacf64e4ff0985"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f178e3b2a2df8213a8106877e2e8deba3612443142ba85361408499103ef38b3"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3bb41177265dab0638ba0e960966006864f5798521c348afaf9f2d4662a81bb6"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "3d9ffa6135ffa9984305a8982d684d54ad5091d87f869e7fb9747149b2d0e78f"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.pkg.tar.zst",
        "size": 129039790,
        "sha256": "da182a4014ae27b1731815fa5a13f3aa57722c39206585a54ecf3772a366527b"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dc8a7dc7711161f02b5c504f16dfaa99fd24b105e8ab5eb90e00d0a7df1bfb60"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.rpm",
        "size": 175234793,
        "sha256": "1b3c882d5efe0ab3abb091949c54a301479092768677d781d8f8dba950979317"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3208c17360147a973e75c7336d8b075b898756e38cbcbb701daa7e57eabd4b80"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-macos-aarch64-nightly.zip",
        "size": 88386639,
        "sha256": "8e86991d3baa4b5109c0f705d58e2b7cadc1ee5f1114837bb157bea8282d71f0"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-macos-x86_64-nightly.zip",
        "size": 92439626,
        "sha256": "3c007f480093d77211a872a60a429f1415563ceb06492c79aedcbbdb19deba99"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261225.51722689103.1.ge0cf3263df67-windows-x86_64-nightly.zip",
        "size": 85870652,
        "sha256": "02816e68ed66d0cd55f8258d425eceb3687570d2df24e28008f5162b06f2d7b2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17216,
        "sha256": "54d33089e037697b2e4aec97aef17bda9244731ed72bea588ba697c534e3b56a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "21f3d77ae2cef0910d5db553ac0e46b230eaa3d02eba2ff91370029bbe7c0c85"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "version": "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "publishedAt": "2026-12-25T10:06:03Z",
    "reconciledAt": "2026-12-25T22:10:56.864Z",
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
    "tag": "v0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b",
    "version": "0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b",
    "publishedAt": "2026-12-25T16:44:09Z",
    "reconciledAt": "2026-12-25T22:10:58.715Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-aarch64.pkg",
        "size": 49057307,
        "sha256": "671c7869262360fb29c2a13274aee5e87c49b5cf997873f316d92cb92d4cda06"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "015765e8032d2d5150ee768c8e4802e63c0ee2c1d9e2d7f2363a17272218ebf0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-aarch64.tar.gz",
        "size": 68807536,
        "sha256": "a126a33964749f03806eae1d87a1f7936533ce2562590117b6602297b2d58e16"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1d92572dc484cffb815f94a94a95879bc4eff428b677df92a2128027687f17c7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-x86_64.pkg",
        "size": 50302971,
        "sha256": "148e211426ac6d58eed1433fc1ffdcc59a3d68af262b8efb647a6b558edfd003"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2e56b06f671d8b594e76ca65aa866bafeee2921092b331b5159519f77021e6a9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-x86_64.tar.gz",
        "size": 70834685,
        "sha256": "aeb12dc6e039f487228cbb6f026de4d79725184f29808fb6eb7882931c29ae0c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "45f9319ecca0a9a377b7abb1d5587519a54fedcbc69796d272b2f5212dff6b6f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.AppImage",
        "size": 102013448,
        "sha256": "40449f5629296caa9cdcd86d28132eaf5fce6f6dcc7b7d14399317d1d5262235"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7b9a37a355034ab676543424d6ae39ab3d5684d818e65b7a04d42b991192c86b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.AppImage.zsync",
        "size": 174686,
        "sha256": "017202b60229f7558bacd11320d9f34e1de00c0877ed96db015cf094846f1926"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bbfe6c4f82906e998ce07ec85df9d90f5a1e033f90264b852fd132a07b1914a1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.deb",
        "size": 116078798,
        "sha256": "4e5a79cfe56e3c4c3ad6922bbf815af57ee59c5d05aa4f631ca2336b46c650d5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "dfc93485a17c1cdee7f897000b6e5e963e1e3b8ffafc19b092bd006da4f8ed51"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.flatpak",
        "size": 66767792,
        "sha256": "5c1bfede00088d227c5ee5b276d535acb523732f9d6bd28b090b14c5d1d5b7f1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "8f49ea523e31d886b07b0cacf39b64d79015db441092dd0c2d6238a5a42dce92"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "2fe4cd148080db7bb77221454e2228d942a21a071549ebaf8d8c107ab74fe7ca"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "a8595eb6488a869f293fe0267ec4a738c939368d6bf1a3f75347664d71ce5aa6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.pkg.tar.zst",
        "size": 77875357,
        "sha256": "e10cb9181dcc482ed4f22f76ade88b9ae7036a7615a0316c1aa5f2c4306315db"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c94f3d8a59a7aae1a047eb733ab35009dc47a461dc52862a32dab8d3ecae07c1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.rpm",
        "size": 114806973,
        "sha256": "b01fbe646b5731b4d5e8be6a77b75486362331833f914c723ce7b83527f0c769"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "39e3fe4999071904f3db6114b2e623b3ecd6aed52874e875f06d0a1ba752118c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64-nightly.tar.gz",
        "size": 64057987,
        "sha256": "6a705639ba8da38ccf70dca43f4f2cf6a941e5ba30c51cb7944c4b7ec8bf3683"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b169a7733d5f2b09701aa6dd9ef8df85caacda3bc705b4fcc9bbb1c280f41f75"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.AppImage",
        "size": 107981304,
        "sha256": "bbaf98e383600d4c0b2639370ada422104db0914dd6c7254130b2d22b8b8ae20"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "293f2c7196db9203aff6385e2f8690435eebec95dfc34d93fc9994694ba3f824"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.AppImage.zsync",
        "size": 184883,
        "sha256": "e46082b7f950c0d95c8f8ac37efe6d2a3e4c2dd666543384ff0e03315b9f621c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0cc1bd56da26419962cbd283d84b680b835bb40833e1f4018d101a618dff07c1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.deb",
        "size": 119974450,
        "sha256": "b242f4299b1d8cf923b3144965a0ca51671d1e8a19092bfc745305a951d6912e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "115d798d33b80446bacc6f81e5f373ead0f80733e9a7f5b34635a019805c01c7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.flatpak",
        "size": 74813960,
        "sha256": "ac6cc188b4b0614038e2487391447139d3d4e57450d8bc3a5b4c9cef502f52a2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c1a0362f2b009a59bec0010659d5c8c9b050aea594b2a447a4a5da7a09fe12be"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d8446c1f19ad81f8ec78fe8757b1391f8e12a7a692ab9c87f47e5e2c315cd3a8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "92a3339bd04176db2769d92e258c2b5ed4ab296933c70ad9a4c0fb34070c3dba"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.pkg.tar.zst",
        "size": 81626882,
        "sha256": "7719aaef93c54ae92f6f124f1e3e7a63b0ce394c2fe565d3959bc3d0c434a745"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "61b0246baab0458b2c357992e232a81ef9376a41647e89304431fcde7ac59aff"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.rpm",
        "size": 119115032,
        "sha256": "34c8dd146dc19ba18e924e3a6ace18c7a397a573a5f02903ad78acf002a7c008"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6da277580ad455d4165b391ee57ab35bc35717b0a54eff635fd1f11cd5f9fd77"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-macos-aarch64-nightly.zip",
        "size": 56377666,
        "sha256": "21f3ff459ce2dacab4aa37c12b0f1aa73c65a38ba2ed240b0e8f04e3fedb907c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-macos-x86_64-nightly.zip",
        "size": 60364644,
        "sha256": "7c5cf4da1e8d8c07cb073b858a80c0cb59bb05b11fc0da6d7a6d90ab896c1fd9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261225.51801264536.1.ge04ffd4da62b-windows-x86_64-nightly.zip",
        "size": 59490417,
        "sha256": "03f2ff552ae4be6b18a0ea36c8fd63878334c613de7be7747b9bfa3d7ceabc62"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "1f1a6e913c6a42c1eff990d5da00136338bd66c9bad518858ee1065fca9db7ad"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "28c297f710bed9fcd6193ebbd1f21682ffc1df010ae228c26f77478f5d31513a"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261225.51719926122.1.g863aabceaca5",
    "version": "0.3.0-nightly.20261225.51719926122.1.g863aabceaca5",
    "publishedAt": "2026-12-25T05:29:09Z",
    "reconciledAt": "2026-12-25T22:10:59.404Z",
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
    "reconciledAt": "2026-12-25T22:11:00.815Z",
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
    "tag": "v0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57",
    "version": "0.21.0-nightly.20261225.51806783399.1.gc728e39d7a57",
    "publishedAt": "2026-12-25T17:30:55Z",
    "reconciledAt": "2026-12-25T22:11:02.178Z",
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
    "reconciledAt": "2026-12-25T22:11:03.027Z",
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
    "reconciledAt": "2026-12-25T22:11:03.693Z",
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
    "tag": "v0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430",
    "version": "0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430",
    "publishedAt": "2026-12-25T09:03:12Z",
    "reconciledAt": "2026-12-25T22:11:05.390Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "7deb5302c73b4c9efadef5deb60bc43f56fea21766e927865c5499f6f1b06155"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "519072a67556142bafeb222e5ad8fae33461ec8e63ea440921f1f3b36c596a24"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-aarch64.pkg",
        "size": 87706325,
        "sha256": "3db55a1523ea6f5d169e6c9119c2428371abf3b0103846815d3e88c17471ed2b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f8c8420cfe7d85fc36a4c2cc3f9ff0c06b818a64f418c5d1f7c1dbccbf9fac65"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-aarch64.tar.gz",
        "size": 124273981,
        "sha256": "c3c54657bf4e39b4f2983800f6509f243e9cba5f129ab4167148fb136105f211"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4a23c950ce07b50dd2f642d11e21c2668790ced377f2a80a94e296bbf5a137b9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-x86_64.pkg",
        "size": 88588249,
        "sha256": "f3159ec197101b22f8274f691d44a3ad685eef95a7d550724c09615267c0f06e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e17917122273f2a889978108daad604254eea9cb7f9b88a9cc4be1f1556eaacb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-x86_64.tar.gz",
        "size": 125765585,
        "sha256": "1adfc7c6caed1a68d20d787e82f869f2d40cd21f283d8c867798208f78ddb618"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "50050cf9585585aba93746de68b64585caadae1f5d886aa5ed619926bec65f57"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.AppImage",
        "size": 159377928,
        "sha256": "37b662e78e2c887b48ef8ec436636d66d0b32c0b608b9d9f671cbd603e308d9c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "3c2b6320ce54e1a6b5722ff2216361f7c85946e7ed8617e50c1982223eb9d6fe"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.AppImage.zsync",
        "size": 272717,
        "sha256": "136620b6c6bdbe39c90f543c63f648de7d4a7824fe426931635731652b163dda"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "acf633410ed616027ec4b76cb607866b66ae12c453e34f871fa702380b118ee5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.deb",
        "size": 176658478,
        "sha256": "34ea7e40c45169ffbad33a339fdf539d472ed7a3d35b9293d111618b50cbe4b6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "022d3ac60f0915e60715c6a12c25fbd83bd5e40628fec38d896aceb6e72c1b7c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.flatpak",
        "size": 107473520,
        "sha256": "4a5b1c5ed41bbc16e86b4cd91d7af583104448e9936a59e2f8f2bb6ab5ad22ea"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d92b941dde598a3955f587e292c6f7f47b2d3fb5e529a33d3ed27e7d8a1d0368"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f53c71c678e618a676cf1c4941fb7ec26156039c33e0cf76790bf972339f539d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "e2b5c64f255306a47a98235212e0972be1e4a667933c9334ddfce102a2df58ed"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.pkg.tar.zst",
        "size": 119899354,
        "sha256": "e601df3736a597813ef94bc7d058ee482fa195acf0f1a483ce69b088c055dcc0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7d39776418d09e9769fa7ed06b95a1178a158d9ed2169a326e3d952a84e5f621"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.rpm",
        "size": 175311614,
        "sha256": "62472f1ab031038ed04ee9c5703fd49b1b3998f4fc204665f83a33bb5b3144b4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "4dea7cb9679bf957d1d9a2585f90a96bb5fe094db558e4abe6df205ba7076d99"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64-nightly.tar.gz",
        "size": 125976341,
        "sha256": "23b72cd51bf2f2daf80953953f435f4f0dcd9c410436e422efd6cfee70fd7458"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b05533197c8302815ae2955514d8b208f0941fb9372e1d17b6134b3e9915a32f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.AppImage",
        "size": 165145080,
        "sha256": "a6d4e7192be6df12a613eb71851988593957d593a29e7eaddae3ea9fd5c2f798"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "1817a6a996c6f666ed4f512738eacad04f43b3bda2210a5f6410e332861e8362"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.AppImage.zsync",
        "size": 282571,
        "sha256": "c7dc984f71e155d7fdf1d13f9e362ab3bdab86105fb5d1d63c8c7eadfbbf0937"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "10d74bc1ec2babb7bba95dc6f635d113ecfdaf008d320330f672be90495a5529"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.deb",
        "size": 180947384,
        "sha256": "2cbcbfa37e0c0a417a74c02b47a18bb1e14506c68e9554eb95d79c9b348220e1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a79765e13cb17ed788cd7558b0661df8142891486c9e672d8c8ef164d1fb17dc"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.flatpak",
        "size": 114609416,
        "sha256": "4a7307ba149d258ee1c317b074a5b6ce5e2b985446ec1f88c8c8d2cbea5fc0c9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f069839673018e8372c1a61d74a2c7e4aff2647e65b5c520f675e8405b2d2ea0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "94f10ad83827ed4d3d8f29b08c40977edb0ba93ce3c2a43f251a2a9fa1d71a4b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "a9965b368003815cac2eeaead3f9fa89824fb3a560c9a1583928142bb1cb8747"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.pkg.tar.zst",
        "size": 123761182,
        "sha256": "349755941f5d3c1a82a8c644772554e9318abc929f19375e7ee59a2e02828e62"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a38bde846b46d462d39340cb94eb1ed875f0e48264cf62beb24ad05454d33df7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.rpm",
        "size": 179911603,
        "sha256": "a38bbbda7cb9dc272c287f55ed4190df2e868ffe5faec3a47cff1a78cd5cba95"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "42be5b8035371cc263847b28479c8fb1a81188311123ce936a52df16f9de7acd"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-macos-aarch64-nightly.zip",
        "size": 115915691,
        "sha256": "8ad3323d506fe00c0ac07cb6ef8b2c5e4326d1f7a9ccafc031e3e165a0ccfe0c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-macos-x86_64-nightly.zip",
        "size": 121374674,
        "sha256": "38d674e9ad17f7e608f01a06607edfa7b1769185080fad371ba5fcba86423013"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261225.51744067779.1.g2ae361dd8430-windows-x86_64-nightly.zip",
        "size": 113956453,
        "sha256": "90569b4e6612c4ff55dc66a528485c6b90fe524199e4c1a4d39ac67ae296129e"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261225.51732600223.1.g50ead0331726",
    "version": "0.21.0-nightly.20261225.51732600223.1.g50ead0331726",
    "publishedAt": "2026-12-25T07:11:50Z",
    "reconciledAt": "2026-12-25T22:11:06.619Z",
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
    "reconciledAt": "2026-12-25T22:11:07.927Z",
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
    "reconciledAt": "2026-12-25T22:11:09.384Z",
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
    "reconciledAt": "2026-12-25T22:11:10.705Z",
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
    "tag": "v0.7.0-nightly.20261225.51810730899.1.g1ef349279e54",
    "version": "0.7.0-nightly.20261225.51810730899.1.g1ef349279e54",
    "publishedAt": "2026-12-25T17:37:05Z",
    "reconciledAt": "2026-12-25T22:11:11.581Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-aarch64.pkg",
        "size": 48362644,
        "sha256": "fded97e4ce6452939c4b29dcabf4e534eaf043a1e9b2995169f0851d3839292e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cd501b3a015f1b04ec3252d32de6482303ccc3cf8e76986b69f65ecc30cc4977"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-aarch64.tar.gz",
        "size": 60842539,
        "sha256": "f7428dbbf76d8d10a89e796fabc81e333d8dc1241ac92c584d244a4bddf1b81a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a3724cf54569d44b196c7ba4217548ae51170ae0556bd936d898382b4019ab15"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-x86_64.pkg",
        "size": 49058847,
        "sha256": "5befc024f251c525535c4c865a34f0935eabea8a828323c29af5e057ae3ce976"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "fc165b04fa8260bef72dd7f894eeea6fdb38d6433bd04eeada2f3616eef4e20e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-x86_64.tar.gz",
        "size": 61920182,
        "sha256": "140c6ae565e4d7618969863d0931391b3dda7b72301b2d68fe0c26ad4021d876"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "79d829a03f5b64ffbaafebc2119ee32f6bc2098f3a7b23c2be46d5dfd48eaed1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.AppImage",
        "size": 69110280,
        "sha256": "a71fb9bc9e895cfa175fd782bde2db01c358ebc3b095e24af0eccc556b2156d3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d04d529f58b829309b40482aeea79f699d6fe6b885df3f0bbd434c1c9c6bb053"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.AppImage.zsync",
        "size": 236569,
        "sha256": "331c53c2602c40efe1f663f6b9a8d3bc97a2ca226446c652ed369c45390ac736"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "72a764a9113876afc3c194987530f81f3bcb2491863158599007ad698dab5620"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.deb",
        "size": 75075032,
        "sha256": "75c3ddce8b370a95391401cb56d5c16c49167d1a55f045efdcdca019bb6b6f33"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c5c235e092810db1f141e858dcdea722556a5e5aed24c3e4b081e9fafd648ea2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.flatpak",
        "size": 51708664,
        "sha256": "940ce6e5db7ba9c21f090f0af42090774ac01b63725be52e5498ea249acb2ebe"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7a62407a5d1be54d38d3d719ed1f891c7f7174d423522360987ecaf1f730c906"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "91ad559721716661e92b10d6cb2e831d5b3231ef31e98391d2e2a2c2ebe66cc3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "fe430a3d835b2772de40bcd1803e2537fa926d52a4c1e096e61f65b6b16518e4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.pkg.tar.zst",
        "size": 57960881,
        "sha256": "33aa8990dfbf372b5852c5d2d218527ff171250df0949d2df58f7e6534cec606"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e9cd3463c3c871c9bef20d6a88201fc3abcf5200ab56cd7c03bacf76fa2ec50f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.rpm",
        "size": 74337871,
        "sha256": "e3b233b2002fd7b80737eeaa6946e9fa271c4f620b992aca430372c5178b188e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "02779eefa29b855dfb7fad51d0cfce47967d5bc1a7a0926266e12b53ce2cf04b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64-nightly.tar.gz",
        "size": 60853335,
        "sha256": "eb980a997ef67099baac3c7149318ecd85ab1bb54164371118f8edc48f79a6f0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8aa78ef89034cba3e8d0148e257256620712783763c4fd1d7da75de33338120f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.AppImage",
        "size": 72473080,
        "sha256": "8e3e4bd3cabc644f46071f7184f2c6d91accb91b250ecf7bd80adbbc6b8cb513"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ea0c8e770f190dfa9daf5b5df6bf733b23fe2a89042067cf9b8d6695c8dbc3b2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.AppImage.zsync",
        "size": 248061,
        "sha256": "ad14285ab5da95bdf0dfe43fec31c86e8b77ed398791e182de46d1494539ba9a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d26c0137e2511c4b59aafb0aad61053c909c018ee803950cf2c53e459fc75ad2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.deb",
        "size": 77805766,
        "sha256": "5471a908445b4d4097314f545b1ffc3a4e8527bc928083ab0a14f2e8c89f274e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "79835f72f1fc521bb63a3bb73cefbe142fc3fa577ea479c9a6b519b6d323c547"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.flatpak",
        "size": 55687072,
        "sha256": "62b27ec2596e90afdabc73c07f6c34f2437b65e8b89fec9811bd47045a421286"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fa77e1f89cf925a33175a57a3bfe04afe1e91ad392f1bcf45268d6bce5a18b58"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "4da7530ebe70ae5de323deef11b55b615eecc745b4ad31d04891ca1d0feeb686"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.oci.sig",
        "size": 392,
        "sha256": "39726336b9d3f07bd33da7086c735219a25d52dd9d7820cab98debee37ca00ff"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.pkg.tar.zst",
        "size": 59914228,
        "sha256": "289b10dd483412528198fdfa25b0a199d6a9b210c82a13944fd8809c1f9a8a38"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a4254a7b2c9f5891e507ff68ec4309e12c4de968678a2057c8e968ffa0980e3f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.rpm",
        "size": 77306914,
        "sha256": "fcefb0e0ffb36c732c68c8efeb977b11be06f6cd496cec8f07ee1beef7c9f258"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d5623a972cec8906f4aebf2b7cd575e636bc62311c928f1ce39384551c996c40"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-macos-aarch64-nightly.zip",
        "size": 56013167,
        "sha256": "c2e053bad4a09fd39e812601cf2d584e54c96e5b959fc7c69bf68409b0984283"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-macos-x86_64-nightly.zip",
        "size": 58276640,
        "sha256": "1977bf8ac7315c8594c5f0eb38e26a2bd892f4c7ed6c405e4d3799662681ddaa"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261225.51810730899.1.g1ef349279e54-windows-x86_64-nightly.zip",
        "size": 57486268,
        "sha256": "c4b40809ed907994293de32d33d603228ada0f17c3905ae1852b6acc093e2dc3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "589b976084158eaa64b7be06e08f7d0550ef8fedba306461e82b6d7d252e30cd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "125f9405284fd1bd29929ad5039a8522a5a14ac0b068bd7991410165615b603d"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130",
    "version": "0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130",
    "publishedAt": "2026-12-25T10:11:19Z",
    "reconciledAt": "2026-12-25T22:11:12.295Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17353,
        "sha256": "f4b921698b7b4500c00f4ba7ed4ef7531a6257c5ea9afe4805f3b2d74853f4af"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "d465356b886677c56be2c6830419889ba2c85222dbc5b528be7d57ab20350ea7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-aarch64.pkg",
        "size": 75741709,
        "sha256": "ae64ab23638362b8ea35d82e5d2b4391e3aeb9e1fbf42d079e4a85db1057c4d0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c3ee61044c980b8f99746b9d49618651cb335606301b8b5401e9c8aae2f5fde6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-aarch64.tar.gz",
        "size": 103570561,
        "sha256": "ec5c932d29ebf51abf31c0cf9a284b6cda10e7345b2d7561a40025d649e41ea5"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "510f6740be926dfff28ae2e06144f8783cb61a1d1aefe99fedceedf9d66928d3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-x86_64.pkg",
        "size": 77487203,
        "sha256": "81955226313bddb7f29d88bafc737343fa7c4c22898c2365ae8c9f7d4f15b628"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "89b60de60c3e2d3abba4d4ad5231b03fb3a02d8af917003577969c1440d291b0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-x86_64.tar.gz",
        "size": 105961619,
        "sha256": "7473de138da42d6492b0eb979cf184a7e42f450a7644d1aa3c3f65ac8cc36d84"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "eaf5b295e9c95083e98f71e8868acc3f0fba75248afcd3907012c88ea1b6853f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.AppImage",
        "size": 145369608,
        "sha256": "3607d9f30e031ce8712b25ab1d4ee9acd38dac312c05eb6aacff00362d3593ea"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9a9f672e0e33268d9e4bb8a217d43d13d50f7bdea9a198c5e9a98428afb9f595"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.AppImage.zsync",
        "size": 248781,
        "sha256": "da0e06e36116f9c78455674395368b48128a088c02d5ac30bc16770042df0ee7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b67afbf9f799dc1058b36685ecd2354e4c4b012173f83b23c6b79f0bbdba6b9f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.deb",
        "size": 160506094,
        "sha256": "1a3c86077e525b8edab45331f22d5f571a32320de2c2759adf8dc76a86cacf3d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c8398510b790b77e132b533916052b69ec4c2a97fffdeab451d4e9983b704cf7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.flatpak",
        "size": 102613704,
        "sha256": "2e2b15f078910064664a9458caf5cd126d0db17cbf3635b224a7c54a05171f40"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "16163bf2eb37dcc64675af9da9caa131f043abb288b71847ad7beec0623acabb"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "653117851b9fb2af6ccda17d3dfaac013ef13c3cbfda69e754568865972ca19b"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "12c7eec1ee2e7d53c854eb31bb918a03e598324f0e81d2327cb9502588fdfa99"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.pkg.tar.zst",
        "size": 115518047,
        "sha256": "f8a74fee1c1cd75d5ce627fa2b24f8899a0b7b5468c7b6a93fdb59660c9367d6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "83e5a0b927e362463da564a597e308a25237029db431904b49700a0c34a766fc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.rpm",
        "size": 159136770,
        "sha256": "539e6f05a9836d32ea997320c3a885f56275266776f768f4785303cebff93a1b"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "eaa91807ccf2109dee088dc341f049b094068125d63944896a7b6e001429d092"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64-nightly.tar.gz",
        "size": 103634405,
        "sha256": "2e6a7f5ccdd2bd4fc977dc08f47b6fb92f1b61263bac23d0671078e2f18662bc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ec4dcbad798a3d826bc17c14727322b9fc52da1d0a77d4ddc8b9062979ed3fa9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.AppImage",
        "size": 152291832,
        "sha256": "b208862e41681bde21e39fff3494e94800828564759de0e4954304dbdfc1f1db"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "39d9c69c00ed18a3cff607a9807d1b13c07bfd3b43b647933bc9e5681bc3ff25"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.AppImage.zsync",
        "size": 260609,
        "sha256": "47305b1a84d80ca679aa8cb0eec9d92bcb08df9b140720f6cf8e52f641a1d5bc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3917510e01fc0f5311eeaa69781157100ae42c0594bed6480bee91cff34ea30"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.deb",
        "size": 165906220,
        "sha256": "14f565566355351895c05e269dbfc52c5ff60cbc9f64c68f4f6ddea5b6909249"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "276d6e2155894d9f1e7d50fc78a64c3027f27d60b1cf9ad4bfb7f9559372b72a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.flatpak",
        "size": 111269128,
        "sha256": "6b7b011a735ca28edc592575e307c59652c2a302d33384e46d3767c2bc9ec3f6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fc4a5295326f2cd08409d34ef6d42d9fe8b661a620186826eb0f9b102af93ca3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "62ccd8638ab53df306de5601343323f444fa18476941b2220505877006c91a52"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "3d9898808a2647638663947f3cacb2244b9cbfb4a2edf90a53d37e955e648984"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.pkg.tar.zst",
        "size": 120857058,
        "sha256": "4563a8079b305d76a8b13422c3e8c2d8611974786ed9d9291a71d1c6e7e2efe8"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9a2e34dbad5fb5e36ecfbecd42206de1f52666270f0534a937a123901d0063aa"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.rpm",
        "size": 164864905,
        "sha256": "6b2f460e3e6066b99a8b109df6aea8fc734a0afebf0cf36bef71d03a59ad5a55"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2064133b630b0434f5f07910e205ee1a088a9eed4c9853ea1ac8d229853adb35"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-macos-aarch64-nightly.zip",
        "size": 94273664,
        "sha256": "c5152be42e6aacfbddda3e990c085e9358b046d96621dc1449b5d26acc5f7eb4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-macos-x86_64-nightly.zip",
        "size": 99562249,
        "sha256": "43cb42d9c3452f1eadb2b890834a882235a3db5a3c9fa1ed735a9973b7731cf0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261225.51756303247.1.g14c19f6f9130-windows-x86_64-nightly.zip",
        "size": 95531585,
        "sha256": "82951e38bb0faae1fd39b61df974a7c4e718c2d694ebb07ae909cff0586228ad"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "version": "0.1.1-nightly.20261225.51739432259.1.gb8c44d83bc36",
    "publishedAt": "2026-12-25T15:12:19Z",
    "reconciledAt": "2026-12-25T22:11:12.892Z",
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
    "tag": "v0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d",
    "version": "0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d",
    "publishedAt": "2026-12-25T18:44:05Z",
    "reconciledAt": "2026-12-25T22:11:13.184Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-aarch64.pkg",
        "size": 18737746,
        "sha256": "f8534955f743264e8edb6f076c6e51cdb369b22b3a6c9624726362e5f455a325"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1342a9cffb42c73a1f7731e100f0ce2217c9cd11ebc0a5c50a36d3a647951d65"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-aarch64.tar.gz",
        "size": 26270306,
        "sha256": "0aebdcee4907b85030dbba7298e6df89936c5c20fedf084efd838a5e81c2b474"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6850457b222db4c34e28ad035f86cf3790ba5c00ded0df198133fd35b1fbe9be"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-x86_64.pkg",
        "size": 19045147,
        "sha256": "63046dc01c8e9103b25b9ea3fb3ff93b47218ea4085bba6f60ebb0dcca88dd92"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "088b7dfacd6e8c9888a14bb549092085e0c64d9550c6e1d1a785b4a3e3b9e5a9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-x86_64.tar.gz",
        "size": 26700561,
        "sha256": "b6d45bcc65222e387d80d6707c563b26856cba565422937c1683000233d33f66"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f77c4bd2ad5dc026fa8d993b381e6f3949153c3a19058c21c54d1c504fb2cad0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.AppImage",
        "size": 80640520,
        "sha256": "f36dc3fbe01df6bafe083228ea7a094120cb9cf2643e476e87123ac135efd307"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "755af761caae5c5143a946309820da2ee476e9bb48579cfe4aad9fd5ded1c629"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.AppImage.zsync",
        "size": 275967,
        "sha256": "a3d6fc36b711b0aea523b73839739305fb9b81a2e94ff9066f9f5bdf758ad3be"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c5581a22827fb8b176b6e1347b8da62d790ea0ad260b81d74f47cd32963ba4aa"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.deb",
        "size": 84499832,
        "sha256": "7df8fd6cdeca84c77cc2aeccd33584e0218468dc1869435ac174892de464a482"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b2e3db6dec4bca93f108fd9822e96dbf181b6049b6f1775436644728fa658f11"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.flatpak",
        "size": 67401840,
        "sha256": "a6b1e45422364dca24bd56afa58489a409d198d381ccf6cfd1c54cb17e7cc75b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "74fcc4eff959e542da2b79c7cf9696f45731f80a0672f0d9144d226343c3d7af"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e122e8df1f44b4f4f50a0b9e393ce3bc04aa25f7d4987261b3837633c4478d29"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "4a7a698726408c8944cafd1c11302174554292e6c6bdd0c968acf76fa46f96dc"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.rpm",
        "size": 84261149,
        "sha256": "5434c97fcb01e569f109121ad0232b97ed67d092ffb815410e13cbb9c5953fdb"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b2daf06f2efb58921f1cf76d3ba20d4be9b091d8e30c65703c2bfdd2055ace45"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64-nightly.tar.gz",
        "size": 83557384,
        "sha256": "73f3fa0799e7547241e2a5261a8ed75a837a08bcd55e42f04250debbb37909f5"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "400fb697e829365820e25307ce1c7fdf17b4c912905fe1862545d17ca5f9a272"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.AppImage",
        "size": 84867576,
        "sha256": "fd59b7a2e48284be65071f4030a558add93e6a8c64bfecb698d09e35ed5b6094"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "abd99b44d799fc597161be0ad141ecce06786d92574cb9dd361f6ff4468fd2f9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.AppImage.zsync",
        "size": 290413,
        "sha256": "429b7ac3d857e9b82d2b26202dcdd2a66c92b9fad7c5cb1307d4b8ab9821b651"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4cdefa7c39e6f8a05e8e8b4c9a6feec4b26eb81cda1f2c63cd750971f1e7812f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.deb",
        "size": 88656086,
        "sha256": "056b66927d61facc4171d9f17f72915dd77f7abca915cf7e4311aabc8d880649"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "32f0a66e5a5584caef4dcf1ab61ede85695a3be4c4144d5b56c1d027c731d305"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.flatpak",
        "size": 70818736,
        "sha256": "cf0d7c4b1b72aad6ca86f10bd46b079d7b27a2135b80e3952dfdb41073963b00"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "b4e6fecee67c2846782760cab13e53149469becac9a4c1f94313f4df74e9ce44"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "33cc4027f9a9a83f736ad4820320ccedab20ee556b4a1128cbe2711b244f7ecc"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "bab8bc9d360d58347d6f6e8d14ca624843b1c752d181b910b3a4fd3c80b3f098"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.rpm",
        "size": 88469885,
        "sha256": "9c5705f4766f946f1358f53f3bde694f985ddbf87d1fc7ea9149de6bddde258b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "778f34f689eacbd0e0b1fd30d3b18f3eb2af69648480d8e11bae6f21790e1407"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-macos-aarch64-nightly.zip",
        "size": 81037879,
        "sha256": "a10c30e2a5a857f264bbef9c5a3578059155afee8351f9ec21d5aa874d7d221f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-macos-x86_64-nightly.zip",
        "size": 81429740,
        "sha256": "c20ed2f2557cb4b5ed94b345916f99ff2331e0c5a13c1499ffe7d8d6eaa50857"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261225.51819867370.1.g05384a8ce43d-windows-x86_64-nightly.zip",
        "size": 22244576,
        "sha256": "44e25d687f25c4bcb9d70c2130953c7b373b61849996d6b7a1fc3cb34ec41450"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "c59a0c72292cd50eaabee042449401b214b5b5659075a383180b7106cffae906"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5677,
        "sha256": "eb8ddb02e8e65a0d091abb023a2810cf548039636ca702c82d87d6548c15134f"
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
  deckcraft: { tag: "v0.21.0", version: "0.21.0" },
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.72.1", version: "0.72.1" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.72.0-nightly.20261225.242.1", version: "0.72.0-nightly.20261225.242.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
