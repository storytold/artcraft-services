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
  photocraft: craftRelease("0.24.3"),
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
  wordcraft: craftRelease("0.20.2"),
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
  Record<CraftAppSlug | "artcraft-launcher" | "artcraft" | "stencilcraft" | "loopcraft", CraftNightlyRelease>
> = {
  photocraft: { tag: "v0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce", version: "0.23.1-nightly.20261204.47427194430.1.g56bc4d6d67ce", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.1-nightly.20261201.46594001454.1.g84335645dabd", version: "0.25.1-nightly.20261201.46594001454.1.g84335645dabd", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.0-nightly.20261207.47740189828.1.gded130a71dad", version: "0.21.0-nightly.20261207.47740189828.1.gded130a71dad", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261206.47607120533.1.g79cb398991f1", version: "0.22.0-nightly.20261206.47607120533.1.g79cb398991f1", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b", version: "0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261208.47967463046.1.g661bb73e7492", version: "0.26.0-nightly.20261208.47967463046.1.g661bb73e7492", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00", version: "0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40", version: "0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462", version: "0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50", version: "0.4.1-nightly.20261206.47608733594.1.g9c3f1763ec50", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6", version: "0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443", version: "0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4", version: "0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261207.47724773395.1.g787864e05626", version: "0.21.0-nightly.20261207.47724773395.1.g787864e05626", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261208.47979636375.1.ga812c9427077", version: "0.20.0-nightly.20261208.47979636375.1.ga812c9427077", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b", version: "0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93", version: "0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-08T05:51:49.134Z",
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
    "reconciledAt": "2026-12-08T05:51:50.341Z",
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
    "tag": "v0.21.0-nightly.20261207.47740189828.1.gded130a71dad",
    "version": "0.21.0-nightly.20261207.47740189828.1.gded130a71dad",
    "publishedAt": "2026-12-07T03:55:15Z",
    "reconciledAt": "2026-12-08T05:51:51.562Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.AppImage",
        "size": 112720392,
        "sha256": "4534aa005f98a2a42dc20bbd9fdbe42e23d16c02ada86faa33aa6a681c214147"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9b3d3b59f0334d01a552ae5b66b57f2f3805b3ff8386076006d7b0a0d50dbd50"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.AppImage.zsync",
        "size": 192980,
        "sha256": "049b52a9c048731f36834c6890bd2bbf26fc5bed52d93177ba8f99183393253c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c023f418210259aca47550b904678759abdddb6e3461e65d40bb0422b53c6efe"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.deb",
        "size": 122480498,
        "sha256": "d7c51dda4ad015af206d426b3a07e2be08a43dbb3a70cd90946edfb31e5f567d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7b2a0cb605e263da74ef1570d100b105d7bb6ac8112c19383ab49583e4b012c7"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.flatpak",
        "size": 84363080,
        "sha256": "693df58a59cc214d6afadf51dd38bfcb8838b1f10f252694d3b96dfc02dd92e2"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ffb8b349613d9413b165f57ff56878f926c52a2835126126ce9bf631d50a155b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "cdddd040db05e57bab9c65766d6f7f0cdf943e20498b7ed363d07e315051422c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "e34666b77513fbd1a765497d019b58fcaa135b2620882ec39ed4f59cb68114a6"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.pkg.tar.zst",
        "size": 94091132,
        "sha256": "56f2444cbaf74fb0cba338fcab747a611d79f8b2eab90857f647d43f355d0142"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1f3b88ceda5e573c9afb8688cf07df73d5788c59f7e92854f0bf49376c1a1edc"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.rpm",
        "size": 121476277,
        "sha256": "84f282f74ec7738e4dde7e04bd12f6964ce9b5034ac328f2a6566903f1276825"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "73ee4df17e82bec800f0a865e463b67850c536e120e15daef451dbbe51227742"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64-nightly.tar.gz",
        "size": 73591692,
        "sha256": "063ea6af508507e2ebffa8fe922b7d987fbe310ac77f1203a78a510bc24b256a"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f2b576fdef608e2a7b57b8143dc4e3b7133231aed80723630c4bdc490fb095f8"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.AppImage",
        "size": 116812280,
        "sha256": "17f30708e3345594b7b7974bf891ef64f3e62c304af007a8d599f1da91727e0b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "878cb35a4212d91fa4047fe8ece065030acd5ef1d2b7d34a82166e718d8accf0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.AppImage.zsync",
        "size": 199971,
        "sha256": "65253fbd0693ed7ec0413629ecaca3052abfef975fee9f1525fdb1864a6bb105"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "659aa58ba8a7d4c227d04ed8d056609f0c93321f3d60b60d3620d71591bd899a"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.deb",
        "size": 125669820,
        "sha256": "d8f6b45887acbc9d352b7853e84db7e8101813cea58d599c487e2bc4e359dbaa"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b39ea4cd378acc45dfc9e1a69df44adb4507d04536be2512b0ffcc594088fad9"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.flatpak",
        "size": 89407048,
        "sha256": "af88050365c9f402f50351e5774d0f935520608019e6e5cdf4fccfc806afd182"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "aca949f89d5c7adb1818124c6f143f5ae91e33b8a5e26766872608f4cc2f7909"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "2c26ab2e5caac50040f52f2b1af53652e983eddd3dd8c1c237d17a094f79b49b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "46722a7697dad54366c4951c0b52625a1967d314a1e296f72c35751a2ffe98a2"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.pkg.tar.zst",
        "size": 96825652,
        "sha256": "48031c9efe4de959a7641dd059952f01acf87d52fd318e1d3a0611c7009cfe75"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e6d48fc78ab92e37f8728b0a15796bb7e90cc8ef25ff146bbb24286014aeb26c"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.rpm",
        "size": 124884639,
        "sha256": "5497445774a05673fdb040feefa7a8807a6a4f82f1bd7e2b2b885db12960cd15"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "60f6dc755a44618f3f126fd509422d9455d0eb2568c6a583a1234a233532f473"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-macos-aarch64-nightly.zip",
        "size": 67987773,
        "sha256": "887344a72654dcb380da2ddd15af92d5cfb69314114241214022f0411c98b2d6"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261207.47740189828.1.gded130a71dad-windows-x86_64-nightly.zip",
        "size": 70244513,
        "sha256": "1db6a47a8bcf3a0a9871eff7d740849f2994c16bb3747869029e19e586ea062c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "787dc154a19d4881d15682e96ee179fdc97bafa4503f542f7972214475cca516"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "9193a2a03b37b8a98439afafbe413e4032d7a115f81c4d5d215d5dd833ed0d8f"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261206.47607120533.1.g79cb398991f1",
    "version": "0.22.0-nightly.20261206.47607120533.1.g79cb398991f1",
    "publishedAt": "2026-12-06T05:15:40Z",
    "reconciledAt": "2026-12-08T05:51:52.595Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.AppImage",
        "size": 137636360,
        "sha256": "817a37494ae7cf6bb4b5aec01f375e05680fa12326c8dbf2c8361991ae489982"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "dbe50d7face4d5b588a0ff94fa9f4e99e1e307922db093e9bc3067273f7760e3"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.AppImage.zsync",
        "size": 235563,
        "sha256": "4e1fb5215ab3dad6417e94ab07aaf5802fcb599ca68bb56a51b6cea064aa4b9a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c42d3f08c79699225fb84c93dfc0e74074b35efb434fb829856f9b68a8586614"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.deb",
        "size": 150950870,
        "sha256": "bef071a94a600076efbfb56374ec6c0a26dd48122b8d5a43b05449ac22861d11"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fd4823591cfcf9c3dd44b93e740d97924af37ade61548e75dc7335e2b8f8da81"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.flatpak",
        "size": 100109736,
        "sha256": "127df8e9c97d01917db9fd2ed83bfffdfd40a7aca2a1185506ee80cb4a8d3334"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b1c3dea3ebb480bf3887f012c525b23e990f51345b2eee9ea0748137bfdc79bd"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "8c7fb2f58c71d1edba74d5888ccf0ee39a5dbb40086d4f90daceb774afa6da90"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "04682d349795fa165f234ca9d558612bf58cec4bd5a4154f4f540412f9874be9"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.pkg.tar.zst",
        "size": 111861829,
        "sha256": "8cc9e0fb16a2eabe39545397ceff24df7f1a6025d94233cc67a632ebadb56ddc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f3aa5ff43ff13f61caae2d73046cd40b9e60b06406a5cc894f040cd974311d82"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.rpm",
        "size": 149856095,
        "sha256": "64213095974656db38984e3e9500e367d6809a89216e661cb6a903c1bcecd330"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "be4d7a4dc2d4f3243d72455abbb149b7dfc4f94edabee7d32a1891fb2775bf3a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64-nightly.tar.gz",
        "size": 84467144,
        "sha256": "41872a952bf97d7b8aec39274e52e72b2ecceda6a489592327a6ec1eb4ef1e9b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c475844863da88a29baf403061e58e0b180e9388757d6db142bb73e055a701b8"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.AppImage",
        "size": 145644024,
        "sha256": "521504de7eb698ac78b6871a55dd05753f23cf759a56bc9c0b4ec8141af377c2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7610e7f9cd4a17dea4dd25aa593c66b382890106c5212dc518c4f3fd4fa4efff"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.AppImage.zsync",
        "size": 249246,
        "sha256": "143eb832338e107be73f7d4a001a4467693e15a14637111038a35ad49db70837"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4fe6ca94a1b971d7dc847c794ec16fdf4e28517da8fe99c2ded79218aead3778"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.deb",
        "size": 158038404,
        "sha256": "1d64ab0b96602b3539b541ffed5df8a6905575f6e6549619526652e180e63725"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "61ed7d54b92f481c0d9e11f9ac611d8a633992a1f45ee4dda9b56f89107186e0"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.flatpak",
        "size": 108094096,
        "sha256": "2460c8aee78d91d2efc81196291f5d71e60111bbe06be0667b1a8da6f13721e8"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a52ca0e7c25b7ec56d5da55681632ed56ce195eae0f8f99276ef23b23202d7b7"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e3c50a9b5195e9d1bb9501f0387d9c4d7dfbac38449687be52857f1bb09b5474"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "6e09ad85bfe76cb0b08041b85b2a93e3ddcd4ec30254d50dbcac6a6c0706b786"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.pkg.tar.zst",
        "size": 117259391,
        "sha256": "bb3e2d708daff109de16c50fc1d87dd03a4d2e76049f9fcaed0ad15fdbabe6fb"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dce68dfce0dea149e7cda0891d1976c8a924fe9485d3f3d41452f44f5c6e9ad2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.rpm",
        "size": 157158018,
        "sha256": "06501780ef7a5b0eec3e284bfc74fb053cdc41cd745ee39b1d3ef9ff21f81f2d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bc95aca6ae4c24823b360e019dedf40d3fd91e0ae66715edd5338d961ba89782"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-macos-aarch64-nightly.zip",
        "size": 78972965,
        "sha256": "cddbbf7f0817cded66f77211b96f629c677ada87c76118362604904dcf70e733"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261206.47607120533.1.g79cb398991f1-windows-x86_64-nightly.zip",
        "size": 77285377,
        "sha256": "c23ce9ca26289b8827ac59fb99051a86ff2505b3ae18ed506dd4652a703ece25"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12568,
        "sha256": "1d3a0d0b8a9f11c656005da8760a25c6544d2982d0ba11457eb575fd0f6feae5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "4539f866884a1c7b1f4b9adab044a63b75bf83d53460e5942c0b8a1ff6c5b21d"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b",
    "version": "0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b",
    "publishedAt": "2026-12-07T09:28:57Z",
    "reconciledAt": "2026-12-08T05:51:54.090Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12395,
        "sha256": "eaba7ae102f46d68268a46d64cd356723295a88ce525ee5247bcc0b26e752067"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.AppImage",
        "size": 146274824,
        "sha256": "4826598bbb01e6af133cd2200e44b71003abc52bfdc5161809451c73555bac72"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "2a14a79e52881e322460fdfa449dcd2bb8f52606eae13f642709abba84641310"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.AppImage.zsync",
        "size": 250322,
        "sha256": "dd9f7a7c9c671fef32979f3566a1394232f4554800cb46888d8b8332d7fbaa58"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0af4d0480cc31c20bc5558619af67df8cac4a7c5851672c5d4188424bc4bc588"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.deb",
        "size": 161371126,
        "sha256": "074c30fc0d36ba14273555a24881f663ac780f5f63ba535e3722837b62f81169"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b90d86bd360bd960b75735b1ffdec572b286fa658d89465ff7343b69e10eb929"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.flatpak",
        "size": 104794752,
        "sha256": "58e47682b75b1e1818ed66f5826dfa7d1cc32dc618dd97eaada8d74370cd12b4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "10a84481301ec5219347bebbb2243508715f78ee677211c27a453e56d1f9d9b2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9fa231bf5d655838a53fcea51ee8033873edc1272842eba9e53114362c989e47"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "3ef0e57cf6b61a9a42fdbb08edc9bbc01a814640fd2f54d4727db996066a4900"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.pkg.tar.zst",
        "size": 114585973,
        "sha256": "7e2c342562a5e1213b7c26a14fe067b75144214e3d17d082994c7aed26205f9e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b173df54c093683a6ea367ac850b431166cbe26dba96f5d7451556a87436b958"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.rpm",
        "size": 160116024,
        "sha256": "7dbf72439e6d22f4e337dc9d7238f1b6315cb81ba7b493d9e0c7535ff9b75deb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c3ba6ef0f910c0449361ba3b40c016927f717a3768f8612ce883024c647abe0e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64-nightly.tar.gz",
        "size": 104231125,
        "sha256": "580edae4bf4a936fa064309b69c72b1bfb82fbe770f915ac1e2a8f45eb6cad18"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f34d2375d2080abd78ca5d558fbc6636627aa7de0d36c8b6bf8bcdda8aea0435"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.AppImage",
        "size": 152807928,
        "sha256": "21b0ff1e00853ea99a52ae9e8c658c3cb0d2e89fc157b2e6a6caee895551086a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "134e0cf836cff257164f03c5453acbeb0f78ecf3b2bbaeee1cb065ca319e0207"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.AppImage.zsync",
        "size": 261485,
        "sha256": "6dab4d3c8bf77c129504543dd70f35b8b5091400d584f17188aa03fc90aa9274"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b467cefb53d41ebede9bc99fa0feb47231752c8c89c3b99aaedf1e8dfedd1573"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.deb",
        "size": 166151696,
        "sha256": "0267c9d0f2c4a70e59e1a50a367a5173173f0bd15cccc1d33fb32b3c05370745"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e437ebcf31852c2cc199e4f25ab1bf05459baa2f55aba59e9cf0755a46d1cf2f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.flatpak",
        "size": 112446704,
        "sha256": "13f37526062f2c6e6c12d51abe33d6faf990b5fca92690551b47c7d3c3ade0f8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9cb6d473d6b2fd409285328670333ba70a7c3ac01b9d952ad2073df8b7bee631"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "adccd6fb6806b2206fb9aa04b72a470a17cef28fa9e55e8502bda0e51d276c2b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "f6bdccc8c5ae4b54a060de61c8268199b6e5c7992a7b0b132d541cc18dcb2088"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.pkg.tar.zst",
        "size": 118650164,
        "sha256": "027122b3e5f867c55e4e5f0ce3e8c5a6a01c6e56bf05da085dfa4dc37453b893"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1e2604f240943592de83cd8a6069e674164c20090c3338105acedd9fd050c21d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.rpm",
        "size": 165249231,
        "sha256": "e5e07a5bdfbe5ac5e8b7d4504af303d1a75f95eece8ad017fa4e336dee864fa4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fe2432dfda9ca9d2eecc610aa1d68870490d9f3da4f489a09bfc3b24783bb63a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-macos-aarch64-nightly.zip",
        "size": 96179076,
        "sha256": "4d0c129a33bd84ebf42d711e545a7e518e39290ff623e6fb991ff62f766f0933"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261207.47777794927.1.g1c13cd68e97b-windows-x86_64-nightly.zip",
        "size": 99706173,
        "sha256": "e61e56c76eebd50acf559870deee6c7bb2ebe1db8cc71338d0c2e4819809b25a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "98b56ed53c8a38d3dffe0d1a95c38c194d7df976f5ff7681d1aac4138fc71406"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261208.47967463046.1.g661bb73e7492",
    "version": "0.26.0-nightly.20261208.47967463046.1.g661bb73e7492",
    "publishedAt": "2026-12-08T02:57:16Z",
    "reconciledAt": "2026-12-08T05:51:55.374Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.AppImage",
        "size": 89610760,
        "sha256": "850babf3a1506cbc28e0a0613b9506f4c7d72d2578085dd5c7b70b826a17e342"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "6ce04f6f271c1b4aa40e728f346d88b6d648301095e703afd3f19ea613fe191e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.AppImage.zsync",
        "size": 306635,
        "sha256": "401807af08c6fbea4f360c8858b77c15feb75eddef7eacdc863d11c518e0aa6e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "764184b0a8a33e781cc22441b937817b3044964390c0152e708804b2fe08f990"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.deb",
        "size": 102526754,
        "sha256": "2d6299fb5387135a59f8e442d7bb81269872c4e299b9199a3ddb4069b333deab"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2bab10a797854d89139c74e634c16e66beefb2c85296896cb6930bd42eab12a1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.flatpak",
        "size": 58792040,
        "sha256": "bccfc74270f8c63a55c8f15958349bdc0208ffa1fde1965dab38eaa041ab9a06"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0ef6ed70b23dba01241d0099a98ddf581ccf13b792a72ad6280dce33fc500af6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "fbeb9448a85a986f325f837d663214f1a6632266b0526da254acd83dbc608dca"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "0f7bc83e4274e34456f3a3a29f5f2ed392d66853ae126665d486ac133eecac1f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.pkg.tar.zst",
        "size": 68373449,
        "sha256": "c91127fde786b5a5ed3217b66e53bbe9f48a24215f500f9cfec9669055b9fb21"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9d4b4c967845cb2307b036ca7096fc13703a6171ee2562f7c9f64731186af265"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.rpm",
        "size": 101420216,
        "sha256": "5afcb94de4fb44d73a796d1c7af6323d995ef8f0247baada381dc400a6f410de"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "115e44d4b6f2525fae9914b919d13cb867663343af6d39d5fe721347d330f6cf"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64-nightly.tar.gz",
        "size": 57283500,
        "sha256": "92da48437c04069a1937a4b5b6a10c15b656ccf1cadc27b4211eb5d5cbdf1229"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ae6450c4204ee97dd47ca43a18f50d7997ba45c49aca56ee0a84bb0b17af47c5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.AppImage",
        "size": 96414200,
        "sha256": "f947c8e834ea57d7ec94341f798cf14d44eddea9f5c431d0826c4a4f741614da"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "44ecafe973dd69f185903305cc662616a538a5bf5314954efc7b3ed4e10bae73"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.AppImage.zsync",
        "size": 329887,
        "sha256": "c13f87d7a58093c1ed48a27a39c7725294221c6435efdee72c825846c4967a72"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2677de41522bb3d94de10b5de8ec7c54eb9c298fbe6c78f1f4bac4bd8d9993b5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.deb",
        "size": 107607740,
        "sha256": "588eb84677a1bbdb31fd1fdbd5934eca3f5480c2e8b9113cccd1563eda3e862f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0c01257f43bbcf27cc1574da181081cb2837fc67fa5e1507527edf18e5d89dac"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.flatpak",
        "size": 67116664,
        "sha256": "ae1090b8338ecb97ee5897c713f63d18a2c02140164c1b5752808e1f448347f5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c52e3ecc90c9e8b133ab975f63bb9099fdd19fba1359896238cb08ebb107ccf2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e67b9e7f2afe88079bc7d2cc5efda621fddce7da4bc0d78f8bae2052752b437e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "f152e0d308929d152a7a01a24d9d74b8fd87da3de52da10723153ccd7dc5be49"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.pkg.tar.zst",
        "size": 72940809,
        "sha256": "d654128947151dc2dce11e0743df20ddd1aac5411ff18692d5d64746d26b0403"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e0f169531aebe73f70ccd5e81147637d2a44e7cc16230d2183a267e92d9c7c11"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.rpm",
        "size": 106857663,
        "sha256": "9e41a95048ef8a1fbf9c3387cfca9e001e86b4dfc9850ff0897b1ea378bea5fd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "396fc8f1cfd7da0c2ef7c23510109d87dbe84c06fb56026965f96246e10a47f2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-macos-aarch64-nightly.zip",
        "size": 49883180,
        "sha256": "cbb319482fadecff65101db72ff34721f8bef25822e5bef8ceb4012c98bef10c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261208.47967463046.1.g661bb73e7492-windows-x86_64-nightly.zip",
        "size": 53270287,
        "sha256": "a25b46ca913993f792f0d603e93186434dcfc6adfdfeafd0e37046ec3661820a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12649,
        "sha256": "a83599af197808da19506392930a51ecf6ef0825935dda4d450f3d92d1e1a782"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "a767bb446fa73d42fdf7093433eb044196da8032e2ab1d486e846b1effe47b3a"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00",
    "version": "0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00",
    "publishedAt": "2026-12-08T00:55:58Z",
    "reconciledAt": "2026-12-08T05:51:55.980Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.AppImage",
        "size": 34155016,
        "sha256": "ff88d4bf9bf343a26ddbcb9c74b420ef1f2f234514b200046af31d114df76262"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "dbcc3795095a381b9ae33057dab61ab265d52948d48ddc063c3890c6fd9f2892"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.AppImage.zsync",
        "size": 117081,
        "sha256": "3900bcc5edd37457d7ad2ae4534861f7ad9d7415eac9193077b80966e9f69100"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "dd883cd99487a1688c2e0b62bc3800285a9b7882f694fac3873773742d5a251e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.deb",
        "size": 37683406,
        "sha256": "66c7ad97041556c9217d62f9d64b3585483cba181b9d15f77bd2568ff9d8069e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6c38fada1dcd7d5a07c7adabed9e9f05c542b67f694d59028bd2d9e3683b9a19"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.flatpak",
        "size": 24518248,
        "sha256": "1b2f5763924c347d4d0fc773444249dd7a45698852f85793cc31793ed7f6f349"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cd4ad47e30594ce3c5e1daed2d13ab5be5e6d6e9f855b6a8f2de1fae1eea5b43"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "91e7564d92e82e80750b394569c32f42b4c7b2ac3c72ff7b9ee0dcf9c00c6ceb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "a6339c748e35575a7d3f29fd04c81414632bf283bef08dab1dbe62de8d6d0696"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.pkg.tar.zst",
        "size": 25302740,
        "sha256": "7d8b554659e0d75b04c4dbfd8c3d7e6b77d92a2a62ac1c4f6bf1866e9055df71"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "15c55ba693b7700680c12414c491ad88fe406421341578533dfe03b514488ae1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.rpm",
        "size": 37276155,
        "sha256": "a4e77ba4522140f2488006057d3a9a1a8db922d15cd89cfa1285f5b34b71b621"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e8e94f1eee73ecdda16f0020ad34f3c8babfdb0339440eee559835c95c2384f6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64-nightly.tar.gz",
        "size": 25146440,
        "sha256": "4dc195d8ca3091f60f01c690b3d12b5400d6ef40fc6b06f1cca0a954975b2dfa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e81cd305f3604051afd1ab6bc1bcc17cccb2ed4796b9a9423b5423f07299c753"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.AppImage",
        "size": 36403704,
        "sha256": "9abc69c5700e7b46454903228e5ee94359323fc5822854cefe04845d180e73c0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ade4b5ee9380dd0d63dfcb33292933507004bd1b37c06360b3f5577e1b6d52fd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.AppImage.zsync",
        "size": 124765,
        "sha256": "1a1ae45151903fc1b6c2dc0ec6ba67247ce906551557d2a6b742da73370039f3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "859cd8fec6b56b07dd5002c668edb57b4f4ba68a707fff14d1bf580f22f059c2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.deb",
        "size": 39303916,
        "sha256": "cf3eb38e4260f0531a6b95f9246fb0c88c4cad85f10abb23510aa8e8a5b7ac3d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "93538b1572f169d97470bdb66c49e5e0af9ab860af63a1483a0ab587f6650eb8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.flatpak",
        "size": 27473672,
        "sha256": "dc7b85ad4c6e8f0acd7be325d1872c5686cbb6189abae0eb5c2db6954ff1b66a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2e43e242777c18158b001b96863366f7640d413d1e05c6e8473ce7e37f60e861"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "dca2c7dae8c2f1ad0d8e85676f767e94b37d86c4e456f6c97b7e3ec6ccae8320"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "a27631d61b991e621e9f918d5e60544c5e768364076a403f88d325183d929088"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.pkg.tar.zst",
        "size": 29221537,
        "sha256": "82ff17044ffb00b664e92bc177987d44a38c7b0e979f947df5d6beca3bef84a6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a5496532402655a9dbcf6219938deaa43bda7bd194b12b141da7fc5aa910354c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.rpm",
        "size": 39037018,
        "sha256": "f0d2bd6f5309fef3a1c84183b2a18f1d385e945a7517b707d8d1b64ead29d75b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "47e440d3508493d91511158e1cc1785f87a33ee21021e7d196e22b66e5dc4283"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-macos-aarch64-nightly.zip",
        "size": 23076842,
        "sha256": "3fc7014537057c7a639288aa9e1fe5c9df5e814f5bd782c05d04aef038770c2f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261208.47952535658.1.gdda7d283ac00-windows-x86_64-nightly.zip",
        "size": 24395398,
        "sha256": "b7a4528af31c3dac8162aac98498f472b4244e14dda423da9a9450f832cd4ed4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12311,
        "sha256": "64e2b5d8ef704be67bd149ca18a89244acd584ac772ec219973bb3dd683dea80"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4943,
        "sha256": "7f3703700a425311643b42731d2644c8126c24f4b26acce468f6e95deaa677d9"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40",
    "version": "0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40",
    "publishedAt": "2026-12-08T02:34:41Z",
    "reconciledAt": "2026-12-08T05:51:57.236Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.AppImage",
        "size": 139610632,
        "sha256": "6ed604c5a14ecf090fe8c932b160d16fb87bfc496b80bcdfc3d52cbf520e43d7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "509210beedc3c17a982c4241cb79dec9e143f9dc2f4daea0bf4d8c92b2de7f45"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.AppImage.zsync",
        "size": 238939,
        "sha256": "28efad5027ca33cac669fdb9bc00323c288d402a4fc0861185cff97af74321f9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "263a972e2bbe5c954a782b69ef38a85e7e20b7678a734d0f199cff8356b8cd6e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.deb",
        "size": 153065450,
        "sha256": "1b05dc9a8de74e742b1a55a8e3ccee434775cb58ce1ac3cc71111fffe434973f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3675b6204754d63666c3e9fd192155b8cfcb37e46471aab65f8b4963f9300eeb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.flatpak",
        "size": 97949472,
        "sha256": "85d2f43c83160808c6fc4bf8baf102f608eb706fd1c3505172c13ffc79ab6828"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4cb633a1c59b30661694c609b8319836687765e424e01e7adf7405e3a44d842c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "d4555d3eba986179bfe522d1f57d9ce746a8e626d34ca11df5379ee480afd48d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "14e14671c2427b16932733900400654a1e2b45b07364259394823e0ab7895bad"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.pkg.tar.zst",
        "size": 108832007,
        "sha256": "902276d2a09479940272eafb59755e386f87cd872b48d35e0e645cf0abfb40d7"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fb7f8caebfde40cef57c0540161746429dc8706b4cc54fdcff7490c857e1d1ad"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.rpm",
        "size": 151990036,
        "sha256": "1172ffe3f6f2248dab457d464a67c5e50499e474319aaaafcff739be9d1eb060"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a03b38dcf91ebf46f05cddd3d04cf8663beee4c3ce275d85780fa093f11c4752"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64-nightly.tar.gz",
        "size": 99167601,
        "sha256": "4bb4ec710b568eface9bddb535c1984fa18305ec75d62f2925f5dd2bf7c93378"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "38e9496210df5bd16c08f5ede7291c80021162ba9c5e569164f8313d453c2b65"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.AppImage",
        "size": 145312248,
        "sha256": "bb391b489bc23c58097082ca5f59fa3840902840388aa15aa347ec7dd32df599"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a7ee68746fd10cb585c13794935ce14694bf935c21a17d0d337bafd85dd7ee9b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.AppImage.zsync",
        "size": 248681,
        "sha256": "5592f1a580a9c74b9d173d796e4c69aa771893cda2ecc6fcd887ad603c7e95c2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f72933a755029eb1d8f4b98704f96acdba149a6d9272142b69c42d3ff8aa8d38"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.deb",
        "size": 158029546,
        "sha256": "5c6c2c401b80138d548213f1e0d65794e6f88274c53e404f227d7aa0a96453fc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4b45b62b7db643ba81c85c23ad32698e4ce80db82749db7e3194ac1fa4561e37"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.flatpak",
        "size": 104779032,
        "sha256": "ccded7b68359e317cb7f705d30735018552fd511728927052461e2cf1914d35e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "93de5e640eb91c448c385305b237fe67ceb70a798eddacc8f236d1061af4315e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "7a4862726bc1cc85926ce31c284b8963222a18ed87d93b1d89550eedfd2559ee"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "6a6aa4c236d5e49918ed09f7267d1ebcbc71928e8ece7b1b3f9179735103fc6a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.pkg.tar.zst",
        "size": 112645791,
        "sha256": "e375be3e238754544a3742f78130662aa434ce8dd9bcc97c024fd58c0feb521e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5e4437266b97020fc20a210e2318a6dc0e77fdf2fd0344416ab579de7897b778"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.rpm",
        "size": 157129042,
        "sha256": "5833d1c1d61eed1ce85919b834147c2b834e92d4d6aa484661d4bc090d2632ce"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "5979d283f0b93c5947c068c27e8c41714ffb27538e4c4cc4050c219bd4ed51da"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-macos-aarch64-nightly.zip",
        "size": 92308806,
        "sha256": "df7fd77890f44a2dee7bf4482af582dc22e10e0598bfb3232e605dce510b1be9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261208.47964354764.1.g7c24d9ee3d40-windows-x86_64-nightly.zip",
        "size": 91102097,
        "sha256": "79eb126a880217d139283983f50bfa805f56bc33ec57027e9153c47ead7f9804"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12654,
        "sha256": "e8428fffb9f924a29876110b072b840b67a9682915d3c71fcc0c5eecfffd4716"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "c9de33bd326a0261df42886a96e8b07bc3ab969f2a49aee8b29ed2b80e31c7eb"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462",
    "version": "0.20.0-nightly.20261208.47972192695.1.ga4085b3bd462",
    "publishedAt": "2026-12-08T03:21:26Z",
    "reconciledAt": "2026-12-08T05:51:58.112Z",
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
    "reconciledAt": "2026-12-08T05:51:58.722Z",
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
    "reconciledAt": "2026-12-08T05:51:59.447Z",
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
    "tag": "v0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6",
    "version": "0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6",
    "publishedAt": "2026-12-07T08:15:36Z",
    "reconciledAt": "2026-12-08T05:52:00.665Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12484,
        "sha256": "1dda00eaf5f4cbdcd636d416d85b30e4b4cf567422412ba109610dfd9ce0b86f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "6cbda4e441718cb1e979a2f1125d83eeb71ff60eb38c6e78b8dcdb4a3c89416a"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.AppImage",
        "size": 152619528,
        "sha256": "f16d4b6c44fe08ce0e87407cf8c07c313c5758fb04068e57275a6e45df6b3143"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e15789bf7310542faf41ba88d36fa1321d0d70e34c03031c73e9f464f566325b"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.AppImage.zsync",
        "size": 261167,
        "sha256": "0360a7c44a1629311927c85a133a4ee5b5f7335d15bb06274d59d21683126120"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cee8a9f08dc63d5f3a431d8626b2857c3b27d026197920a8c1a9bdb3cff0e9aa"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.deb",
        "size": 168920550,
        "sha256": "e2c68b17958a312edf50ffc0604abc3af369427bad223ff701ff567a1c53d088"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2e6c2360ee6d02207c8c29029a3f159c260babdf26d46bea0326986ee8fff00d"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.flatpak",
        "size": 103713608,
        "sha256": "051f8b5d9fbbcb1946e704e932551135738a8e2cabc6602522df66362fc7f78f"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "24c126e946ebc2330389ed30774f587bfc2fef26e30fc410932f8d08c34e7fc5"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "49e53479fd866443ed714ce8b47dad234aaa4b4406b63108fa8a651e83a9608e"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "5525e3f56c6b1f03ff83abaee95a1ec1af5cd72c11e7cd31ce6657c587de7033"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.pkg.tar.zst",
        "size": 115517623,
        "sha256": "dcb43788bee5c09567059a585aa9e6232289d9567ff7c2f667dac9c699b7e998"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a3c05bbd4454e932b5fe68a31b6c7274e7212ff075bcc3186d9a357884403ae6"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.rpm",
        "size": 167652216,
        "sha256": "525bff6b43ec2131cbd7ef334e7899ab6bf57d94476fa9e195621c039c0966a1"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "74fce5c55d8963701c35c93f0721288f921619e54c21f0c4b4e5a8723455c194"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64-nightly.tar.gz",
        "size": 119794185,
        "sha256": "d4ebd33b0ac08c7c0aa8ceb276e9ea20b02ca96bb3438a07832685512199cec2"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "429bc5c6a9916528117c689503490326656a69dbc1671dfbc1cfdb1516d75f32"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.AppImage",
        "size": 158427640,
        "sha256": "29bce2a005d9e5cb55e8bcdc6a478449df433009308603214f82e79e030eac89"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9525591bc6e66bd411ca4a075ca83666cb0a8c3fce34b767132ade1c68b65083"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.AppImage.zsync",
        "size": 271091,
        "sha256": "553a5c7368f0dbc7af638ab9f36e404667bd8c172daec774a7c2070290b1662d"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3e4d8c2cc98b8f16d76a418f7c195df8cd21b6616332fdaf30d519fa17054271"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.deb",
        "size": 173187534,
        "sha256": "2d028aaf8f4a8073f2a5677beffa075711349f5561a8843e23460e76fdb577bf"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fda38df1a995d464ddc7c4d61e3a1d93696f5020b2f64c3a9e3dc4c0288d8caf"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.flatpak",
        "size": 111185264,
        "sha256": "4b642a2eed14a38202af172dc041a1136f50051b8d80c82e799e9464d8b18020"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f9573affec1bd60f33b2d969a912e6c070e3bb1aa2c237ca4ab41aff9f38d208"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ad131de16bf2fa291a883a30ea7acce2b858350564867f196478e0191d37dee0"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "a2f0929e2a42a8a60a2a6dc766ca00c3edd85660d6d9f80424c2a380a2447348"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.pkg.tar.zst",
        "size": 119256596,
        "sha256": "89469951d47955599e7839d782633d57f613c771d0dd338d9e598c27361a56ec"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "317cf7be95b7bbc13dac45fcd0fad8a1a4c88e998ba0925cc9c5cb52b7e8653a"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.rpm",
        "size": 172197351,
        "sha256": "9ab0cf2a8ae89d73c1ddcdea5c2a948929d08b0f60dbf6e9aebf1dbb17d624da"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "448edfa92c7e67c4e48493ab85ee18f4f7a971f6bf2bc45c6563194ac4edb9f6"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-macos-aarch64-nightly.zip",
        "size": 110597199,
        "sha256": "724b8511c1ddabdd3a2415219cf538545a0713d8cf9a6502f8b87024a38110e2"
      },
      {
        "name": "wordcraft-0.20.2-nightly.20261207.47768873778.1.g3abcdfe227f6-windows-x86_64-nightly.zip",
        "size": 107494833,
        "sha256": "c6cdd4db509a00e5f6fe912bf693e862dbcf4ebb1514b262d17868e8e26e520e"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443",
    "version": "0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443",
    "publishedAt": "2026-12-07T06:07:49Z",
    "reconciledAt": "2026-12-08T05:52:01.589Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12558,
        "sha256": "293cb2bb154e05b163ae3bccce7d131283c8d0bd9a2009ee8ee2fef717c4afb5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "5d6721eec06de49cdc9b34aa496b7c01eaba454ec32396fc2400bdc9605a5ed0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.AppImage",
        "size": 27748872,
        "sha256": "afe58013f018ea81f46408069cb12c6b72d8aaed3c4b3ca42136c4c8c5252882"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f02148910a1d451ea48615ce66d4bc8453082142ad651c6177b395663ea5f25c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.AppImage.zsync",
        "size": 95191,
        "sha256": "c91bb46198f1ab79e9e765c3d90d66be665cc2bff2e81eda8c8752843d5247e1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a972166b5e1ecc872dd044bde565a9339a0ccdc0c9922c29171dd80867551bc9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.deb",
        "size": 30901812,
        "sha256": "0d38fbb8ddab52384aa542588da57f1e9086a82e0b5a91784dc61806764c16cd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d939a23b59a2bee1be1f60ede17ee6a9041cd88c77323104050d871cde6c87cc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.flatpak",
        "size": 18481672,
        "sha256": "690839d5bba814f4eb292ba8ed51c78955864e7eb653de0069bf850c21b2ed8e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a55cfd2ab2781551863ae13d3a60eab2dbf3070d6e3cb123da36a87c482440bf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "97261e6df834624cd2ec5c6b30a5cdd3199b084c8ca14f1daf4d2be85858e9c1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "2bc525cdc862e6708d9111e65ba4e5a562062b824354e2c0b4726c4ea793d3c9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.pkg.tar.zst",
        "size": 20310633,
        "sha256": "3ea606f6dd9802fd008ecfe779de16258f3e01ff4821d0ed2be3718ee8a1230f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "41ad9e77330101e9e9cea6aa9db9f2bcb94b97d69d5691f099e8414869f94009"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.rpm",
        "size": 30587969,
        "sha256": "02d4d2420c2e2a7a2df3fffab486c04eef022a561454d695a1ebb6fc0df8005f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "89005ea26abb9746550c3095f4621b00abbe1be757db90a85543b5867c298970"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64-nightly.tar.gz",
        "size": 29261831,
        "sha256": "add95d0a9975816186b068cf1c950c679aadd72977dde8eb11e91ca58d4c4f3d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d0ca0c78da5d9a02713cd7c7412212c42c6282b4ad7454acf9785f93aa76b524"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.AppImage",
        "size": 29776376,
        "sha256": "cd17dd4844f349839b90fbfc7a76fa725265993b3c1dc2e3049850370b56f3ce"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "48b516dec102c5e568352bb3eb2bbf48e32348eba82387652bb189a8f3c6d6af"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.AppImage.zsync",
        "size": 102119,
        "sha256": "5791b8500c6ca81aa80efb37fad57a3f3ac42180b2a4003f61c8771383dfa044"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "972d20d0a207323f777de60b2b64e3508aa075abc893e06638cc62806c25aca0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.deb",
        "size": 32495982,
        "sha256": "b844a31b93c61c0a21b6f0dcf18c3d2b149bde62eb3b124dbc532bd76fccf583"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "653f987f2464d0f4febf858caab24d8fc448b576930658197d005d8e9b026fce"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.flatpak",
        "size": 20926880,
        "sha256": "0b7424a179ae0fad042175c4a03db1d87b20db6d72f14579227b309c09ecbeea"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3c7019031c29d7368b21443ca2c412efd05cb9d87fa8e3b401323f3bfe6dc6ad"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "62825c7328c566cede28ef66baef749c538ac3cc943df33b19b0c46902b0ff21"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "b30e2daa06124880582b3183075d165b0c0605b885fdd545cb59c70374490be1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.pkg.tar.zst",
        "size": 20865493,
        "sha256": "1cba83b36035857c9ae765c7baa3fbaf85f48a05411c1cfdc8d360c139d42e0d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "65991627616b7ef1f9bf364262c8db2b90a0e067b2827206a858635285e4457e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.rpm",
        "size": 32272112,
        "sha256": "8cb1a7df47131df364a6cc237e7208e6ae4792372cf3a7fe5e427d561ace0c4b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "359b7b32c29e60456c87c985cbf03c6abc05945dfbd3d5fa1a4d34488121be49"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-macos-aarch64-nightly.zip",
        "size": 23864992,
        "sha256": "876e3878dc072a69f66ebc19251129f60d0407fba4bebb94a3b92009ec1ab4d8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261207.47757270577.1.gbaaa1e087443-windows-x86_64-nightly.zip",
        "size": 23511011,
        "sha256": "6f16dac2519ee559740bdbacd3fa1125b0289cc66d92fbf0ff5999106a7ef8dc"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4",
    "version": "0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4",
    "publishedAt": "2026-12-08T01:58:20Z",
    "reconciledAt": "2026-12-08T05:52:02.564Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.AppImage",
        "size": 122640904,
        "sha256": "1d53e5da73e104dbf12e9048ba9317ecbcedf162ba701c8aa2274c2b53dba62e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0e2a6e4b2694884273a0ac02ee23187d27e4562a5dbffab1970f1ea26dba5b1a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.AppImage.zsync",
        "size": 209934,
        "sha256": "9689d378e530805412992b39a2e4e04ce327762f26300629f23fbc57c11f7741"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "35501521b0e9be232129aecf59faa793f447dc9fed012c4877b60083c1a5b6c3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.deb",
        "size": 134839270,
        "sha256": "724fccb59c68597e1e867bba9c827b5b1105a55cc6399dc068018a26be3b2abd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5dfe1e3043dfda1ae2e5fc09f64fb8898aa6b84fa1256f852579d53ef033cd0b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.flatpak",
        "size": 85019184,
        "sha256": "62789b1f5a446002324ddafc7419aeadfdabe77ad90b2e872e3f5875c3c9006a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e96ab22167496e0e47de9e7b63437f439531d5841078c8850938d53767fca704"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6861f9b7ef0b056853506398271c168bded1d01a246436a2b74a737e44a8826f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "15906fbf8fe5cdbc7fad7751c344ef9e9faa054f20dce7e7f18b072b5f697b6d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.pkg.tar.zst",
        "size": 94110845,
        "sha256": "cd45f817c5b7272d8cce37d8155cc0dfc368a96901862d146e8de7c4e9f2c969"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "315701272872403079ef1781071500b3339bf9460bd75c3699a4792e85f8f300"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.rpm",
        "size": 134056371,
        "sha256": "8a965d0a789719cdf6b23d4245231ce237bc2b50266eb689f23072a215a6c4ed"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "644289411bfc9a356ef028ba83391ad9f3059e93c73cea9fd5a6df84c11009aa"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64-nightly.tar.gz",
        "size": 94932880,
        "sha256": "183c45751e9ae903ee2d11b3e934ef2eb5dc574c67b281e3998644644ec00af3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2ceb97a150bcd59b36fc4d739438f09083ad88f1da8157d4d569f5e1f5e59317"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.AppImage",
        "size": 127236600,
        "sha256": "1b13d5aa931969f45a9b6d44e49927892288c71801d03a764e917eda80dfacf7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b9e1f51e6c0bd7116fed84d0520dca0ed2da121b084392abbbe934cba36541bd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.AppImage.zsync",
        "size": 217786,
        "sha256": "24ade769c9d493f503e3b1d22287eb7270c5ba204ba8eef4855949a5aff41e90"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b92261265ec198fdbea13b9482dd5d4973b105247da6e4652b878e759bb9f9e2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.deb",
        "size": 139299876,
        "sha256": "b22da8eed19891073feb4e1ba7c80b6875ea2282ad26f31e3b1fbfc22de8d88d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c2e54c07481f4b9449d055a746a042ecd652b3baa5a46623ea1b99a936a964f9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.flatpak",
        "size": 90073816,
        "sha256": "641dd860d32c15945f54d41be8f9cd93d171a3edf56d8edb6f628abf2b6eb539"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f63f45b34f900c21c361e311e3e8fecbbb929f423c1b5a82d73f021fbf483e67"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "35c8350d70a081c42a4e282cfdda0b02128c7ad7273485e77a27434afdaa3afc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "3e16f52c246af0aa8f1023b8a02fe8ef4da27366ce4c30fa8b2e1463893546cc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.pkg.tar.zst",
        "size": 97039039,
        "sha256": "a8184d6a16ef846873bf172d3d45dc4f4094b2649b683b3679f369c830dfc662"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "18f4fb585b8d5f2cc30d741f66ab18e1a697cd811ae0d304ae0b28b8461d755f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.rpm",
        "size": 138676474,
        "sha256": "7515ea3379e90599a5cad5a9091c7c46959147320e60b1f8eb77742b0e072c73"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "15066175f1470a7c4aa54c7d8edeb7821945b3acf68686e78425629fa262a49e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-macos-aarch64-nightly.zip",
        "size": 86037405,
        "sha256": "e21198a60f2037f4c8995e285249a4f128a65346a1e003363988a52e1ac3832b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261208.47959311466.1.g680f2bb980a4-windows-x86_64-nightly.zip",
        "size": 85922417,
        "sha256": "489a8d256c5c58455cf026951bf8f32844943db341d3e778abcf80468d70bed2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "f9df9c6d3b216bc3d07dbc994738548ad22b7af7911aede88321ff6c026545fd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "e6eb82089325d0e1f70b8aad763ba9900519b33308be2369ea4b459aebb7a348"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261207.47724773395.1.g787864e05626",
    "version": "0.21.0-nightly.20261207.47724773395.1.g787864e05626",
    "publishedAt": "2026-12-07T01:33:30Z",
    "reconciledAt": "2026-12-08T05:52:03.897Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.AppImage",
        "size": 85768712,
        "sha256": "daf9244fbe977fa5ea3615cea9915410ff70866b568ebd738d656d89e2e2544e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e2e56fa7ff7c1ed2b21d19a4b98bc9c6ff79913c6b54ea599e88fb6c10d75c89"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.AppImage.zsync",
        "size": 293497,
        "sha256": "a18ee3082efcf1c161304b0194a5b9c4626b534a62bd9995f45f2073b5dd5dd1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e41305d071aee5deff75a22f4368bd5d906b48858c6855c3ee01b64431816939"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.deb",
        "size": 94282558,
        "sha256": "c6ad245ffbceb97150f25e4b34b5f58d3f656578644b561dc2b4328360437477"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5fcb4acdec0fe6912d3f480ba88e679164980cf97d73d289d0eda4124df95adb"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.flatpak",
        "size": 61424104,
        "sha256": "dde7b105dd0c3002fff6a4d21cda01edad6b71bdc9086f3c46a6ba5c74bfdfc7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "be34a7bdb281e64b6bb6ba4f6b41c3077dc9169c32a5c7f7da325dd22752f5e2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "d540bbcfb4925eeaaf905aba1a7ca4545d2c7abe83c408ea879b04460c3ad750"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "456099e43db3358fe8ba7c0f6b03398ae42b460e7763321670c99430b69459b9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.pkg.tar.zst",
        "size": 68311777,
        "sha256": "f37e41c3468dbec929183aa39713c7e8c3f0f84ce63f427b82e0fbf32ba9383c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4c3b13e9b25b9524f4d2180b91120962906dd6d1d202ac90a52c32b081763fb2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.rpm",
        "size": 93489132,
        "sha256": "93e8d4d2bc60b111a93689fa42af74f3abea6867c81d8e40e33351445c6a3989"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "fb496e95a790ca9f15f8d3bc9ea245effcf830ce8c00715e87cd33e5dd4b131f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64-nightly.tar.gz",
        "size": 63252400,
        "sha256": "628ff5d0c6e6193cdc26213e6daee01cea7f55ca53d84ebee881f3c3041db37f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "242b6bf88a597f027d5c4e18b7c37b7285fb975892897863c2bec7383edb4742"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.AppImage",
        "size": 89733624,
        "sha256": "cc24d68ccbdf11172b42992f8c310e5741a12c8e87d2d1b9e2058926f33b1a5f"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "84b3f83ae2ade526d98652bac8d289973fce1b27a5485ef1ccf19eb1903a15d4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.AppImage.zsync",
        "size": 307047,
        "sha256": "fabb2e6509a26dae0147848cf06d802eced51db35cdc31c06fc6626085942e37"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b6f18d76dff4b0d2bd8d51d6ebd634e26d54acb0dc3e320dba6f8733ffc3d4a8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.deb",
        "size": 97354560,
        "sha256": "4d589f5fc36842a1492bdb31c6ec772a31a4e194fcbf484d47835387159c4ed4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f9b5199d84d4441f2c66e425eaee9bc644be88e63966d2e123029867c24b5648"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.flatpak",
        "size": 66538680,
        "sha256": "d48f8a9be00b134189856ac0601ba75e16ee7892be11ed5fecdbded89edef843"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "033b20eb97088a58883123772e298736b88fb820e172eb0020378e6102c44dd3"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7a6da71ba5a2935e8dde92e3b30d76850a7484f9aebf8aa2b3c119fef676cfff"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "d3a6e8f3117c95a9db2cf27e167e08b519bd4b8ab03a74a8835a389e483e6aed"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.pkg.tar.zst",
        "size": 71311232,
        "sha256": "6afe75cb61bd35850c5d4eeb895e5681189ad80634fb3047d834fe4331d4b65c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d6fc83bc9d95e7abc708a18c9d08ddee88ff601c714ad81661f282067bff1f43"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.rpm",
        "size": 96736500,
        "sha256": "83a207989a7da1817f382acdcae480b817a2dcae9d1992fe0118249a9422e1ad"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6aadd68178484d255a5a60826b782f2f1bdf32d24796d01a3111740f62b61dad"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-macos-aarch64-nightly.zip",
        "size": 56699098,
        "sha256": "ed560b5632dc2b74335f822a679db2520045f28568fdde259f6ebc1c2fc935af"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261207.47724773395.1.g787864e05626-windows-x86_64-nightly.zip",
        "size": 56542503,
        "sha256": "15ef26c695d32f3220e1d65ce822e3ba716e4008c19a18c61a9839f45227c5d1"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "f7477cdec759826d6540d901d45e23def5f92fde6fcb824105f95164124a3e48"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "07c89570ad814c8f5067dcd24be6db3d277da38da2ebb19948a1448e875c2789"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261208.47979636375.1.ga812c9427077",
    "version": "0.20.0-nightly.20261208.47979636375.1.ga812c9427077",
    "publishedAt": "2026-12-08T04:12:27Z",
    "reconciledAt": "2026-12-08T05:52:04.681Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.AppImage",
        "size": 59746824,
        "sha256": "4410b362aad0bf8123fb9495a8058101b285e0583d0aa93bfe94b8b35939af0e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "25e001c9046b2ccfb6f173c6625e1e1e7c9aeb6792bd96cd68d06dc71189bf15"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.AppImage.zsync",
        "size": 204557,
        "sha256": "a43455b65fecca86ac3b7ab50ecb5d5f4d6086856c70f8c7f90bb64bd5849779"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5ff57f96b7b1060d663c9aacfe864d4a9b4943e3bacb971a87aa7328e071a5c8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.deb",
        "size": 65490144,
        "sha256": "afe9c6462b5cb47330e075a1d5ff44a7df52b8d1607694458a1edd83b0e3e795"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a9602d299af103c8704549801436c0733c19c422a27993bd95c72c92c2db268b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.flatpak",
        "size": 42883752,
        "sha256": "c78a9799e2180b33a8bcb7313c47cec29986f53559cc99ddc880315f3d82b5f1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "274cc4d3bead0cf80fc332051c4428d739cee5fda744120b90c9f521ab402bbb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "3d77969960d641e2d4ab38fdab8087e4f41f9ceef1ab5b7450a4fac3582f9fa7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.oci.sig",
        "size": 377,
        "sha256": "11b9ed3b4e168b8c38fae4bed38db666eaa43279b99e9820ba78501ea3604607"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.pkg.tar.zst",
        "size": 46024189,
        "sha256": "82426988b143b9e1263718670216b9787de747dbaa17989cc8fb8c18e83ee5b0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "287f25dfbe8ac9c718f0de28063c4d7c590aef422bfd730c09cce5d7208a1ecc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.rpm",
        "size": 64967786,
        "sha256": "98f07a5e696fdb8ae284ff555cefe79bccd5f95f8e09b0cd26a43886a0b573bf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1bd524da04aed2c199ed2417b179765c169a1545c26a4909bc82db34275eddb7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64-nightly.tar.gz",
        "size": 58604875,
        "sha256": "25bc1bdb4d3b699b0f869ee044e2c5751f716ca35370c3841b4aa40aedce125c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "27ca0e7699321b559265bab971e7e892b64ca40d04bedab9eb1c2a09a9ce803e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.AppImage",
        "size": 62274040,
        "sha256": "90aeff3c7ca8beeb08cf080fb42cd13ae9b3d0b587905befd03c5893413453db"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b704ece842fcc0ee0405c5db5c83cfe6eeedbdf88307cc19bf784de47493fd2c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.AppImage.zsync",
        "size": 213193,
        "sha256": "113ba7f53936917e9657b7bfcffcc8ac7ed911811c6407245ccdae1cab2c9010"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a826e0de53ddcd3d08cb3a78739e97d6d3bbb63f62bf1fbd5be5c05862038927"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.deb",
        "size": 67385926,
        "sha256": "3272e6a208b9ed26d350bd1b8e1d52bc1f98a3eb10f4b5665e44370e74f8ef35"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "df2358583550dffcfb1d2fc6f7fd9af498f1c4b43b30a7c1cc893e77e2a966d3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.flatpak",
        "size": 46488024,
        "sha256": "ea4ca7e2c46ff4074b7da1d7301576c5044a609aa6cda191f178467cb4dc69fd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "b5bd839b8ba65bc1f23df210b5b2a9552098d28f153572cfb654208c8cb5222a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e8517d092b768606d5526f7d7b2c7ed2f5ada0ef657c135e90a4d99fae803336"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "294cb43ed740ab284fb15d495098761ac1c727acf4c5d0b425e5c5240132593e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.pkg.tar.zst",
        "size": 48016142,
        "sha256": "b9cb3da7f89dd1ad6f7d4ef17f407923a8958968e8209cbe73204b6fe4e901ec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0304225bd9e6e49cc2c0a78ef1307cab30cd61f0c179626e1b293300aa7a818b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.rpm",
        "size": 66992937,
        "sha256": "fe2624802575074da5084fbd807fa5452fc680898c4f6030e5e87008028205ed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "591d488852cf04ee099ec955331fc2b6d184c3b0ec8d6143ac902ce4b1c29645"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-macos-aarch64-nightly.zip",
        "size": 53618603,
        "sha256": "6e04c4726c9b1e3db75928771df7eb1648ecbb6f37d47459429a84cbece907a1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261208.47979636375.1.ga812c9427077-windows-x86_64-nightly.zip",
        "size": 53387211,
        "sha256": "e1bd086ad1aef676f7fa0d41edc48a79317fba0c55a9415cb48072f200fa257b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12471,
        "sha256": "7e137fe3f813a74a5d1b99173227f7460ba1cbc0e3a84569acfa4451729c27dc"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "0b5554a2e333893c3bdc3c476b3ef4e6a4efff3f66edb6483da9fd14d0e879fc"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b",
    "version": "0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b",
    "publishedAt": "2026-12-08T00:57:05Z",
    "reconciledAt": "2026-12-08T05:52:05.409Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.AppImage",
        "size": 66697736,
        "sha256": "f48f1e90ac3a8e7b4b417c0c635545006a24040664540e4fcf394632cd3993b8"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7faae9f00be8870d18afac89a9e4d9d2bf4744705398b15671e836c1a6c40504"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.AppImage.zsync",
        "size": 228323,
        "sha256": "8095b88e2b9ab15ad3ad2604a25577396f4b3283e2fdbbfc26551f41d38f3153"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "91366e62c3fe94ab045146f5d16048f43ac63759c405965ea6729c47cd9ea498"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.deb",
        "size": 72430312,
        "sha256": "43e3b51bca6ceae4fb0b474b543d252200e0ef96a7d31be60d919aa0e7929482"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b40b2ef45a651f014c12fd54d435447065a2c8e7884f2fd3c7c2767653992671"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.flatpak",
        "size": 49924712,
        "sha256": "e0bfbcee83c9d0bbd26a5e7090af309b36de1ec1d707a3c137b3d4c6733930aa"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "955cb07f291103fad190b8f99b04f780e77657944239c2f7125c4dfe888754d5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "255f3c8506d14e6303bb9753a5632c3b21d04d99fad12fc971b379b7725b104e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "2f0633cdcdcc91e4332fda79a1a84ba3511132dd87db5ff5cc4eef3bbc0f146f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.pkg.tar.zst",
        "size": 55299956,
        "sha256": "c75eeb6a3d5d6d8cf892877a0b28d26758bddbf9a75a5e34d9413c53363f72da"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cf64ff0de9afa98080b9151e3d46a9445c891e66f0ea358ea466d6273829c879"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.rpm",
        "size": 71726511,
        "sha256": "2fc628e2bbde1f36b7aebd8d4cb54ea9c7f0993aee524a9a62c9f0e8c87fda8c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "00a71170dc18b8ff6da35e410fdda6298b036391d9fd3748d3d8ac4f5179ad75"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64-nightly.tar.gz",
        "size": 58691037,
        "sha256": "82fe3af980ca280f7c0b521d68a680ac1e052748f0932db711f5e0f4b9a23237"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "93aad8dd1bbc68c3398160528070e1a927fdb32c0f0e0a4b026c3e8ce23a968c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.AppImage",
        "size": 69990904,
        "sha256": "e7681be96559ff33c06dc27f90d3f348e210efe55d50f05b2f976b85547cbe7d"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4cbb0b5d8a8db102294a17bae65b8af8c7ab5f7e5a5bae2796f192b89bb5e258"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.AppImage.zsync",
        "size": 239577,
        "sha256": "155d3b8ceae89dc88456229501014cbbcb4f2d7ee38220e40175d67bc01c72c5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "70090acf2f99a45ca7eb15d8b2599677a7bfb2c7e6fbf0427b31389c0be272a9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.deb",
        "size": 75068454,
        "sha256": "eea7abf656723c91941eca6d0201080a0927d6f01cbdeef15f75a7ccb07f40d2"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4c508f44747affd257c58e4d9c1861bcce8b999dfc168ea17224b75cf9871464"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.flatpak",
        "size": 53776424,
        "sha256": "d7cda6ae5cda69f83e3c27a102c498cbc6c7a589580183446ec7b9260b5f7d95"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "84a12ca01f1a9f61c6193ec6310b10d94acbd0784fe92f21c082f105ef253f79"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "465d2898ca2947435f55a7a0f136e57cdc3ed965b3c570cc82401254c17f70ea"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.oci.sig",
        "size": 391,
        "sha256": "f2fb3310d04f81fb133e5e99d54464c3b7ea0ab9ac110ecaf194d55256a679b5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.pkg.tar.zst",
        "size": 57862923,
        "sha256": "99b11f8a10a13f4e0321cbc59e5d178a1ed479c9b2f142a24fb5c4ba862aa60f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fe0e795ce98c754af5828d7d4f8a7d6b9263beba34467402865949369959da7f"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.rpm",
        "size": 74575632,
        "sha256": "3e2a9abc26f0e8b950485849f1c22e561070c7f48869f2c263d9670d779559d8"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8d4169a27b1c3a2b0f5092068a51661beabe0be5a06af8a83cd53bca5388d70d"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-macos-aarch64-nightly.zip",
        "size": 54180017,
        "sha256": "ef98e4a8fb9e757453c254a793f0debeac6259544923ffddbf28186a3af14c7e"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261208.47952717649.1.g402c97e6c71b-windows-x86_64-nightly.zip",
        "size": 55700615,
        "sha256": "62122f722e6c68b58106f1aa09a38d2efde703ce8cdf1e2c7ff569f8a2a6ce2d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "8ce024e33e18316584cbcbcbedb650549e7d915d940b3047d77a48848c0a0230"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "0ec4504e02a9246889bb86f4730feac5664183ac15a7bcd0ddd78c6109145393"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "version": "0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "publishedAt": "2026-12-04T07:50:33Z",
    "reconciledAt": "2026-12-08T05:52:05.766Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12668,
        "sha256": "ecdbb2c9730c7c03cf152d599656a1edd3fb600a2244b1527bae4e291cbf400a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "2d9f3cab761779cc5e8ae8c9733b71b94aacdc6f18a3ea552fe3dc9298b40fbb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage",
        "size": 135584264,
        "sha256": "9f2cb789690dd0348cd0359193849fcd02fc12f11f1ebca78de992dcb457b07a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f8ccbcf30b53dc9a407b38486756b2e1fea33db58017bf467d9ebe161a3fdfeb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.zsync",
        "size": 232058,
        "sha256": "a78f344d315e77e5e088ef8d57b045ddf00eeb29a38bdf74cf0a9de58bf6e430"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "05fba1bba32ff433c9b9605cd2b3cba3d34ca82c051d078763f7c4e505e91bcb"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.deb",
        "size": 148811184,
        "sha256": "4fe3d3b18803d93ecdd476498230c8229d62bba6a9cdee4944c581a4cc38ff3f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22916a1580c72934f87a9f3b24623714c5e51bb3618823d64f8b1bd62ee61f5c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.flatpak",
        "size": 96793872,
        "sha256": "398f6cf762be4a5c858d5daa86f609c6942ecc66d180c197bbb770896ad3d1cd"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e999441e1b43b065988f01bcf0a73d9c6e864751b92f95bc90a171e993883fc0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ef07322d76fd40effeed801aaf0504a7b4587c80700ed14f7c09fb494085ef7c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "3991fc9d874e0a89b7406a24915afc065ebc4399fdc3b22ef7d5c2f7ec8a27dc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.pkg.tar.zst",
        "size": 108556418,
        "sha256": "3cc6e2f27513eb2857f3b163e42617e1b8d5e45bb643924adfb2980f6d77c355"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fc093e3afd292866f0cbaaee87d907c74cf11d0542aab3cf66392179de32c648"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.rpm",
        "size": 147564907,
        "sha256": "b889184fee04e0fcfa9856572d7d43c4d9b249f7790c58020d29506f0efc6778"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e4bcd425dad45d1432d11f6ece8ae02db5b028a367bab1430d8be12a82823f5c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64-nightly.tar.gz",
        "size": 93398681,
        "sha256": "2be898800aae2c4abd9800f909aca06614ec974714933981e6f190ea24207fb0"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "036d1613cc3310968ec01f85e7c8d18ebd22ff1c118d399093790927cc65d3fa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage",
        "size": 142223864,
        "sha256": "b05aa30428f368a9a47d6a81cb8174a7d9b918a402b0d5d1ccddf018bdb74eb8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "93c03c7d801a485b2e9370e129e8760c10bf6ecb1455470c044b11210702eed8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.zsync",
        "size": 243403,
        "sha256": "f53ced26d6bc036f8c4c59a2a6f8b3200ca30c7d11ea8a5cb4599a7d1d6dc6bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1c123d02b790c60be012fa7c7915de929a31a02ad52ee75e6dbb68bc52796e0e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.deb",
        "size": 154763876,
        "sha256": "b5f9bd7bdb4df6429b87324aab28d7fab5b12c3530a54f5c99a56ce6284e6f9c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "09fb1eae5320c5a19db4929d5a48625bf989b362d394050d98732d477c905704"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.flatpak",
        "size": 104520448,
        "sha256": "cbdf795f5ad73c1742503723e28283ee61deae1e0dcaa459ca105126cbda8b98"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1a1872753e2dedabccc7baa0562246ebc370cc754be1b516140bdfa376a269c4"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4f1b64fb0aad2c5e176e213a3a6655db86ffb6a539569df3c6986c9a0b56f558"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "5cd8c82e3a60780ca0e089983e0a426f3ed9354f497f211747d0ceeab8624bca"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.pkg.tar.zst",
        "size": 113371211,
        "sha256": "f847e0bf13944164ffe07b4b779dff277b37f61af7afeb5bfd212d59779cec4b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ccdbbf4c1151cea559ed4a8122d0c65f62ded65f9357b0500296ea66f28ab14d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.rpm",
        "size": 153791168,
        "sha256": "39de72e234c8ec2e90a741b2c06b7a4798754302f9670407126aa9db8136ebad"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "dc0ec1449e502cb88d98d6cfdf492f4e85530626b0311d37c0a2e12eca9a97da"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-macos-aarch64-nightly.zip",
        "size": 84427844,
        "sha256": "6b0a28c2baf8e41831ab55e87b4d09f02cc73ed70b1a00726b952f3a3999c157"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93-windows-x86_64-nightly.zip",
        "size": 86108035,
        "sha256": "0feeb7eb60897f204fe89f83b51b3f3e7ea840e248a58fbf6477ad71141b2ad8"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.58.0", version: "0.58.0" }, prerelease: { tag: "v0.58.2", version: "0.58.2" }, nightly: { tag: "v0.57.0-nightly.20261207.194.1", version: "0.57.0-nightly.20261207.194.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
