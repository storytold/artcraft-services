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
  {
    file: "{slug}-{version}-freebsd-x86_64.tar.gz",
    group: "FreeBSD",
    label: "FreeBSD (x86_64)",
    description: "Plain binaries for FreeBSD 15.1.",
    arch: "x86_64",
    recommended: true,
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
  "0.20.5",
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
  photocraft: craftRelease("0.23.1"),
  vectorcraft: craftRelease("0.24.1"),
  filmcraft: craftRelease("0.21.0"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.22.0"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.18.1"),
  texturecraft: craftRelease("0.6.1"),
  materialcraft: craftRelease("0.4.1"),
  wordcraft: craftRelease("0.19.1"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.21.0"),
  gridcraft: craftRelease("0.20.0"),
  "craft-anything": craftRelease("0.6.1"),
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft", CraftNightlyRelease>
> = {
  photocraft: { tag: "v0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9", version: "0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621", version: "0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877", version: "0.22.0-nightly.20261129.46222277850.1.ge4b673581877", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1", version: "0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee", version: "0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24", version: "0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261129.46221595809.1.g336b66837751", version: "0.22.0-nightly.20261129.46221595809.1.g336b66837751", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651", version: "0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261129.46218807490.1.g846553d13d90", version: "0.6.1-nightly.20261129.46218807490.1.g846553d13d90", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261129.46221623501.1.gfa31387362af", version: "0.4.1-nightly.20261129.46221623501.1.gfa31387362af", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac", version: "0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.20.1-nightly.20261129.46233047927.1.g896de3014688", version: "0.20.1-nightly.20261129.46233047927.1.g896de3014688", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9", version: "0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad", version: "0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", version: "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261129.46276751651.1.gff0e46157859", version: "0.6.1-nightly.20261129.46276751651.1.gff0e46157859", flatpak: true, appImage: true },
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft", CraftDeveloperRelease>
> = {
  "photocraft": {
    "tag": "v0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9",
    "version": "0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9",
    "publishedAt": "2026-11-29T05:20:07Z",
    "reconciledAt": "2026-11-30T00:35:14.703Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12571,
        "sha256": "6c6ded8c27a42329a9b9330c26a7d9f9b854f762eccd8f2dd4f94be6ad259234"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.AppImage",
        "size": 177129992,
        "sha256": "ab19045301b533ed30dff5091651d39eac98dc2bff28a1567957c945ae4f6e51"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0eb9dec453c90f54eaccaa79670bca03b1b375b67aacab20de73058dc250761a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.AppImage.zsync",
        "size": 303057,
        "sha256": "13de7df1098f0b8f873c424ee256c56698550dbf9104d7549d01e9a2b4dfcafe"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b39585644f18e3085eeceab393d61c1cf9a872145458cf652c5bee6b4bf5ea18"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.deb",
        "size": 197262542,
        "sha256": "21cfbe37c00dcdfc61ac8ce738056da35055d73d31e6d252f18f6ac56fde845b"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c5bd7af98e634f6fada4b28f71b0330fd10aa7f53b328c1d17f82eb5aeedc10b"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.flatpak",
        "size": 123874968,
        "sha256": "cf509b1c0ca584f9e07a1ab28307e104b21c6cd73018541b81c2d64299d778d3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "94ac25def58f07b5d867f96fefb8f1919e24aceb12f0a7b0a0e55a1b718a023d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c00a506d28a6a9fbd6e5d447166222d3167c3e03905376506262ab045d0276ae"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "d3b8995aa86c3b9b915ccce73bdaa2a855edcb3020aa8cbea79ad56afd6067a7"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.pkg.tar.zst",
        "size": 138705756,
        "sha256": "e290c1991acfeb71bc2fbd4a4ba443202fd7f0ab4fb185eecc07740b0968d4b6"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ff27c51794b5f27c1e32cc631d847916e86420536dff740f3c7dc8ec1e1cd4d8"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.rpm",
        "size": 195343390,
        "sha256": "394295a176165ae72a3030964facef71271d8a24c70de69adace79c44334b180"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9b3069ef7b0be7b05d6870a5aad8690e0fb03c8764ca217fc499b848d88f9eb0"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64-nightly.tar.gz",
        "size": 138340203,
        "sha256": "7d73ffd1404c6d8d34c2ba3bb64145db7480e0eccdf70288698164e759fc230b"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4335b1ea4d89f580535f7d14243c9e37cedabc385cbf32ed37b616a9d9caed0f"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.AppImage",
        "size": 185281016,
        "sha256": "3a1973dda2a2f01cb46900ca5e5c0b200a38eab4842b921bd5b9227fc472b794"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5e617fd6a96dcfb332712dd840ade1b38d5a581951894bdaebfc49092a984464"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.AppImage.zsync",
        "size": 316985,
        "sha256": "2afd7c4c6a2d729bd05a0c86d85753fb598b1a05c8bac9a6b014f16804787834"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f69980aa395207520ce3ba247b78bb1ac0c3b30d30f9bed5937ff0d843dcf7cc"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.deb",
        "size": 203964128,
        "sha256": "d161d3a4f981393ac1c4fc794501d9f5fa08f70e51d84aef696f1575c26d662d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d283ec709c6f62c8d2e98eef184dca6f288df519e756495db045511b3b79c17a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.flatpak",
        "size": 133732472,
        "sha256": "deac478b1f30ff3f3a1f5d604cedbcae1ddc43d403beb5a329525dda5dafce76"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a14202320cdf0081347dce5d91c2b664eb78e228d612a3c51dcc4c3609bd6963"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "73c040f1e0bc35f26dd7047122da04de8fff996843895aafffc1f390bada5a41"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "cb2fd48d461909d907310b4749d9500004a38d06fab9aa5f0be8c40a23165a7d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.pkg.tar.zst",
        "size": 143851697,
        "sha256": "827bc5b2d789b33f75a667043adecf7d1ccbe11d62a5067fa4222883b2e291e9"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e19146f385f2e2e2427cb2e484a2829ece5d777cb6da5d4819133d4de8744e6d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.rpm",
        "size": 202534265,
        "sha256": "68198d8a59483476b43b86e181cff59a242707d3d5ecb0d520d6b7e42df569ec"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7feb95a6b3632aea830fd3134464cc1082bff360e6bbcbaf81fb2a66233f4679"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-macos-aarch64-nightly.zip",
        "size": 127011635,
        "sha256": "55ec13a1290fc353f6caf5514284dc75eae56c642f13c2ae2b5996ba1076d23a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261129.46221376645.1.ge0b1d8ff5fe9-windows-x86_64-nightly.zip",
        "size": 133901812,
        "sha256": "5d8e23c669ed5311896ab0f2d91f5157e1572ffadcaf7711c3d3bbab51a3ac2b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "50be7dc1419afd53494e296a93f5175059b742aa0d1450113d1be4b8e6409bc2"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621",
    "version": "0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621",
    "publishedAt": "2026-11-29T04:08:17Z",
    "reconciledAt": "2026-11-30T00:35:16.354Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.AppImage",
        "size": 110344712,
        "sha256": "bdbe5d71239059f644566b6843fab586020c12e949fa9de85941c48869700164"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "41fac0730121d9e4c8eb5f8c327df34baa1c4edc38cb58663a4810d6c60343a4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.AppImage.zsync",
        "size": 188920,
        "sha256": "fde1abaf4e22a19f460c84d55856e77b5dada59a4ae410e23f7b1e76e8f9e939"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c2bf84b4817cb561f0a0a7cff5dc8633c4719b6289350276a3c2416cfa871039"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.deb",
        "size": 119708626,
        "sha256": "c8ed1bf5c2ef4e399f9bdde84c2db6d2e878cc7cee736179cf48022b9b5ec293"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a78885910d8f11d3dfac64398ace34d8283917c5388698f43701d42643cff7c8"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.flatpak",
        "size": 83041336,
        "sha256": "fc57676d27d3200593278e4dc0df281b8467d8b4de7d42aef6f6c473f2961744"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "efdd2ca9cc711ac25fa03a0cf9f1fd8d615c7563fdd8ab05a75dcb3d458b804c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e8fdcca5627134346245056f5c43b0a65b6e08f13cd7ea90ca378dc7a738ccf3"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "16ac3ed24b45b3d51cd0dc28f7fa18785eeed99156fdef35d40f61e37c330865"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.pkg.tar.zst",
        "size": 92551022,
        "sha256": "a7e91cca9a79506382017c5f3ffa1d18330ad90f6d42931162b6979aae080804"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "12b5a4244aef73fb76275b1945c4dc9a6de5a3e7a13fb3b862c6cdc5910ff31e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.rpm",
        "size": 118738973,
        "sha256": "82aa3bd72215d8e3803524489d127ad588e971a08141fe6757dde8f7af46fd94"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8c30efacf50eac41b485e7c5c3cd23456ff8256b9b5277c5dc0d5e5e2f56d0b0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64-nightly.tar.gz",
        "size": 71147015,
        "sha256": "df75eb2a2dc8eb3bdb0dfebb2f05b7d42661ae654ecf79ffed8e558f8270c8be"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "821dfcd215bd60b6cdd6e930d0d6d65dae4ff02be860e21705bf09d42c0c1346"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.AppImage",
        "size": 114301432,
        "sha256": "bb2a4145a6deae2ec042f3f748d5e8d9c99f1f59e536df16f2576ac245e5d0e4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f43b267a6443fe963a42979885ccb2628f871a3b166b2a935ffa004f9663f25f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.AppImage.zsync",
        "size": 195680,
        "sha256": "e5afbe6f62ac0ca273f60e0f08b6e4bc0a32b3f2aa2054a793432582a1768a69"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "63dfc37e3db7191463256c7eebf0675f0509f37874a96c3203cba88d6011df00"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.deb",
        "size": 122751702,
        "sha256": "4c61a768f47261f20e421c77306cf660548a05516607980ebc01638602668421"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0c8ead1f68b26f4164ef41912d63c187b957ba4577069bd308b8920b20ad417f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.flatpak",
        "size": 87878464,
        "sha256": "89fe43002feab1be7e7dd1baea2b430e5b5ea5afd9fcfb9e9eee54202a25917b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "087f202f3ddffe0a7aa50e38f400623798b9b57be6c5c3a969d3617916317999"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d8807f7dd9284bc72a764e232a878a501396541a1634d8f1d538a7a9d7fcbc60"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "9ca7c34fed010d2452bfb514ace42e65a32eaa3e654aadcf0c6a9cabfffa9caa"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.pkg.tar.zst",
        "size": 95153713,
        "sha256": "f0223f183e840e9668c26af0b5ac78644eb22772e58128d4f3b07f206f2d101e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "89b266fa253bc7a15c123a3b614acf9750b8775e79e4789a627f4e5fc833feb0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.rpm",
        "size": 121974898,
        "sha256": "4705c7ad60715b5368d69ae57f833b65bc5734963200041daf421b9e990669c7"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bceb82dc1fbe87a8baee965736717c77e71a28b3130c2d2ea9ff0fde05623cac"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-macos-aarch64-nightly.zip",
        "size": 65796242,
        "sha256": "9a25f292b5a71b2f91ded172fe5020341ae360721b6dade770c64096f456a2f3"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261129.46218457739.1.g8df7ab5ee621-windows-x86_64-nightly.zip",
        "size": 67887167,
        "sha256": "4f0996805ee7b3963978daeb2e77dde0fe7ee0263571357651129b316a7d121f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "843a406f53bb2daac87ad9d3e1dceb1cf8a9eab7594e83dba1638908bb82632c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "f12757f40cf69013ce4a2826acb3e59ddcb04152f578a6984c0e7f18551c60fd"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "version": "0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "publishedAt": "2026-11-29T07:51:48Z",
    "reconciledAt": "2026-11-30T00:35:17.136Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage",
        "size": 118757896,
        "sha256": "91b80995629012b88c5c6fd0c5cf4768a99ed0c7d4a77210c649a7e460369c6f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "eaf5f13c2c91d3f59d83372116cb19e5e59216b6cacc1705e26f5c4a7f5b9641"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.zsync",
        "size": 203300,
        "sha256": "29d60dbb2a5a29e0dfe7fea757ddbf6274a4375fbcedf7da25b7dbb425671ddc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b1ef59ae89ccee46c332ecf80d2ec4dad59287e7a5cf04bd46645c3da3ce9eea"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.deb",
        "size": 129266978,
        "sha256": "9b827b6acb7794240ade0ea996e9dfd012f0342ca710539448d9ab3ed0c4a86b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a1b43ee678a0afe4841758306088fa8bb19c785fd796cdfada9df0d14723c505"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.flatpak",
        "size": 87907616,
        "sha256": "37b87044cf7a2c2c8ab3e3d71951db113d888a7342d635b6cda228d25a1b8d42"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e0b0e2c929df3df0cac0a68c37a74de544594ae1ed3f7438c4c21ba879e9e0f0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "65bbb639e6ff8181777ae79c451b7d96df31da52665919eb118c1fb936b65fd2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "209a906b1bbb30d490710f15050c2c1ade3fc9b20d0d527a98250d1a92d2874d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.pkg.tar.zst",
        "size": 97738653,
        "sha256": "5d60609f9d9dfdf6af7e94a122bb9d309948768c92c0446d1e52e788462b49e5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b21c489a5feb7e83f8e6e97b551dd3003744acea8293d598234b044c40e9805b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.rpm",
        "size": 128338859,
        "sha256": "92cbd7b08ac8fdaa0ae810a06c31ee56915773610a05761a9f9212126b5f29c9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "103f66e1adbe6e7f88fd5939a6bb85347d9c54e487ec35bd0326d858f38573b1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64-nightly.tar.gz",
        "size": 71251063,
        "sha256": "2bb72a20ec62d69b5e37f56e71b688c9c81c64c5126f6299d620994ebac1bcd0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a8c8be1f10fd4f071167814acb874368e361320de781bc5eaf3d12c8224e84fa"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage",
        "size": 124774904,
        "sha256": "247dbb9bb75cdae1d8a467a5ae2384c6ae733fe699544cb45b1adaab6a1eb66e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8a792d14cc71d88b710e39b6e5818f9bf2570a187efe4f014e5ddacec7ef64e9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.zsync",
        "size": 213581,
        "sha256": "6396906b918fc4ec9a7ef4b104d30de60ea5dcba1fa92f3294b87b4008257354"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d1855bbedaf14f6f1e193f5c706d00a83aaee0fa1608ade35ceda0f246aa1b5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.deb",
        "size": 134408926,
        "sha256": "4908d9e6f0c0487433face40728619c185134f67016e0ac209f78cf427723751"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c37e3eb4bfea44a0428b39eecc7c6ee4cd7a73746d9b3338f6f34513aef035ae"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.flatpak",
        "size": 93963280,
        "sha256": "8065d2f5f8037b342ce6f49f44fb46478db757142dfa1f2a9530ce83d39ce9f1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1ee44afaad0f00c454c23ada3c673a00fc271d221f18ab6c817246541531d589"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "01ba0402a44165fd868b98cd2c9bf30993485722ba6178b19009b97f87342587"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "55068425f2069dfb66adc71234657733b448085ec0e67bbbf8060466fb6f1be9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.pkg.tar.zst",
        "size": 101709195,
        "sha256": "6b9cd996e80babacb76ed75f55cf7b0f2897cf5ff5ffff82d674a5561041c317"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bfeca945596c1d1e51e4f106cc11934739b911870b08e002c275ec2262f36eaf"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.rpm",
        "size": 133634741,
        "sha256": "f7c1c9c792d54878f8cafa301da0a8aad0ac9594b61ba35a34a02d0c3249238e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "55f4fe16ee1ada02997441c20d7a84418326454b415a3c99112b714c5683f331"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-macos-aarch64-nightly.zip",
        "size": 66454114,
        "sha256": "f8cd70bf98437d5924183939070f02c1bdb25824fbf7ee4e31ff37eda0714e23"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261129.46222277850.1.ge4b673581877-windows-x86_64-nightly.zip",
        "size": 66507201,
        "sha256": "3464f4a4908d2e9b4b2d6cfb7d46afc5ac5b7452320c0d21c84a124c379dbe39"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12565,
        "sha256": "1e7de92e81e0f72c2be176f06bf27f61fa80ff0e26ec689cff11bc0d7b2723bf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "f3c568ee37325e45314a6be712a8b2dd84431da097484dc4aa2d9eb09b04e9a4"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1",
    "version": "0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1",
    "publishedAt": "2026-11-29T22:39:31Z",
    "reconciledAt": "2026-11-30T00:35:18.106Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12395,
        "sha256": "428eca0a480b3c9e59d2ad1655f8044fa5355f8e16849d01a9045b09995364b9"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.AppImage",
        "size": 144505352,
        "sha256": "250e7b57ab3bdc5ef61ed69e53b3a491b854925c88e27d86b141091266578764"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b9ca10bcded0d3ceb3b358f55e718a3f0ab7a0788ae00420e96f34d2b054d438"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.AppImage.zsync",
        "size": 247298,
        "sha256": "c69987587baa925ac22285503ff491f189e2d75b41a97acbfd2e181768b9ca0e"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f27c4b924d8ad3d718f7bb2e93fd5785152828273085440dc51685f9bf07648a"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.deb",
        "size": 159317808,
        "sha256": "8748b186f70380da87829b5e9d23c29b0798a75223098135d8e5df7e391268a9"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c5dd340e893269213096406e2feec2f4c44be1b0d9a5130122e4eb07dfc4004e"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.flatpak",
        "size": 104035488,
        "sha256": "05db59175fb56a956404f870467d5051baebb576f5e7fb49bffbdfc5f46af7aa"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "8cc452c530af5318c467e5c31abb7d208366377e4c183b58d413456ec096839b"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1a9e1077cce5ce6015269c2b80be66606d687a752c9b680f78d50e568686f1fe"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "8bc21c4b5be7bb16be93d7cf43b81e9951853aa44aa26a81f3cefc127278e986"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.pkg.tar.zst",
        "size": 113691355,
        "sha256": "7be37fd918137f83007f0988ddda1e6822dae5f8a04283f402f253ee99de15c1"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a3ceab9cc10b7fa22c37f0373a054e9a42452c542bb65ca6ec3113eafa62fba1"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.rpm",
        "size": 158087672,
        "sha256": "77b8b25d1335160525738c8c4e96f10f2940ebecb85b95b78e29dcbf5f6c1298"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "27601b150ed744df34ea2ff76739757051f8a85fd8a46ad1dbf3bb3e787edf39"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64-nightly.tar.gz",
        "size": 102738405,
        "sha256": "455659de35cc83db0ae763f9ccb4d330b73e6cf33428aae6b6615b9d14985fab"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "247fc06a4422e7f9434457533c6a921bec7d51432d5c44cee3c545ade8c3ffce"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.AppImage",
        "size": 150870520,
        "sha256": "0a226c54f2b3ee22926c87621741b7ea6efadb2939698a773d37201288709193"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fb7e241f7de5676ce840ecfa63bc9a6e59b38b5bb72d550c22c1048c87064a47"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.AppImage.zsync",
        "size": 258174,
        "sha256": "4d73378f91849a94a14af665304852fb240710651410fa8eb674f93aadd10e09"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2b70aabf57de62050e193efbc6846f750ca692a3ccdf3373fafb56c9897c7171"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.deb",
        "size": 164011392,
        "sha256": "bcba1ea5b723822e25137bb6f1f1307faed8c6c095f0f90adda7cfd0f85e6be7"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3ba597ad7107170eafb28ecf76f3bf42b695ce0baffd1edd401ad3fa1d2fd4b9"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.flatpak",
        "size": 111587216,
        "sha256": "54be2a1c092ae5b12ed8012b87001381b5a4455906777c7ed6e5b2a582d36864"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "293aa46672e59b5545a7641bcb8a44f2154ffe70cac648f90db9ad34e027701e"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ebe4d630ff23937560dd0eb65deeee52d2a5786fd507666dcbf298de38046652"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "959432f6beabfc9b438d0278d0ea03c05ce41f9bdc2ac7abd3e8f9faac372096"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.pkg.tar.zst",
        "size": 117728678,
        "sha256": "340c2ff629cec649d0ff0eeb18efbee26014bfd822b96d4dfb37475e24abeeb1"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5cd52b650608e7c8f72d91dababc56bcbd055a1babad36ff52e741ae687a379c"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.rpm",
        "size": 163118233,
        "sha256": "7278dc1ce9ec0f11354f4e4aff766460fddf31f846334ea4ecb3afd2bd650734"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "40d2014f3f4731856108ed9be998f8d676036d1237b079fb633fdeb58c53be5d"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-macos-aarch64-nightly.zip",
        "size": 94794155,
        "sha256": "466d50bd15152adc2a1f39277c63967d04e1ec790cf384b023029519f3bbc4d7"
      },
      {
        "name": "pdfcraft-0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1-windows-x86_64-nightly.zip",
        "size": 98358056,
        "sha256": "520ae9b235fa0086abbd7140e0a9eca71459679c92d1475e92f81b324d18fbac"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "b489aa4467fdf9ac42f37b8cd5f4d4660856ba73110457b0a949288342dbd070"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee",
    "version": "0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee",
    "publishedAt": "2026-11-29T04:09:34Z",
    "reconciledAt": "2026-11-30T00:35:19.337Z",
    "assets": [
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.AppImage",
        "size": 86403592,
        "sha256": "cd51a708af8b5a0e5b5f3a9f3e1a48bcf6e7f8c871f771cff6146f63fdd299e7"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "097f14685dacb54ed77d994c76f257c82ecb345e011cef0a5d7fe439d092432c"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.AppImage.zsync",
        "size": 295673,
        "sha256": "9d012fec102367631e354868319568d9564de17f2d10a3fed551f5ae52d1eace"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "db8f82a0859c13cbef53a6e50dd9e1a37d5cb948d9cc2848a7e7cf8d09fe2662"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.deb",
        "size": 98644928,
        "sha256": "4d1c868f93a71003fa07c015d8b37324f103c07493e36fc243a014977c6c00ef"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ca718597115fbc4a9fe879242d99df3355034dbe11fcd2094ca80fb7b7132a46"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.flatpak",
        "size": 57059240,
        "sha256": "c365abb776a6aa7a006bc967d327e324bfb9bc4ef9003e036cba79682b6a0d18"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "86b63446a098f9467f96e0c92e017f37bb63d22982f74d519e47d5da93be8bd2"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ae66296bcb0989fadfc1593a0234518c4b2be27b78b2a8e0255a1a482ea242eb"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "857c10b675bf4be31d63dd69611b099460cfa237eb6618f400f0ab4c667336dd"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.pkg.tar.zst",
        "size": 66350163,
        "sha256": "c580b99d1c5849a54bf5e0fd93ea27637bbc3a43e425f629b9e13ca3c0e48564"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8b9239aab05fa6152960b1ea575a57476ffedf2d246d35a9da7a5571b0334b95"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.rpm",
        "size": 97594328,
        "sha256": "8888a27601916f76a3efdebf2c9e1aabcd7ed0f8bfc601615438b28ca2599ba8"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9ca75af51272f1f260f49f770e2d6ed921130f2e50bada954a495384ae8f0eb5"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64-nightly.tar.gz",
        "size": 55100094,
        "sha256": "35b0de0be39ddffdd19548e01a4e111c33c0e7fa190f57eb2fc161a54e28bc9c"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "522040fc658ab1d5b5fe3b3e7f113afe0c40f8a644f313701107ddd417fdd9a5"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.AppImage",
        "size": 92854776,
        "sha256": "392686583b35b63b22dbecb37db1b4e7f403d409271f164ff4b2f35b866c6967"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "33fc4cdeb1f6c8bd778373dde7868ce5bd0a9c0b512d15c0c4d66a75066f57c5"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.AppImage.zsync",
        "size": 317721,
        "sha256": "dbb3564b06ac2fc00c283f3c8c36b223dbdb37fef14a29ac685b391a75ea41aa"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6b40404f378d05df1041828620e902fc68dd38103bcbcdf4390cb2a2d7933ef1"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.deb",
        "size": 103545432,
        "sha256": "86eb0481238fd958f99e61e12b4b1ea839eab35e47abb0b684570b9e48488e33"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "773588fa4ea56a0a98155f157fcf3ff5180800762801c9ab96c4900287f95312"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.flatpak",
        "size": 65190392,
        "sha256": "10e3c6e0388556105e7a8235750364fef92df28780cf5048a23eba7bfaf6c562"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "851a207a5ba8e44b7eeddc222e39effaf2a0184d659adc9270286ed229c88c68"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "2efb3f72bf39480d45368a3f59f279e5cda4d5f6fafcb5e714b6b5d48c9c9551"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "7a6f00b8d13492e9e633c7ef3f1966b8160d6790439556ba67e7dd66db8356be"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.pkg.tar.zst",
        "size": 70852264,
        "sha256": "c78f21421a57da50e94904cfcd229ec90613aaae622a9db35d4439838a166524"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4a3ce4c67b44f068546a98a56d7d196df201deb95c4231125d1b1f20aa04a95a"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.rpm",
        "size": 102838751,
        "sha256": "e7f32dc3b2fc02165cffeee0b1e5f86be28e13afaf81359cbbb30352ed2978e3"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "05a129ade8080e0243eb2673dd3e2e5338ea55d6e0a519c0fb5e4e607a1e4717"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-macos-aarch64-nightly.zip",
        "size": 47920444,
        "sha256": "ef7ebe7c29f7f1d00337d2beb73265c5c92af915fee315e49ed1109c886c2109"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261129.46218454685.1.g98ea1248ceee-windows-x86_64-nightly.zip",
        "size": 51353324,
        "sha256": "05f38d8b8b6e164d2181af8eab05a6a04dbebbd175795805fccffe7ee3c2f43d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12647,
        "sha256": "90a8fa4fd0c2b096edb0ae81b3fdcf81da0cb1a22a35bff8e77f237b8e488b75"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "dbff1ad8f57d9e376fb11293de4a92fa83791a13f7a6a2e922c6bb9a83eb5786"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24",
    "version": "0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24",
    "publishedAt": "2026-11-29T04:04:39Z",
    "reconciledAt": "2026-11-30T00:35:19.751Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.AppImage",
        "size": 31857160,
        "sha256": "948124bfdd68722e74f3e1cb5ad414113d3bc8d84d460668b8ad5a739c1bcd46"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f082ed20dc1596b9f467b295f01fcb8529547a9ebbc9cca9c25a9148779c826e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.AppImage.zsync",
        "size": 109227,
        "sha256": "396e6b6c4770c53cca7fb0e3e450f1dd0d87f6d2e68232fe576c8b627d9ecdad"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c643e1be447d8c74441b112b4646ab2a0f8a22bbcfcdc4ac432ba5f0db6b908e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.deb",
        "size": 35092078,
        "sha256": "6851183ebafd909ccddd2dc0b22db49ea213f08ae4ef6bc2ff55a9ef49d31440"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "73c0160530dacd8dff7b858dbf23058daf6efaacb6e435c5dc907c369813e874"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.flatpak",
        "size": 22905656,
        "sha256": "2264c645cedc5470a9109f05cb4bfdcf6ad7248eea24d8842079976d5d190eb6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "34dc5f1dedd9b71f6c529595037036af6cbba0a026507d032be41434562a1b59"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "67dea7ccd5ece4a6cb0ab333af7f2fe99d10a530badf30709193cfa8e8e4c117"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "b08184f3bcaa57eb6bff656bcd61bd656ed69d871fd045e7a10087cadb140fae"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.pkg.tar.zst",
        "size": 23575231,
        "sha256": "aed31fb355b225dda434949145b1db737f5558e9d5cc0c11b50902f8cfa68d81"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b13ff6e9c007566cb449a538931a0712b84889ef31638aa79ff26487fab4426c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.rpm",
        "size": 34705055,
        "sha256": "3dc20447e1ce25dab6f5c207f7d9701b9070cc628bc2c241ed2cc685ab7c51d5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "248915902cc1f079121a0d60d64b1b4bebe9a84a9eaaf2ddd289307ea37e0f14"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64-nightly.tar.gz",
        "size": 23437457,
        "sha256": "2474887e10840eb5c3d693c273f8cc3f2b94412aa23cc93f6075eb66670bdf68"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ba76d7ad55974048b820534f589be490b2740c82469c09d42bf37a931b0ddb29"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.AppImage",
        "size": 33843704,
        "sha256": "616aa83204c5ae40ed3a821ebeac24b13c4a9039c5dac29632b2f4ba2b4381b5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5e4be7cfffa52702cae2635559f809546248a49869f1e9c2a7c06dd725140f45"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.AppImage.zsync",
        "size": 116015,
        "sha256": "e0c58800263c1b80dac3d773e9767331a4bac22c58475d390751848057c3cf92"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c6933417959ca3b958997b07be6f0c39a0f4becfa2e710ad73d7056743640a0c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.deb",
        "size": 36499106,
        "sha256": "db31c3abc5bd53860b4cf9f249610b0780ce1b1cf09e2aee46fdf19dac6ed4d8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f68f8d36e92173dd65bea9387e895b2365397d160e8dc7c2820a860b7729b268"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.flatpak",
        "size": 25613288,
        "sha256": "1f4c23ef46fb16b08b23b15b971ca22d33c0a662f7dfb4b1b714b78f364747d8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "acb96283b94a77c39b37bda46f47384c53bed8d99202c7095722aa041d83ddac"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b24235d83b68610a9d48dfb298a61532e10ad85fbacc2c8398dab17c0a99931b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "44e039bdb603a5e23bf14f6c7430e54605b00dc7df4d69e25f6ffcb8ed17500e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.pkg.tar.zst",
        "size": 27165120,
        "sha256": "aa5e2a01159f41aa4a93d57f656d94ccacd480178c722b8eeb6e0bc3cb154182"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e2a28459f03837211655ac404c93967bb32f715cbf65dbf02ec2877d2ec4094d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.rpm",
        "size": 36232984,
        "sha256": "f58589bab33b9952a2df0643188d369129156ce3195adfe36e1d2dff30a36d8f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1f4b2d908cecc81b0b291939c8ab8271829e26a86c77a3a601de1781d4c71c70"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-macos-aarch64-nightly.zip",
        "size": 21538273,
        "sha256": "c39ab08104ca660fb6f70c4db6451d289f4165fa0fef65aa3ed9f707329ea6da"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24-windows-x86_64-nightly.zip",
        "size": 22521881,
        "sha256": "4511f2f8235d7b69941b267778104864107a627f3450f981c256eea7593c04d7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12311,
        "sha256": "dd5f3ed59ef85b05947e23bc94e44032a150f6e318666231b899827e5a091895"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4943,
        "sha256": "b019e199f6ec3be9e4857e96ad7e829b092dbb616e9daefa98db42a0699eb0fb"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261129.46221595809.1.g336b66837751",
    "version": "0.22.0-nightly.20261129.46221595809.1.g336b66837751",
    "publishedAt": "2026-11-29T04:24:50Z",
    "reconciledAt": "2026-11-30T00:35:20.574Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.AppImage",
        "size": 125712904,
        "sha256": "1399ddb727833ce30667e2c02c1caddcaeea484b61925c14f962be42e8902c01"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "51ccb2dad266e16935f5b3d3cf9df66186014253d9b89d55e5fcb1bf74f1fe46"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.AppImage.zsync",
        "size": 215188,
        "sha256": "00d1d52701a145d0bdd1b9c64b2e6d5d505083cfb0b8a7f300cb8641aa3530fc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "291f76a535f929e58b25bafce34d063e368587ac5d3d3723784a0a15546d3d2d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.deb",
        "size": 136680638,
        "sha256": "ec225dcdee7ff3faf2804289e1bf8f818e31b6220ace7c2fc6fb3211d07165e7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7ef7924c5e78898adb2aa676b3bf15114d87e6a14bbb1832e4cf13aa9ca09601"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.flatpak",
        "size": 89663816,
        "sha256": "1368128ddcfed50fa4a45a0bbffd4935055030cc5c0d918afeb1887525783636"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "054e292afcae633f3f6943f0e669b78fb209c7876da64420b87c8636352834bc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7ab2eb631817a1b68189dcfc6fc8857278844db0fe21c36a972a9347b2a5be9d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "d02797db794dc8c311c61dbe6b4dc394cc7c7ce364d2b08f8fc22767de24cca0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.pkg.tar.zst",
        "size": 99165115,
        "sha256": "31feff2d9d1bade658953edfaec153d8b69915b7f77c4424227ae42925e50e1d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d0b4275cd6689de8e6896c46f7db272b4957818febfdeee81502abda5a12b812"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.rpm",
        "size": 135726566,
        "sha256": "81aeb3fe057762dc461ac16e84d9305680c64fbe441df2a074707cf5a7572086"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "58a8970e76335ab69e4f0cc0b540505b49084c30d3d5714226abb06e145c0d9e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64-nightly.tar.gz",
        "size": 80723003,
        "sha256": "0d95d4b3f902b9fb4c122b125db2dfe60c03303163ce30f99d39711e716ea4c2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9c93c6ec0ff8e83fdc62cc8daf536c5179e1e9ea3788cffc532c5b4e4b02d10a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.AppImage",
        "size": 130537976,
        "sha256": "4eaf8057811f32143f3295fe2a153051ae0ab22c836b6324e237619b17253f16"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b0533381bbd4ed9918627165cb1307d8b197ad7e3fa01c2dd11bd75f345a40e7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.AppImage.zsync",
        "size": 223432,
        "sha256": "9e0b6fa4140a41cc19e1bab9df36af0f8cef7a31f6ed5eae861230278d45df42"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "74d285f3407812030de90c29d500901cc838fc37485781ce943e7485ffee399e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.deb",
        "size": 140555716,
        "sha256": "db0f456f1d81d7c96e7fd7474e03f28bb38620311cb333c5375a7675e2b66552"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9ec71902e490c817fcb3d97c3410682093bafd06697eba1b801a74e9e24ec27a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.flatpak",
        "size": 95504672,
        "sha256": "c8874133d4ff0433054fc1c4b5b2e8fc6a22b35403c462cb821dbd5685e06b0d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3aa80711005222c909ee938bd62f308c262e6740b44c358764755800af2651ce"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "2bb388e71a63cdc5d2624de9e3b0e27b0ff196f04abba02f7adc532e51110fba"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "78f2331c26f30d25b9eb181a50ad5cf7dd8eb3f6af65ac60484af5ddea346f09"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.pkg.tar.zst",
        "size": 102446059,
        "sha256": "d90c2afc0c7fbca50295741bf6ae90ec56bad15b322effdfb0761169d9c963a7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e123b0ff6aa006d750a0a2998799fa967c172c8ff2dc5cd68aedc78aef009b7a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.rpm",
        "size": 139748323,
        "sha256": "7d3c290ebf344ee59441aeadf77389f999f921bee9c7969f0c630da374a1c61b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "190bc0f90c82e42468255c953e9b95415588e0593d3014d29f96124f08074393"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-macos-aarch64-nightly.zip",
        "size": 75841244,
        "sha256": "a49db4a6323e6cab8c98f1c03babac6d967a69705b1c7a991ca60b9375bc99b4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46221595809.1.g336b66837751-windows-x86_64-nightly.zip",
        "size": 75683617,
        "sha256": "74a1a29f1918feb734b4653d1b78122444db7866d7e06aefd8d0369ad9452063"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12652,
        "sha256": "a5d87d339ec74a713ccf673e3739acf099f3d406eef16fee79e5117e8bb26337"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "498e54e1dc655ef1c427299083056cacbb6de5be1f80f1983a2670d13236800b"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651",
    "version": "0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651",
    "publishedAt": "2026-11-29T04:23:53Z",
    "reconciledAt": "2026-11-30T00:35:21.348Z",
    "assets": [
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.AppImage",
        "size": 104245768,
        "sha256": "006c6c6fc873203662d9fd70f26fe2ffbf9f33f775d3f19dd282ca0aacefd81d"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "39eac3a9b0eb5d6020f2ed15efa9f8908f629e89a0b83e58df56d220ae347864"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.AppImage.zsync",
        "size": 178495,
        "sha256": "992cdf01df7caf0d5bb6c83afdb11e4dbe933faa8d31fc03c4b44373a8b77f62"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d51ee4a27b18a189b8ff3d58324ffef8a602cca40827880a707f684c0540636e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.deb",
        "size": 114424418,
        "sha256": "bd1a58ee91b875f45eb23d37a1a5dbd8577bd349dd88af5c39ed1a8fe06e2777"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2b04562da69218e083d432b20e37fa5a147ad415913c29c4f7c41f85305dd057"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.flatpak",
        "size": 43380792,
        "sha256": "7a0c08738db4aaae8dd984701ed5f2808117742d46f04bf78093bed42f4bd6b3"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2b98248bd3d51716ca6b8b168599dee0510c3cf4179cb0e54b4f09dc51ebf9a4"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "76ddd67332139647c2f035b2887b1a9d8f9c32cccc9b716087c6c056b7e53d13"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "9806d31cb479dff3bd0a3edb6c3aab90ee71516036613d1f4c9d46dc0322d6b3"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.pkg.tar.zst",
        "size": 84527379,
        "sha256": "6a37c47acd890a11072a742dd61d6ce221838d6cb94751599c10439f50040953"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "357ef732f5bf2aa7d269d8fdb10e71d851d38362e25c67ef3c569275f264678e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.rpm",
        "size": 113619777,
        "sha256": "5d93fcfa476ec644ac34624ae6dfe5f27ce2d00184d13fbb9ab38ef438ac3481"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1e1dd60d1de63099d836f8bcc42fdbaf1f575232408299fc44c290d78156958f"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64-nightly.tar.gz",
        "size": 69994771,
        "sha256": "4f522db4b8d03e87766f6c4e16f6bb09054304f82882d3dae550aaba96926f75"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "070a6fbfd1ee0495ac2a4502178bc22e73a2cf172fa1a71ff1cd5ca7ab62243a"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.AppImage",
        "size": 109066744,
        "sha256": "3d6098efece15594c8491ffaa009eb9f5eee0600a2672b291b79df96fc4f8de9"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3981a8e4800f3e5a6d1ae36177cd10a886113cb3ca841c4f79236fa197eb0255"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.AppImage.zsync",
        "size": 186732,
        "sha256": "27d12d54bd6062a9f8e6929069b931f83cba61885a08510ca083ab30d1c1e81b"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5d4fab6cd5ddc83c367c15a817a4df84a057d044b5629e9f6d1a06475172c001"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.deb",
        "size": 118285612,
        "sha256": "df9622ea4eef28d839a44e66168c41115cb64cce9f9321abc92dc2ffbd46cc28"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9234cf1423faf5abc00ebb67c5f418c48f8c1e1f34fa9cd6a3298fad78148d98"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.flatpak",
        "size": 46841744,
        "sha256": "7ab022a9bfdef332f4728c1905008de2125281c0e5d929da9610dc9cb1fc2531"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "26f456f5a73572fac57263706c68ffed9d628b24167258dc60bc786b700ec246"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "bf9d164359f473af384c345d9b74923e44a54a7469af1eade2c1f734a31111ce"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "338b13840df712448c300c0aaa2e2d6c45cee5b055264ad9a9da2983a415c3b7"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.pkg.tar.zst",
        "size": 87975958,
        "sha256": "c029139eec41c692778c56667cf85d369bdd51ce091a021b7dc7d4a818106fea"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3b79dbc0d14b4ecc89b9b1b81ec74921a55163afe7b4a23b1ece9cbb210aa879"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.rpm",
        "size": 117670072,
        "sha256": "58cd0f46c1f2c8ca1a432eb6f2dc72633dd983a3bf592dde8aaddadf6a828e83"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8f746ec2828be3a56deb8d7d221657472fde194575e5054caf8e83b23885bbc7"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-macos-aarch64-nightly.zip",
        "size": 64234873,
        "sha256": "387bd3232777cfa8e3b2d758145c93c803dda2e8d31835228ecbb83cc447457f"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46221598680.1.g1a7c79e73651-windows-x86_64-nightly.zip",
        "size": 65158310,
        "sha256": "de3b19acba6e9e2406757403c5306701eef34ca2bb3ced78aebf5f612b78c1df"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12390,
        "sha256": "f271a46f84f6b65b3c244d55045a51cf1e5d004f86ece41209aee0494bf9a56a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "37bfdd2e52fde582d684860cde58aa7fa3742b883b9a8fcd07dd0515f5a64591"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261129.46218807490.1.g846553d13d90",
    "version": "0.6.1-nightly.20261129.46218807490.1.g846553d13d90",
    "publishedAt": "2026-11-29T04:07:06Z",
    "reconciledAt": "2026-11-30T00:35:21.896Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12659,
        "sha256": "25f7ee648feb6a7505461ebeae0da7038bdd9fcb68952ebfeeeb5affb658361a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "05e3f66989df8f268e3ef224e9203bcb5cdae3f2ffe136516907bd6cfeacfeb4"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.AppImage",
        "size": 46524936,
        "sha256": "0ee9448db544d0c000b05980b9b6d51fdacba1051a1e563b8de9a787bce45350"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cf9a7c8efdf6953ae12afe4aa83062e9d017e3eac79ab6b0cdaed775b410d1b2"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.AppImage.zsync",
        "size": 159369,
        "sha256": "9b6e82901578d472317fb7876cbed9dfdca608dfd0c494e63e0071b552ab4db5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "de8ab9911001e5b362f3258dd9e2eaf1080798100b2f757ec332baab43189d31"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.deb",
        "size": 50364288,
        "sha256": "d8e0f0562eedee2ce64d6d04c9a6306b9ec8381b02fed9d4f6e332e7453fe833"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2d2fd5dc5452279c77aa946666d73ab1c75f4a24f5045f72431f8ce3e15009cb"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.flatpak",
        "size": 33776096,
        "sha256": "70eebfb4ad49ca1d2213b35b61d9b946720bc515ac62454fc6ddd787111a6fdb"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "85af9fd96d78b79b2f0c74366da81dfa4233ca5fb0547c0729173db93fe25082"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5b92fc12288975413aa6a0d399a3d24507839f2b80da85dda104ce1d27c88eee"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "6e64895c2199f9797220a570869ab17201e96874792a5fd8e8b95fce42a18ef8"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.pkg.tar.zst",
        "size": 38097643,
        "sha256": "7506b80d9d5bafaba45fc955d9ca4ab4e1bd659ad6da9d1462ac266d643f38a9"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "277ec9ba6f79b6d614fbb920621dba46b4b684d1a6a558f3e801873091b2f6f8"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.rpm",
        "size": 49907486,
        "sha256": "62f815164716ca71e377e3101dec31d2889df53482cce0b463f0847fd71652f4"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3fc73b1d51c6bfc0f60507399dd349363ee2ea166d82600490353034b67ae992"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64-nightly.tar.gz",
        "size": 52709286,
        "sha256": "d5baac6dee4a0509241b596241fd3cb0ad5aa795727b20abd4b06b16dd535072"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2dc90136ad16dac0aec6c664bc4bc7f7e789a47f56a9a5a93e5fdc0d1cebca84"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.AppImage",
        "size": 48376312,
        "sha256": "b9312d4fd3b5b3574cacda8e3422c06cd41f7a36ce9cbfa39838f944c5619abd"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "84a6dc09cc310cc46fc8cf9afc3a2aca6ece7adeea4a6ee4e80f05c7d7d4f670"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.AppImage.zsync",
        "size": 165695,
        "sha256": "8161ec7908e6185fa73e2008fde9d4386f0c14458b6a70e1c746079bee7c4adc"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cc01ecd5404283a705a177e7d9b4711d2f69eaeb8458f9771bf4008b1f29e490"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.deb",
        "size": 51762690,
        "sha256": "2441397494aa2ea043863cf592bbd9cfd316cc9cbde7cff9efe8bd6667df59e6"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9f51e3e180c478d3cc679e77f8e3bdb99548f195ef0e3a071e9d8348adf63213"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.flatpak",
        "size": 36254064,
        "sha256": "e1310b892c4ae9f3029b41e39a3de702fea669987ea763bcd5f7e71abeb595b2"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "122a337387fe8ac9114e73f9349045f3842133ff7ca4650e63cb182a33d1897f"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "20af668bc028460c1eb242832a4133f3560ada79ebf32e98a5b0eaca987d9378"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "7ecc1d957872846ac07594c64ed2373d02b4db5df346ec9a8993bd8ad6a94e80"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.pkg.tar.zst",
        "size": 39401468,
        "sha256": "889e01fc2fddc01721868fb75df09000cf5a06d186e1ef9d201d488b15d661aa"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9ec470297cc9f37d9a14785cae843c5072c2c90bc367432d482f66031b5c3b50"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.rpm",
        "size": 51426742,
        "sha256": "0abcbd2a0b3b54ac768ac602200dd7fcb86f17b07cf65b34df414f1cd576f3ea"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5447124b4b4b4d99f696db72f98f7e7213d0babed83a4f5a092de8e01aeb383b"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-macos-aarch64-nightly.zip",
        "size": 47681879,
        "sha256": "def9df7e6daffb1572cf44d8bb99528cb9c4326af08bd9b7b11ffbdeb5e69c24"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261129.46218807490.1.g846553d13d90-windows-x86_64-nightly.zip",
        "size": 50113200,
        "sha256": "396cae20674fa86b55c3ce3e7f6083300a70738a4f0dfbffad33c5db03bb2e49"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.4.1-nightly.20261129.46221623501.1.gfa31387362af",
    "version": "0.4.1-nightly.20261129.46221623501.1.gfa31387362af",
    "publishedAt": "2026-11-29T04:30:41Z",
    "reconciledAt": "2026-11-30T00:35:22.384Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.AppImage",
        "size": 68721160,
        "sha256": "f71599c1d1b2e4c541e2bfe7e09576b0cc194d2619b39ca4ad546b89f9d4d0e1"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "191eb69700c9dc2a6f8a1f645045e92baf63ae93fdca53d010a4b8a8df410819"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.AppImage.zsync",
        "size": 235237,
        "sha256": "4640a0b5b0cfd18cc511b3bbd3c8ad18f7d5fd6612b2202fa5344c5bb5d06fed"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "de4e2cda3a11266f10056b07b9b2cc78b048b2d1b4d4f4be7831b7733879cb0e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.deb",
        "size": 72216018,
        "sha256": "0f80b79a77dfc229093a42bee6c7456329c8ac4cedd3bac57109fa9744073b8e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "003aec95bc14417d63bae543e89528b98367d222ce872a803fb0ccc1dadb94a3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.flatpak",
        "size": 58964560,
        "sha256": "86326a93e6a27c332b15e98103d1980af4a4cd3f0b96415e2a1a895c7cba10ca"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3e9ad1a924a820a1356fa734fc70b85db41e00fe27b1d2c75e77ad8b9b201648"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "06573931a8461aa980a321761ee895d2160b14640b124a66a6b98b906f102138"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "eaa0ab38748096f73307469eec5f98cd62108a82a94ebec337a129bc9eccd585"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.pkg.tar.zst",
        "size": 62218627,
        "sha256": "1867a42936315ac03d9f21abaa33ca40ba901e1d94da0ec4d38d4b9dc88c03c5"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5ffbabdc57e66223a06311617df96031fcc1f5e30e104a044e4fbf740cc2fd5e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.rpm",
        "size": 71837581,
        "sha256": "c1dd086397b5e90095e07277f9d8989f373df6fd42b6da866529ed1a507bac18"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "70bc1cbdfe1c9dd2042c0e9150554153348590f56528a46ad5859368a49a3635"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64-nightly.tar.gz",
        "size": 46004270,
        "sha256": "6a8dfb011f3501b71dc4594628eefff808087398208ab929adc6cd928b9e317e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7f41f1dee91c1a4ae02ba4c1e53c6841f042decb1e72388fb51ca637f27d176d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.AppImage",
        "size": 71096824,
        "sha256": "07b5cedf4c9ba9449e4d4b1191a4384d42b2da016e1af25e0033f3562b2ab21b"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9f8fe2bf0a89987136b256fa2a2749a4edcf8536373b4c309c3d3ef082e3c4f1"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.AppImage.zsync",
        "size": 243355,
        "sha256": "d44127f427d2ecad2036db687dfc135ad7e9327d1617b3c684ba4c49c9a84d97"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3c1d476fb6f70f5072cf7e236643c2278094e1b68fb0907c31fb8a93d44d680a"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.deb",
        "size": 74005544,
        "sha256": "68045964113b07148dd08ada8ed7fcb1cf5864c591357ea51dd798ced02e3ce6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5d681acff3f5b5c7b20496940ffa7fc6a2466e8afecfaaef22838a29d750b062"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.flatpak",
        "size": 61804136,
        "sha256": "4d217561a36a47a96439164831a0c5210f515e8bf2a86f67520d2fc9a8c80dc3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a8390b1ebdf35eceb83d96060ab377e5b6d8349385502bdaa4ee6d73b0d92a85"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "9d99f49a507a09e29db265791426b38e6a17b987a27fe374a3b53e72c5d2f3e0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "b80a8dda7b58d018c0a1d711acc4a9031d8d58b91b72d1800e824accb404a895"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.pkg.tar.zst",
        "size": 63760989,
        "sha256": "20dc06ea356173bf5e682ffbe88777984a2fc6c0b4b57bc23775dbbf3da19ae0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "be4be577c27c6d0aecb06095d4ce9b811875916bf43d71fed31f8f5485e16f47"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.rpm",
        "size": 73744121,
        "sha256": "61408ed90ef830f433a747655e7ddbe7c569b6bd889d116b53997f20258ecb99"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a09fe695064f5526c4e4e9b43429fcaba615c0c24380bd5c0b44d15fbbd3ce91"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-macos-aarch64-nightly.zip",
        "size": 42273769,
        "sha256": "3e34b8fad7b2ec3988e8dec884df1862c096925f61525c0c884041943d283858"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46221623501.1.gfa31387362af-windows-x86_64-nightly.zip",
        "size": 43629289,
        "sha256": "418ba8496bbdc9c270ff383dcbab7e09a8bb562d0c6bbf3886dc4ec15c6e6e19"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "0f64c2fe58b89a961879fd48b50a725a3257b608100a4b1a1b6a6199c1ff93f9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "65c488217864e1de9dbb99f0e1e52eb2322e99dacb7fa247bd15a9755c37788a"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac",
    "version": "0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac",
    "publishedAt": "2026-11-29T04:19:36Z",
    "reconciledAt": "2026-11-30T00:35:23.219Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12484,
        "sha256": "9238ac927ac8ec0003f7c8d7630c429b9211f4e9c96e3fbe960651c9736dd861"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "a20a4dc2b822f435cfadf930ac05916fa4008c1cab71f1b9f2dd8c7b80a302f1"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.AppImage",
        "size": 148920840,
        "sha256": "2278ccbdea43acb6baf6e83160b3882852d1c957a7bbd7a2c7e282c039970f44"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "2b8551777d809ca5bec41e61021880e53013fad41614b6f8e187e2f0ddaf5ecc"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.AppImage.zsync",
        "size": 254846,
        "sha256": "3fedf690587909b3eb6bbbf04f1a35d96c393baa2c62d4972927b7ba183ff322"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8aab4cb77bf52a9d7bab5508e6ce702b095a6cfa1884d37c6c7fa7d8cdf1fe70"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.deb",
        "size": 164457016,
        "sha256": "9c7dfda5bf25d7eacb96ad8b624063339488c59d1d1ccec2ec06eedd850cfc10"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8404ba0c288ac5b6c0e3a2eb881f06288a8954fed36e93e293aa45069ff2d4da"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.flatpak",
        "size": 101415728,
        "sha256": "c1b4f7dbe83e7beac3be5ab994b1aa54c2915dafa2b88925cccac2416785aaaf"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "37f1df3f0b5d4f16c9c176bfac011f45bdbc87649ea53a6df1eed6de9301cc96"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "67d7994153c6a386f92940afe306d527c2a346e24d21cb263f76a9203c1fc6c9"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "a7af60e9b8526be2e34320c29ae2e8912bb1ca2fb0e63c17d87614727bb9da66"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.pkg.tar.zst",
        "size": 112720876,
        "sha256": "60cc44dbecdce58e30bdb2389fd229e6e105f844f01be0586979641aedf1e273"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "10ec6d2c567fd5c5040296e3c3c708500053dd1c380f9344c560fd4afc20804d"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.rpm",
        "size": 163252322,
        "sha256": "b995a6ee37bfd7b80afdec576918df1129729790cf77968a2cd61917381831bc"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "93315b6b078fea29c02de7ca3b683abb86c19ac4da854afe78e6ea66b2bfb6c5"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64-nightly.tar.gz",
        "size": 116963324,
        "sha256": "11064261f242edafa93066c66bebf1a8143e970fa66cfd9c9092264a67eb1699"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "cade5d18c88bf4bb988a67ddd8827079d5fec3240e7f3564d790f711f5a82f73"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.AppImage",
        "size": 154864120,
        "sha256": "9a6a94219b86ebf04426c6160848e391bf55a6f35d6d58abc3cad71467c22e47"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "14db04b1985fceaa6823061ea9e3d10be99316ee8efd532b1e70c44687501827"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.AppImage.zsync",
        "size": 265001,
        "sha256": "42930340b7d186802d0165c8082d517845608a371cb031d2255ea2a0439c3aa1"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2adf978765d4e46c7b3dfb089fef1a34aae145b96e220cd077ab8c9d71546ef8"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.deb",
        "size": 169636756,
        "sha256": "9f8999baac60d3a477b4fc6ab0242460bd5af68c8d523f5f12f0ab16187c9f50"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2c5e4428dcba58fa217bcd815bb07527991dbcbd6474be1e5981673cac98758d"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.flatpak",
        "size": 108551552,
        "sha256": "156b7abfd817c3e85cfa3bd141cb9e2b3e3ae5b8b90ad557d89bfe6b63cc3e4f"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e68a408f89c13dcb29e362c012225e988b06c99afd9a4850e5dfe735a5f1170c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e913a030642c63794b6aa55f669b0f6027cf20f517e20aea03008d63a232f036"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "1a4154054cf18280619cdba89f47d557f1ae352823f4e9fbc039ddb84ccd743c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.pkg.tar.zst",
        "size": 116585112,
        "sha256": "05c8395ca51a770da1f0b3d08648c622064992faf5bba741fe0d7f9a651f3d5e"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7252eb9b7d2b05d67d98dd9320a7e518e69a5f0119ab5e0c8e1fadcbd3718512"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.rpm",
        "size": 168716869,
        "sha256": "467f064f3f944966bd70971792fbd15d88d533d9f83c1b3845fbfa106e0b6b8e"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a9eaf9de3061a019b17a8603d54b41b65b540020f62dd2dfd201a3ba7e5a3dfa"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-macos-aarch64-nightly.zip",
        "size": 107119813,
        "sha256": "3faf80f6956e8bb41b6750bd7c1136d044164241723f40deca7028a085cc5a25"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac-windows-x86_64-nightly.zip",
        "size": 106629542,
        "sha256": "be86d82778679b3b99efac02c5c1e012ac4aae3c72041e812be12d0db7e21d76"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.20.1-nightly.20261129.46233047927.1.g896de3014688",
    "version": "0.20.1-nightly.20261129.46233047927.1.g896de3014688",
    "publishedAt": "2026-11-29T06:49:37Z",
    "reconciledAt": "2026-11-30T00:35:23.906Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12558,
        "sha256": "03655db4e9e6664d796fe590f32825ef8368e7b5da91218da2d6bbea387da2c4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "b72ac74a2c419d7688fb6b124fee9c5f0e2e7be197a6a0dd118f0dac9558d9dd"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.AppImage",
        "size": 25676296,
        "sha256": "6b10b9bec67828d000db704b7a37c418f5b2394ab546481bc57379d90a06b2f0"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c2b809210ef56828deab09dd1b5a1e5256b280195e1cdbbfbc4828e1191caa3b"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.AppImage.zsync",
        "size": 88107,
        "sha256": "209eda0f97ec1ae5d297a1a39a382e3c756b8a99707427c6580edd79f3048fb4"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5cc3587e2aa8ead5f6b3b92bec25258c192988f00ba37c347a12084da526eac1"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.deb",
        "size": 28728158,
        "sha256": "8c3500cba2cda9f5b105b46ec0e458659c6aefe57d74c3a476436e0a086c781a"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f59364acba02d312383b24e34e8824492f2b5c7255544daefdd5a8b2a3ff8e4f"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.flatpak",
        "size": 17173776,
        "sha256": "0684a603d93ef0301c602092ba4fcb0ac1e0d0271f8afe60ef502e92dbddbb89"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7a6e62960b49be0eda13f626da484655002a70b6ff21d9a4ca64252016550b0d"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "24490f398d78aa1b8410d151a9c94b20e23a2269756bd8bc18f3f6877501f211"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "3679bcce768bcb4a45c0e92999dd2de2451cab9b758cb9b9c0bffa3d1bc9df94"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.pkg.tar.zst",
        "size": 18841471,
        "sha256": "0ae8ecf6165fc547080dc2e2b5fd89c1f162af2e8a21ad7088c48db05179dd4c"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ec12048762c7544cbbabe2e3ad5cc2dbe46eaf570d631945324a9cb7e2580fd6"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.rpm",
        "size": 28425761,
        "sha256": "bc817f57036a8579c95e9a65771aedc9995763dd5e754ad0483d735495a01f50"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ea587210496044aa5cdce2ef174f1911534f7702498fef3eb62171118756311a"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64-nightly.tar.gz",
        "size": 27126867,
        "sha256": "30f884cc638e1d7711e88fd159c9e0c6182888bbdeda1f7a1e166d1b023f3da1"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "05479967b41418c0b1de911243be220641b65c4bf5abcb43863f899ac0c6a447"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.AppImage",
        "size": 27666936,
        "sha256": "a8d3235b0c6b3d5e6b855df0b05549c4f34266a8bd1bff2ab62c02cac03b27a0"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6a56dafd9f353e28811054fb2fe53d481ad179c4b737c1c9ffc7e11bc200a8d8"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.AppImage.zsync",
        "size": 94909,
        "sha256": "1e67a70c26c5d6b111d681d02376af3c60a838d7b8b318d8b3eeb4c3eaa85678"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "efc763c193f215bf675fc6a4511b37f3caee183328786a0782a936a153a86488"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.deb",
        "size": 30271832,
        "sha256": "72fcec8f802ebb4be3a2ac2d24f49cd77b1b66ccc41e29969947899a82864811"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "82401a5dca4511ac2c403f4f69502871ef43567cc1d8793bd68fd8dda3fe14a9"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.flatpak",
        "size": 19472072,
        "sha256": "3b84d4c242561c04595e56c9030431c9e32ce00578721c013ae5205bf0cc34eb"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "166cc5b394ddf0081f19438c3be097b5da738816e13e8c3fe8c2dd6b1bdd2647"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "97552fee10912530cf9f80be554285f276b28c851e38621947e086bdfca0289b"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "9b04264cd6b8ff5382efdcc87344ce1a9776e773c7caf5a6d2f3f620afc51b66"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.pkg.tar.zst",
        "size": 19365199,
        "sha256": "a4afddf9421096e25f19251f19626879eec3d4f4d01e7327941c7e19ce247ae8"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6528f391a33cdf130288823267fc5c5a1c96aaffd1af292f314b6e1f95a107f3"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.rpm",
        "size": 30065749,
        "sha256": "458e23122655ea99a691c4ba12e3397e64cfab1666d67e97664bc1c5410bb013"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d39eb0fbdefe32c3e224dcae41c5a1f2665d5f37f2a71aa85cc1033cbfd72307"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-macos-aarch64-nightly.zip",
        "size": 21849768,
        "sha256": "c205d0ba6e223f02a39e1e2ecdc034ad23da6dec7cc48927f337ce9111fbf2ac"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261129.46233047927.1.g896de3014688-windows-x86_64-nightly.zip",
        "size": 21880052,
        "sha256": "88f6bb73c3dbbfff02f26c5475db9e2679c3b3fe9046d8a212d5bf4abd6acab0"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9",
    "version": "0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9",
    "publishedAt": "2026-11-29T04:07:16Z",
    "reconciledAt": "2026-11-30T00:35:24.518Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.AppImage",
        "size": 101804552,
        "sha256": "b340adf644931b6e236ee21d107320d1bf54587c56084e737d9f7cc360e10de3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cd8ff3423dc4bf1f3f4c92b492b33c309cce72a53d64740265916ab3ac3874f5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.AppImage.zsync",
        "size": 174325,
        "sha256": "1a3c570c76134198877825092bd55102a77c40569370107b13e75872ca1a2a4e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7282676fb2f51f98223d987b257d58d25663cfb86bf1151e0d82df0a4d3dc194"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.deb",
        "size": 110386706,
        "sha256": "dde309deb87507e4b4361acc034c7484998221f2f0e0fe67d6e53853f98b2ee9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "56d45ff6e6c847fdc404303ef2c235eb8156f9c971b4f1c940ce4731fd84864f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.flatpak",
        "size": 73695184,
        "sha256": "2f7a49c6638154a736707e78335df06eecc7ee5f09b45a6c1f8ccbec47e3b9b5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3bea443d72ea125e85e2d2625d9680a6c51bac94b4b383cfbe713f6a55affd49"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ac0a9b8d9bdb27e4dbaea6fb4391bf7921ba532c8a049980f74002a799b6e6b9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "da22d036330beb100ec54b9849a1283fe7543508e7ad862cf92639a462ffe452"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.pkg.tar.zst",
        "size": 80742032,
        "sha256": "303e9e97afa70ad1b5244bf00e62a371967191365aae0d2c1666f20a61fb6e96"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3713ffc89754977ee2e25059b8b3f5505c7d5d42d1bc3bf586370fa18643cee6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.rpm",
        "size": 109774946,
        "sha256": "b59af5a1ebdef72fe67b82b7be281c43aa5b22bfedc2b23ab9aea59b69fea6d4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "90ac0adfd6daf7932df1121dc3f1ea1598971a76cdcde199716c5d81ea3eb14d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64-nightly.tar.gz",
        "size": 66480572,
        "sha256": "d974dc671f698b72c77e6125660e6e9f5fb1b62e0bcb6b72775bc7c8e5d79213"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "574325085f5a8780bc38db6de684e3b5c975fee465cfe8f58492e71a6d3a5626"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.AppImage",
        "size": 104847864,
        "sha256": "36d8a2ae71da46bbcecf97368160afb9557b677eedfdeb73eb0b20285565acee"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0a96c0a2f2410b6407f9958887bd62a56d05193efcc0d759290a1d13aa74049b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.AppImage.zsync",
        "size": 179524,
        "sha256": "2a7c26a92244961c22e007b22bffef6f90ad7b3efd843f24dc217ba1e29a038a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "60645fb6d0ad568fa6d1d0d9e3678a0facdd12aa716047a40e895d49dc3f2aed"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.deb",
        "size": 112794878,
        "sha256": "dc29880eace4b480e695f121de6e01f04c51bc2b38b7c053046a29265268fca6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3bfe8285c9a496ce4fefb4d9f9828f8aeba3becd24185f6623a037591d63cfad"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.flatpak",
        "size": 76957192,
        "sha256": "da8e2b339758c0abdc9cfb68bb027ae976e8dbf8a990da5883614d0e24aad8f3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1748e2b3a8554b0f71e0ed0c60c1a998e276489df577a6026782994f8a2a42fb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "535d4db032aad6ad34442eb085702df255b78516de2950595b5f39dfc22ad814"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "be9d189cd5e9471432b7f4e6b4ac08bb41d4841c6c1e5df6e3496291a32e12e1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.pkg.tar.zst",
        "size": 82509349,
        "sha256": "802519d8f49457e971aa279fbcd9c624fb0a8c2ec3cdfd38ddc306c30ec3d2b3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "53541a61c780efa032c57177c5dc91a35ecc1da81fdd639e389a5dfcb4bebdcf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.rpm",
        "size": 112299626,
        "sha256": "c7dddabd221bef1de5427939714f0b2cc692474c69ca33586b80645baaa121a9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a6732f74abf514d51cddcce7868c317ab4bc1c849b5a5e68c737d47935e96bb5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-macos-aarch64-nightly.zip",
        "size": 61196298,
        "sha256": "3c91e622049d759189d35b056e6c8c95dcfd9df8befbb63af361477dbcd25eec"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261129.46219243817.1.g39ab63b86bb9-windows-x86_64-nightly.zip",
        "size": 61493334,
        "sha256": "8f2cda76a760f88298fd1c047f10595417302619465c9fcbea990ed7262ab73d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "a57c7a8d8e7aa8dda2d78f73ed4e90d0c5e5ab1d6f9e046aec481c7399a5c15f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "cb7bb4ade60098e03cfc1a9297c95df457b375d8f4b7a4666c554fe07592f71c"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad",
    "version": "0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad",
    "publishedAt": "2026-11-29T04:26:55Z",
    "reconciledAt": "2026-11-30T00:35:25.393Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.AppImage",
        "size": 81631752,
        "sha256": "8c7c876c7e74e881820a8226530446a172d301d9423b2668298edca3c409703e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "51fa2c9edf798c1f460b8e1359b17d2b70ca23d2ba6a9c7ad7fde09d14f2f71c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.AppImage.zsync",
        "size": 279357,
        "sha256": "ad0de3ea669307649e0c1c3db6cceea56fb6c4f7aac7a07063d894f20c5bf584"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "17732ab42684b4c7884b3483e7046f627e6f0d17c44b84facfd6c080f6edbe7d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.deb",
        "size": 89806684,
        "sha256": "90e4308b3eef1bfa800fc6057d9650e3377c10944d694581ebfe945ce68fc057"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a047d21dc234ae8417298ca85c4ca3db254adaf1ebe0cc5c4880857f675a5626"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.flatpak",
        "size": 58787376,
        "sha256": "d41f16b5535e2bd8af2ba391dd3378ec69d91a80c39f92f28c4be22929b0a1a8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "8d2e3bc0914d3806855cddccd485e137d8f0dc78321afae7c144141775b1c684"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "62918d7cfe2f250eeefd37817511dc65c9c96675e5ec22cd99cc612bda7a2a91"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "7bf2b0eca65ee14b80921e09ca7a33a50e3a7f887e5c5db175f39ea4df3d9ef9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.pkg.tar.zst",
        "size": 65242053,
        "sha256": "c7af0886bc68df3c0c4b7a3fcf28c9410e52baab00cad2d1f8fc069c13e60d18"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "602ff45764f7708f5f38650aa65535058d171bd2f9319ea9c20293199b188dab"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.rpm",
        "size": 89064132,
        "sha256": "447a78d8f33a4f1c2279b8c54f32c2b00e0040b8b901789097dece8550bf4701"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a17079320d0f01197d6fb23b4cb86d095d4ddda76fd23984ec903d4bedb42984"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64-nightly.tar.gz",
        "size": 59664597,
        "sha256": "6771411c2a7d9f7ce813564de2ee3049685d6801638c4563de62914ff2da1bb9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bb4d43a5293c413695453483d011aea734e3f6915ed80a75be0f616415cc19e2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.AppImage",
        "size": 85641720,
        "sha256": "c17da3632ab419abb4589143eb6da8fb344741320d493b3c97400dc21b838fc5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "1de4030c536d20002786d7970598d212bc1e9812713d641ff2a3bd1c57514178"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.AppImage.zsync",
        "size": 293061,
        "sha256": "ca7b30347bebb99766efb57919d8a4d93cb3eefe176583b1ef51b34e8a68061b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "78047661d6042dc8fd58eb9779c7c8e26ddfacd3eb020c5bb0b1b014590c132f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.deb",
        "size": 92864602,
        "sha256": "697988fe219d4b48f02dfdd3673943df5159b769c1012aa878c766bccd7a9be9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "73e11ee09d2c0ea0146281f157b7cc5df2fb6eeb3a98cd18ad361c6725e856c2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.flatpak",
        "size": 63507840,
        "sha256": "11c4107024c62b0660191a321076b13e346c4f603eb50c16e6140a6114a792cb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "04826e178ed47ac85f2177db333435d8a5b023aab764770c8164ef51d4ed4e93"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "880f03d8191f2b3caa36bdf033f8d441e1f8dfba43a2911687dde9d0ca5e011d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "c3ddc4f67f21b9f31a3c95d5f7d78357fdb2eda0dfbae974b4adbd15e8accdbb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.pkg.tar.zst",
        "size": 68005987,
        "sha256": "1acd10ee0884e6019a2ea282a321637ccd6586b4f392f65459ca3b3232662d0c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "85838d22ed6666ff547e4e1bfce6814aca46d803af8b95bbac8f53064a120cc1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.rpm",
        "size": 92298017,
        "sha256": "4f2cfe1bc39825cf03e7c4419c9782cb25d40cee0055c123bdca48365f9e834a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "74eca7989537dcfac29b8d8be92d23daabd5f52759e3e8f10f63b6f38177814b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-macos-aarch64-nightly.zip",
        "size": 53362575,
        "sha256": "0b121e951e7980ab6c977d602a4e50e743b01d34c6f9121d53633c186565993c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46221593489.1.g32ad922df5ad-windows-x86_64-nightly.zip",
        "size": 53635880,
        "sha256": "69c9ee491afe59c38511e8ec751eee11df167e51590473a8e0a641edd74572ea"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "e06812507420a4fec8a09d5da06041f7799a930313c34809da760ef4a748f67f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "320b5d212d96b58116947402431a66b052a3e91fc3d1fe5533ec7cdb882266d7"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "version": "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "publishedAt": "2026-11-29T04:07:09Z",
    "reconciledAt": "2026-11-30T00:35:26.091Z",
    "assets": [
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage",
        "size": 57608712,
        "sha256": "70233d749b9ef81219ae428acc8c01cce709d03886da54b760eedae1757fdde3"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "3c8b4db502aae94d98ee57da0a879a4d0e5cd1484e89427e43946d1f26582b07"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.zsync",
        "size": 197249,
        "sha256": "7e124d9469ba61da8e89c55b87c7c2add5afc48dd76fd78d0c3f6edc19f6d83a"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5f6726d93d3fe3da14d68ec73621288a49596be6c5976dfb13824b45c873c928"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.deb",
        "size": 62954386,
        "sha256": "6fc9ca7fe394e40aecd922c00726854cec2dd39761cc39a422c9084dd0fd9024"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "831abdace2c6649cc2e0de85278467847fa3231827c1a2de74017f620d11cd0a"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.flatpak",
        "size": 41897784,
        "sha256": "633402064ab24ed21691e1af870dfc369137e313effceafe85e9456e3a74f451"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "712b7edb4f880c4c5f7e8a25fad4095b7742e76eaf2d4c49c1ab4d4fbfb9afa4"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "2e59e775e1b8beda3b279d756d3858d2fced19c89e32018d2d4be99b9ec05ca8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.oci.sig",
        "size": 376,
        "sha256": "ac3b1c60a97811c24b9f4c65ed21002d1f37033da9f4faebdfe18d07801fd278"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.pkg.tar.zst",
        "size": 44877438,
        "sha256": "c247dcc87c1cad3dcfca37852f2d9c6f9303cdbfcdc3c1cd13ee47c0b25c9965"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "60efbacf1bc6ad6b084d1def1b664240caaf04413f7448374412101710b927a5"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.rpm",
        "size": 62455619,
        "sha256": "5335768cbe7baad4973fbe7e8f932b1143bd23b454d9b2e03b2061cc0a90b69d"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0e34d99cf99b166e197f861176cc31a60bd95c9a3e17d10688e7ec18008c3abd"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64-nightly.tar.gz",
        "size": 56263220,
        "sha256": "ea570e36110661d881f8b3fd5fc673a35c7c535bf6dcbc3770fa19e1f21da463"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6a429056f118411bd4c1730161956c1d2466c08f2100dc19694b14ee78d8e9b9"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage",
        "size": 60099064,
        "sha256": "5ecdc9e4916f16b4ef9391e87f59b582321a579562cf4db69317d6bebf866bc2"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "91e1c3ba25f2ce6a81a02551f67961c33d965ffc8920aa91d8d55c99bae3642f"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.zsync",
        "size": 205759,
        "sha256": "11d1d3e24b9c4b9bd4ee1f881adeebfa813c220974adc1a1a6ed7bf08e7293ec"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "85df69cf857f856858e822d21650093fe68e6f9165b3e6f81cc01cfaf0a7c5ea"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.deb",
        "size": 64755696,
        "sha256": "ff558399bb7fa9f6f630ed47a77f53c71bcbd98ef6c0288d737beb80eb18b86b"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "70e1b36dd2e5e4ce1beaeefc3237fd866c9b5df9dfb3e3e5ddd600ca61b16e76"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.flatpak",
        "size": 45035184,
        "sha256": "0b322eeed74a3184c40502b8153e02b984131d8051f6ad7906d67f27ebea40d9"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f2f8ce3bf079591cb110d3073d5d6c5becd8d2c0589718b5e0b72fbf3b7ddad8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f284fe139472ffa5a69531b4cc50f55a3230166163ead0d323108c1acb4e74b2"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "b42ddff14a196e9bf272deca9f417accaecb0f22153cc9b9acadc541686d199f"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.pkg.tar.zst",
        "size": 46501766,
        "sha256": "ef385e60a972fe390a8f02f628367703c2e018a5e2a7726bfba63504090cee43"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5834de7a75f35e944eb0f83e5d28f53b1a2718e9bd9b0884c0236c5bcb9ebea5"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.rpm",
        "size": 64380670,
        "sha256": "7ff65925754abedfa21d77ce90d5dd1184a9b5ca991c8348b8cd4e7ef73b99b8"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fa329cbfe05d828d28d15becccb575875c8ba004397ae7427e1a9cd158bbba84"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-macos-aarch64-nightly.zip",
        "size": 51454808,
        "sha256": "a39efdacf856eed54f67f7d4c59e5e8b6c36da2492e32c04b6f0aafab38ad23c"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd-windows-x86_64-nightly.zip",
        "size": 51369860,
        "sha256": "0ded1dc756fc8f6a2a9213a63f8fd9cb101fe4df8a6f94a896dfd331e9b9c8fe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12471,
        "sha256": "eff252a7c35b11d1cb0111ab52c5c15d510b34d26b94a58ff7f79010d63d6ea3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "98b5a130847e2b11e651f8af0bd229b58f67e7cf97a6de931267df9d2c6fd7c0"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261129.46276751651.1.gff0e46157859",
    "version": "0.6.1-nightly.20261129.46276751651.1.gff0e46157859",
    "publishedAt": "2026-11-29T16:21:46Z",
    "reconciledAt": "2026-11-30T00:35:26.590Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.AppImage",
        "size": 65935880,
        "sha256": "a59dafc02e7639039c324a568535663c3b6a5bfa3afafd4eb4d15233b30cba0c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5425b70b18119f58e1545675a23404193ef66f3a468d519dac78ea35a52103af"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.AppImage.zsync",
        "size": 225719,
        "sha256": "5548eb4f72902c60f3a43e91c70c22b4a32c737bf03c84cbdc102d8965ef4e87"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "46757212907d849eb6a83af9dddbb11801b242c4f811faba433e679df877f92a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.deb",
        "size": 71558108,
        "sha256": "2d64bd58da4ab124f2e7df88478c2fef541c91392837022d8efc503a5d33b365"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fd020004629fcaad1849081bc1aed2271bd64f0eea6e250b1c391ff79edf0d9b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.flatpak",
        "size": 49353152,
        "sha256": "d509d062ec088924ebc6f45efe39de1ee549b2ef16ab8ebcfbc6d1a86bd92beb"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1caac06ca19011debd6f53327cdf9d951f053b56d6df6473b5929135bb11de9f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "0d57a9c6ef37f59e5e7ef3a9e3b1e1365549cf54716859d9179cef002e5714d1"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "4c44e8eccf2819a645f8423ce1cf7a26a59748a475a7109c148e6a7841c72d92"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.pkg.tar.zst",
        "size": 54622730,
        "sha256": "0405e8d8d797b8c613cc6914a1d2cd85481c78bbb4d3d4171117a61ade066fd0"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "222111d56fe3d9a86e0c6c8e68b539441e2e6ced6d1abd50378b934ea978089e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.rpm",
        "size": 70871479,
        "sha256": "9a982b46d6e5d8e248da94db87e06695e58d742af7b2a9f813278a7b3dfc8ed7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2d223897d9dd1c185e8e69431217417a31d9d3d3de4b96b8ab76ee8ae2791691"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64-nightly.tar.gz",
        "size": 58135026,
        "sha256": "3b165332f7be7c6f93869afb28b9eea8a1b92c2134044272d466c1028bbf2f70"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f0cd5bcb0f3cb8a2029c0ed18d8287a90f8bff30aa2017ebbe4ac99560a2d866"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.AppImage",
        "size": 69134840,
        "sha256": "67d52ecb8a2f3216dc6af6de24c1389e5c24136f75539ab7e5878a46d9a21eaa"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c5ea14881910e64159ecfcf4b8fe3962bbc71e472560b2944bdcbcf05c874805"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.AppImage.zsync",
        "size": 236651,
        "sha256": "4d34ce8638dfa193bbe4811c56a4d9f233b45e9d38aa94f47ebb7d3d334cec1a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "df1ea0d15f5653496b0f174b3ca7d9efd1e1bb16f00adda1ae2f634ec9eb9d4c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.deb",
        "size": 74109048,
        "sha256": "7140801385f685c68789c71b953e4d18c5b2b42588500deb5199b03a12900d5e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8f6e59202ac76b69842f1f8400ad104a8be4465afa859712bb91811bf304913a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.flatpak",
        "size": 53123424,
        "sha256": "26acc507b31fee3b5a88c16c7fe739b8311f997a1e5eb5af847b34e63cc6df0c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4c2cde249ec45b9e16269e74cfa0f6fd15b8143313ea80ba06162d4b7306d534"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "8ad007d427f658f9668cd8947b3d1bf44877d337b259b16db05cbf8b6c708b33"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "9bb4c8ccef5f52f1bf023dad9ce416c0da5e63c0376606750c122ab8bcd992d3"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.pkg.tar.zst",
        "size": 57136565,
        "sha256": "832592f0acfd414053c99264dce53da32202bcf3c16cf5906804c847d5fa169e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b4ad68e334c01e0ab245d77377c2c58f4a73feb610b204ef3091e995dc59a5ef"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.rpm",
        "size": 73627094,
        "sha256": "6e453d15ed2f1770a763977be67920f3424f0cea9579843bc6d3409876ace2f9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "69333049c7e7b218928093479f5cbf8e7e703952f499588c54f407e901ace0ce"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-macos-aarch64-nightly.zip",
        "size": 53694966,
        "sha256": "06e56ee1bb4dce9bb000e5589b1e19151702101ba6951f6683ebf0f8074e2aad"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261129.46276751651.1.gff0e46157859-windows-x86_64-nightly.zip",
        "size": 55105675,
        "sha256": "6841c18923b116858127c9a58baa8a5526c31ac4f0d570539a9d432d200eb510"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "7e976b38260ec8d8ab822d48fa9e11d33ebaf36c7bf09f859a402181cc86ab8c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "5b2dcb609bc10221e1537be30a2add877032e4f997d5fc1079a199fe467d7026"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.52.0", version: "0.52.0" }, prerelease: { tag: "v0.51.0", version: "0.51.0" }, nightly: { tag: "v0.51.0-nightly.20261127.168.1", version: "0.51.0-nightly.20261127.168.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
