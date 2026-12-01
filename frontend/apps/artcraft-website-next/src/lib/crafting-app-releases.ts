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
  "0.20.7",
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
  vectorcraft: craftRelease("0.25.1"),
  filmcraft: craftRelease("0.21.0"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.23.1"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.19.0"),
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "stencilcraft", CraftNightlyRelease>
> = {
  photocraft: { tag: "v0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0", version: "0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b", version: "0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0", version: "0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877", version: "0.22.0-nightly.20261129.46222277850.1.ge4b673581877", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1", version: "0.22.0-nightly.20261129.46309458214.1.g4ef8250943f1", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86", version: "0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32", version: "0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", version: "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", version: "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859", version: "0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac", version: "0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", version: "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b", version: "0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c", version: "0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", version: "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba", version: "0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261130.46530128943.1.g0f6172591139", version: "0.1.0-nightly.20261130.46530128943.1.g0f6172591139", flatpak: true, appImage: true },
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "stencilcraft", CraftDeveloperRelease>
> = {
  "photocraft": {
    "tag": "v0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0",
    "version": "0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0",
    "publishedAt": "2026-11-30T17:03:48Z",
    "reconciledAt": "2026-12-01T06:28:55.476Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12571,
        "sha256": "87073287ea8438f161072ed0784cb48e6733e981e964f1d963e258e5caf7d534"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.AppImage",
        "size": 175847944,
        "sha256": "ff71844fb4f6205777ff0bd1e38f00d7fe1e6f2eb35477e3f1d2e49c76a93d2a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8b108f4b54d577310d221994355e873423341696c3ccff9a0e1e11b2af458f9e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.AppImage.zsync",
        "size": 300866,
        "sha256": "b206df275f4eff02f0f373060c87ae67cfae1d67fc3c210205e94f3e35cb1f41"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ab85db83746ce71bc02bf14c8d2956cbeb11ee7236cc5bb68f28c065ee2906f1"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.deb",
        "size": 193796594,
        "sha256": "e54de31101857c94dcf22dd712d1d1134c579a9ab2a4b4f93221f3994b4e7c80"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bd88ebce0bd6af0791f040d185b69f8335b04b30f33599e6b39bc5d9c2765d2e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.flatpak",
        "size": 123945040,
        "sha256": "fae850a3606078e8f51d0072d7cc402674bf2cc906dd2f43a0a3970493e75c34"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9603972afb9ea7bb062db7c420534b055469a512b59fdadd58fd9cc6cda485cf"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "3b02e013d3483ca841d1d7320b7f68a56c1bdd6d631931e1b05fe15fdba84864"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "9f2bb02dab7309ce71b3dd2339036d65cf80f409b85e83080c180c7a1f87def3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.pkg.tar.zst",
        "size": 138788685,
        "sha256": "7417c1a4c44bae3500415bd137118c4a47a1f483fc4e79b969f60203598bc778"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f381486120f09d51b4da735e54bd5c9109690afc488bdcf8a2ec78e3d4c9ab75"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.rpm",
        "size": 191965169,
        "sha256": "caccac455ec2bfdeb59870192bd87464e6a35761835440702b3891524daa1a39"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f35ea0e2ff19f57e661594ab0e66116650570a20ca0c289751fb6793a870a940"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64-nightly.tar.gz",
        "size": 133989290,
        "sha256": "e75fec6e41426085a1de07391b9c6de1fedf3ee82bf5a805b4095bd2a6dd0684"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bb7d4ed44df1d372bb66870b1d88dcebc93bd01ec1467c6bb3ad14ec8efbd842"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.AppImage",
        "size": 183687672,
        "sha256": "6ffec76e5949ad0605b965cfc002ef151b60b3a9cf96c005211712148dc9993e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9ee76fa67a880460e600cc294b328c95eb35e10d3317420ac5ad314158df5939"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.AppImage.zsync",
        "size": 314262,
        "sha256": "014146946a493d45bb1a19ffce9e0e7a88c8d28c712c42e30aa8d0d28e36a7c8"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6463604d78bc8064e7675430deffdccf9ce8222186e170e37fad1a94c5f67fb5"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.deb",
        "size": 199756432,
        "sha256": "3887fba5bb7abf75d4dc51fd0d86a5ad67ca128f4ded4c4a34ff406a40c248e3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8efd029f1500271189a581ade8ce9e4f9253d4de2629e18aec4c4778e9ede022"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.flatpak",
        "size": 133707128,
        "sha256": "6f7160a83ec6efe78bc3eeec9d2cea2e8559272c19e3566c61d53cd5a91c9bd5"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "213ec6662505b948e3ada6b9ce764013270ec2919ebdf0d2b63ef2882272f3c1"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d171c1e403003f0409de64380a5e237ab27b20c66553840abdde10b579aff434"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "dcac69b74ae84efac0d9603e7c2e98a3e38d5f6988879c030b9de4390491dbe5"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.pkg.tar.zst",
        "size": 143832302,
        "sha256": "37396c4820860d1d73538fb4a94c05f8cb7350b605497b704cc552554ca2421c"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7301c59cb8abc1b59fb9e9352851ae587c00149f58b7ba7932f2c0372f5c227d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.rpm",
        "size": 198434509,
        "sha256": "83b835bf1bc12a115963203df163c52a4162b3be3a53febdaaf314c978ab8a7e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "16c8e870cb94da49cf089a83b12557ea66d56f179ebc2d81e0af42f913857883"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-macos-aarch64-nightly.zip",
        "size": 123611674,
        "sha256": "8a0c7f5f04a00179012f739aafadde66921b74e404f24cfe15a998774053a306"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261130.46445688556.1.g0ec46b1409f0-windows-x86_64-nightly.zip",
        "size": 130818259,
        "sha256": "219caa4f90e7839d8ae9b6faccb2e00d1669037a347a5521ad020c913b0f8c62"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "a4abd0b8cc17956b727f0603af6655b0e9bd3957f839e6adfeba31a200d91fed"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b",
    "version": "0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b",
    "publishedAt": "2026-11-30T02:32:38Z",
    "reconciledAt": "2026-12-01T06:28:56.351Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12658,
        "sha256": "43d6c8199401f7fa1e99e812553d2bcc9ab7aaf9e3bf15daea8f498eacffc0e6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "59e4928f3aef6ff1798561404aa343e64d747de1a02329f473c0dfdb5e3128d3"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.AppImage",
        "size": 203454984,
        "sha256": "fbe5aac89c1bfed5836a2091a6e2ec49d27e9905cd9289ae95d8804494e9109e"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e15aa84543ed26a3a1c24ec7a22ce77ef38bf80d9785a029a5975217bc4cd4a0"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.AppImage.zsync",
        "size": 348048,
        "sha256": "94f241943b84180ed53a9de2f2c7b00f99c3e94e2ac99705469cf972eb645ceb"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0d1ae44cb59e1783aaa0cb4b9ae8b5bea5a0740ebe684cb6d9c8bce7b3d8484c"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.deb",
        "size": 226050962,
        "sha256": "400ab7b1b77111aa843cc947cd4227b8799c5f7eca46e2f900a065f939e07012"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "82de95a88e996a09378a7a80d25ff4e3e038e70e7ab80c02fd5e84fc77065b9f"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.flatpak",
        "size": 139463408,
        "sha256": "7de422eec07deb0bca57ca2c1e44e2e4fc666f919879a4f07c997d447d3fca93"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1c76df227848884507261d5ef33abf2fe933d37b9c4af33ea90d6b8200cbfe48"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "96f6a5303c9449ffaae76f6f72842f72f47acbc9cf06e0488a784a82dfe15002"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "714a012a011f499c746bba8f3ee76b0a68883d36f4d01304a23048e5c54027b0"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.pkg.tar.zst",
        "size": 156492996,
        "sha256": "a9660bff0a6cb35290b68ae87849b2da46b35a5af1f24525c96694fc60d0d1ae"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "69cbdb2a350fe357ce33b2b281a40f804f018be50fc12aab6a0576ec46cc18fd"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.rpm",
        "size": 223662454,
        "sha256": "b8a58fb53405d99392df096ce74769beb0607ccfdf50d625969572ddb7bf2a32"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "fa6a1aac2f64d3776e554c454a07dc7204cbbb84f481132befaf382d2a3d21df"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64-nightly.tar.gz",
        "size": 154247047,
        "sha256": "c60cf6f34cabfe9fba5a741c5f847aac8d5e621bf36d9a835299e6c9382797d0"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a2c594ea1c4947b0023ac7596142695665d6349391e7d89ea614dd9dfe2dfde9"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.AppImage",
        "size": 213809656,
        "sha256": "74e818a3c09d5259ecb03f5d03f0b066614d4274c5abefb5faf6fa531991ef88"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3b5afd882a32ce648d8065e692340551a679b93e39bdd5caba8648bab76fa7e5"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.AppImage.zsync",
        "size": 365742,
        "sha256": "46fc7d1304dee228d14d48d9b1e7b8de6ed7985a9de4a9356a07d464ad6aaaaa"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "986498e91376af6917ceefc5af37daa26c67e4c656c3a76dc61bea32f18fe5da"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.deb",
        "size": 233767878,
        "sha256": "fb79a7f2b8effd49990acb88a07f9252dcd7cd79268e16bec58e9f7fa559d33a"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "07d3961b36840cba28bc04159f5074e1221f7899f7be418061a832cf881eaa5e"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.flatpak",
        "size": 152511248,
        "sha256": "afc3b1f4c7d9f80ff275c8cb43e8d6040aed0092a3ac18be3d073ed51f7c7fee"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8546e30f2dc61f0659a52eae6ca5a43b00e8d7c581417733e17f6936f02a9dcd"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ece1405c29da629bdae5271b0cf86984c1b6d6fe142f7b2312a86dfdd72c2de6"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "7bac26ef0b801531968a8fbba3e70f5c9678d9bfe8eb47565f374709197da524"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.pkg.tar.zst",
        "size": 163747581,
        "sha256": "a644cd17f9f84e60a7d43d6b8ddf47c44fcc9f04128bdce39f5eade477c2af73"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4d896bf3564cf2cf15a7901a2c61db8b5b81b265ecf3b89f2682b0d6462008ed"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.rpm",
        "size": 232051533,
        "sha256": "0e4bd89ae5bd6f0cf5621297c56d0ea1e506166e31f08f5d338721f1bd8fc0d5"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "957568750b5a3340f60ab5168c5c15ace00a7448d762d675bb21b336772e4c1f"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-macos-aarch64-nightly.zip",
        "size": 142651762,
        "sha256": "0415381b5376bd1f09338bd950ea7a828d3162b8a588c2847eed0145b76798c8"
      },
      {
        "name": "vectorcraft-0.24.1-nightly.20261129.46324597378.1.gf4d422e4709b-windows-x86_64-nightly.zip",
        "size": 153190029,
        "sha256": "02ef681878233c341691de2dd8e452b3c2ba652f738704caf69f9b95c6290478"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0",
    "version": "0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0",
    "publishedAt": "2026-11-30T03:49:10Z",
    "reconciledAt": "2026-12-01T06:28:57.254Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage",
        "size": 110299656,
        "sha256": "ed5efbdbca5f6a01b719833c9b2b3c2049105b4b44541bc0c9d550c33f94363b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "41f05519a40fd4cd4f3126bd32c3fb0df4e2bff341b499081bb295aa0cc02a52"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.zsync",
        "size": 188843,
        "sha256": "77834bfa875f387a6d7620849810cc091350f45417a3f68876536999165a22dc"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4d0c50e3f846bc51041efd06b6f28ffbbdf4f005c2cce1aa57ad85c1f729c138"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.deb",
        "size": 119709104,
        "sha256": "a98218b0155f1aea2b814d3e231a53ce45fe602a35a88a032142a1335c7cc31d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6d9c1f7e1f8b76337ea1a936ac0139d011598218172958d07ab69fb3b448c765"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.flatpak",
        "size": 83037752,
        "sha256": "6b051d84d98a0305ba927d89d97d570fa4c6bbeb762a86e77cc1ba6596df5f16"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "03cabb9013006b2d29c573be9763b3483c8d4436fea4b317d74171740fa87abb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "52444aea388ac5861f280e75aae6a2f9e2a6d638832209706835c62bc7dd9eeb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "311e133b3702a98124c9f637bb77a58236c7e72709e40199b894556fb44d338c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.pkg.tar.zst",
        "size": 92546432,
        "sha256": "0f3bc0955f791ba4b8396479ab3f7294b7ff291938ad96fb43b5d2a2e3c754e7"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d8cd0cb4822c10b4856e105b6c93c7543c0bc8695779c10705df313fa9b8b0c2"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.rpm",
        "size": 118744683,
        "sha256": "09f25eaf775c5b5535e96bc8080f49eda569a310199be3aa2bffc32c0c447fe5"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "57dcf84d56d0fddb13e757df9c3ad7184a9c4ecd81d8fb84e2665bb3477d2bc4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64-nightly.tar.gz",
        "size": 71147821,
        "sha256": "a5efe08d82c1664df8c67c682f64ba5079e495f41b6c0f0a6efc800244b63a3e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "02e758cc6319ac61b3c82b63d9c44319ca84c48837863df9bf6d022a6d83fb5a"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage",
        "size": 114293240,
        "sha256": "11596ebc3e10fb9b5de4dd92076de36978ec3108155eee2599be49d41fa8d555"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f876d65d3441f0caf5f7d7a40e29591c3bbc320272875e15917fae93a9e57568"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.zsync",
        "size": 195666,
        "sha256": "497014a6f1c7bd65e6cf8fd9116d8acc3409fe649f153f84da9c71e232ff71f4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bae2ace693ae126ebb8e321776b4f7efb52206a7facb96e25e3ba34dfc3a12c0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.deb",
        "size": 122752772,
        "sha256": "65cca678ac05159b51ef380d366d8428fe8e2db7c1bfd6f2a7f197e9269b5ced"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "30cd85c4e68bcdb93a88803dcef665b45bb7794ea7cd65be85f20fccdd06e7af"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.flatpak",
        "size": 87884216,
        "sha256": "65ba5e6e7ce3a4b02d2f00180c71f583755b4c7484c39a4f17c6dcb5cbd4e5ce"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2392636bb7a2c107d73b1f695f8fa3a9d7c2c3e29f5da6612bf916cd5ebc9860"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a9310e0ebf761558e80f115db4e8a78bd4d2e8025168c0114ad8c9924d611869"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "0f5375b4f2defc23695e343047b920bcd560c6bce65f692bb3aa97a42a07115c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.pkg.tar.zst",
        "size": 95153034,
        "sha256": "859232397ba2a08067c57406d4d7f035e20997007eb43498b72883323e5c3a91"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0df2dbf54bfafe709e888b9431200d71e0e5a4a9d302a815ae0af2a6a3380637"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.rpm",
        "size": 121977476,
        "sha256": "5efa985b8c1406745b5d37ce8d9f777e74df844cbb1580691982894af8f2087c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "156c16d4bd89360ed6a464aa790ca5c731b1494f4daa6c9a3e3539ce9d7e292d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-macos-aarch64-nightly.zip",
        "size": 65797981,
        "sha256": "d839180024d804747fb178173a3edc4873c317a4f5d7c2fe29d5b593e5da926f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261130.46345066642.1.g431d5df1b1d0-windows-x86_64-nightly.zip",
        "size": 67887121,
        "sha256": "6b51a8e09379d4ce33cd89c263d6269b3c702fb4485b13c46831f591c1b1f531"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "e4739988bd5f4abd8a9c52fe7562bda2486ea0202dff69c4f2e55073bdbacb9a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "b3b09bfd1b881c6c5c2a9f1f51f4adda54abd3f595a85b8b2023ccbb3423b216"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "version": "0.22.0-nightly.20261129.46222277850.1.ge4b673581877",
    "publishedAt": "2026-11-29T07:51:48Z",
    "reconciledAt": "2026-12-01T06:28:58.185Z",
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
    "reconciledAt": "2026-12-01T06:28:59.107Z",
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
    "tag": "v0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86",
    "version": "0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86",
    "publishedAt": "2026-11-30T02:59:32Z",
    "reconciledAt": "2026-12-01T06:29:00.215Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage",
        "size": 86440456,
        "sha256": "180d153307894d070bb6b3d2f3359bc48f630525cb07848462423d9d5e7658be"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e30fe7147148f7ce533963dd65dc9b57695c9ea001bf86a95367eb34b27a45b0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.zsync",
        "size": 295799,
        "sha256": "d6855b4a762260f56851d102d02ef19ce68a0c57acfced839f9b68d67642b492"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1b3e09960652a45ce235d3975cd41bb27b1db8cf1340b0a7880c8973cb7d31da"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.deb",
        "size": 98651064,
        "sha256": "6809a5bac92de1aaccfcca7b3464b5d5a8d33362c20b4d0acf404b240db0ab30"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6efdb51762890ae101371ed5bb761ad6efb67ca22d7b4df1238e4a02b008032d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.flatpak",
        "size": 57056344,
        "sha256": "580226ab4a41d06df2e6994e00de538abbd902b3bd4e59d9825851a948f1b94d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a7c7c514a8ba4c5f280ed4c318e1d61d31b003c8a258242f1a730d69b55532e7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ffa3d98483c9a0a4d651bb397d7bd30fb2b0bc2489f83961b4b48dbd0d532405"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "f979ca9a7855e96315fb67f40acb13bebf1cb4d9261b384fe6b8d7816974b4a6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.pkg.tar.zst",
        "size": 66348745,
        "sha256": "3fe8121d233742126e0c28c258aade46c54132202ebf311c4d6d16e640cbc786"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6bc9c965f9daa34d2d3b0befb7734475a254b832be704bdcef7e556c54b3064a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.rpm",
        "size": 97614844,
        "sha256": "0778390c4f38bfeabc31d8df0cb1076af1e312df3686cc5c6e3b115ed2069dfa"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "62c2c779696944d52755a8335af1a586ed93ddd53e374a8057bd963d1752a908"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64-nightly.tar.gz",
        "size": 55105547,
        "sha256": "5e7275266f3403edd43ac6d118aaaaddabc9a5fa00c9b222f0f6aeb2ebf4083a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "87201805faf2cbfe11028b364757a228b2801699a61fb6e9b354dac409037b85"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage",
        "size": 92920312,
        "sha256": "332b3dcfe0814af0616a9cf4ccf81b62736fd63a59ed930f7e2216b5f3a2b5f0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e862348b143d064f5563ca7354c994fb975e6f22f76f35c82538cf8848d34e44"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.zsync",
        "size": 317945,
        "sha256": "5a9b245f34572c3cb861cb3007190b64080f55261f58089e5faea49b524f5afe"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3e743d07a636ea7a1cd4cbf7e4fde992b3c9b2d68e10a2942a512a4f4b67e65"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.deb",
        "size": 103553714,
        "sha256": "781b509de0fa623dd1adc01d509c8a6b78327e78ba2766b2f7a68b283c305b6b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9b63e19a5fa7ccf3817ad0001d0be9a9fc13d01d5bc9594950d785b89b039570"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.flatpak",
        "size": 65186048,
        "sha256": "0535463fd814cc164cb0707cd9ab10f2982078ddeeeee562afc141ecfb943242"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1001e4fd228dbd82381223fbca703956498dce786ff449fb3878c1251289881c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "74bcdbcd4536a987109bf4037557f33e9b749da010998dff4d3b606a42c5bfb8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "d970fdbee24969a201fdf9a6942b85206d699e4ff653f968097ca613b07560b8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.pkg.tar.zst",
        "size": 70837043,
        "sha256": "3446acd34678754333d754cb1ff108c5c260010ff8d9c1191af157e52b29bb39"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7150cb46e39380514ba5a913e01917241f015a1cb1ffd3371021008df37e53f2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.rpm",
        "size": 102841474,
        "sha256": "2afdb47fc9b98a46345e56abaaada918d77ef93c65f36daf4aef4e327136d892"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d15a3a3d9e4abdd1dc63a2bfb931d814181cbe093036c2bfb3e01227c312729d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-macos-aarch64-nightly.zip",
        "size": 47931336,
        "sha256": "f946bea3aeff946287eef62081ff82c8425f0ef212d9dd334ca1844f1588a674"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261130.46338349682.1.g3e98b2377c86-windows-x86_64-nightly.zip",
        "size": 51361130,
        "sha256": "7ef00b758342670101dcfd7ad69f281b4a0cd1842c611515be8cda4c79598993"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12647,
        "sha256": "6695f53b07018aecf9173e6153893e26ab872aa11a6b98fc65ae35062420d6c5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "8c49ad06797ed7022f2190705a8883d34100811729144d55f5e74eab6a94832e"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32",
    "version": "0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32",
    "publishedAt": "2026-12-01T00:55:34Z",
    "reconciledAt": "2026-12-01T06:29:00.686Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.AppImage",
        "size": 31959560,
        "sha256": "03aebd92d95efecf50ea50f87b85f6db4ed1bdfd69b24b15490f0835571b092f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "243b75034326ab8f4db6eb0d7a5b89bf3406f62ce868840c7d5df007b3bd93f5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.AppImage.zsync",
        "size": 109577,
        "sha256": "aa9988514aae5312e94703ce4e54b1ebd4592ba2be7c5dc124ae3963047c6918"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "896ff64629c4b60609da74a393185660a600f28864247fb790d57db9b0586d8e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.deb",
        "size": 35217894,
        "sha256": "b7069d30868b9d283a39682511903465096c08c5abbf397f7079233d3e2e6b7c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8b62d1ff4d12d1d08be3bbe6a3f116d8842a742990df054b32b99c883da9b1a8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.flatpak",
        "size": 22983000,
        "sha256": "54d48addb7212a25261f8eb1c30ffd698486337d0851c7396e41256698d05f36"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "26acac5d8c6b91179570a5b1a3e8a461025dcf9532054da034f7bd29306dc9e0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f5abfb9be604b0ae8945b658680df62bbb83c4b3d9aa9e2c3ccc28a61f8e3b49"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "cfe5b82e6f5148f5bcd0b5910340e7f2598468efab92a4561f067a69d61a4d78"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.pkg.tar.zst",
        "size": 23706494,
        "sha256": "f976968a4962dc267cfe367dd81ad7c1a77757812a896d7531bcffc953a10119"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d8ea56f41a60dd7ae016fb0b83db7e3e8df194380f12621fabacac754b2fe23d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.rpm",
        "size": 34838708,
        "sha256": "76d97b82c0851ba9fc3384ffc76710c4093949f552f97cd2cc37c2860d4c3188"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7972a6407ede837efd487e12e86b8539f587138381621d4e4761b94efcfeab2b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64-nightly.tar.gz",
        "size": 23519510,
        "sha256": "f78572fa41cbe25195e225c70e26b0d373334d2fa832a103d6e5e93240269d87"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "23b0d46a118927c07325f821ece2faf706eef54c464a5be955fee6ad93db3175"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.AppImage",
        "size": 33978872,
        "sha256": "52bcc4bbb779c216cbaffd1fa292cb530e48d09248d60388bb38d891817e50e3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "03bcd53e2259fb0a44fd772e004428661981a56937ccbde2933aa0f8f13eed18"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.AppImage.zsync",
        "size": 116477,
        "sha256": "d64e55183ca1d302c01bdac8483e57665f492fbd60a1c529e03ea01516c3fa11"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3e9280e8cd3269d8c5e1e0c389d4fee28e2d0285cbbb13b71b41028075a8bab"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.deb",
        "size": 36632670,
        "sha256": "a74385e08c10e2a902cf83d59ec74f66827e8afe6ed1008783c4d927694a9cf6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "efcd50ed13825c533b1b33ceb4e668ad3ac0fbe5697180ecd5c0864385ffd3f4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.flatpak",
        "size": 25692376,
        "sha256": "562a91b8da46928a6bbc3baa9706267dc0df65650a227e7e03495ddf9b3b10e2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "708d917cbbaa3a1b6c0b0e5cb72bc66139833337f3056f5e8ca2eba85449a884"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b20f516c4f1564c402d8c01a8d269072826d08f1cd52f9b7b633ab8c1cca60b2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "d66615b68e18714d502920124fe3700c36e773d1bcd9f63f7f6e4dfd3cf9f6a9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.pkg.tar.zst",
        "size": 27255735,
        "sha256": "ca54a7c60952e4256bf2755e2bef54caa1e9c6faaace7d22f6430a52b118cb48"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a0f3602d1ec43653cde1138f335bde405d7730e7af9eab260263d94a04f3ade1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.rpm",
        "size": 36367649,
        "sha256": "8886ccf9666213f7c5fbc19b134c471d577a255065101243b91053236c1e6532"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3cfa854eeeb497e3a480575303830c8b1b3530b929f2283412553e8e480894eb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-macos-aarch64-nightly.zip",
        "size": 21622417,
        "sha256": "abc8f93a0c489d4c9d88d0546694c2bdec3bc95e0a33e825ad1961e377ab3304"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261201.46545357304.1.gc84f8d211c32-windows-x86_64-nightly.zip",
        "size": 22611834,
        "sha256": "1efd4d38f036e78db3a29cafe75b12942f0e8e97f1f2c82dc5de672647f95462"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12311,
        "sha256": "4c44005e32abab39d2bad82bbd7b5b9e818eb7879b0b63c9f8d023d3a1560e4d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4943,
        "sha256": "3a0e7327c92b6ad70db6db36b4783c55d781074d60cad90fe07792cd54a8d162"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261201.46556283982.1.ga6b58c813537",
    "version": "0.22.0-nightly.20261201.46556283982.1.ga6b58c813537",
    "publishedAt": "2026-12-01T02:43:09Z",
    "reconciledAt": "2026-12-01T06:29:01.982Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage",
        "size": 137579016,
        "sha256": "4a76ba7b2bdec84e1f11871c15eff4fd89f8309ba1780d5f93b29aaa8f06eacf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9c236a3b546be41b4cd65b8806426a6e5a3ebae42ffe9d1cfcd696268bebf2f3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.zsync",
        "size": 235467,
        "sha256": "f48b7c707fb0d9eefc95c00f8560bffcdbf548a04e1488ed1921bcc9fb46d2ca"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d1dab1f24e62be147a96df83ea553058c02a5a74ca5f2f0891d70b3edd7d3e5b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.deb",
        "size": 150518366,
        "sha256": "c20c49e6960394713a1c8e01c838eb8bd869b493ae93ae8c1c328d569aee49a4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "43f433872b5f30866e69b45d023f50a8c280c3a18aa32cde5e9441cea5f2d3ae"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.flatpak",
        "size": 96927744,
        "sha256": "9aa6b2d479ccf8a7f97a9537e23c51ca6f8d284e60903312f6bd650026bcfd26"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c17e7b40bffd5a3f824c9baa7a32157197d42ccde30450aece410eac38a44d8b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ef68e1e076ea2e316027e20fedb2d2e3ee558d04f91856a3d5ee22e30ac52ec4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "9eebdc6ef697af2e275dc4ead32000221f696aa014fe390b6cd5151ecf6bc72e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.pkg.tar.zst",
        "size": 107619442,
        "sha256": "c479c9ab13ba53c135a652f7c83097a3ce0396c79f4abfa5900d8c2a86db3045"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0bcea53b573f24ae01284733cebf2a2a2fddf16c3f8e3a98eef61c43849e57be"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.rpm",
        "size": 149460483,
        "sha256": "7c77394318377f25298e5975609fed666455374832d752ce97dbc85a6e383737"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cb1999d38d6e21058ed21af79b1ba5345e556194514a4703ba78d7bb15237462"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64-nightly.tar.gz",
        "size": 97192434,
        "sha256": "4d5abd045c4fb8ad0f467b8cba33203229a9b5ccbde10d657eb6dbd34880239b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "07d88fef70b81e2cf9079bbe6632da5d81a182d06b879737d3787d8c14c736e7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage",
        "size": 143239672,
        "sha256": "35b54ac90bbda454b35b54c7d173b1cabc9f1b422d8625f5fb4d784545baa7a9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6bd6378437e8ae8ddad91a337ca2a4567873ce5a35609cc87790afcdf1347541"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.zsync",
        "size": 245139,
        "sha256": "ac59826a0cba9751a2d0b242385b981c9f3c0a7a47aa904898fe769b8d12662f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44f5e594e692a4ef3478ece0925d8c19b0567582818a821cb8dfff820c4d1da8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.deb",
        "size": 155539276,
        "sha256": "c53c39b263efaa9bafec068f5d9099190208d42a4db98a7a5103bf6c1ba005b6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a7e35b1433a2f447acfd4812ded9acbe59df32e806afe5549efa972299d4e814"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.flatpak",
        "size": 103682512,
        "sha256": "73f8269bb700b70e6b7185c3049476ca9c3d2ce764eae7feb4df9494ee65cfce"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3eacc949a30368031d8117fdd249db8dbb145892fe1ab1ec38f8e26fdfa0c62c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "350fc9fc326ff52f72d92007829921820a129b1080d9b1a9b9ddf2dbee3f2ec4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "d72daedb68fdcf89d87bf3665f3245a42c4c6a1bf6122503be5f4db6547e0779"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.pkg.tar.zst",
        "size": 111459843,
        "sha256": "e32f86cbb2bae637553ceaf290d8495d5b836dbc04636accca7177d478c22c8e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e033fcd11ef8fd930eaf4c109e26ae0df0f185d70dfaba366c9cf5dec8612372"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.rpm",
        "size": 154663021,
        "sha256": "3a92b240f53be7c4f15346e38834f8e74a34254b108344e1e7ed077249dccc59"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e4713ae156316ebd1c780440def421fafb7e93d1ccdba3d4576d108331179c5b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-macos-aarch64-nightly.zip",
        "size": 90339979,
        "sha256": "b3226466cb42be077813ad9fed3de1dc97f13db6f2d673cb28ea2780fdca7846"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261201.46556283982.1.ga6b58c813537-windows-x86_64-nightly.zip",
        "size": 89655849,
        "sha256": "c17a1c50517346288cbe603b649f53dc152361feed4acb8cfa68a7daad7dd32c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12654,
        "sha256": "ee79c6984310179a20d60c80e3d8c56d3bb2197305a57c308169d39237829eb1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "5ce16c57abef09ab6d244af96316e059beadec1ed9b69258db1795666ca37f8d"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "version": "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "publishedAt": "2026-11-30T03:20:14Z",
    "reconciledAt": "2026-12-01T06:29:02.876Z",
    "assets": [
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage",
        "size": 105359880,
        "sha256": "17999e46e0c3e82cd9c68fcf33c3ba63485aec0dd6ac6fdd9984e0665ae362fa"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d7f080eae65adb9280a14e922c242f53a532b6741baa149da238b7b64a68c7d4"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.zsync",
        "size": 180399,
        "sha256": "47fa3be39a481db2b6f1295a2cc9953bcca3345b4f325732e9e1025efb30a9fc"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4cb3396ad13f9d724aac732bae64626651c7ba7b9ab7ad7f1b34852f2678c7ed"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.deb",
        "size": 115622938,
        "sha256": "d3f42d69681b3dc8046951766bc9e75c056067f7a62a7e5c2328b49a640dab60"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e177b55a7d7196cf205dd68dcf06a4361c52227a014bfef92ed1813b56289981"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.flatpak",
        "size": 43980536,
        "sha256": "0a87eb4a7a27adcd491de7cf67705d72fdef2d51e783f96d6dc06dde8d6caf86"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "edb2ec0d4be94b490f0f63959014631ab68725abbc7b6dd260f5ad37b6b0f36d"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7180d8d1c3f66a05a8973a4a86718df4cbdb012709b339b4eadfa5ffaa935e06"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "3faeedf0d9881fd383f492cae0b3a40aa03be2037dc4d8ee4dc1d9e6e186491f"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.pkg.tar.zst",
        "size": 85342671,
        "sha256": "6270abe25b2d9be16be94204ac91e8a357ed6c19457498eb2e4c5f4b11700711"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "91b338740a1b4b43ca620fc1881a0d851edc320defbe4fda3ef3bc221b1968d3"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.rpm",
        "size": 114804387,
        "sha256": "d04428b767a99311c721241022ede3834743afad9f19405f91507442baab3245"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "487d93a765ff8d271dcc46ad3e69694e83b59dd37d8dfe542a69708bc3b51945"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64-nightly.tar.gz",
        "size": 70961217,
        "sha256": "b29620bedd2af450c7dbb9d88b6ae17a48bc6ad751a2ce54d9984c82a1477567"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a214686693a92ea12b56ee766d580f463a81e2bcff498f77ba2369e8c53be060"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage",
        "size": 110201336,
        "sha256": "e810ced5e8cc5c5982bb0e44d7c4cb64760367c90707de5d90f8c381ee06e01e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "aa18115ddffd0bd61f3941b7459dc6302d296abe142ba3f023d2f15eb328677e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.zsync",
        "size": 188671,
        "sha256": "8c4dae0324ec7d5cbef37c1bf4b1daa66e1612ef00b9dc27cd31d2a9d2e728a2"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4015fb8cbf6641195e1888aafbfd9e24e38336f3c236d19d3204ccbbd8a3fa9d"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.deb",
        "size": 119457248,
        "sha256": "93ad7bd583b18c935c69fd0d4cc6e657c3ab899b9191d769b0b741eedbc63d5a"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "adc289fd4ce3b664774dd0ab27cd90101b45987a99cfe9bce72d98384caaf933"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.flatpak",
        "size": 47480160,
        "sha256": "5b8e8204fb85199d836320db6319f1638e768518fc1b57b65c0442949734d437"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "819f6c977bb55d1bbf68de2625b220f2de50332ef5346470bf23f9276d6eb874"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "73e235c86dd35635c7b37bac562d0a43c67fe1809b0c770c43d78145fb02a743"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "487e18a3ec6f28464545cc30a4d5fcaf3fa9780d7d08ac740c573e4fc902d566"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.pkg.tar.zst",
        "size": 88854105,
        "sha256": "67003f39ace395ab6d6cc8ea1a8bfc4ec18727cd0a513b83ca15941aa1ef5686"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "10236e1dc738b606618a0c5c9c23fae76888db65a33e7b0e13ad9ed0a22b1e04"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.rpm",
        "size": 118845356,
        "sha256": "0086808bf8f19621652e87b199aed9004e421b00de5164226b2553ef6608a827"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8d8f9ba56577a9ed7942b27aa7118ec915504239807b7acd6ac1793df5883cee"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-macos-aarch64-nightly.zip",
        "size": 65053495,
        "sha256": "d947e7b743d00faf1c208b2d3a1f319d12cb56017cc827879d43b537c8a689e0"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1-windows-x86_64-nightly.zip",
        "size": 66190916,
        "sha256": "d4b10519794a06b74bcd4fa692e4935712cfb53872b96dc71b384faf8070ffa4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12390,
        "sha256": "9461fcc949cf6e455cd8fd1c48895dd6c5fb6f79b57a5b6ef9b7cb1923d10312"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "72dc00449b779a1d67f3168abd6b91fbac081d39fad874697f2142ff50a8d51c"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "version": "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "publishedAt": "2026-11-30T06:52:33Z",
    "reconciledAt": "2026-12-01T06:29:03.410Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12659,
        "sha256": "032d64f07c7509df7a8303cc217ea65228200a026d019bad5a74f1a9f620e146"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "ae737de68cc44d16401e75761975efe5a9dc87837a559d5008beaf03dbc359f2"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage",
        "size": 46840328,
        "sha256": "daa9d78161b94b735b1a6aa9783cbe6ff25e7ce9e29e7f63df891d1cedc58a22"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "620dc715e3e7d11d83bdb40df919215b2a59fe57413ef121bf6c336fa5887363"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.zsync",
        "size": 160447,
        "sha256": "44bc9c4bd8eb1765448d1e86943bf5bf7b010c15dc8aa26106a71b5805e1a757"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ec9e9de3274264b24e75519d7c42500fd12ccd854622f8c6fbf8b7d98985026d"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.deb",
        "size": 50761924,
        "sha256": "7b53f823ba2caa5301a9593684aba1be37c6c9780f95d9be539a1161968c57ee"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "684cf03036d7b12ac868d9e4e0e85b752dda6cd8e7aedaeddcd15247f32a9129"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.flatpak",
        "size": 34010168,
        "sha256": "59d31c71c5faf4670333b4a06dc36dbbbefe1c60aae0a1de83a4a9ad1d3aeea1"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "eb5d87e0a7f478ef96e40845e1ddac98140b800031481b81d0e1ee497c3eaaa5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5c0dc0c78e5a17098fb51c68aff011697fe4c8b3ad360ed75fe2a1a205d0e322"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "649b681b509997f0df660e466c817774d2399b70fa290c47374fb5e444d5486e"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.pkg.tar.zst",
        "size": 38378510,
        "sha256": "93351bd4643d2865aab951cc6b5a86671b7dd28dbc67b767122d3abe330913b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8fe1cb00c797a575ecacd122d98464cb42643f88fc258a9dceb84302d13cb268"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.rpm",
        "size": 50300244,
        "sha256": "7c464acae7136d77a7c62c6e5c02ef097c71ffec1c075168d2be855afb3fa2b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "63c079a1f7f6356194505959533c5afe57a655f0b0443b75e6f8ab91cbdfa66b"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64-nightly.tar.gz",
        "size": 53138151,
        "sha256": "30c198c90760cff0481e78352dd43f80a9b1fba665352d7cdcceb1de0ba85763"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3e11c1f633bd155961f12e824602837d4eddadb903711e8936199eb493bb5fe1"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage",
        "size": 48744952,
        "sha256": "4221974b8d2bc0091c36f55341f18649f7ba5aa45b16abd3e4a56ec2de7ddcfa"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a5d82ec4f6f0386778ed8b09a5681edc76e0017a48c27d82b678d82d3e426b10"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.zsync",
        "size": 166955,
        "sha256": "12410d6aea88ad4d34b53d86372f4aa3120be3892a029152ca1b40f49eea8434"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d6d31a7dff571d87157584849ef3931b402adc2057116325787791e4f25833b5"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.deb",
        "size": 52193346,
        "sha256": "c55cd35d0b97e5894d90ecdab9e1969599ecb988123dd102734b03ddb2b10074"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7ab8e88104e8abc494b96c4783fd3cc856a80869e1c589a6daba938a65281557"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.flatpak",
        "size": 36529208,
        "sha256": "769fb8f39581ae3bbdb946729aa6a31663144c884c9d42ea902c1e8165eac199"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "05ed8e47ba24e4a873d02d6d96c2956a1a523f969021c0c21d4812cbd46a92fb"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3022b9c07af820ebf967aba99632ffc493d35438a0edcad24d183def1aeb7d68"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "2f60a00cc9051e01102444ca18035f29a43d4ab061abf26347bf78d93018a6ee"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.pkg.tar.zst",
        "size": 39693592,
        "sha256": "113154f5cdc71a3179c29b870b06b58ea44d2ac79babd58b7a904df053347eba"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8ed37485101184c89c9190e79f2cd8d52ab79270b5ac05ada6596fbcfb67bebe"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.rpm",
        "size": 51845347,
        "sha256": "0e1ec406174aadb258d3b546bc76c990c1ac3463dd13446befd9c70e25400412"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "87cf923463544f8c2af36c9470b24b39c259ce68bb6b80d91dc6c6bda63dd20c"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-macos-aarch64-nightly.zip",
        "size": 48050838,
        "sha256": "d02b5f5b0d079e492c073dd8734c613339453aff2695a365b1acfbfa4f13dc42"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261130.46364364437.1.gead9faea40bf-windows-x86_64-nightly.zip",
        "size": 50543252,
        "sha256": "d6780f3e2203d8325eb490f754b5d433e854390041ba75c52c64ffc96816770a"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859",
    "version": "0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859",
    "publishedAt": "2026-11-30T05:16:16Z",
    "reconciledAt": "2026-12-01T06:29:04.021Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage",
        "size": 68704776,
        "sha256": "a95bd4c94b6c36bda7f153112a771d59878c9780cf072d424b67a1061b5e9012"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a20e506d1f60ec8895800f06915980cd0ae113ab2d434ffba3dda18c80e6dcf5"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.zsync",
        "size": 235181,
        "sha256": "090b0ea231aa44e19b250beae89e358282aa9e3520b7396688cace82d58106b7"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b63b687ea04321a3c0392ff5c053262b54a21d74df0626a5731eb36786b02dc2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.deb",
        "size": 72221360,
        "sha256": "b1b2cb6e1d418ae1b6f600af0b353727bbc421824a9381536f04a156a9c315d2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fd2c4357d8c66c4d6a0f4e58362f5c4d31e64af934cf425153f1d180a3af24d0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.flatpak",
        "size": 58967040,
        "sha256": "bad1d2b29010a9f57ec1b8f1a7b0a19fa395e4aa94efd1794a8a7ed2eff317fd"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "47b97ee8a09cd7685cc782ec5ea3631ec6751a62efcdb9cbb6c48e9a646612d6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c4679f89179946486e04f36ce93292390e51c602e171b9cfa9e9f19e3f7491a6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "80853778676729be898d17630ad7c3261f944da027e7b8ca25f8b7af6e6186b3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.pkg.tar.zst",
        "size": 62223231,
        "sha256": "80217d1b6e77d3bc6cca5cc94b672c6a961e849dd6501de8c53770a16181da56"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "25db9506343630c20da275830dd12e756e9cf7cc6c0cd1174e50b88b52ff6bc3"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.rpm",
        "size": 71838932,
        "sha256": "3fa0f3dfa26dc7ed97903e7d94060e7302e97c0ccec4d0fa40365cf6f133e299"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "73078c7510804b9cfc6ae086e0ba156c36982000b02db4cfdfb3fffb64f90ebc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64-nightly.tar.gz",
        "size": 46007235,
        "sha256": "3b00bb1ceeb84d7e5d2bcfe304d82b6f5b8166dd31de5fad6583b8e83b9f101b"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7ea2a4851cf3b1106dd5b6ffd8f0f7c3a50e6fa7654c06713b702f64fff98297"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage",
        "size": 71125496,
        "sha256": "393b3c9c584959217b160ab2d6b1819683d7c4c26b9714308a16074e94a96d90"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4f6fafbc5bfb093f38ef9c11b9fdb2a4f8241732f56adfd64d1f2da1b503deb9"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.zsync",
        "size": 243453,
        "sha256": "07c454d6b21bbd9b094c8def6e81898cff1e21bc2cb3a176f5eb4ee6d3e7b2b8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9e992f02fee6df4d7d0d4aceec3f4d19312a481848574833fe7db866013967c0"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.deb",
        "size": 74006578,
        "sha256": "f0fe729d88cdc264c86428ffb376f95fe697435620a2b8599ea8acd0f8779749"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e5a045952c5b78581755b6f83f64b13a7dccce50bc7c48944a9338fe56c2a45a"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.flatpak",
        "size": 61807312,
        "sha256": "78a0c8dd8078a987183f7c93a1bc90a9d5622d7e412194f102a7ccf504d959cc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8b09f79c218441a43343fa3c3ccd9517e88a6a7572a331f8571d93b6cac34aef"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "884f208be7ac455c6df6f06c5c9c5e6522b0e6c5203e3c768b28b15bd7497fc8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "ae2dc115b66a64ae1c001e022996c46ab16d704f564329a06a20751304641804"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.pkg.tar.zst",
        "size": 63761669,
        "sha256": "1bed4a6009033314e357d6a65c415f85498f9775383e3e16c5f16cc1efb614be"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "29a78fd838a80d64c12adf7bde607194f077c7ce575e7bd93634aef6f8479984"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.rpm",
        "size": 73748340,
        "sha256": "dd599702be788bfd5f89b96becde8351972bdce4aa2d9d70c32bb1ebbb5ddb9f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d4914ec2e1ce78c5f6fd6c8268cd62e4fd0c4a6b4431479092749802a70548f6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-macos-aarch64-nightly.zip",
        "size": 42275605,
        "sha256": "52dc73886707d4108c6637d69c7b72ccfb33e525ba2e9e029daf53ca8a7cdf87"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261130.46354302703.1.g010cfa4f8859-windows-x86_64-nightly.zip",
        "size": 43630217,
        "sha256": "0e3e3e2030e548a4ff5372747eedbfcdc1e6d4ad649ad8592f45692d8c13e64b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "caf60b8def6c8457660b6c79a235536cec5611e80ce52c04acd2b2676bb6aa02"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "29cb07897a2a660ebce29baec951810c6b70688ae2c513b2d2614397abf746aa"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac",
    "version": "0.19.1-nightly.20261129.46219246875.1.ga3b0f9835fac",
    "publishedAt": "2026-11-29T04:19:36Z",
    "reconciledAt": "2026-12-01T06:29:04.857Z",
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
    "tag": "v0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "version": "0.21.0-nightly.20261130.46360436934.1.gbb486228cd02",
    "publishedAt": "2026-11-30T06:01:22Z",
    "reconciledAt": "2026-12-01T06:29:05.636Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12558,
        "sha256": "0816754d22a5829505b0c91265325ad6e35e84b2a7596ce8151ddcf86af19c7a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "6ea20f6afa03e651da16836bf660f8b1a1ef8f38ec1e26cd9073c74c5a06f669"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage",
        "size": 25672200,
        "sha256": "585192398a28b4ca08abd5e12bed57047accbd3e25fc4a8bd17c7ffcabbf1430"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e280bb5cd1d1852ac2afc34525f94b13ce1bd5344faa6cedb73088cab01ba553"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.zsync",
        "size": 88093,
        "sha256": "743c52eeaee8e05c57a4b79d85a91a3462348fba51e6fd3677c38d5dd1ef5663"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b47ce21a2a632c52cc8b40fe9c23966e42964888273205a125b2cc21b1f5cd1a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.deb",
        "size": 28731554,
        "sha256": "bd0a771694d2c6e0406845ec9c7c8c46f8df0f37bd55c3e7bc7b3f4c8ca2202e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9490399cd988d05cc0e4bba191cb506e65ab93a90663820b4de12d9fffe2cc69"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.flatpak",
        "size": 17176600,
        "sha256": "8b4dbd9149830878ee84d8ff81800b69aa9d8953a7e2bef046cb6422da38bbbb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5ff3ad7d06d7c95bd2c856d47fd605d09bff677cf8b73a20085dd32ff7584840"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "6ed4864b254a3289725b8db3ebb2d281e8d2039897169bf9151e0c5f54c1793b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "c19d50683397a6142d46b26d85dc3cf0b0a15a2557c71d146be9b45ac69bf420"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.pkg.tar.zst",
        "size": 18846757,
        "sha256": "95c2be992468bfa111e04e43113f0e4e04476264d9f07f45633e0fb95b7718ef"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ce5383bd6232da148034aadf234591ddf4f4803c607640b3144ae7c3c64b3f9a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.rpm",
        "size": 28429565,
        "sha256": "1c8e1c6d7a208f1a40fba0aa89ed85a190fefc46949e0919e49a54668840e1e9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "de5abf05bcc5c71c8d4a7f9046dea599d485d383b6ac1475b9015e2e963eb65d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64-nightly.tar.gz",
        "size": 27125160,
        "sha256": "f413409fae8641796a8a58643a2f7a2347533b2d0e389825ef7f605019f7f7a7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "70ea91ad1e6f83c0906ed60dc5fafa01ac6e64f20b0621bb0c8fe8bb2c8f2526"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage",
        "size": 27675128,
        "sha256": "2570b974a43d26b8684f763d528390965fffb68510d92f68a230b62114c517e6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8cda7ae9bed57bf70b5560ccdab77d591f97d00e2c88bf7040bc8e4c97864af4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.zsync",
        "size": 94937,
        "sha256": "11125e554202e307632981260ff80306959581c3e5e9e7ebb7461d26d2d7059b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e04876e57ab0161440108a8b63bf8914a6d2f1bc050ada56e6b397232ecdc288"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.deb",
        "size": 30300460,
        "sha256": "4fdba575242703a366cede6d6e25c93510b50b2b28386e0b31ca42cb4fe2a5d7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9ec9c3a9c05604fb8724900bdaec73b175f34c544907146f0b3d4b9e10b3bc10"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.flatpak",
        "size": 19483128,
        "sha256": "b0cdece7de336144203eebb7ae1dadd21ba74f9d058f61e74ee9f3ff61c1bcf9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5925a174fa950ee94e909af0dd8e6e9c43d745f589894226d82ac73eaa45e304"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "1f1a8bde50c2b370e198e30004fb7e92602b9db65b961bd8e20b57d0b0f40d5a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "aea5bccbe92d1966f45072bd8f781f010d18ac88821de9815d86683f53360db2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.pkg.tar.zst",
        "size": 19374527,
        "sha256": "39fb6fcb27f7efe58071ba606ad9e674150630566150804faabcd9236589d27f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e69057639d52f6c121728230fcf2ff590b0da5a2a231b96d63d3f4cfb1071692"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.rpm",
        "size": 30088091,
        "sha256": "6818d563860037f2c0d7a16cdd19d6798fb34aab569bf128c0d7d2f507ff9b6d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fe8877591235ad21586e51c9f25d91772f657de9396f0472f7fa75fa1fb3f904"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-macos-aarch64-nightly.zip",
        "size": 21861463,
        "sha256": "5e8d16c9c7e4ef2516b40c27211ec3977d80b47eb6860765077f0a29f205ec73"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261130.46360436934.1.gbb486228cd02-windows-x86_64-nightly.zip",
        "size": 21881724,
        "sha256": "4b64d759f10d80dc7a75fd2d6493b8f31c155d2834c13ff2e78a0dbf42c72e21"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b",
    "version": "0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b",
    "publishedAt": "2026-11-30T01:43:17Z",
    "reconciledAt": "2026-12-01T06:29:06.438Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.AppImage",
        "size": 101845512,
        "sha256": "6137926a9fe997b434202f5168eb21de5d3f3eec4968ee220548e4010baecd8b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1419e0d7bac7677d25bd7cd712122a3ea9a2c3ed17e013f962c0bfda1fb9d04b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.AppImage.zsync",
        "size": 174395,
        "sha256": "38b809aeb54a5303ba62db3f48b88a1bbf46d924c28d4e73f8886881e02f4183"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.AppImage.zsync.asc",
        "size": 224,
        "sha256": "5e1becfc4d83b31bed9429488b11de6592905ea930536e69263e4a29146d80f9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.deb",
        "size": 110381588,
        "sha256": "3d73d13af5130c132bde8381a51e4930334961230e3d1ff8e233c07a68f358a9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "80baf3e2df3b8c6e62b8b303092dc226198d891c77b342714f86ae95f1af0ba9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.flatpak",
        "size": 73702264,
        "sha256": "735b2f0ae47ff2b143e0fe7240a20064e96e3fe6885b05b53837a0c1c45567e1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "17bb449dfc6c810c54ce64f1200fb6b9c90b468a701e725e1c30e8039eab6f69"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "4da2960a7993bb40c4947f2238bff1fc875ee39f77833dc8a3ef49795d55676f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "bb1fce2e13453f3a856afb77fb79e99397e161221282f2ef0d183901d514f0d3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.pkg.tar.zst",
        "size": 80741197,
        "sha256": "e9a3fa87425881f665bad6438ea73e8b52ac758263b422bc9f589182366b569b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "170b53520beac8c082a79c05c0277da3882c0d8269d37258d604f94bf9d4c02f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.rpm",
        "size": 109782162,
        "sha256": "c003c0dddd9abec9673c7fcda2b3737cdac516fbbcd16d805f5dcbf7cada3a25"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1a62d51578c0f884f59dfdb48832e60fc151772a997d29fecabf7440d1ab7114"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64-nightly.tar.gz",
        "size": 66483763,
        "sha256": "8f4e3b902abea2ea3ffd6df4be01306b15ec2a94d5c723a453eb07884ee06570"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "417298fd85fa489586dd2f1742df43df3fcd9e739a9fc0803faa20a0e1eff75f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.AppImage",
        "size": 104839672,
        "sha256": "c1d1245f9c25a5e66d1fab0d2b48109303d8541621e17b0deecb678b4c03b1e5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "558909e921fb8cbd4dfd071f963018853666732ff4bd2b3ca0f116836cba3313"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.AppImage.zsync",
        "size": 179510,
        "sha256": "945e22cea44692eca8dd7a6ef948f09c548d32e09680a72f40d00f32f301556b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f9dd8793ec6f036851b40a57508409d082bf01091f4791e7f507fc01ed2ef5dd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.deb",
        "size": 112799414,
        "sha256": "aea9d1eb80da171b643679adf9413540dd83d17ca087b1d8bf1c5143034864cc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d0d22accb45cd79b91e93e1186d2facc93b565f0c675dc3a749bbcfae8fef03a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.flatpak",
        "size": 76957664,
        "sha256": "82443ec7144d201606a6a5abc41c7787fed503ded53ff608348aef092fb5052a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d0c01866f287dc4e183eb1186634f24b90559a596e7ccc784ce21f2d80e42e82"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "05672eeea49c48181f99e47ce7f94b92c6087d32aecfcc64a2af3bb2a49bc809"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "fcaab2a3c58efab27266be9453f1b90c27280862e341b93fb4034a7cb30ad342"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.pkg.tar.zst",
        "size": 82519207,
        "sha256": "7955524390e5fad32abca2aebf18fe9446579c86d51cefbeeb5f37154f516a1d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7e3704718fa1486d3d9ed0707d3ffa042b3cbc0650892c484934136260e0f87c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.rpm",
        "size": 112306345,
        "sha256": "c6cdae62817b9857b885e2005e1d6955c44211f8683eb143ac22b3343e0ce9d5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a6822c132b30a83b4b317110e8408ed972c598c6a35835c877cb49d0d671242a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-macos-aarch64-nightly.zip",
        "size": 61201114,
        "sha256": "5601c5b021083d5fa280080581bf385330b55ebe70f5f36f8d83f04c938db925"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261130.46332624394.1.g03365c2d7f5b-windows-x86_64-nightly.zip",
        "size": 61497376,
        "sha256": "7b0c7e0d6454f3b61deb18b7b64cc3b2c52f4ced036c18a8bcf150eb95a251e6"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "88ab3ce388656b3c80232d91e43cab5e638ab982b019604b38238d9aec03e17a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "23033b84793bb33414cb350420bf057d5fda18b9d1e1d3e1bee11c1ff9a95103"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c",
    "version": "0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c",
    "publishedAt": "2026-12-01T01:47:51Z",
    "reconciledAt": "2026-12-01T06:29:07.224Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.AppImage",
        "size": 81967624,
        "sha256": "935747be11f0c706fb2979419b9553dfcbfaa227e4f756ca26c32c7679f6f120"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "102127e4a722787f4d0692608e0ccfb95cd34ef6684e4d5c19a1ab5951538768"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.AppImage.zsync",
        "size": 280505,
        "sha256": "7ce240433246648c1a3593d8dd560fe087cd4201525fdc45b99e225ce9dd8217"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cc212fb1ce69f2b1ffbf5e88461f6de6c7de339c15b84028adc78b43f26f3961"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.deb",
        "size": 90123218,
        "sha256": "2446d86658b2cf7ab216646144d8ebf411276bc6f716d577c4778e91b47003d7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "29958bd43002b88206aa99792242a2c8202385059b83887b4638eb1a600cee27"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.flatpak",
        "size": 58982744,
        "sha256": "14aea8db657885190345cde570fcecbcec369cceea40de81bbfb2356cf511ada"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "76ea22e351711909d1c9030cee622e6ed4e0a2d993112f4b4a26927247b2c60c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9839b888f4563aff8452fc7de4ead25405382692692a2c68224ab5084d422c12"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "013bfa1e97deb27e5de4ab376eceda40d2bbe70b7db9e146f1650c10ff80ecc6"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.pkg.tar.zst",
        "size": 65481504,
        "sha256": "919df2dce9b0cfba15cec18e4bc39c38b23e0d404d4fb05b7bc8c3df909386fc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8b7114605f75dcfff09ecb6f660a70ff9810671d647f7a4bfb555e2552f3017b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.rpm",
        "size": 89376840,
        "sha256": "ae63510078db348c30d71300b516d5238495c167bd2ab0d2ca2ad143e7cb615a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c2532f5f994cc8ff853cae68fc5c73b6049779bcacaf1845449dfb2592b4510a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64-nightly.tar.gz",
        "size": 59875971,
        "sha256": "68e7c7ad71b3d9550b5f143eba31f9b0d72c5ba83f6f8f56e1f54612ce5ad29a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "816ee56331a3835be0312dfeb5b5c90f07d21c3bb3c143f53a58f913a7a9b0bc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.AppImage",
        "size": 85944824,
        "sha256": "50ee128c453bc0caf6f1b5b7c04c22c9ef7abad0b50bcfe593a3879dd638ae73"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f247de6cb22421f04d1a0198bd828c78fd89e8c947c84986b9ccac9fa36c115a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.AppImage.zsync",
        "size": 294097,
        "sha256": "fd4dc256b4fb0ebdc2e2bfc0e9479d8c7c8ccd209d99855d0a53b40a6edee97c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "86656208c292eb703c18fc32af0246bee6c691785025e4f68c738b2485439d7d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.deb",
        "size": 93225594,
        "sha256": "a3fe45e6a24bb007955c5b084043bb976fa8fb31ec11315ef019dee9ef518a8d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7ab3ec596f1093cad78c2e8bb2e2b14e7ef2f2308cd3e5170219b842c9d7fc61"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.flatpak",
        "size": 63742192,
        "sha256": "d31bc97ebda6f5ae98017a606bed366f8ac84352fc13f1cd5e8bd28cbca1e489"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "67f337819402b3f91bba4be4584c28155e91515229ee449e3b9512863039f498"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "5e023a65b67aa6cdd0a3451e3dac8abb3fa7a7b1d77c9194a20568e03d6185e0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "2d51bbba12c0be34092e8f8f5bd3f948d8e59a90b546ca799b77668335451c26"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.pkg.tar.zst",
        "size": 68241372,
        "sha256": "fca6f63266286f5a7fc32a64dd0d0826903ebcb713c32744b313d253a4c89b26"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1b642695e1a9648278bcf538db8e2c187725db5d9f1dfec1e8c5d0d95b31d7ae"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.rpm",
        "size": 92650205,
        "sha256": "ecebe822f17ca1c4649007f2bdf7729a2ed88b37d2dd3686b731ce21d1fb23cd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4575406e259afd2fb52ee0ab3b6e2eb5183abc156aa53052fd87d366aed31a8d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-macos-aarch64-nightly.zip",
        "size": 53505303,
        "sha256": "3be1eee722de540e4f805c6f6a6fe9b6a9e0867935f07456a246402c9d86b4c4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261201.46550361959.1.ga1927ea8974c-windows-x86_64-nightly.zip",
        "size": 53937248,
        "sha256": "bccbb07b71ee165a8bb7fe1f3b440389f5bbe7b7b9a9c00417ccc39f49c81efe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "a5464f002883e154a92c493bdd08f508068180b78a335fe31652ab86b46cfcab"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "5bb52536d039280e0f8c67860439ed87d0af716c1b20f0f222a99b7f72238b52"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "version": "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "publishedAt": "2026-11-29T04:07:09Z",
    "reconciledAt": "2026-12-01T06:29:08.533Z",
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
    "tag": "v0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba",
    "version": "0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba",
    "publishedAt": "2026-11-30T08:11:09Z",
    "reconciledAt": "2026-12-01T06:29:09.136Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.AppImage",
        "size": 66107912,
        "sha256": "5b90b994d0c59a5d7081a4dd8d5aa987f5415fd76b542d3a271ec32b2ec68b63"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5f750219fe98ea0398072fed8c772848934db961c71818c119d1b61a79c850d5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.AppImage.zsync",
        "size": 226307,
        "sha256": "0bc14bd5e0b9294a64f83458501119a538945a1ddb1fdd89ac5970a44f9141e6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4c40faf72c44f6afb60e141251d966ba91dc2e6addde1be73c04f360030e3925"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.deb",
        "size": 71718550,
        "sha256": "432ef272543237fc2d5c3488cb17ae6b21b58e944de9637e4e440a6a0f925e81"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7a774f64f0e399b4a3c01517defe8fd2e7fd4780e0851d5335ac54022fb212d0"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.flatpak",
        "size": 49450776,
        "sha256": "70139ff4f6f3b9038022e951dbd936e83504eb58ac7d50305c9369a1b0dc5be6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a6e6ed3ffa0ea03723ba67b87ff7a3f1e902bf9e808ef7c0bc48797150a07535"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "600fb59305cffd20ccf35a25ba840ae8b666c6f6108d7afd5a129855f1bfa1a7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "760c5cdb6998753cd582ed8be6ea072bf9a26fceed8db38cc8c8131678b21ba8"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.pkg.tar.zst",
        "size": 54726043,
        "sha256": "d081512ce08cf3004519c2ceeeee270c140808a66f017a3c4dd112b37d1e1fc4"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f5608660f3e8eb3ed29184d7e5e2399ad6f0c9d715fb5252638d88946f233436"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.rpm",
        "size": 71027293,
        "sha256": "62ad9cba20264fc305408ae020b0f1c5d9caf01beda4adf45af48aec264ee803"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "464ef1c9a842932186e7b1a20f318c1bfd47d46c330dcf1991a01df8b6f2b762"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64-nightly.tar.gz",
        "size": 58237835,
        "sha256": "e87b334a3e441dc43aa2d00a8ca10e112666185e5df08eb4c6506613755b37c2"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "81c9cc1418bcc3dd61225fc17e4714a2667c0fba64ce16242d25da3b4d651400"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.AppImage",
        "size": 69261816,
        "sha256": "5533db4c52946665b0dc7a80f65e63e97b9993b0c0c23d43a7b42262a11447f3"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7e9f1c9e02fac0e1dc84294d1aa4a8f1588906c00fbe60990cdd0d00a481118b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.AppImage.zsync",
        "size": 237085,
        "sha256": "e6f9c5b3e07420ac4b187915d59f6e543ab9e6e9c2b94ab1588a63ac9a353071"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6fa4c728ef890d271e6b61b6ff3928ba038a4409e67137f0d983cb56fabf4600"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.deb",
        "size": 74280450,
        "sha256": "c619ed9ab1cb415dd7087dd1675412c02647bcf149b894e3426f1a104e5603a7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b11efcd8530ddf2035dff2fe1938f6f25ff94f4a2a3c35f55bff202572b4a33b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.flatpak",
        "size": 53227984,
        "sha256": "7b48d9ed228f63af314764d910468df30bf366b5943d966d8b8d9d4e7bf69482"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e94cbe4418fd47967d53d772c0efa973254d153d27ed402c294f03f30b62df4a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b803862586ad07a6592f20688ae34ba2b04fd86e7d8428888e236badd5ee5f29"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.oci.sig",
        "size": 392,
        "sha256": "dc7ec7ea6c79e977140a41ee3fdddef4f0d8a32ff623ec08742e7c27d2ad40bd"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.pkg.tar.zst",
        "size": 57258418,
        "sha256": "dce8c1eba659295dcf0058c215ff8a61191f772d58c8965e876a763d9b5c07e6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ed20230d97e3cebaa568cb903825c03a7f668285bce729f78e926d6afff945aa"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.rpm",
        "size": 73796257,
        "sha256": "3e6ee49c447c481915502e9a70283d027b2d3a73556ff6e3c3ca49657c954e22"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "963d2fdc0b4a9b323838f34862ff28657b4b9dd02dbe7c6f1774218bd06dd86e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-macos-aarch64-nightly.zip",
        "size": 53791993,
        "sha256": "863a64b56563ffdef62b78dc85056ea928e6e2344eeaa0252b7240fc9762a75d"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261130.46375045018.1.gb68c6e4253ba-windows-x86_64-nightly.zip",
        "size": 55215941,
        "sha256": "3b1661881b0c91ba6782c3cd65e37162a16fbbe18ef4aaa53d2fcb37af13bb9c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "f2c104a232c57a4f88c1edfe732d71a383bc301217a79778339e0a7487c01f69"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "176fd0a973b43e1380fc78babf826c1064c6ebf5ebad4525a04a71599972cbae"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261130.46530128943.1.g0f6172591139",
    "version": "0.1.0-nightly.20261130.46530128943.1.g0f6172591139",
    "publishedAt": "2026-11-30T23:39:52Z",
    "reconciledAt": "2026-12-01T06:29:09.507Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12668,
        "sha256": "c3458c119ba60abe9f58c8a691ca64a5c4b7a7acd8b5b059379295c774f93506"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "16493e45c2b5b388ff8bd85d4750bbfa2d7bb0905870a03c228424467d1035d7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage",
        "size": 135182856,
        "sha256": "4faa0e641770c379f965bf7df01cbc117075d4d17b0070b02c2463cf3bb2732b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "32e9569e62f9e1daa77a5971ec5d7181e80fb4d34f99a25b69efe7690cd106bf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.zsync",
        "size": 231372,
        "sha256": "7e358a682552bd4bf5f32d8e9e354e774d08affd1b8450aff9f77d8ee60b4b7f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "53950cb02909276ff821c9b5182ae5462d8ef6c9d3aa52efa58380b7f36e4352"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.deb",
        "size": 148408972,
        "sha256": "fef567bc99c485f197ec606edbb17cc8166fa718d6cb00dfeadfa0c116c9a445"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "28401cc35443c21bcd3818836e64e038e199de2b0c7ca6853d6a3914bb4dd2bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.flatpak",
        "size": 96551312,
        "sha256": "bb8776ab54ac8b00a373bcc73bdb330ca9441e9e663c736f841c0d921def61e3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ef3e9372d26a7dbf572c8715b143bdd3fa053a8d885490f44450daa00bbdca2b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "527c91a1bdff625d522065bf028e584c742363075e327086610f10ad49021fe4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "69be9d7543787b0d825f79a02b54b83724d26d9fd99ee8eb9a1576ce5e93f19b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.pkg.tar.zst",
        "size": 108278078,
        "sha256": "9b9870c646bad7476553253065cbfde69f3b9b6c61f0d9364c924669e2e81300"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "06b5f0f501f14def7dfa9f54c5fe3c4b01e83b2729e053604c430781208f2890"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.rpm",
        "size": 147179080,
        "sha256": "20e1ae36ae853d816e9db7886bcf35aaa3e3faac047754097b9ecb64468bb07b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9b43bf45707c2ac0344439312fae08dcde4becdaedf20b49e531d699c851ac9d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64-nightly.tar.gz",
        "size": 92838672,
        "sha256": "4b8517764532b522a3a0081f62a04b10c61e4eec5e2f8ef1cf2855cb4ec05304"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c99b91fd4d2b09ab7fa988befca53e1d45e77334b8aea63b5592a5a216339e51"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage",
        "size": 141793784,
        "sha256": "79cb0c522266a7866ad0065d007b7c679112a1b7203511520f6090866b7dab8a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "92eb7758ef2da30f5bc65691278333d8f8389b408a6904b5746bdaf292a9bb0d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.zsync",
        "size": 242668,
        "sha256": "7f172e31398cb93266540d8944626d3bac1c282e2dc9ff0213cf6bd4d4214146"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c3524247e76228424a1268cc35869984a2aa22d8d55849202e045f7d25df7bd7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.deb",
        "size": 154264456,
        "sha256": "e368f5acb7a35a648e7d31f92aff244867ec060ae093b8910351405dbae7f05a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2e333e4d3c47fdc873a3940d585100ae954cfc7e385cecca67af2bcef3893516"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.flatpak",
        "size": 104201848,
        "sha256": "5604ca91214db12d545b79f9e59627b56a94f421cf7bc59b5ee30e8a7f4de55a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "669fa7225bc5afc55af032ba2295268e5845ff2e04da670071bf3a16498b19eb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f8ab4f2b82439d96a9d2406617284dabf71fc7f670d12e8c536b0beef30cb454"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "5a0b85ae1fc2fe9bb13f832ed571992d6a748fcdfd9fd89da02ce2c9eefa2b04"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.pkg.tar.zst",
        "size": 113004672,
        "sha256": "9982f577223307ef0777fcc854d35c8e6bce7d107c9f9beaf3b4dc5a3ae01a69"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bb84fec41bbec371e33fc4e5686885cd0f919ead7ba260020fdf126ea08e4d54"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.rpm",
        "size": 153302538,
        "sha256": "4ce3dfc645cb31d148640685d751def8bd3dcd614e96cd339710cc2c2458fd57"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7d57b49152c0776128655ef5cac094f71e4b48e40597b238f02816abbba65fd6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-macos-aarch64-nightly.zip",
        "size": 83894832,
        "sha256": "f96d4e85c6958133fcc08438dfdd4ba0ae1629a19767342a2695adab43c15b02"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261130.46530128943.1.g0f6172591139-windows-x86_64-nightly.zip",
        "size": 85397307,
        "sha256": "4fd1458c96eb23bf02956175781a474aace33d95221a2276125b93c763702d64"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.53.0", version: "0.53.0" }, prerelease: { tag: "v0.51.0", version: "0.51.0" }, nightly: { tag: "v0.51.0-nightly.20261127.168.1", version: "0.51.0-nightly.20261127.168.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
