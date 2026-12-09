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
  "0.20.9",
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
  photocraft: craftRelease("0.24.4"),
  vectorcraft: craftRelease("0.25.3"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.20.0"),
  texturecraft: craftRelease("0.7.2"),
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
  photocraft: { tag: "v0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce", version: "0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.1-nightly.20261201.46594001454.1.g84335645dabd", version: "0.25.1-nightly.20261201.46594001454.1.g84335645dabd", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4", version: "0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35", version: "0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1", version: "0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b", version: "0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c", version: "0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d", version: "0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462", version: "0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50", version: "0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567", version: "0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261209.48237271919.1.g7e661a9df954", version: "0.21.0-nightly.20261209.48237271919.1.g7e661a9df954", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac", version: "0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261209.48198970437.1.g6619368abd30", version: "0.21.0-nightly.20261209.48198970437.1.g6619368abd30", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261209.48222462125.1.geef35f26a652", version: "0.20.0-nightly.20261209.48222462125.1.geef35f26a652", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5", version: "0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522", version: "0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e", version: "0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e", flatpak: true, appImage: true },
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
    "tag": "v0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce",
    "version": "0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce",
    "publishedAt": "2026-12-05T00:08:06Z",
    "reconciledAt": "2026-12-09T15:14:53.144Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12571,
        "sha256": "e06d9016503a13ff7c89b27a5d5625222565ac7d632ba33727b586bebbc90111"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.AppImage",
        "size": 178133512,
        "sha256": "6b59c62746d5a74bee6021e3152c80fcf2217a46262c0f5fe2d593b91d0c3af6"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "84ff4fef6b79ee3e95be92c32c9c9891ce3df646052dc1302506eb9454fb6f7a"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.AppImage.zsync",
        "size": 304772,
        "sha256": "3f50502d1d306b81b62905f593fccadf27ce9a1f63641691dbcff92bdb4fc999"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "476bf4bbed59be130e529ac8aaec79a2339cadda79d6628f04a99733086ddd00"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.deb",
        "size": 196350626,
        "sha256": "b14f2773b796c13bd7a22dc34d7e68a0d5d2ae6f69dfc4a904b5fb607dfb3c17"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "82249f8c21b097f93de4bf936b3ef006d38a116747c769d506b150b57b037b21"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.flatpak",
        "size": 126374976,
        "sha256": "c754dcdc93bec9330780c9f7e9097cff3872e277ad325e641c51eca6aba68fdb"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c53cb1b80ae25dbcb8c8652ce7bea31a5b8eb31ea4b27d514d605c51fb66d00d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "fa49840774297b5e02de2247264b6ee1f8bdd8ebda697b266ff8dafec36b2d6e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "8214eeb9d2a808e493df7b4b2227e99be5e99d09312f37ab6082e0c2014f22be"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.pkg.tar.zst",
        "size": 141735667,
        "sha256": "3b6a771d22dafdde0ef6a0e84eacd1b5b0f9efc2d82ae01881aa46f5a5f6d84c"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1a54482715453f19706b8f8e8610e8d51c7e866436b5715ee163f46b5649e914"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.rpm",
        "size": 194487925,
        "sha256": "25b44132ebf13501484df2b9bcace9049d0eba4ff3fcc892fb2151bd1118d3a4"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "77103158d9e17f985a37a7b4f9d4b896995346b29599f0a383bab4316d9d7328"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64-nightly.tar.gz",
        "size": 134195170,
        "sha256": "70d3e3631da407a7c116330f072b4e70191541b82e3bcb3a1c02e8b4a5f00729"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bf24d826201a5b2d23afa565972834928a419427af678706c552065093ea593e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.AppImage",
        "size": 185567736,
        "sha256": "167580ec9245979db4c342ad78952e5017c0ca06c7710f2acbc396812c4bcace"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "457ac03a4dfd171f0739a832ee2ed3a2277dbe0aa4af1188f829907fec914889"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.AppImage.zsync",
        "size": 317475,
        "sha256": "a8371eed37e74dbef96ae0a1415e006d7d4df796c1e9cb333aa24e1c8e644f00"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2799dd82a87453f1fbe90e27a730e7b202e1d99a54ee0206054d14fce9e661cd"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.deb",
        "size": 201931894,
        "sha256": "3ce25aea2c7b71c47ab5aed73749913300adda77144a3221bf7b0dfe525cc541"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b419bd38e54126b1c89cc9a2da6440b126477acb4881c33d3cdee084886a5aa2"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.flatpak",
        "size": 135854272,
        "sha256": "ae45620a83e81b14262def5a51558865a85de279a7f22038fa7dd4f5f8d450c7"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "948746764cecd3068181ddd801ea7212010015b4e4119cb4d8c12e1b2ed4c239"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "0737fa264b29389599c07d6286811e1a04ca22f6e2491a2b3a9faeac8154a6a6"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "cf879d43030ad16fbb6244489fa627476e5480881b22b1d90857e7f6275866c4"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.pkg.tar.zst",
        "size": 146726916,
        "sha256": "822b412fa28f94e8ddacf77ef4385c04b54a71466e517c474aa6d9a33d4041b3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "33abbbba03451c3d78f18cc45d26641d267f6e30cb0f56568aef4bab5e1a83fe"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.rpm",
        "size": 200540626,
        "sha256": "00f12b7b8ba32a7363f6f24bcb87e9c8a63c4c3536091e0604de32a22cb55be3"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e888b3041697615dbcd5fc7c6586ba3c555c2c7e226dfad989b220d5db0114b7"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-macos-aarch64-nightly.zip",
        "size": 124202139,
        "sha256": "2dedecc33d3cd38c01667017da394ecbc3ebc17b40ff9a54fda30ce5b472e53c"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce-windows-x86_64-nightly.zip",
        "size": 128429403,
        "sha256": "0439e6cc9c965ecde4ef904aee090216d075fef39d5ffe876cf69f88d49f4dca"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "78c93d03febd4c4bb2c4a6c59a12e79c97763695358e48ea638928510836988d"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.25.1-nightly.20261201.46594001454.1.g84335645dabd",
    "version": "0.25.1-nightly.20261201.46594001454.1.g84335645dabd",
    "publishedAt": "2026-12-01T09:52:08Z",
    "reconciledAt": "2026-12-09T15:14:55.010Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12658,
        "sha256": "fedc06bb834bcc74150dbbd8f4e8167663619981671738aea3341b646bf336b4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "95e113cb6ec4691cc4c9aedd87b6ed2897660e31517e12534bceb96439e0f6f4"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage",
        "size": 204237320,
        "sha256": "dca5e9cea6e02b93e504b88e89f4de8c594b51c0bcc988d3ce45f7605134c292"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e753e89d8c0d09cc3a29a83a2d468e6216017d0cf218b8eaa6b2de8ec6b54264"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.zsync",
        "size": 349385,
        "sha256": "a767565a035a238aba27751beee657196510ba3675d1795875d548749034c7f2"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c757e76733c8d39d9e26ef51b62cade866fb44ee3188e2f0a329f3a371ee2b11"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.deb",
        "size": 227092432,
        "sha256": "274cc9e4a90949347a191095749514513b380b9bd9b813251ee7f0f4e734cf54"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f21c370acaa83bf87cf8ff4cf4505db4ba67855290a925524a009070816b69c0"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.flatpak",
        "size": 139630864,
        "sha256": "0416e179b6cbfaf1f9a8366efca1357ba41609155a1fcc8d2b196bcbfcdec6bb"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e62a5e50334963cd87cab52b0729e657a61f711013c121da0ec9fe7852d76b61"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7d25ab85fb24ac44a061e4da3673daa5863b7f5dd1d8bc71e9b8b185a3a17882"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "2dbf92a37f04a5b778da519283fef992347265cf8dfa93bfc584100255cda8f7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.pkg.tar.zst",
        "size": 157105974,
        "sha256": "0fa81bc8b978265d968522125ec9b4dc99920e8975a100e07596ec82b43ac6f7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1f244118b13bb7260c5ce28a665450bbc8d35ef9ac0aa0aab1d240c4b8b7948c"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.rpm",
        "size": 224688684,
        "sha256": "2f404b45788c7b83bc05db13f48fdc027243fdbd730a9dd9af2f959e889950cf"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "557fc21e037eeae82b80f65897fce4f6dfbf736c6f83435405e720380bf75013"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64-nightly.tar.gz",
        "size": 155202165,
        "sha256": "e6262b4f17f4f5a98eaece772e59d672b47752eef284274a150bfe3c70cba4bd"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1715f602cb1da3cd52cad011e7fb55e38c0c7a0eb53850e16cfe667b0e1a289e"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage",
        "size": 214759928,
        "sha256": "50c6a8370b1f2dd483aa3c569ccde5f80c5fd3a3f20f3984dd48d808fbec9952"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a49c7f1faa0ebe880716187cb745c8ad0c2a121e0acf19f131791bea89ddb9e7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.zsync",
        "size": 367366,
        "sha256": "abc6f5d54ee71ea00ce48bc30ad88655b555da6235c08cd46587701085eae9b3"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a4118f45e8595ff2a8551f6498440050711501dfbd6ce8129305bd86a01bb665"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.deb",
        "size": 234861798,
        "sha256": "2290cf9e4b80b2e95a34fa5d7f34910a650331c1bfafdf0e5f4b2623d8949862"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8edbb63e5a7a16209fd0bf0e1fcda92e7f71c68166aa379b973d8c886c38e04e"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.flatpak",
        "size": 153042504,
        "sha256": "0fb76e4de4bc738b4dc19392de0bb5fd75c45e2fc5935c528891adbe0321ab59"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5c23d55eb16df90b5f0b7e19074afde73a5d4599bee30463becb90ddef6e9d3b"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a44f135ee62cdbba27659b0d4bf2833f726df6aebdf9058aa75faa534c6da7dd"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "1595bfb84032f7838ddf3a1d001395c98e831ae45ac90b07201f096a42ae1667"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.pkg.tar.zst",
        "size": 164307773,
        "sha256": "500445324d548a888a2336907753b72b882d8d35fda82a1e60e91cc43e057f93"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2bb4894e17b09c976c96585049b710578a51793239e08f6cf1e624d8f215d0c7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.rpm",
        "size": 233148695,
        "sha256": "0c573204fe2f53ae2369d3801ac69127fec9b5bf16ecf017ddd0e93c600fefae"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b65b93cbece1c6a970ab9995de0550f7c70d0b55bfaa2edf4280892c9a4cdeb7"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-macos-aarch64-nightly.zip",
        "size": 143543001,
        "sha256": "130d518c9ec45676f374d32181106c23abb1e04d4c0adfbcefc2f4b29e75ef00"
      },
      {
        "name": "vectorcraft-0.25.1-nightly.20261201.46594001454.1.g84335645dabd-windows-x86_64-nightly.zip",
        "size": 154291297,
        "sha256": "01422ae9c69a69d4a8ccffca26dc6a3aadf8f8a631bb9c6a512b6c6230691c93"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4",
    "version": "0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4",
    "publishedAt": "2026-12-09T04:49:49Z",
    "reconciledAt": "2026-12-09T15:14:56.424Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-aarch64.pkg",
        "size": 74633107,
        "sha256": "d1968753d5d4185b3916f9204aeda34db370494fafefc99194709a16d5fa3843"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "da83dc34b4a69294307050fc9c33c777cadd6140480ea09bb0947f3953f9555e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-aarch64.tar.gz",
        "size": 102648519,
        "sha256": "ee7d44312a04f9789ed852094a0f926758428a3be226f12bd616387cf520d958"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c9c167470552f86723b36a904647806faac5139f9a31a08cae9cd20b5f7ce915"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-x86_64.pkg",
        "size": 76193385,
        "sha256": "9cfe4531864793c92156dad64892250f35cf238a7aa6cd6366d66364c895a6a2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1037fcc7db1cf1aad8bc560e83cbc5da30e5b70f760380a7a2bc3d96bc914bf7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-x86_64.tar.gz",
        "size": 105282090,
        "sha256": "6f904bc493c5ede94714af66e158f5d513376c056398fd8a5d6a5447a34df114"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "03a5d4405005da206dce1fa4ddda2644e883f9b132db3f1de069bf545516fe3c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.AppImage",
        "size": 133270024,
        "sha256": "cb63eead3d0593c2421c8aea247df68c631831696b15ab64d53b59fb603d1c59"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b0771252c347d7072f0ded656472912c8398c687d1d28b8efc7a1a6c57b8b465"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.AppImage.zsync",
        "size": 228099,
        "sha256": "6f3200e74df3b6a05fdf04b23e2bb086e42868c0a3dac796138a50437ec1aa6d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "58de5f4fbf8f41eec858f7d1db6bc24d49746ece230ce9e26d2d69f966e1367a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.deb",
        "size": 146360304,
        "sha256": "1c2fd233589725117cc4234f7af9afbb6e6fe238648bcdc1587cf293395e6359"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7df515fb0aef21cb04256952ab079a357f347b49b48078dcbe09b1ee27d6671e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.flatpak",
        "size": 95577920,
        "sha256": "39c95f4430a3133ca164e982223f0e525d9fff43aafe2ec66caa942d7a703fff"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ffd9d49216cd13d31a6a04b5d1297c17f66a1b8c8cd92b2176c7308b494059ba"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "4724f68bdab8c5c3a851f2d2299926f8c8a0daebccfdcc621d75d17c06ef4e6e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "0fe141db3ec40bb28cd42f7138449ed6e80831960ade1f7a9e6b44d42afcfbfb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.pkg.tar.zst",
        "size": 107506367,
        "sha256": "94e08589b4f9309cd9b16312a393e0e7ccf308d42884cf4a686ccfa659d1427d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "526b2ca63d40beff7992e264674a27f58b8bfc511444cf11720bf928cf8ff1a6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.rpm",
        "size": 145093700,
        "sha256": "eaa5ff1c83996b1651593c81e15cad2030f24ef30667b1d3ef76bc77dfff1622"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cd74beb90ebd7bae48c5caab07e4239a06f49b289af416a67e2005f4d4d2bbed"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64-nightly.tar.gz",
        "size": 98673022,
        "sha256": "a2c04daf2610d772f6b77b24054c899d232183043c7a8165f9c2f53f5012eb84"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d8f99701b6aaa74e657b90d61db13e68437d0305141fdd1ef849386c84ef36b9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.AppImage",
        "size": 138267128,
        "sha256": "db374f3edd33420e5db25dea78b00ffa7e335b6cf1057aa630a026aeedb714b3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fcd03212fce050a496b3b5548f3c5bfc3e6fb4a9f99e41450875755a0a7b1f86"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.AppImage.zsync",
        "size": 236637,
        "sha256": "92752e9287eda2b0f1c1a42b558463eeb68d5bb882cd66c12b7e521fd47fb6e4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "383f85bf4fc7db08e03ae3f1deb373f85bc4526d6fddb3b5deab5c4800f7e750"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.deb",
        "size": 150255010,
        "sha256": "ce72284c5ad54f251970c86ec07111f5a05dc5412ef897ff01eddd8cad80e461"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8c6ad06844c27615513b0484e46d66b3bac6dd590743d237f5d8120816924bbe"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.flatpak",
        "size": 101852112,
        "sha256": "d782e922e641f9a202cb03ae6ac654f4bfdba6a5650b235ec3a746f59c9aec31"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cfdaf6facc800c558a0a09418b507e52238c04a1026f6321d92870b3b58e9dcd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "23aa605b405505f4e6e53f4decf717d4dacc91a437781da66f5af2d75e2156c1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "5a47e9c6187737047287ed34c3b88af967d58b9d74a0070de5b88f42d4642a43"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.pkg.tar.zst",
        "size": 110637714,
        "sha256": "75eb55f842936436addf57e341091beb02f514f68c6d87967af88d376fa1bb90"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8c83b316e3662b28dcb3431b90b7c6c1b35ec953a3350f742d61f03b3c1b011a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.rpm",
        "size": 149302271,
        "sha256": "03be0c2fb5cc5a9a55b9bd7dbcf2588c7d994dd5e4360fab801f06ff7dbebd3c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "da7d6feaa8dd1c66ef88847712cae7ed01121e34bad71607ae8942a9ec49cd6b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-macos-aarch64-nightly.zip",
        "size": 90690923,
        "sha256": "6477d9c725b6f540b33351cb6b9c2d5e3d45dedb7bcc73bb22f09c862de404bc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261209.48218430118.1.gf9e63cc04ea4-windows-x86_64-nightly.zip",
        "size": 94432155,
        "sha256": "018d087d98a7b8e0dc88d8368e7d8450c17cba2de0dc542de9b0ed4c930c337a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16486,
        "sha256": "c770d43c9fbb5a61300718aed29f5ba53b7abbdebf66ccc8223753f94e6d1487"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "0595a1b3068803cb5f2c39961a7fba98dfbbd0dc56b3d5ea0aea4bd7d51f5d12"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35",
    "version": "0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35",
    "publishedAt": "2026-12-09T05:57:15Z",
    "reconciledAt": "2026-12-09T15:14:57.626Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-aarch64.pkg",
        "size": 163092874,
        "sha256": "5365f9b17404aa43509c61b302ddb3c86d49eb7dff29cc95945680e46c4a8b28"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cc2d7f2024050a517838bb431e14ee8b4d3f033564283a26830df837b6d11bbc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-aarch64.tar.gz",
        "size": 228141516,
        "sha256": "9e205f64ba68aedc0b4f24265b9a4ea6ef0f3d46d55fda98213f664f56a7379f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bbf4f4dee541b91123032acf8ef867decdfa31d1bf52a5eb112d2fc373f7eb30"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-x86_64.pkg",
        "size": 162125226,
        "sha256": "d196a17d54122272835b99e2ffbc016797c5b49e934fcc6eaf4a9069381e55e6"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d2118e57323b431eebbb613ca3002030e33bf05aed2c3239e9e801fb430eb2a4"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-x86_64.tar.gz",
        "size": 228343999,
        "sha256": "724cd751c9e48c597025b18472d5a1e8cf6a65d4ea36daf5ddec8fc26ed6baee"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "74c034767ae17b2ffda65413008bccbf4863b773b66ef268e08eb142e53624f0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.AppImage",
        "size": 139827720,
        "sha256": "f7b999c1c2d70020f250a4a24ad6f652394f6e12a36eea73eea13e7e145e8b88"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8e59e3775d5a0d6d24726b35bcf19cb816602df9993f42ef8845244ac768a2b5"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.AppImage.zsync",
        "size": 239308,
        "sha256": "186102060698fb0f4706b53797baff933de175f08fb3deb15b25996fa0646fb2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "70350b435d92c824671943f3ac51e7d3de112d117b0662fb79b1c55cbc25e508"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.deb",
        "size": 153671542,
        "sha256": "3c576afa35e31b107445834f04f5cb4f12f3f4b046598ef936dd3d50ae76edc6"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e35316a9e926211b0d4c45cc3df91befaa819ba0b547ecbe6b978c71d1474bc8"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.flatpak",
        "size": 101067584,
        "sha256": "53a1abb8df9cff766928c006e8e326630b4e6a601d04c877247934c68f63addd"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "965368bd12db5324b6ff3b34646ae60a36b7d411a7eddf24dac35eb6758f7b22"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "19ad16ed4be986d50eef895adc9fdd6dfc6161769672d48dc70b29ef1d74f4cf"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "4cf053893bf2d143741182f01e9bd9e12be5b3ce5e5af567ffc4b9fb6f2de437"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.pkg.tar.zst",
        "size": 113002878,
        "sha256": "a0e9153938358e9bce879f569f371fb9a5e5502357a4caf5fea2fb937d5cf045"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ff538ab87b8a5fe75dd8f93d64586a978ecbdd2bcae9268d1265455c23b6a5d9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.rpm",
        "size": 152567555,
        "sha256": "cc63abbe697c040f21dc3b9ad74bddfe0925c0022943bb564381c45c648674da"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "572b446b60cedc1085f0874646136b8e361c86c96c3d5dd505bdb72f5fe54a53"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64-nightly.tar.gz",
        "size": 86019681,
        "sha256": "2147a773e6ddab9d41f52b64418a997837902e82b303ef00135b4201f62a458c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "46f72b087fab319b3ef5e60c02c118adda93df30c3a048be5ca72c501f2b9369"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.AppImage",
        "size": 148097528,
        "sha256": "94e1ac3ce21d7aed2995f4bef88171137c471554e9a3b3a22dfd3b62a0c9d903"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "1eab467cf76bff4ef317e919eb71aa24806f0d19d43665a3def8c6b8fcbad83d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.AppImage.zsync",
        "size": 253439,
        "sha256": "35950fd224e688c94b819dfb16f3d21f2e2c39fd1966a2bcd3a8cb7c4fe72313"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "96e802cb3f3600d591791eef3c1d05d1c656f3ea15ca89cdaa81779c32e9a4e1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.deb",
        "size": 160860740,
        "sha256": "39efebf850fcb4a15b2b9e7cd708ce428ac3942ec86b779978d8e6f08111ed2c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4c0de1ac063d7930f0c51c67ad70745977549dc048dbd0de8f8464ecdcb2984c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.flatpak",
        "size": 109396848,
        "sha256": "b672bbf3ef4855035825a41d792bde85d6d3f7cc537c192833ed9eff8d995050"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1208bc53923323265c5d34b6a70b42e911f1205dd31dcf1db5a5f66780822372"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "09ff7256d30db05d8baed32c6a3e6a0be8896665e03a0d6df7ec68c020cffb69"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "0cc27ac91c21b6c6ee95fc85e5c80165ac1fd356fab6fecc43089ce2e45b0461"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.pkg.tar.zst",
        "size": 118627997,
        "sha256": "21892e52c2d462abac6e1daf4890380a11f1a0cd8ff4362eb83e3c06423308e7"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e975d699d695bcc92a10d896226b9fa347b0297730e1ac7a539f1199a4472244"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.rpm",
        "size": 159975393,
        "sha256": "7e191db957bdc2f16024721c763af250c1dd8640c63283de3eb7dc88919b1891"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "14932ae550677a39b65488f4413583feecb7794c61aad273f99f7d5ee8f4e88c"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-macos-aarch64-nightly.zip",
        "size": 80489415,
        "sha256": "fed295115263481a0b74b57b29305f0f84741c6965fd89c763168732312a7513"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261209.48227234266.1.g433c2bc38c35-windows-x86_64-nightly.zip",
        "size": 78633793,
        "sha256": "a97d62d73f9458231844e4f93685939df120fe3906c83d286c5961768def1c45"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16604,
        "sha256": "9db33aac1a343f6444a1be7de06bcf740268332107c0ff69959d1dbceb42eab4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "6184e29e54a8f0b582ef37ef1c6f0195cc1aa22d6776e39297f9eafab3b0a86a"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1",
    "version": "0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1",
    "publishedAt": "2026-12-09T09:55:59Z",
    "reconciledAt": "2026-12-09T15:14:59.285Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16373,
        "sha256": "353cf629a84603562a1bd17396ddc34ed45f837489cb5ff72ca9f9d67e211925"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-aarch64.pkg",
        "size": 75455487,
        "sha256": "d6a8aaf4f016bfcd3a8c67b85c356f07a53ef8597b4253341c475d634f213f79"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "98d784022bcb5ed524e3b4d7189f55135fa0ced51f7e6d0f8250477e498dac58"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-aarch64.tar.gz",
        "size": 109693546,
        "sha256": "e5622b1e74223a9370cc91872fb32b4c6e4caa50e92cefdb1af28ef17b6dbc77"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9b5bc9e8a598aa0c902d9efcf1789ebd68dac1f8557c82e064a068c6a0b086f6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-x86_64.pkg",
        "size": 77430518,
        "sha256": "2173b4908234ccd16814f86553c29fe4deecc8f7de21aa7364ea290360f25c3b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "702ddad29e02a7a24fefb99b682c18c0bcc8b211c3b9ff7ffc36ec4daae1ba58"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-x86_64.tar.gz",
        "size": 113026142,
        "sha256": "a2b4ae3ff2e69fd4ccf9403069ceaded2eb2c5d7de410f921c14e177305391b5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ab7e0a0ebb8e0eede75e53cc309486a0a394d4920e76ce148fb141ca33679ff9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.AppImage",
        "size": 146283016,
        "sha256": "3ced1c9c36f537c66938c253eaf6fc16f74f96a8464e8c62f1c700708c919d01"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9612e885bec563f73974e504197a94fd5a6e8c2852cc28d35dc1ed58278b9827"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.AppImage.zsync",
        "size": 250336,
        "sha256": "d57b3060c39fbd8502e257709cf1acc832bd120b46721c86cfad65be515d96f3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5203940b43ab0887f80a457295aeee1003ba5d08afefa12818c408db902d9765"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.deb",
        "size": 161408128,
        "sha256": "799617486559f367683d128be6c5716ff23be5a243f2965010f91b3b3663d8c3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6d3a2a7e1de52b74a7eb81e9e0175fe8a8f43360a4615c5c11b04ac39bfead73"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.flatpak",
        "size": 104825184,
        "sha256": "a46e48485403d81845c0d89e2b3e64127e85729934d98c10a38c7294fa9b62bc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d8f3a333acdee0dfb3fbd8c8e2d7ab00943a4e427d6911c816c792da20436799"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "49cd9c582c710525d969d3bdd770ec0db202f4f37612e55ff68eb5b4790c6de0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "5c7cbaf10d2d2a1d1114b39faf69436d7f36a30132dba70bc7c6d7f691243eb1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.pkg.tar.zst",
        "size": 114600486,
        "sha256": "8f725920f68922260e3abd9300d2c5a5eaecd11f17184ad6147245cf7ca0e730"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d9fda4c0a3b34f2df05afc8c25766730e5ebbd1924ba25943dcd04b2d3a618a4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.rpm",
        "size": 160154596,
        "sha256": "058fc1e52e7e4819378a860acb2874651ccb7c965e59b280de80c01e61dc559b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "50e538d91af615e3c914f740d1193d36442f40a068f56223825b93878cee3c4e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64-nightly.tar.gz",
        "size": 104228468,
        "sha256": "b7d3d0b96f01105562d537f569faa152d1e281a764867b99b45ce664dab42b27"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "39daff605e9ba22ebe1a2d3ba9bf8edc407a153df9624e7613f97194b1c272c9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.AppImage",
        "size": 152795640,
        "sha256": "f3f7092e29264fbc6b98325b7fc8cdc09f8558a21a835cc459af8ea098f06170"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4b8e7a5014f554b20a6a42fdfb55d33efddd4cd8b1b7a2f1e4dfb029a5b62dc1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.AppImage.zsync",
        "size": 261464,
        "sha256": "12b5cc5677622e851210c27425d55bd4795f42302fc51a13155e92fc083f76f1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "17ef729708136b3c349d7d7b21115b40ad8ca56f39d0dd9efac85530ebb3dea3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.deb",
        "size": 166210596,
        "sha256": "9af4a8ede8cdf59d9b3824623071b39edf9a21f4f660ed545145d8f965652d61"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "09205de6a160048c3c45c5584ea9dab815dafd13f892d5d48e53582d75267f75"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.flatpak",
        "size": 112792888,
        "sha256": "90af34f22633f34386cd3423aa467d988115242d3522b1586a3d11484f66b854"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "47ba7c02831385daf6be99c0276e1386dc2cf1fe48656c2c36ace1c60e5a3021"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e3dea84841539675f0daf83953b160311286f78a4c8030d65c976fcbf2ba569d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "316fe836e0f51f01c6b49c8f90d0e74d4dd2482ef73854bb44a53016f73e2d0f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.pkg.tar.zst",
        "size": 118664492,
        "sha256": "c08d16ea068236eb4bb04eb92a6d69f2041d105c83f3421268c6f759fb8b8613"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b85a0a0073ba7fb8fa1f7ccbd608e893e13c474816edb528d190efe64e43f954"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.rpm",
        "size": 165315162,
        "sha256": "edbf0f0a7472fe8ae442a6df9258eaddb54f836e9fcb34857197e92377b89744"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7c4a6ce5f03dbecc9c4b8cf842b3d3bbc08a23f1efd354d0df8e457a803504f1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-macos-aarch64-nightly.zip",
        "size": 96186063,
        "sha256": "85c23baea6b1e1749ba11bfba940ad3008e2f92a9ba0a39e22863791f120ebe3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261209.48258218110.1.g48e99a2f6ba1-windows-x86_64-nightly.zip",
        "size": 99702366,
        "sha256": "7980320e99a2510af21cd8cb4dc8e6f8da0809344350b5cd0c8ff4ddbc8b67af"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "c6db33fdfbad2d1407de984625c5f89fe4ec29d5cd5a2c5773e904234b5592f9"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b",
    "version": "0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b",
    "publishedAt": "2026-12-09T03:37:49Z",
    "reconciledAt": "2026-12-09T15:15:00.640Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-aarch64.pkg",
        "size": 42870975,
        "sha256": "122c66a446d3d0f2a17e1e9630fa0ca07c80b3c9ed5e697bf25d1bb23d92c21d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c8bbb27406a2e6e28e4e529828e05a6512802e274b7db2bea6fa5145e2bff131"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-aarch64.tar.gz",
        "size": 60886485,
        "sha256": "03ac650fbb6f2b869f6a66c3a944597f1a51fb40995477ec6e852b61792ac703"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "3cf3c6f6fa311919a1c15467bacea1f4e797e9d4e47b0471eaa63dac41ea46fa"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-x86_64.pkg",
        "size": 44780416,
        "sha256": "b77fa50408a0ec3a67e2f6489f50b17021da0e08fe7197f6f0c732d7108e908c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e65eebf459deb8d34d7a2c1e5483584f23efdc69d48dc0446ea677104fabe647"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-x86_64.tar.gz",
        "size": 63574165,
        "sha256": "b7d7ec234da2a444add5e0833a4f163e095492b4d5d4d5ee3672ae555b1b13ea"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3b4baf219cbeea91a18e28d5f46d6702136fb72132c221c8b1ae9cf237692316"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.AppImage",
        "size": 89610760,
        "sha256": "11119cf9894a24265be33ddaff5b8478d3e1e5719a6a2487af2960de6c10a8d2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "00b8e976967baff6c2370d31b04e50bbafcacf5d31ca6e007d2b73bce7d676b3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.AppImage.zsync",
        "size": 306635,
        "sha256": "bdce29371b00fa8c5807faa29d85c8cff44053ba59a966c770c774cb9fe6bae5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5e9d12b4f573960b6d63434fe9dd3660555d10c56f081fa42503d923face47b6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.deb",
        "size": 102538344,
        "sha256": "ee79e870c5249f15e7048fc160ca6f29ec21dfebab9c9705a34b8d07c091e07d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8cf981bc41587572f86646bac2df804b44f90e0eb3854bd06c536fd5e59d85e1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.flatpak",
        "size": 58802256,
        "sha256": "3e0a6af33c740e7567cff6cb4747ee9e6841271121de9dc0eb94d2941578d77b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1203b654bc48ad8f53ad9f832bd409f6b62e4ea0330850e05d1968fc02083bd6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a5d1067b94c8fdfeb56ac67c9a2943132c0901fc543cb57a5fbf69553d8601a5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "917665a8ce4151e75b645c9d3b3d034817b56d19f5283992daef1a47bc0a3cde"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.pkg.tar.zst",
        "size": 68395008,
        "sha256": "c75f2020158454af116001c290cab5fce67733549922a2dbf605a67ae8bfe037"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4f57188c3a59376cc4cb42644b3e754839737db9721fbaa1f5fef31cb3d08056"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.rpm",
        "size": 101450979,
        "sha256": "1febf2686ce3d2aea6920c17152ebb1d16004bef117d5be71bab1cac6bd65f3f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "6c094512e3dd1c628e3c42ab7ca6e6d8a4efa0082341c687ca13b251f7d5e1fd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64-nightly.tar.gz",
        "size": 57311483,
        "sha256": "a59f15987e7d6f646e19a5372efeec5c2f426d257dd367c904e6e0e0f03f3888"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7bda9df8876c715415b1edca8051a20f259cd2e8d24451f11754d150c0272cd8"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.AppImage",
        "size": 96471544,
        "sha256": "2aed386d6c6d1d49919a11724dd9c25f020c197d248d2921db5aeb68a83bfb54"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d81b58f78c7b5a25802ea93c6242c357146822f89707c7bdf1a15584135229c7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.AppImage.zsync",
        "size": 330083,
        "sha256": "9c2976907f992475f42b475f266746551a4c6e4fdfe248775722831567187fb6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f4649904a39186c3a0164d3adb52558364cacadc94a53ffe2931bb440b6a4822"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.deb",
        "size": 107648880,
        "sha256": "534cb61035214285b4851f9b5886fe67b10314bfd1c9b45dd04baee166bbc076"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ca3c9fba743191300950aa4a1517bd4ab53b968f3025cb2b0477e3123035506c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.flatpak",
        "size": 67137552,
        "sha256": "5d67f111f76ccc438eac7df3117498368e6d3fb1a5e22a58f071a18dcc8cca95"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "402b6698cd48f0fea8e29a3deffcdcee21ebde890738e1fb6e89e92289e4a34c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "fb3c427767fe8fc3da3c870461023b50a247b5c27ca5f9923e9522261df0d995"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "f49d3345289f8062e2185c663095082683ffb7c7fbf246bd842f97f2227da9f6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.pkg.tar.zst",
        "size": 72981705,
        "sha256": "4c8577f821118ed0ddfc4728601b2bc4b319a0d02adb52c8be915bf427c957fd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "175ce2f68500d139194a493ef3a2e9d80633d9c839274fcdc154d286783f2835"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.rpm",
        "size": 106885366,
        "sha256": "cc975c30cb43d4a461298726a8a61281952a6392af78fc5598c5e1c1f9368ec0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "93fd10c50602c6710ce86429131ebf3b01a5c7017692d23de77bb807d0458fec"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-macos-aarch64-nightly.zip",
        "size": 49946830,
        "sha256": "460865fc06d4c2711b9b4dc494a0ab4043d37596b47515f3960ebf09f759efcf"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261209.48209686897.1.g431d3f0e8d1b-windows-x86_64-nightly.zip",
        "size": 53305666,
        "sha256": "0d365c2aea35832a1d3998608fc3c2094984750851d9ae843288d15ef92cbc07"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "f5a3ff2cb533d8e4447f84e2ffaf62094a9ea294b8de19b3a0fd8216e7378274"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "fb735b9ca382a1bd50c35904810f016da0de24222d36727dea5ca3c90a6aaf90"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c",
    "version": "0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c",
    "publishedAt": "2026-12-09T01:14:05Z",
    "reconciledAt": "2026-12-09T15:15:01.322Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-aarch64.pkg",
        "size": 20991923,
        "sha256": "16e09ff888e283105950b9bf1f76860db7dbdb0a52cfcfd2863b20ea2ddbb3da"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d7cb7d8d2ca27b88ad8d0c78a681ee2fea3466f7d09becb9b040e26c9e371386"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-aarch64.tar.gz",
        "size": 28222902,
        "sha256": "1e4ce6b5acccb40d9fc8a12f09f6d04badfaeef26beae70c49a4ca42b865f1ee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "275100a757d9db70fec081f171d1b18479896ea657d89412d3e5053fa343ba60"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-x86_64.pkg",
        "size": 21986528,
        "sha256": "7fd43aec339d02280158e6dd24e36b43eaa020a512977a3784d8dc22d8ec52f6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "05a5e257998074d36ec22133ddf7f179de6baac4dbd35b9ebdfe5027902a7eef"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-x86_64.tar.gz",
        "size": 29568730,
        "sha256": "22ab4453fbd21f24877ccaf270510d334981dd742a9b07947c13ecce8d578467"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f3f5944c02227ccca3707e37b9230e220059c71465f9547bfbcb4c46cd44d165"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.AppImage",
        "size": 34581000,
        "sha256": "7f30ebc5988286d04d269754e24e4bed590b5aae85dd7a94a55101421b45a53a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "60cc9b16b996bb2cd5d4689c359c330f116cb3673c2486a0c85283f5299b0f78"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.AppImage.zsync",
        "size": 118537,
        "sha256": "96f2baf95a0c6f03d2594ba250cf099985ef70f8d4e34324151a5995db7e930f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb8d1c59a7b882096a1bdb55fdc7caaeecab457173c91b85fa9236bb101a66c6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.deb",
        "size": 38169112,
        "sha256": "754e3b44508e86fe54a4863d46cfd4ea10d1bd9f7fb4b469233332db18fb6f85"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ff861fe43d7cc277af6ad97b1802362c2105e2d2d72d076a09addefa4d82b844"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.flatpak",
        "size": 24811280,
        "sha256": "1ac621f4a65d5822fd6eb1f14cd39dfa7bc6550ba4a37e18b6b3090b6d12b41f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b1a8cf67684469a1bf96c71d566ac4770245b696e5fcccd082183ecd9250c073"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5cc6a4bf78ab2f36e022a01da147800965024d7abbc0e180fc0641f31d850273"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "93885a2b0fb92f56cf302439c0124a1215df3def8c2647a4307a8e96cb007d3b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.pkg.tar.zst",
        "size": 25637967,
        "sha256": "d380f063e28caed773475f40396171569ba2572c7a585b297fe49591c9b485a3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8b4b7a411bb8272cd1465f1461c264f96f71a2b3bc6eb35383e07e621ec15d25"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.rpm",
        "size": 37754500,
        "sha256": "e1c8cd4c8af28844f5fb5b8c1ab4aad536d3b01f66ae79e5f3cb6484fee84e3f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a18bef4e005ca5285677b4bf39c6a787985a0b165dd933832e0c2b2bdb54a015"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64-nightly.tar.gz",
        "size": 25484119,
        "sha256": "a8f9c5566c7ce07125ce72c543e302c4b3e794f02bd6dfa726d6a8073b6efba0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "312243458b96ea888c98376e3eabb8361f6725f061c847e863d41d83401cf921"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.AppImage",
        "size": 36825592,
        "sha256": "745fdebad1a08d95f8b98ba4888d3cff50040e7cd162dd11467f8fd7fbc92675"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7f01e6ad7a1ea4bc13ea85de862f84ec4884bec20d02bb8e01f24bdeea7c1d2f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.AppImage.zsync",
        "size": 126207,
        "sha256": "eaf51da6dd06a12537b44bff791c72d1700f9f15d70b9331239e920b61ba27e5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ad37b7e7c24eaae94dca68b187693ade71e8f9b2426d6bd4628daae44f3e728a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.deb",
        "size": 39770926,
        "sha256": "3ba85732c2897c328e69695539697cc662db8d883d76de8e385333446412a608"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "378b2def70b39005281e8b99def752be5743d7b22058e792eb4486f6574d824e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.flatpak",
        "size": 27792856,
        "sha256": "fc493d7ee1819deb32bd5588316257fb72753893aa03637421ecbe17cdc72894"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e898fdaac0f338c5c0dad25f1e9facc650e04b952d951a14013a0b209ac7a43e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "97dde1d790324b390a310346b3705550f7a1f65a05ea2e7451e2a997080ba9e4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "a86411cccfe69842093f3ddba85f94bcff55ac6ac2d7050388af2931b4df3d83"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.pkg.tar.zst",
        "size": 29565356,
        "sha256": "0c3ae293a7428ab45e4451fda32a5c12659afe1d6b5b63b305c5cdba06bbfbb1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bb48f79075ce1c1fa95b03f6679433dc2f43a97845fb6280017dcc87c48b533a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.rpm",
        "size": 39488419,
        "sha256": "1be675391d1f1cdd8a2a6ffab23f3b4d24d580c2caa229561509c18b9078ff50"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b524967fcfefe045dd5b30a8bc1e6d2d63ca0ad487252f6f18d416b4c5d3e5e5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-macos-aarch64-nightly.zip",
        "size": 23428701,
        "sha256": "636c06afc3d4e531609c35b947d384fc1d82ddcebadfcb81d00de8671ba900b7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261209.48194847367.1.gcb9b97e36f8c-windows-x86_64-nightly.zip",
        "size": 24759290,
        "sha256": "82b7ff9099e6d5631d6359e5cfe56ce4762b6ec19fe300d7dcee08158b380f88"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16263,
        "sha256": "82604febe5b51de8459f046c70a3e0ba57008277fe0bdb4b4bf9b5e3492136be"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6143,
        "sha256": "be4dc154ffa02886e8847a1d295c1b1f0d8e7a747e37fe45bc8d816eb7ae9599"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d",
    "version": "0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d",
    "publishedAt": "2026-12-09T03:00:08Z",
    "reconciledAt": "2026-12-09T15:15:02.827Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-aarch64.pkg",
        "size": 70702426,
        "sha256": "e371e626bd82b5a0d80c747e39d589ca0f73f0b5eef5db8fcd92c9a63d64d097"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d69770546af27f9af4dbcba254541550e6cc27bff94ee96f104b81af1dc09b3a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-aarch64.tar.gz",
        "size": 96647069,
        "sha256": "1723c0d471b6650c43703423df610b5161c0952cd9972878f2b4ad7b9065fa4d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8caad7ac7ae6259871d2e883c9b084893b02e94c1f4446d0a296dc3bbfd6a9f8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-x86_64.pkg",
        "size": 72464777,
        "sha256": "6240e3b199be5fe68136fdbea05fbbf085e00705f8e6b0cfc146167e00567de4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d3ccb937ebb8b5596ab9f4ff1cc5bc11fabbaf442081408f10261b8f447fb97c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-x86_64.tar.gz",
        "size": 99629345,
        "sha256": "cd16d52ae01d45a2e92ce887aa8d0aca09d2d643c352e0c4095e299662ec0338"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6626a00e90798c98ed084203ec55ddc955962e80b6d62187943fb10dce42f7fe"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.AppImage",
        "size": 140007944,
        "sha256": "0382fa620278fd5e6c9a511565fe2cbd188498568dd240b08773335dcdb2f04a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ed2f9e8e2b1ee68f705a0ca73b095055fbd42010d845dae13f6f58365fec6645"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.AppImage.zsync",
        "size": 239618,
        "sha256": "f85437bd0601e2fed2f89cca8003b4709bfad43b1ae06bb3b9377a040e1e25b8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "58e1c133cef2ab62c1d79f43b3badf374ec492271ca2fd25d63e485cea0835d1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.deb",
        "size": 153481296,
        "sha256": "8cfad6189de3aa616b215df0c86e5401f7093ebb2442536a050a5e64f745275b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9774559e3f05f411c65a0d781b0618216cdbdd92e4da838b2764d27fad78fed5"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.flatpak",
        "size": 98479400,
        "sha256": "7ac28eca5d5b68ab95697972482c58322e984e77ea1fd9f0c1958795d6364241"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a201b208743d11dc5c6ab0d8f803f05be5e45e5502b1f5d0f89e7e2d53634faf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "fbca5c98d8c4e4ce6c9424c5c9cfba28b33d99540ba262f3318fca246187a183"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "eeb8962fb2846f618e5213bce64ef2622ca46b6bfc3a84ad070ade9425dc5bda"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.pkg.tar.zst",
        "size": 109076038,
        "sha256": "5d97defc48de6276d71a22c4166ba5cd4f4f1d3b45a6ce898529de299cbd0c1d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7ff2a86d8957bf9a40411bb065ec72cff8e9fc70ed828b66e0811877b1f5b09d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.rpm",
        "size": 152420193,
        "sha256": "0cea2e474b32dc62c66df74ba05584cf3b67f9201e16c0a972cd829f587acddf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "43c167b1c06b72b71e029e28b19899c26bd5c745f375150c37bf6b4472750d15"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64-nightly.tar.gz",
        "size": 99529882,
        "sha256": "0ab94c93a30b76c1eebcbef7d60b48288284f7750031e745ba44b60ba606e92c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "acd1d15c65fc5a0ec491bca644bace45630a088b166a913db9a977d41735b6fa"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.AppImage",
        "size": 145754616,
        "sha256": "550e0090dddd7ef5c485cd031b034ba970deedff3f62d68506d03c4771a5c822"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2f1884a18fc307b4242c2245fa605167644d501c5a7471ee5931c9b1bd1cf2ad"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.AppImage.zsync",
        "size": 249437,
        "sha256": "d5e0f4a9e0277a6039e30a5fa17e41202990c3a70d8ec09f0575192c62a43e14"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f2bc2712191b6bd16fd85b52f0676e9b0c7c8946e91b0dc0863da4f09134cb77"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.deb",
        "size": 158572152,
        "sha256": "a9fdca5a8ce54838fa1a606075f28f4fc49d6e3afb4ab0723d26c1ec571c0deb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5a47c6260fa23ca61b30efc36fd3681bd38699b393bd63de68d8e47d999d4a51"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.flatpak",
        "size": 105135192,
        "sha256": "05665ad7c392921e12278396d923789eec40c3b873119c1ef406f88d94bea726"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f2e0079783fa7f53fd82952a952d942ba9f83e4f1e45b4aab17aed57c026d644"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8d73e50ae190dd7996565ceeef353c5ac9c5650bdf814a9f4436ce96ddc8bb3e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "a44782a99f64a54b1ecf3c430f2ab515cf5f6686f38e7492390a0edeeca40eef"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.pkg.tar.zst",
        "size": 113048324,
        "sha256": "d2d46b9e1717bb001071b8fc6be2e7ffb2102d4f13fa0562f22c24ef75a12d66"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6c29ba7832a1f95b5228ab66c0ca5e10998e242c1561a0529a03d068ef8105e7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.rpm",
        "size": 157678255,
        "sha256": "d0627449dd49063264ed8e79475023274930f28389219236e0f0ee0c9e597cf6"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3d928aa6875ac8f4164aed8993504cf46e0ed15c93af3003bd6db0dbb98f2b57"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-macos-aarch64-nightly.zip",
        "size": 92430305,
        "sha256": "e188956cf55ec097f88f81bbade1bad0cfd37cf84eb2e989b4e1f861f062c3fd"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261209.48206497909.1.gdc8592e03f2d-windows-x86_64-nightly.zip",
        "size": 91258641,
        "sha256": "ea2d82a477c3f127cbb55d735e59032a79ef84f5a4526b8390bdc577ca4de899"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16714,
        "sha256": "92209ee72acef3ce03368dad22679010561fc6ba287351b18b8873c79a6b0bec"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "da844f2cfd34bad3a570e4bbcb370da23decc52076f22bc8f77bd31ee6021317"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462",
    "version": "0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462",
    "publishedAt": "2026-12-08T03:21:26Z",
    "reconciledAt": "2026-12-09T15:15:03.914Z",
    "assets": [
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.AppImage",
        "size": 113424904,
        "sha256": "85f0928b4186cc8f7cde1d839fe61fb4701d8fbc1e24b18dd876debbb2bc162a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8e1f2ec058c8bd6e9bbcfd12f7d7e75357721aadf3a7ef22e74ce27332ec869d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.AppImage.zsync",
        "size": 194182,
        "sha256": "d59ad950c0c1f9435abe656eb7ef3537aa840e5be35a762c7e8007b321a681b9"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4fe87775bc6f3d5cb6236bdff6145688693e1c8de3eae11c90643bc150a6aa30"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.deb",
        "size": 124962676,
        "sha256": "2ec6809d748e6ba91d8d4788d75ecb84d625b1e390a7a12f4318883401fd3a1d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b218a90cbec3e3b0e3bad2fbf0bed1b451d607ad984b00dc5a51db8e763ab7cf"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.flatpak",
        "size": 47617512,
        "sha256": "8efd3b0ce53d1c3015bf568b3d5b85935f69ce04d178ebd64c975b9b31807125"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "24aa280f87674bc95c983b7694f4deff8791e28fb042150dfdfe391e60994a2c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9218152b2281aa8fcaccb6bc267ff55da5aab046223a1bc95664eec83acae24b"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "44c576b249b81b9a567a174fbc9f07df753b11f57c32d24d21d75da275018caa"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.pkg.tar.zst",
        "size": 91599237,
        "sha256": "7a1a647cb0bab2ac85faa231e222db9ab60192605fe5afa0e89c87c63b03ec7c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9643795358563ef1ab662de7d10fe7dc16039b2b462e72ec1269817eb184e8b7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.rpm",
        "size": 124031303,
        "sha256": "1c59214535ea6198eb18dbf2c82e79e77b2d6659bd695bf94cc3f13f7be01c49"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "efe60166daaf4663f0bc7fd0d9e625767c4515e70ae1b234cff4e7484a0892f6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64-nightly.tar.gz",
        "size": 78100362,
        "sha256": "b255dd855f15760bda9ed0156183b7af025a8e9c4b9a8820b94df877dfce3eb8"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5bb5a2d94596963cd2a29de7776fc344bf9b32a680bf9ee2e3ec67d7af81266d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.AppImage",
        "size": 118856184,
        "sha256": "8e3fb117a2887c209c0af0ab0f4b0d09b253d9f83622b1df71144f25ff3a3659"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6b422ed414d272619625c3987ef8df50a649b92df3b09a864d03f321f8de2d18"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.AppImage.zsync",
        "size": 203462,
        "sha256": "cd206a9cb6694d9c2ccb9e19b3b2aa3fff332d24670a2ddc4473462293f076c6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "80f747185d690985f119ad088c980e42a7a7c3540b720547db5af2ac5d53c276"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.deb",
        "size": 129358332,
        "sha256": "746675b7958a845596b7b196bc2d5cda0026428ee52b67ca604ca6113b95f881"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "960e0be6671ec8717ccad2d2381fcebd047feebdba7d21a94ee4c16288637f89"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.flatpak",
        "size": 51649376,
        "sha256": "a65a0e848a4eb492f82f9572578c4bc137bbdcd18f5ac98bf82cd620d9a15f30"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3c36b97ff21bb4ad0759be5df4f06800c9f9621c7677a52cab72c377fc33e662"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "0e8dced600f7c90bf45c242966ac35c7fed5cf7d00e85d28ff416460296ada78"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "377aef988419166d48d2d1b68abb5967bd8b0279e695b2c20d7005d4646edafc"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.pkg.tar.zst",
        "size": 95627361,
        "sha256": "e02fa60d3cbdd118d945cf46f44aef293fb42e8d078d1bf531bff226ddd8fcaa"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2bf516d07e05f6a2a346105ed780c20c2a987dfe2ef233d0c1e1417ca1d1a5aa"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.rpm",
        "size": 128681075,
        "sha256": "78b617e82b4d63b2a94a02a09f400e7d68caa6b4b3cfc79ac91ca2924c5c4773"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1008735b3e62ba1ff68b3ad32650d40cd97833452877ff3f9838d1cb4332d95e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-macos-aarch64-nightly.zip",
        "size": 71537876,
        "sha256": "58365ea18768782e16dbcb32d4ac149a1c9382961f277aecc1c8dd37a36b0d64"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462-windows-x86_64-nightly.zip",
        "size": 72801858,
        "sha256": "7ec6cc43199857a1cb97db381e9f9daac9bce7a2b4a9891bbab42633ea0fc3ac"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12390,
        "sha256": "f2a01f77f473e682f4d2cc23c78d1ba87a8ede82b5b7cca8c32eb03a092fb1b2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "b739fed41ffe84dd7996de700505fa102c592d37428ca4a45586cd22a1302329"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "version": "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf",
    "publishedAt": "2026-11-30T06:52:33Z",
    "reconciledAt": "2026-12-09T15:15:04.873Z",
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
    "tag": "v0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50",
    "version": "0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50",
    "publishedAt": "2026-12-06T05:14:49Z",
    "reconciledAt": "2026-12-09T15:15:05.560Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.AppImage",
        "size": 71055880,
        "sha256": "a4a75540f8e1f34ff52777c0dc69077ff733581cd229472190a00a3564707749"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8b2be452b8a9d88edf10245c8a09f305b0ff77bb9d9084bbc61aba68d9e9d322"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.AppImage.zsync",
        "size": 243217,
        "sha256": "c3cc206bc54b4c86204c692391d2d462aa3b1c53bd34167cdc8e6bff20a8a5bd"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c186cb9e9e025ce5e184b1b9cd7e2006a54fb99f346e1252e082acd0b69b7238"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.deb",
        "size": 75006050,
        "sha256": "cfeed7707ece454e6620a5de99a4a9a96250b28455545bcafd8b0a1b05453f3c"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7d0af5ab0c3336caefa977c8a4eedb89c2cafe9153313bf080972d13dc83d998"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.flatpak",
        "size": 60143592,
        "sha256": "36fa94f7c6fe474b0a43fcd12f4dda716deaf0b3d47280f01aa011f9ecb7f786"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1302005d16fd1f4313e52f10854b63876747767f9563fac5f281a98823d5f031"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "fd64e6c56f1bf2145a069ec5a61d7f12e7611f5da929c1bf439d74ce99f12fcf"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "894f1c6a805fa2a74a28ce360618da09619db44233c2f68d045274e73075994a"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.pkg.tar.zst",
        "size": 63610249,
        "sha256": "7d3402ab0f97771a849b1b44804d9c68000973f7c5bda8f937b7b34d8f0ae1d4"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "91e56eb7657506484b77e9b2157d70289b3818a09d61020121b4b67012ded415"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.rpm",
        "size": 74595033,
        "sha256": "fdbeab0bc1a2030675282ffb88c4b96781a9ad49a14987369f2972eb29eba746"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "271dfe97cabcb8c935da4f300911b419c3e77826761c9f7f1a1f844c2b5c1401"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64-nightly.tar.gz",
        "size": 48635540,
        "sha256": "1622d3d44aec0868df17ec5ac70b64903a67701390ab1f018d24963459d4e063"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3b77dd263e150f773d1f54f0b0c3537bb69ad526e0a2535233f503af88191f19"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.AppImage",
        "size": 73603576,
        "sha256": "8ca555d31f141413fd14f8cccedef1bb786ee0b26f7bff9a392718ff6cb34959"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "026d647b5a2c49cec7386ad222c6e2187483e241f07a575ee9a2359e2ae7efe5"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.AppImage.zsync",
        "size": 251923,
        "sha256": "8ba84c424dd26e6ac283314589c35cf7c09436dfc62d262fb1543736eb5fe7eb"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "30f532fe90f80011a74417527864429ec1935274bf3d7be35c3e2198d489e4f8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.deb",
        "size": 76881326,
        "sha256": "b413efe26bb4b530c1a3a7b5c843d27f1e0e93b9664f30a10be30efc909fbb5a"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c248e3921214c5dd2484ab4cc62f95629399feb52c84f1e06f8bf571508457ff"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.flatpak",
        "size": 63113608,
        "sha256": "369c47f0ce858b263d4527d6a68737fa62a048a080cc57f0af55e4acf9e99b05"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "71d735e250edd07595abacccdfb81fc32e7657444954c2cfa2524b80c376f1fc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ddd5d74ff31f76acd64a649f1d5ed00c8bede08395a0308c89a574945f7af4f1"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "4e803cde48c4bcc02b8df61c9344bc245da63c038ba931bd4c42cdbce014441f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.pkg.tar.zst",
        "size": 65204108,
        "sha256": "27a0a23277c756170c971b1d5cf72f56d55240551b32b8acd15dd548168ab3fc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "55e576b7da0744870e60d9b8760e5747d33bf909aa3178c0c580c4c4ec9c6a18"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.rpm",
        "size": 76601063,
        "sha256": "bb0b902b8c963d65c5148041a3051caaef887039012a1de533849ec1006100c7"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7ae6d15158c98d1f8134e0f010e81d5b349758030e011b158490d14b2689c4a4"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-macos-aarch64-nightly.zip",
        "size": 44658960,
        "sha256": "1563a079a9e1f2a89a1975d59befa26cf8ee6b333e4279a999d540a0d9347855"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50-windows-x86_64-nightly.zip",
        "size": 46080301,
        "sha256": "2735d7b2a74e90073421cdbd89d0954f939baf6d1942e907a9c326722c46e41e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "b355d7eb3b4e4f7aa79a056a62780de4d81e54851773c5da378a6763ba7b315e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "ffe4b2f8417f35e78a9d59880f23730817e9004fdb09f6da05faaa8c7b8ec29c"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567",
    "version": "0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567",
    "publishedAt": "2026-12-09T08:56:21Z",
    "reconciledAt": "2026-12-09T15:15:07.255Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "4d261337b398165ae1221bb78d60e0f2e8b67122113f210e011b70bbbbee07be"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "7c56c846aafda5d918ebc75f5f78149d2f1713c08fe782b432e9fa8e8274b0b1"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-aarch64.pkg",
        "size": 84514838,
        "sha256": "83dfc46c0e3bb6e6c699ec68bcf85c177bbff8232a557a4bed042cdfad28b8b4"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "68886408143e2ef9f52b01ffb82ae702f3990528fd9642ff3cc7f3718f93f00c"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-aarch64.tar.gz",
        "size": 119539691,
        "sha256": "f1b8d41a47515bf7eb5be53747401221d7e30cadb07744ae8e317a911c2dc216"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1c11cdb8b0d90eb5dc6dc6c1d8d0380fb083041c3b22f340ba5ff78bd0272b64"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-x86_64.pkg",
        "size": 84939634,
        "sha256": "177cc83a0577b6619366b109955d7f273f964e5ba0267228201b357e3c5cc70f"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "03996c9345776d735dec9b000076d960921e93a23cbced37bd2f63e15c69a484"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-x86_64.tar.gz",
        "size": 122438226,
        "sha256": "df5374b1ffff362abd8930d1018a53b9e31b8f093ace92e30c081642569e0841"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "28f7c1eea2a629b13a5967b6560a5db2ab79ae37bae4f34ab44e62485004467d"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.AppImage",
        "size": 155138568,
        "sha256": "676ff06c5a1c3eb7ae96045d299f898bfad87163082437c6b5f348089fa848e4"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4700a7e241c1db011da523a7fd4da164b470c5b49639800b21d59ff6f1d1cedc"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.AppImage.zsync",
        "size": 265472,
        "sha256": "01607c74a0a28c0f985d218464c9b239e29b3db0b3b9ca0e1140e4b61f6e54db"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "59bd5d296bc0252cb34aab41d04e8984acfbc62996d643ecef156e6e258f7820"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.deb",
        "size": 171872330,
        "sha256": "1cd669e8353c8e715b2223cc48f5338ad17954592ff30546712104ebfda9bb9f"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "82d2fc79061b089cee82e45cba201641331b23ba859998e4fe4d09023f108e43"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.flatpak",
        "size": 105384880,
        "sha256": "213f05b63ef7c2cb1d55f1d547b577a2524161af35d9ddf854a1f03dab0146a2"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "658fe7ca32e03c9b1df3f96d1562e36ee40fe88d3e073b9cf583366158417b6c"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "cb238aed0d41935ea5432fa545979219467568169604bf3b1ea774be95536e43"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "02174f6bddd4dd05edae33c1bc61847b5737b9f1ab91274857fb3f0e4b978371"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.pkg.tar.zst",
        "size": 117098495,
        "sha256": "98a215c167a36c95cbe6e8e48b63fe900bec98afa075e08befabde8ca3055f14"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dd2640ba3c399497016cc5cd072dc2041dac2c2833906cd07931ecd61581958c"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.rpm",
        "size": 170596746,
        "sha256": "980c446489301b2a8f7b0f0857ea108e9ef7604a413e8903dcee7629b7c5feb2"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "551a612a8a7a6dc9e563f875b7ee232095a694508cbe498756aa9a4100b71658"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64-nightly.tar.gz",
        "size": 122128555,
        "sha256": "6a88126e231b52a8c29e5f70f4c6e5eefa98cfca18be3c503ed20cf7676c01e8"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fba35b09c69506381849458535bffe0bb38c25251c98814355585d5a9c609964"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.AppImage",
        "size": 160967160,
        "sha256": "5104aa03e2c54763ffc7b0faf5a8f72a234cff3e0afa7923a90c808b1664576e"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c5da38f6720fabc3aa023fe876badc421cca16490741a41e53a8d4473ed7ddf6"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.AppImage.zsync",
        "size": 275431,
        "sha256": "17c2219d561021178f0530041c324be3d1708ed11dda9bee832f51b5129e3e37"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f4853db259631b30c910b0e81ba42637bd1c728e6429d9b936013a8b6eb6ec17"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.deb",
        "size": 176200504,
        "sha256": "2cdfde8dbc9229946f925fbe0b407d6c3cdd8e6141e4b0f6c5ceb341ee76ca4d"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "510c89ed3792c3328969c1783837942375bf6dcebdb312ef404824232270865a"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.flatpak",
        "size": 112187168,
        "sha256": "8f033b511c1377f7515d97125e1fab51f3744c879edd2a6d0847b860f34fdbef"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "419d463e16ababb42cb53d48f59e6af0d914373d3f332aa07d828744dae798a8"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f7abd40caae782c1625dc73c2fe416f240a467406829165ff798ac87d4161f8b"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "7aa4c79e91234a90866aa78eddf1b74e8fc05321689c852a26e7c19f47bd0796"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.pkg.tar.zst",
        "size": 120783137,
        "sha256": "345f3a86ed6c826b0f610ffb35bed0fb3a553223239ecff0de2be828de73dc44"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2530fa79907242dee1472f07f85996db34672c2d5c0188f5846b870d93155b07"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.rpm",
        "size": 175198526,
        "sha256": "8ba7a1763cc0a5493d8818012dc01c055c8898c99565ffdb18b00b9442159150"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f425e00e283b1c050006b74fe9d6e7cd2548fbc359b46a8920e29bbaedd3a5a8"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-macos-aarch64-nightly.zip",
        "size": 112817585,
        "sha256": "f5978009dbc9a82a706c3ac15a82be5edd65c928ddb19d9c024f228becf8e90c"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261209.48248825662.1.g87fd45ab8567-windows-x86_64-nightly.zip",
        "size": 109917420,
        "sha256": "715f8fee981e1be5a7aba525ea7a059db40289380591af992d4734721b059b51"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261209.48237271919.1.g7e661a9df954",
    "version": "0.21.0-nightly.20261209.48237271919.1.g7e661a9df954",
    "publishedAt": "2026-12-09T06:28:03Z",
    "reconciledAt": "2026-12-09T15:15:08.531Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "e399cd6812dd812c3b0e0c56ce295bda6ba22663de3622eb6f64db8373e9175d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "13d674d84bd941782c1fd8e3acb8d48354e63e5ad5b639fed5240ba2f275c53f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-aarch64.pkg",
        "size": 20463940,
        "sha256": "99ec8850ea7994ac7865f17aee46c18b8f505b4dd3fae0030cbef2a506a84e47"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5b796a7a10be3c8ebf12ffb26559305d416c0b5ffe3260368c8c3454b3bd840d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-aarch64.tar.gz",
        "size": 28028142,
        "sha256": "5dacbd94595aa9378f78ed82775df11d6daec86acdcbb453e146622e29c4b082"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "22a5cfe9c710867eb1ab33531d932d5cc120bea36b6cbe11fd737dcd209a7672"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-x86_64.pkg",
        "size": 21203077,
        "sha256": "84109b08bd175f7a77a807ce86ecd6da5c67c7e76051ac16f1741815e072a20e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e83176a071cb4f6980cec0419db9f981ff63bc84a756c41ee79ca101d10c146c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-x86_64.tar.gz",
        "size": 29005232,
        "sha256": "90c94c13f04fa7a27280598395f068ccc53c80ab59858065b58acca1388a7abf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "2211e26def8f1d7cd7802ea74d6001398d23dc8d1e9b1609817d137be5ce94b3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.AppImage",
        "size": 27744776,
        "sha256": "0582ad89eb2332c77e252ee1554841a55ac208ad0d564226af1621bdccc65bcb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bb89c39df7fda9bf14722ced90ab09530ea7fd660980b200463e8215f3588ab7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.AppImage.zsync",
        "size": 95177,
        "sha256": "8a7c26bf2bfb07724f3bb9f2502539372fb9271509c2410678064f11a77cbdab"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7f2d07921fba41acd3ab709d84b49be3da20555c3b47f3aebc0f3398cc9d1d4d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.deb",
        "size": 30906372,
        "sha256": "91ea0e9884ad775548e64037d2fff4a119de94e5c07d26bfebafd24f80883cd5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d433b982d2637056b66173d0966ef48f13f17d55699527b027705918d7452c63"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.flatpak",
        "size": 18477256,
        "sha256": "9ab30e75ef3f9f6d482b509d0126a9dc6511b237993ec019a70a7fa75ae55a13"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2eea8f937af0a7f6ec7d57de0dd0e46f1bbefcadc121bdd994a928192456068a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5dbd1d83c6f2aa969612310e453f495bb1ed2ebc19a136c614400b1a102d7446"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "ac1aa413e70f647890e61f7a9b650dc9da85d05acdcf1742126845b55976db10"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.pkg.tar.zst",
        "size": 20311210,
        "sha256": "a5b002e56213b6716afb0a62e9b54455d374e523720b30022af3d0cb62b84aaa"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "536f6a789c0635fe2ed5aba8d3a53d55b84d95ae37f0c9b9b457ebec2137e4f6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.rpm",
        "size": 30595511,
        "sha256": "e8a897f23a178e5a344a6e27a6e9215d01df07efa0dd0f172884aa562e51ac6f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9f67a4ea8e5e7c683a43b8b93c42b8fb5f3f7e9b5d311b813206e7966a39c71f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64-nightly.tar.gz",
        "size": 29274164,
        "sha256": "fdeffff6a1560d1afd15e874fae8651f77890324332715e99a38d592db7e26fc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2d83e9deaedb58c955dce15ed16dede1d7ef11ffbef3d2bbe57852b9252b357b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.AppImage",
        "size": 29780472,
        "sha256": "07df879ea35319bd672fcca76451f529238d13ccf5c88a225924812be3bfbf07"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "90d1fbcf7b9b55aa97a98f4591fe0224e14ddd5592bb74f27ff32864be756830"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.AppImage.zsync",
        "size": 102133,
        "sha256": "484f2d63ab0d89e316cce664981090fdc66d885762c51e93d74e200500f70907"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "aba34b8a58b9a0dd11af607a11129ddb3d32f538412bb81e70c909303c5ed599"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.deb",
        "size": 32505566,
        "sha256": "1af2308baef24de74e055cbfa3df1dee60d88c90b236211fe4fdd3f31a52747f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6ddaa7f75abd62c0b3b40378ca8edcb38b5c91df1d7b53d3370bfa9a94d6853a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.flatpak",
        "size": 20941144,
        "sha256": "ad55af8aa0a2aac385d5d9ec96ab96844f07e9086b2bdc667662451faaf5b804"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9c1a14f19de11dc36ad2f5ea6ad067ae9e4a1fdd47d86fed9b0662e07463e091"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7cdd079bec0acfe8cd75c8a1d41fd1076e668c987ad32e823ad4e5ed879dfb26"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "b566ef16e70c3022f4c5e2b94d67e0656b94e87ac8e13c23f40ad659ec0c91e5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.pkg.tar.zst",
        "size": 20881412,
        "sha256": "ddba60282f38ae901cb299c67ead27eb8f4d53866f6ffd33ad689f1d909aa1da"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "47fe176063d88f390f8053234b989078474605dea31fdc691916d4207f476cd6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.rpm",
        "size": 32287037,
        "sha256": "09135dc09476c4b11952a57c989e1fb7ad2f953b121240bcf44113c0827022f4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f048be091898a327b3e8636aa3efc8ab5e12e01a782ce87acfd4ca4c72b3dc57"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-macos-aarch64-nightly.zip",
        "size": 23858671,
        "sha256": "5857ed5950023dc68e9f5cb449ef629c7f3f0f05957ca27da9150824738a2b4f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261209.48237271919.1.g7e661a9df954-windows-x86_64-nightly.zip",
        "size": 23516949,
        "sha256": "69a5ea8784ea2f0f9f6c1a6bdecb28892763abf1d0b6693b65d6be4d8c74bb94"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac",
    "version": "0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac",
    "publishedAt": "2026-12-09T02:30:07Z",
    "reconciledAt": "2026-12-09T15:15:09.584Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-aarch64.pkg",
        "size": 65528253,
        "sha256": "2271f4432e5cad7e59378708834ec82c1455acaf547d1c34391f5d1205481106"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a3a9d84222a4d521487b5bf592ad76cb8091cd75a7b081b1488a3b524d796436"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-aarch64.tar.gz",
        "size": 91848273,
        "sha256": "25c90d372a9be82a8c6ed8689d1c9fb4b8e32cea3df57121224435c9ef9e9d90"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9f9d076b0a9420b6c2af437e6ab63b971bf9074c05be23cefd0068d5bd54ca20"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-x86_64.pkg",
        "size": 67062416,
        "sha256": "741bfb3a870e39360c2ec76d1ade4e245f3df909da582948399909d53edf4f3d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "15182a05fd778bc948b611583471d44ea5ea51dd3827715849f177f43b08bfb1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-x86_64.tar.gz",
        "size": 95475946,
        "sha256": "c0e19830e1477037e7a672bfd01ce4badea5042145565020021187ef4a4ab608"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4f956753f048a672e88f7710994270be1b9f51fcd8db5ec1aa3a5aba9b24ff60"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.AppImage",
        "size": 122747400,
        "sha256": "2bc28ddf05e1595278db24083e4ace573bb7e78088ba907fb1a4d8d7fbeb0f46"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0b15f5fdfb20699f373977396d4a427c9d0a7672deb51daca6d2abfcbb345eda"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.AppImage.zsync",
        "size": 210116,
        "sha256": "cf794bcc8fbfe9af617ab552dd6d11762e0131c4ea8dbe2cf2ff960d1cf1cd8f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d4f847e3a2720ce884c47595a57921aa697e7917f392388307411d8c3d52def"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.deb",
        "size": 134908012,
        "sha256": "f1866a225335caebb8f7562a5c73a3a428dc3aa3b9796a529c3df13095988cb3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4f0859035b6d417f81f86ac19c1ee8e4ec089da7182d072c3098ff621e44e465"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.flatpak",
        "size": 85080128,
        "sha256": "ab5464c8af5e3132d956c3bdda0b4f308556682a344735b91cfb4abd107b3d1d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "58637bff2e20fd54c63d8d433ae4659f654297856200762200f4c74508c3e016"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7532e1b4e8083f12689d9ad061735801b5f02797ecdb78d4b1738d863ae388bf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "04a57557eddff22660f25bcf896fc905c9e05ba4d11d8e5af3f0f4a64cdd81be"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.pkg.tar.zst",
        "size": 94192304,
        "sha256": "9efa0eaa997c30dfd57b6963a4a1a96113b8690bec0ab3bc16582c29578617e0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1003c2b744216fc0af3f9fe22f4a272e0166d606034059c8843d210620659748"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.rpm",
        "size": 134127055,
        "sha256": "b4f2be1f40ba4c80f0f5878756379e6c68c4658b209844253b859f242857470b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9a7fee0c8b5f5285c8ef9c5397d25f538dadef8b7a3a84949fe87cabaea3cec7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64-nightly.tar.gz",
        "size": 94926655,
        "sha256": "14d8f73c93f453dcc23c72ded16ca211f95f239e1a7b9a46addc0149ee47d2d2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "461d5e0cc5d8e559a13edcd49bf051bcb7293ae06d26c4bd6f22f4aa1f022819"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.AppImage",
        "size": 127285752,
        "sha256": "71111b5f12abf774268f7af8c000b07d2ec94e4f3bcc5042f2afe6ba9beb11be"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5e3dc135e20e248a222e9cc81ae511a2dec0c38f5455e2f978c4e483df020bc8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.AppImage.zsync",
        "size": 217870,
        "sha256": "49f52ca0a70ee0b1bf577e2325cb3d2229a6ae15792782cc64af55b50b656312"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8f09e21fc002cfa5d507ca9cf5604e832f360fee34b27e50220a53e315d64f85"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.deb",
        "size": 139284830,
        "sha256": "0a18f61757de6043cacd1a05876ffa7bb84abe7269856fce5a2a12947a8ac839"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fdd5d01d21534bf48cb4d90f711bab5fc91b20c9b43349c22d530ce768c27b3e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.flatpak",
        "size": 90011080,
        "sha256": "e5095f4636b99aa69749c873e9221fd57022c3c30e38a15af252dd2d326376a4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "755b128bc46d98ce515ff6cf1f95862edc11728b92f01db69b6072a1afa3f541"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "911bf359276319ef052d62167024d3b1fa213924741edac9ab2473b06b6d0d61"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "1c0e6125b90eca4c78eab09512d4ccbe9168e3c6fe75c767b6c7bfc8e45dea21"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.pkg.tar.zst",
        "size": 96984525,
        "sha256": "16dfa22e13b7e16e41414784e24bfcfc1c6f80e646cf481aaaacf691fd11ec28"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "602fee92eda6895f09c7ead437c5b2e5500d5a8ee0f0761c0494548cf3c3c33f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.rpm",
        "size": 138662156,
        "sha256": "d39fd8018fa1a3b325036bb5fc0ded959d0ae9eb7b055f49e391e999a82d7a95"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a25dd2f7e58ad356a3ebb14304a969c03c658560d1b7c0d6b799b72092253d3d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-macos-aarch64-nightly.zip",
        "size": 86009358,
        "sha256": "6b255611822fb95422545460e016b38e8a550a06481daba12b17450b265e11ab"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261209.48201523880.1.gaa4421c11cac-windows-x86_64-nightly.zip",
        "size": 85852467,
        "sha256": "4c99b460559e212a54a3bd9f0d5667a256015ab6b51b140a808fecedfc5e25d1"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "3eaa486df20e6b2dc9822673a03bb1d5e60ed09c7a7f07d6e6554675cf7beb6d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "3c7b38e84d4dbb226f830af7d332844289c1401d30226065a4ff0319457ba8bc"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261209.48198970437.1.g6619368abd30",
    "version": "0.21.0-nightly.20261209.48198970437.1.g6619368abd30",
    "publishedAt": "2026-12-09T01:59:48Z",
    "reconciledAt": "2026-12-09T15:15:11.283Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-aarch64.pkg",
        "size": 42631749,
        "sha256": "2b6720fc3d465ce319d1dfd01bd773b0add67bd8044c9851051bd89f0362fe84"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5ac92f434bbf310b7d7586ed2d199911bdf2c22507cff128bf92a8a9bc4e4ea0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-aarch64.tar.gz",
        "size": 56664683,
        "sha256": "b6b793ac4c50ba76492224c08b29eacd293a13fac6c64127651e0033a8fa3ecc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "d8078d726081b5b877444df0722ea632cc5d2889d15f15f41fb1127091125645"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-x86_64.pkg",
        "size": 47474184,
        "sha256": "8889a38b5a312a2dfdd0a4ee544dffb7167f6a2daf453761e96ae5dba3d866c5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "451b7ee73b4d0b5a4933cc4d7f740e654448b7373a4f01e7868d2f40eea27028"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-x86_64.tar.gz",
        "size": 63316870,
        "sha256": "ef2888b4e9b2e107982d31f17fa352a470159a8609006d3065086e22d505fa50"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "659412b40b09177cf65a1b246f875a8b8312150844565f849e89fd3aca1b3533"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.AppImage",
        "size": 85928456,
        "sha256": "6dcbb7a8a645142e42926a5e3c289fc8b3bb841a8379224c688087b1eaebd039"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5a23ee4393cd40eeaacc22bee60c12c88b6f6ed2e3de96e8d753eadbf0d46a9a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.AppImage.zsync",
        "size": 294043,
        "sha256": "fe5f461440066f01359c5bd944758b3be64130e948bb54857bc899b082a2fd00"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8326a23f7554d50fc068eecc97293fefbeb7d03a70d2bbcce836f41b1282c5ae"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.deb",
        "size": 94508290,
        "sha256": "f514a26fea34f5266793040e0e0a4e733663ed7cd22395290c21ed16084cd40c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3977127700d96eef7184ef8d554b42fee671b0c558aa27deea0d32ee039ffc87"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.flatpak",
        "size": 61538224,
        "sha256": "af919e96f767f55fd963cd400d8dd1051f65f64f4576c1e394fdb3effb6a89e5"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "034e06a7d7a982aa7df22c44436a438d25907a575b896f62fa93b699b18c4980"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9111eb617df47c30bb68e12c43f8b476ae78e571b90e3c2603bf358f51234a75"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "f139c58539c8a9039dda0e268ff37dff586d429f6fb6e12feded5eed65961d2e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.pkg.tar.zst",
        "size": 68450569,
        "sha256": "3c2a51cfee484e9f3bd10b732f25997b6074c4ce956027699ffff4cd78ebb86d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2ce65d62051917830d3669b65715ff960a95388aa68f967f15ffc58271578614"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.rpm",
        "size": 93713496,
        "sha256": "032c70f5354e698b94b5cf4f0f37fd1ac0de2be39cfe7e527390393a891df9e7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "62d872cabe31dd53fd760e91d766e383c71f2fca39d01704fceb0ab81c70832d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64-nightly.tar.gz",
        "size": 63415578,
        "sha256": "db8500de34033e8855fb954f162db017d24710d71518efe2db2b64a7fc7a819d"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "05c90799b2177481655d9ae6b04d98b86af9b3ad3a5b415c49a76c4c4615c66b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.AppImage",
        "size": 89958904,
        "sha256": "dbb9e0999d17aea141d3a5bd7cc811bd456fdb4d3f94c5b6c1ae4d95e3f2181a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "06e7ed7f06088487eed8ef9776d9221f625b6c826255f222a0c55ef01e678ce7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.AppImage.zsync",
        "size": 307817,
        "sha256": "ff1dfc5b13c0af2da2c761fdcec690006219590bc54847d21cf24ae6f8d26765"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0ff160e92bf9e5005bfcd00e2c6b3d4293d996b1c0947cdc920a7362ea097414"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.deb",
        "size": 97617838,
        "sha256": "9fbf6a41ce55b9cac33d09f46fbacf23f8545c4aea5d968c7f959ace19d09608"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "61502d150be0c50a144cb2cd27173a3c42df8518a03fbd9a7f783276f60a4b9e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.flatpak",
        "size": 66724128,
        "sha256": "1242885a20746fbef65e10b306c8a7c9640cbd03dec6b402cadeb827cd4af341"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "b05773c085808617ccbef214d995ee07eb8b68245f4f7703985a5c261b6d3b4c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "4a3013477a2bd725352181239ee55addd9150f95151eb2676f0c257ad4087194"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "d46069e93add18098a0aa1fa6031be6e2f998a34cea9218e8b51ffd15ea92bdc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.pkg.tar.zst",
        "size": 71496752,
        "sha256": "4c9c47c82a49e26d44d6f4b53114b519ea33a5de1b96a48f34527ff67afbe0dd"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4ef08f1343f9c780a7bec1cf85dd27d71d4d4d40ca029bf379a8711005df06ea"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.rpm",
        "size": 97002965,
        "sha256": "682ad117bc954b998c9acf04e68335033d2c67b1b0ea8094bb498bc9c2dd013f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3ff4b7a5a4c389b21fd1b15e4a644c033fecf64aa06f74132a8571238c586b22"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-macos-aarch64-nightly.zip",
        "size": 56809117,
        "sha256": "9ad1b5051e7d3e8f3b511a388d83b59c65831dbb046dfd4457fb37f09fe09695"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261209.48198970437.1.g6619368abd30-windows-x86_64-nightly.zip",
        "size": 56711327,
        "sha256": "06e4d93c5adc0abeba4783178651f0ddadfccca35f535db1d5d5c11dd2589a8d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "fae1ac589c62cb075cf8f98a1be976ada9755544b7dffc20163aba9478b428ad"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "99dc3cb18cd68cb5a4dd9b0d9120918d144afeb64a738b69c88f76a32d82795c"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261209.48222462125.1.geef35f26a652",
    "version": "0.20.0-nightly.20261209.48222462125.1.geef35f26a652",
    "publishedAt": "2026-12-09T04:45:20Z",
    "reconciledAt": "2026-12-09T15:15:12.957Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-aarch64.pkg",
        "size": 42789770,
        "sha256": "1ea69fbf3b9983350935d42f6c8f815efde5ade91e643fd8baddf7bd7e852e38"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "4ced9c4bc691434e5d4165703de64109f310afd143be0cd1e5473641914d9900"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-aarch64.tar.gz",
        "size": 57423337,
        "sha256": "f6e5b29943a7c326a4107e19726fa142c8c269a39767a44f0ec7a704bf0c100b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a75652cf5267409a0cdcb7ea3eee7ca08b026a79f54337008f8ed0e8cd2742d4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-x86_64.pkg",
        "size": 43783427,
        "sha256": "39d4fbdc33b244f94b549eb39c76d73d8aba848633ee4711f187dbb2c4ff06bb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "8c2b340c746e997996525b02e19c11ec56e1b2b0ab49186650a9edf34414adfb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-x86_64.tar.gz",
        "size": 58494634,
        "sha256": "1389874996ed8ee48d64e2e2dbc9b1d80a31b9ee79ca001da074b6733fe963d3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9ca98d67aa3410f483059149e1b39798e326f94659106e5a2e1e7aa607a3bb9b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.AppImage",
        "size": 59734536,
        "sha256": "1098c072c769c827b036c82355eb9da9293beb8ce6fdc7bfaddba04422538ff5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "fff3d48f1db65b30e91d8c6cb0923740f0de368f8ea4f6a2ce3568a3e0c84e8e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.AppImage.zsync",
        "size": 204515,
        "sha256": "59b3ccebb229e18d08aa83cff4382595e847bdf59f5d4f5dc390a1c3395744e1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f65afd3604f86b691f04cd19f5391e90a5dd45ac20b7e98a78e0baba93b87768"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.deb",
        "size": 65491546,
        "sha256": "2a9586e5d2c8abb5f1a0c344494389a5aa1f564e45e62c729018c68b1eb268ee"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c8766f8ebc1dd609037649c97e542d287b1c9aa60217ef34f74e3fe0600f059f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.flatpak",
        "size": 42879688,
        "sha256": "16073041ee0259d4ffa846e00241b3e8c1b9d9b91b799a8f633270256a21aa03"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f1c7cf3bd7d0647391405104cb0b8ba61d9755f46685846658ba16d50b945189"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "3decbac1844cc6a8139fd916487fe7cfc98691ed83d4ac7950daaad0bd8d9baa"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "8c3d863f20f47720512448cce0f565922ffa3a6656ea29f7f6bb9f3bd105c28c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.pkg.tar.zst",
        "size": 46027434,
        "sha256": "bb49e847c635a0cdc6664918a09368e5a3c2b8737c9bc0063b63cddcfdb3930d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5ec3a36cc95b71552c5d995c9de2a2dfca2990b3d647a900b6f845cf7b3f167a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.rpm",
        "size": 64969567,
        "sha256": "11af19d115d43ac1cf2448e1f462a76d370fde9716b783149138b743b94da4cf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "18a706161f80114a0a396ffda83962ffadc37ede81d475accdf4300ee29bdf4b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64-nightly.tar.gz",
        "size": 58604931,
        "sha256": "ad0a3ec8eb2cb71a42171bc922c9c5b4d9c0f62ff4e06c0b2611290600e9b531"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d5c177a3666ce7a408f08e0795aabf8b85f463c60b4c7d62d77f668d893e3b87"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.AppImage",
        "size": 62278136,
        "sha256": "00ca7712864c3ed66eaf7fa217cbc0d0e662f6a88d610ed306ca893d3cce7e88"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "919700aaf4555273f84373f33d9ea433b4237544eb706a41058defafde4f9bba"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.AppImage.zsync",
        "size": 213207,
        "sha256": "c56cc19d0d2357d91aaca3cec6d5c6dd9e9185c0dd1a6bf27e6312fa0b122628"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "719488206e622a4ad825187b4202da28fa0d74a0bedff1df8a460389561bdb50"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.deb",
        "size": 67386418,
        "sha256": "42aa87d2a4d188ccf1dd40a0caeec61ed671f4732012caacdf32be96b7691ef4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "cede1811baeecfdc82a055cc3d8db6e04623728d2d79a43ba8a0452e5ba826eb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.flatpak",
        "size": 46475608,
        "sha256": "c151192a92739c7cf0539e1d12e8afad23e924e7bac592cc33757c05ba55d4a7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "03c79fc04a5564c6b2f8e6f2347df287cf3b042250f62be207046ea8eba6590a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "53158739ae7941f44f5d6b4509510088f4694820f28c8d7993817c1e77a7ffed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "9cb354b6b4ac8f402dfef4dd6657cd0dfd4ee0fdf3db843e02e8b6dfe9dc451d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.pkg.tar.zst",
        "size": 48005957,
        "sha256": "45896bb6112f71db48b629ec29baa2d32b8796586fff9e7fba57d17cdd1a2a3c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fe97f72bf09671793271386e9ac851284994243c28de1542bc071b6864d644e7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.rpm",
        "size": 66992080,
        "sha256": "fa25193a9fd5f4812b0c55b7a4d605fada3f44aa426ae31b87e66a308258841d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2885e6f7a3ce81eaf36bd3fb3acf9480be23db6371af5f41b85c54856b6185b1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-macos-aarch64-nightly.zip",
        "size": 53618989,
        "sha256": "b84c8c44c1c27fb343d60643df3bead57df22ec2f7c2b1a5637a9e9fb37a4b84"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261209.48222462125.1.geef35f26a652-windows-x86_64-nightly.zip",
        "size": 53388040,
        "sha256": "db6044ad4a15be0bdcf690ef409411844521a5755d66d7fc790734574db1c596"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "eea467930975bd25dff4bc76336540ac44ea5323ea7bd3e24c0d55c7fb07a0fd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "15d6e8957c3a8abc86abf592ad36f540f250f450c6f452f8e66a349f21370352"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5",
    "version": "0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5",
    "publishedAt": "2026-12-08T08:08:24Z",
    "reconciledAt": "2026-12-09T15:15:13.802Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.AppImage",
        "size": 66697736,
        "sha256": "cd40c8f3aa25410662d96a997a29655377349e4adce56720500fdedb0c4525be"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cb9da3f5d8c4c749ef0fd5ae87c02021a88f9f913f4d84c1680162e46eb9cbb1"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.AppImage.zsync",
        "size": 228323,
        "sha256": "6a5dbd345dab9f5a9526f7e27a6047e2605526995bea5dd4972c31b2c618ca07"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "db0499904dd0e0ebdb6adb8a888795126aa2cdbf55d74feaad6899a5b6534db7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.deb",
        "size": 72430362,
        "sha256": "23e9704ff18d83890a92d984f1eb4f402e7682cf149cb95abe091b818e2c4b1c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "082eb711020f5bac922f9abab3ff687190b0a9610a54166576034180f0ac5e8e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.flatpak",
        "size": 49926072,
        "sha256": "b1537d4c9d20bc92dd0215fce8eebf3a3b5bdfad912e706f39cdea156c2b6b0c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "fdf17e87410fe7c04e7a7e41748fef4bde2c4e6c5950dbb1b6aa3ea68aeca01f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9bc1d3b37f74b6bd6fec6f16b8787a5e1fd3a0a10a54191f1a68877bfa26c415"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "371d9fb4dfc3a199f9591614803e70fa8ab761f6c2e18542e9c820ed56482cc2"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.pkg.tar.zst",
        "size": 55299982,
        "sha256": "0a360a0a1214e87fa3ea22dbe440d3f9842652167159b60eae17c9b4570839e5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2b28afea1129c885792d1e6c15d3e0c99a563e4f4e3216161343775161f7ce45"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.rpm",
        "size": 71726491,
        "sha256": "b497b253eeac27f4f82d64285dbddb286340e67ca05e37553747f8b5dc0217d6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b0d1f4909a121eeffc24d110a29996c2507bfe4d67234cf23eb976b28c080402"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64-nightly.tar.gz",
        "size": 58691067,
        "sha256": "7c817dbc23e2652234ede929f0f5afa691d8301e3d8ce2b26d4d7faca0bda57f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "34dc94c5c6f24597be01ab4f02479ba96851c2019d8938aa50b893b0fc129f86"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.AppImage",
        "size": 69990904,
        "sha256": "ac52834205d079200c7c5f648182dc2b7afde3cd6181808e120defef3dca32f3"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3458632a8f7fe639adbbe0bbef37696f4749d625e2afa9376d2717205e596d3e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.AppImage.zsync",
        "size": 239577,
        "sha256": "03c56856780aeb9b15cfe4dd16bc2b7343931689dac16b831a6d1e241c8e34e2"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fba995d85b3902177ec705acd91dbc6e88ed8d77991b492a3097851638e787d1"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.deb",
        "size": 75068432,
        "sha256": "9ad41c4d12835a9dc655635b0976a47fe902e5613e75fd8748a2f458174f4906"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6ec1d262fe0e2d458ae5193012f02b0f52dd00d1f57a022473431634362bfb89"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.flatpak",
        "size": 53769688,
        "sha256": "a66fe958197b4c9861acf2ac8143270ddd9f0919abd3c1d48309272873ac2ed7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9be8aaec870d10663541173c1d797d3d9e719091e0786887e11e988c40544040"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ebe531aec4ac0a3e28e8263dca9a8eb271dfa4d80f8b967dfa4d5c9071d3a68a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "e028d217eaa6c05822d1b77e0c534631d0f55ee768d83e5bbc695127c88c3b37"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.pkg.tar.zst",
        "size": 57862933,
        "sha256": "11074d731814895c91a56e4b3386eed12b3f048d697a8ec99d35a69fe7984221"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7eeb71f1ece9b584ac69fc40aae7cad72a588e7263ebf76c60c811bb1dd50815"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.rpm",
        "size": 74575616,
        "sha256": "2bbe51f8031b8527f69a76cb49458f2752ceb7d366bfa7ee924ad4fc43738d5e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d79001ad667cd28a79285f07ffbfb1fe151fa8b8fa451b11338684df7f7070f0"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-macos-aarch64-nightly.zip",
        "size": 54180010,
        "sha256": "78746d14cfd2ea431c547d3353ec3f478c3b1b76d61d73d9d229e30163760596"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.48011635621.1.g4872ec9a6cc5-windows-x86_64-nightly.zip",
        "size": 55700589,
        "sha256": "4aa4987f6a9cd46e53ce09801cea854da9fcab069fea2c3d765d664fcd0e0492"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "0fba3ed3166609677b325441c59eaf732bbb147cbcc884c96c02473982a935a3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "22f0f676ca86c00da2d72142689b0d4bfba2864aff1d2908d177cc16a4f6326b"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522",
    "version": "0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522",
    "publishedAt": "2026-12-08T15:50:57Z",
    "reconciledAt": "2026-12-09T15:15:14.315Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12668,
        "sha256": "fa6a8bfdee0e3d028b43ee0444f36ee450ebdfc5e3b02dd21d305850f4b95d73"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "d0535044dd3f4020432dba0930b3b4e5cdce59e5371c3215258204d45f92525d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.AppImage",
        "size": 135096840,
        "sha256": "259d9323f225ff9663f9757e99bbfcbd1cc29b19e59e511196a0af14a68b0959"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1deee1d7e3d6593bb50fae84cbaa63f49478ea0836e7bd1700ad2f2d03301758"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.AppImage.zsync",
        "size": 231225,
        "sha256": "e3db48079235fda3a70b937e79150834ee6db19384747ad5be39c241b9114cbe"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c55e2655ed9b7351d7b5072f64f5d8d272a2bb92e3641bde46ef2b58c6061561"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.deb",
        "size": 148386936,
        "sha256": "2b86f738d999bbc7f0d114f23c69a4f9807e42ab11b2bbdbf37e16b88eb80833"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5eb0710db48188c077feb770b2b91606afd938dbb120e16b874c030a070bb6ba"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.flatpak",
        "size": 96677896,
        "sha256": "0c34425fef5b0d108476c1055fc17c203b2e416b18b85d7639336c77b8c5fd9f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0d5e522fafd93ce3feb45b446b301764cfb06638144e445d2222aaeac94752ff"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "98189ca773b4740476cb43d5ce497a1f6689e752be7931ffa57927481ffa626b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "c6b214be010e233bb9d19380f02d8046ed5596936dca6c27923d95cb26439dc4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.pkg.tar.zst",
        "size": 108420281,
        "sha256": "95120e25c44b98fc154ebfb33697105700df5a4fe63b610d3668a560d72f6e31"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7920cb7fb0402ad0c449bce2eb89cbb860a8b745387eb0a9337c7e5918b5f0bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.rpm",
        "size": 147146382,
        "sha256": "b33e3bad4970fa59fc21e6f8030ab2b71dede0ccb9c1903f98855c662b029b33"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3b6f5368381735c09eb1af3af67e923b7c4fca70941c240c5239bf0027fb4a9a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64-nightly.tar.gz",
        "size": 92224224,
        "sha256": "bf2809210ce17b697c9a5a7a9fdee4e71b9d4eb73323211b953e5ad21d2c54de"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3a62af7ab49fe3900454becc3cc6a8c5bd0d704be8a39084b373083dd4b857f5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.AppImage",
        "size": 141642232,
        "sha256": "ff0ab28db470fc459d397461a8f322864091df9891202067a2aba0147b79adbe"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "cb714782b1cc0ec830aca07d84fccb9746dec5ee8b88a848f088413ab9b3b27a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.AppImage.zsync",
        "size": 242409,
        "sha256": "d4c3c2027ef04f852f0cd2149e9604ab287bea399a3eff0b11f9c1172cc49b53"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6986f4b0db146eed560f8d0d204058d7f7b6812b31fe355d8a5691ea577ca73b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.deb",
        "size": 153725454,
        "sha256": "bc6254c1a5b0d9ff19a0a5589fdd9f984c655d95985fd6484fce5f3de7f08aee"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e604116d8f0d18e2fa47419fee290d28519a4a2e696669919f7918abb5cb2c32"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.flatpak",
        "size": 104325872,
        "sha256": "84ce1f157aec4aee42a8d7e86ce6b587240dc352fd2589cde1ba5a7c3369fb7f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c90555b4e818f409e4f389e1c08666451e64fbbe2c214e3a5836558ad8741ef4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e1ea52e7321dee05267f3109910f2baae57b5bd6401265229a86d0f01b264688"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "447faf73caa9b763aefad02c7b02ab2a682128358aa3ca085e8389c63063d1aa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.pkg.tar.zst",
        "size": 113130761,
        "sha256": "c3772313f53a7cce9b98a4fa4e5a201bec1727295c1d500761587cff2453b44d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4f44d6c696ce253725fba901ca5cd4da0f30af02bf88d13808a5f62633c7f597"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.rpm",
        "size": 152751408,
        "sha256": "591d36b5ab305d2dc1428167befbc24db83974b3c7c74f40bfe628beb00436b2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7aa2860239993ff659398403c62111eef78af4da979456b14c48b49ed8f788f6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-macos-aarch64-nightly.zip",
        "size": 84116877,
        "sha256": "c7185182d7d32ff3c06783a502f1c7650c1bb23edb75edd25ac91b6c8532da65"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261208.48086536717.1.gc72b91bb4522-windows-x86_64-nightly.zip",
        "size": 84786771,
        "sha256": "da56e441b289825c4a46760ef40542982e99003bff239d60ce20f87046730d3a"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e",
    "version": "0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e",
    "publishedAt": "2026-12-09T02:01:35Z",
    "reconciledAt": "2026-12-09T15:15:14.748Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-aarch64.pkg",
        "size": 28508152,
        "sha256": "7dbff2b77db5db0a741738dd5d794ca4406635c1ea265663e85c991c64b2f41d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "21e4f027a53eee534fc83568596e20b21a68fc343a30b7a1bbf16bab93a3291e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-aarch64.tar.gz",
        "size": 35004289,
        "sha256": "0c6848358a9cdc1b8af5c1e07a7720419fd7a37abdacfc0cd11f837a31e49e34"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "7aea9bbe9d5bdeb0ec3243f68556a96e3430af1a088737089b53ea4cd2b6f249"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-x86_64.pkg",
        "size": 28988111,
        "sha256": "c1b3853f1a991e37676520636ad816eb3c119ca634e247444d877536fc062db2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "21ec0fedc17bb4e167486211fb900a0f9c8a4095334e57e79681fa228b56213a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-x86_64.tar.gz",
        "size": 35642390,
        "sha256": "09ddb6a30487c1b8019c6f7492d2db1a30e1d481e636fae0e362814cb83b85c9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "65e2a71c16f6d7e27dce510d4a6e4bbf533481e84a5f8f33c16e422d76ead41e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.AppImage",
        "size": 34683400,
        "sha256": "12772e520d03035bf594bb71922873d58f7ae3e94cb2a6d193a865443b47f9f0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9843e6b6447f12dba7bb44b194202950cb89fc1c8935786de6de7e6d2fd0ae2f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.AppImage.zsync",
        "size": 118889,
        "sha256": "8b3b24699cb4cf63350848089ff0381d465ea6c60c88e6429dc4ad2e4bb646d3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c18babae9cb29d2570d5abecf94e64b1c36a3040971b02d5e35aed356d65a8dd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.deb",
        "size": 36780488,
        "sha256": "ed1a60941e8b6b150b67d6df771515af7477fe070e9a66abecd336edae577f2c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "89607e3a3c50a3563a5d064b55a64fb37c0000da10585cb5b84dfa1f449c15aa"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.flatpak",
        "size": 26409768,
        "sha256": "0aeacdcbf5a0ec3fad408a9bc9d22258b80f207f796e8639397932e0e837289f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "27afbab11ba6d1f0ca62c74a5c30aa7e01e76968b1d0f4fbdba96f3519512490"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "db12b953758a3fbfdec104a4ee43a1fe7c31346073719bac7ae53b09164dac11"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "f45c3f647c9a09840154d5a226d47b60f82b8af4a33c8a91bdb2cad6341f1bba"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.pkg.tar.zst",
        "size": 29498590,
        "sha256": "eb5947eaa214cdf198bfe4a756196d7bb614f7ef740c91b9f3e404552834c4cb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ee3207831aee0fa76b3d26be033b49b3ebae428dbee8022cf061ed3d1187e9bf"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.rpm",
        "size": 36485308,
        "sha256": "97a11f59211ff6a7308e4eadc8fb2eb14ab368f1e6eb4c53b49a8c9f0bfe7c26"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7c1c50b114a7658b63b7365db7148897253487a21ed9ea86beb8d15b1ceb21bc"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64-nightly.tar.gz",
        "size": 34178930,
        "sha256": "a9a617af1a25e3cb72e0ee316fc02e55156e61cfe4fc3de809f3db7f4e075497"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "467314fcc367146dd7d95d8fc3089928c4258a44b7b59fb4ae1ba82d95758801"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.AppImage",
        "size": 35965432,
        "sha256": "e1aec86ee8652ca2a5988a51830fdf0c83b34a28013309d242c7d585dcb7b31e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a59a8a356ab875e1313d763284469e1212af663da275b3b9d8b672d67bcaea3c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.AppImage.zsync",
        "size": 123269,
        "sha256": "db63361c3825649cae746b8ad1fceab20553c50d7eb4c38d132caf19b021d267"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "717270c68b31c466809a09c652abca4467567b9b224781bc29fd1fffa4e588a2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.deb",
        "size": 37807220,
        "sha256": "b4428c2e7b1490d8a95fa9690840dc2b933c8cfb74e3c14fff944ea5c16e1441"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "cbc8aee0eb437abdcfcb19617fba7e8e70a2e108528df849ce5ba15a7a1c1c10"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.flatpak",
        "size": 28009256,
        "sha256": "69537493aaaab35cc3cf540f4649b1767c91d0931aab4ca247d1d26cb06259fd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6021aaea3b6bdea3695d01025ee35e56c8bc6da47146f043d2cf377c1855d85b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b5b611be88b538489706420aa3e5eff44bff18876511455f251e943ea954c4cd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "427b4d71f2a9eb352a39c3d2162314287bd484a2bcd8599285fc8802550f98e4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.pkg.tar.zst",
        "size": 28319022,
        "sha256": "69abc4c1672b9eb7584db773dc69039bbf6a073c5a7820d6fc538c176f36eb4e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1552d061beda69430ffd0cd07218055973e8d2450f3670d8e679e71423363845"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.rpm",
        "size": 37574875,
        "sha256": "6a31824df2de4ef8a73d280d781d95ab63542d9924123b9708c6549ae2a9c04f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e8d46d75118a301b2c0c3171740a18c438d204411f983c1cc3e24e52732a0b3d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-macos-aarch64-nightly.zip",
        "size": 31713585,
        "sha256": "f7be8fdb639794258da8f6bdf1354182384ee87a0009e624046b0cf37de8868f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261208.48169711394.1.g4a3c27f5e44e-windows-x86_64-nightly.zip",
        "size": 31824573,
        "sha256": "4ec4be7baa686903498b65ad1f12b17ce18ae728d9f54288031801e30f8b16fc"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "17e7af70093083ae341352f1c75e0087b3fdff885145517f9d709a1be03ad829"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "2dc1cf33c0d246f089759bbfedeca43b7b5b03ac3140910d02aa6d38384ab9c5"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.59.0", version: "0.59.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.58.2-nightly.20261208.198.1", version: "0.58.2-nightly.20261208.198.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
