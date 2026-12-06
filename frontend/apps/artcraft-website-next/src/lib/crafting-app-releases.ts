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
  photocraft: craftRelease("0.24.1"),
  vectorcraft: craftRelease("0.25.2"),
  filmcraft: craftRelease("0.21.0"),
  lightcraft: craftRelease("0.22.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.19.0"),
  texturecraft: craftRelease("0.6.1"),
  materialcraft: craftRelease("0.4.1"),
  wordcraft: craftRelease("0.20.1"),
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
  filmcraft: { tag: "v0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29", version: "0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.22.0-nightly.20261205.47477470571.1.g919f4b71317f", version: "0.22.0-nightly.20261205.47477470571.1.g919f4b71317f", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151", version: "0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787", version: "0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a", version: "0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a", version: "0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a", flatpak: true, appImage: true },
  figcraft: { tag: "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", version: "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", version: "0.6.1-nightly.20261130.46364364437.1.gead9faea40bf", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.4.1-nightly.20261204.47273852971.1.g736c62544426", version: "0.4.1-nightly.20261204.47273852971.1.g736c62544426", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e", version: "0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261205.47484394867.1.g0eff297515fa", version: "0.21.0-nightly.20261205.47484394867.1.g0eff297515fa", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261206.47591050947.1.g053061d820d1", version: "0.20.0-nightly.20261206.47591050947.1.g053061d820d1", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544", version: "0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261205.47473794189.1.gfe6195d20704", version: "0.20.0-nightly.20261205.47473794189.1.gfe6195d20704", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1", version: "0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-06T02:18:01.107Z",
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
    "reconciledAt": "2026-12-06T02:18:02.433Z",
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
    "tag": "v0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29",
    "version": "0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29",
    "publishedAt": "2026-12-05T03:59:07Z",
    "reconciledAt": "2026-12-06T02:18:03.388Z",
    "assets": [
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.AppImage",
        "size": 112622088,
        "sha256": "bb32045f3329e0fe82e9bbd3523cbe4984981a02f748f167e0436adff379e7f4"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ea9a087a5ef9916d6e59307b61a05b827ca7792c6d32e2ed54f1ba1ad2228e60"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.AppImage.zsync",
        "size": 192812,
        "sha256": "515646cc89126484be426efd82717669b76100ae0d174d88b11e71ee22c3b27d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9115d5481d65e7145a39c7c46e4dfe9978a193f711365fd3ec430e20b6800c1e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.deb",
        "size": 122440906,
        "sha256": "ac69077a4231f4af668f7d0d881017e33c0fea1a86d171a2aff3153d9bc25975"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c9d7b1f6e0edf24451b9b19e82dd38b73c2497f3b9860f01c4321eb402244ca9"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.flatpak",
        "size": 84333280,
        "sha256": "918f429b07e61a6f08eba20f14e53d12e3c14851186a9b783bda880a58a8a280"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6d5ca233f3afd09beb976734c167968b40092450b75c68ce03ff3d7b004c766e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "059f96d7c5da4ebea166cd38f0d4acecbb6d947bec6ffcfc9e622e13b5ce2c1d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "cea23499fa88c9016a0e1ee17d4c776fab3fd79920d41ee6c24c77b340aa7402"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.pkg.tar.zst",
        "size": 94060356,
        "sha256": "d64d67c357cbc4f5555fd5809e3cc686e7c0a280799f47ca6d9e912df47a5c92"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "21e7e46ee26299701b2f1259c0c8be7e6d0f6fc051b1b3dd4fd9b3f608efcba6"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.rpm",
        "size": 121426252,
        "sha256": "a449099f68b2baa69bb429cdadc73f27fa54d6edf8a5af4500768aa5698ec553"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "46c2e7cd15ae1eade909f1a315a29b3bef754a0cc790db26224af3b1764d93e3"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64-nightly.tar.gz",
        "size": 73568653,
        "sha256": "8cf107ab1a1105b256dd28d3216ef6a6a21d338f1df9be9e48d210bbe6296757"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0b1a48dc82d8f9041ea17fd70f8805cd1d57985e09950df58abe46b903df6890"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.AppImage",
        "size": 116779512,
        "sha256": "8398b173eae240aa5a48a5ed73f8734f75093736e56a9e6e05d054d5891c88a7"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "59bb2485c84fc898f1caf19ea0816566ff76f991f457b856237fc426d32733ae"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.AppImage.zsync",
        "size": 199915,
        "sha256": "f8e2ba586438b5abe657e8dbfd0300aab172da3079dfb2d61c7dfd15ae43a76b"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "047f1bf00ffc59c84ef4a5d2fcc98e545907e8dad76e33f29d5305f063275728"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.deb",
        "size": 125627116,
        "sha256": "5459edc371665fd4bfa8b55dbf60f4357abc4815d59723773518a0f1e094bef3"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "bd1f468d757a43a7a94425ad9a973d2f119a3cc7111796de8ebd416032d24f9f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.flatpak",
        "size": 89401488,
        "sha256": "64e2e3f2391d4e21bd0a84588468c6205ec1971c06f259dc9af4dc96f69a2a68"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a2c980465b9d2bf03beb724af5f68b0ed63ce2761dea6d761fadd0c6513c63b0"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "64cf43e008d6ec7d7d09910a02a663bbb215209f7ecba779fba152792bd78cc8"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "04d15e6fa96659992358e3cb1e48157deb4514dba02c53e15fef4b13fa3dcac8"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.pkg.tar.zst",
        "size": 96793254,
        "sha256": "5b9dbbda14598cd1f35060874bb289407487e36cc1df8d96b4ca44cf215bff8f"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "98e2cbca21d5dbec9dab28037ae550d4b3f18c08bc690605a11b3cada2ea567d"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.rpm",
        "size": 124837846,
        "sha256": "e5330572c2ca0f0432fa720121898af5eda9a1bef4607dae54ffbed5dcca00eb"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a74fd747ee65001f02a6f012a53a4aa28d12b67425d7fefbd39b6e1c86fe907e"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-macos-aarch64-nightly.zip",
        "size": 67961705,
        "sha256": "683eebf685d4ea48a3501b3cb736e04947512f37a8c7acae3dc66ae718d84029"
      },
      {
        "name": "filmcraft-0.21.0-nightly.20261205.47471294200.1.gd69e50cb1d29-windows-x86_64-nightly.zip",
        "size": 70216918,
        "sha256": "1d2e0a384de02861fed8393db80c10bce04d8b5d4023469b89f0e4e44d0abff0"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "2a671cf94403bf7e520f85fcdf962e98e956026dac0e57939e0f880b5a604374"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "6a968f3407d137a745d9093b39159b50cc339f4d8bd87e2936701e93cbef33cf"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.22.0-nightly.20261205.47477470571.1.g919f4b71317f",
    "version": "0.22.0-nightly.20261205.47477470571.1.g919f4b71317f",
    "publishedAt": "2026-12-05T05:12:41Z",
    "reconciledAt": "2026-12-06T02:18:04.280Z",
    "assets": [
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.AppImage",
        "size": 137628168,
        "sha256": "838dbd5bfbc22df4b7b816426451419f7344b8a6fab270fefdb798e2f31e6451"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9a062b1156b871f00c7e2203f7474972c764475706a4bd4264ec6fd0294a69af"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.AppImage.zsync",
        "size": 235549,
        "sha256": "a67187a73b55bfeeabc66f983fe34bae6ff69a25d94e5e5c3b8c4a5b704ac614"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "144b95a9f702c2ac3b0934842f440eaa153c75e6dad36efa2e7818c5beaa21a3"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.deb",
        "size": 150950556,
        "sha256": "15352c732eeaab1462973de470e557274b4b9c057239b023dba0d47d5c49cf6f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f441c59908086a8e71f50b256bcbb4a70a2b8bf400c771ec2cafb20d5a7a23c1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.flatpak",
        "size": 100095544,
        "sha256": "339ad48bc7ccd5a4ecf136ae61afa05e7d27528dd6db26650f6f994e61665aac"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e8c5a1828aeed755e3ba35731bc673bd9cfc023d22a999b383e75aee598b5087"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1096ba5075d853be7379fcabc2d8f3e202ca9610644ab23b089c7fbd4c2186d4"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "f6f94c0726894176b54d0724067dec5fc34fcf756c521cd4bd5d01dc3f193f76"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.pkg.tar.zst",
        "size": 111867214,
        "sha256": "206ea388e6e825685f3342a8ff24a3a657300eef09b0c37e8ace0dc4c793daa6"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2f72c50183efafcee1629a19ecbe5ad5a30d5a6f79d52938aa043716748f7b24"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.rpm",
        "size": 149846452,
        "sha256": "99ec6f7caea2bb5d1f6e9dbc0339d592379c2c7f608e433e576937a880c965a3"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e8ab8944e65e9d7c9796abfcb3778a752c051d8e908855c30f9b2fc4f9fb763e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64-nightly.tar.gz",
        "size": 84465523,
        "sha256": "3acf28d00c4e731b7a12897c16bdc9735a5b12d2fc6950c442ef99e2cedb643f"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2816615246b33f23637bca2da2d202d1a06062fb2d42e1155f908a6a73f9b89d"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.AppImage",
        "size": 145635832,
        "sha256": "21e1d118328c6df91f592e806fbdc9bd77bcc367e83d1f91e89496f4fcad1733"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "30ff67506eb5f4d470949d5a6b72d42625bef66202193eccb3c8a5d5c96003b2"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.AppImage.zsync",
        "size": 249232,
        "sha256": "58d74e2b92542011b9aedf5e2f27a6069e68409cb2fc326680d3cf155418f902"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5bfe56605fccd49a3566ceb569e175575999f7d3bc9b355a171ca17d1e44fb5e"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.deb",
        "size": 158038000,
        "sha256": "e75fddc75bccb018d5f6e594ceca432f0a51564f7593fd7361d43aa4cf2d287b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7dd1885b194c5d74907fd1d6a2298060247b1d6d6818725a9d447594f812ba58"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.flatpak",
        "size": 108113192,
        "sha256": "3316f034820b95d482e6278fd3726c3c85256f95557286bba96472f4ef2f312a"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d25cc2c47f023ad67c5ae8d33f048337eca1dc4a54008663308ef32c3ec5f293"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "808e962c899a9568ff5f92bb3352e87c41102bbb35a7f5ad84e66d270803ccda"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "74abbec7d22b5e0770e30c2327547d816c9ef05a291ce8ca6c07860ed6af0cdc"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.pkg.tar.zst",
        "size": 117254574,
        "sha256": "03d968971381c38df5642273ec1eb3847220310ad13214d6368a666cd5f1cb3b"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b899c33c2702483a1e8b0e12d8ca28c65ce1e4f3cdc3f990d1a3da445c39fc10"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.rpm",
        "size": 157159076,
        "sha256": "deebf95220ce602fabbe90ad5c0cd125939e81531ec0cceade41e79064e0dca1"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c2b2997e936cc8d250a7b062072a5ede6a9ec83e91d9f94788faa4a029302482"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-macos-aarch64-nightly.zip",
        "size": 78972963,
        "sha256": "b64ccdeb80289ff21a763fcb19cd5ee50c64cdf238edb1052a60fbe93e14bbfe"
      },
      {
        "name": "lightcraft-0.22.0-nightly.20261205.47477470571.1.g919f4b71317f-windows-x86_64-nightly.zip",
        "size": 77285388,
        "sha256": "22bc1535a9500b54f9246dcbb4360a38d79b5e976475534d6bb94698d25d0a8e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12568,
        "sha256": "28d8759c4674ff5b9753b1d1d0d2775295ba9d346c37e8a6087e800a32633ce5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "7ef046ee9ed579abf4aa74e9f20a6a486f440a22e91808bc8f87e668029cd5f9"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151",
    "version": "0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151",
    "publishedAt": "2026-12-04T09:32:25Z",
    "reconciledAt": "2026-12-06T02:18:05.497Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12395,
        "sha256": "0b7a227b7a83f4068dae1429c69096af25655bbe472dc6ab9e1b47b0867aa07a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage",
        "size": 145046024,
        "sha256": "077f59cfe1fddb5b96dea8d0c647989ebc803a0e42a8600916cd766cc968b5c4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d8ca857122ec888c597b39796eaf6f8750c35dbb593c8cdfa1dc36ffc592beab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.zsync",
        "size": 248222,
        "sha256": "8fb94351bd658b8958a3992a90f42ed74d01eef87c2678472316eac11f104fa2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8a0b3c8770968e9145cf23d704d855be4e2ac676988374119c8bbf8800bd8475"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.deb",
        "size": 159968304,
        "sha256": "be83cbcb0d1996bbcf943218fdabe4e15a7664e768d757c0e3ae72e7bfe247b8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b25b42b65595cfe09f1fe37a509f72e385a53f029edce20f6ec45b40409c70ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.flatpak",
        "size": 104266576,
        "sha256": "3e876ef10c3815a06b20639994c0624ea289e6faa32e4855ffcff7530087f131"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b21c1805c1c777b134775601646fe1e9301cbdfed9836764d10e0acec7e39cda"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e8f39718f865e1252d5cee0a7bae489028c476449d04ccf4beb95ab08b6639df"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "875dcbddb0906ed515fb946d49fd3837992c6dcc4c1ca50e6b0ae7c9a306e96d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.pkg.tar.zst",
        "size": 113953369,
        "sha256": "f94d291b87147f7116c922045ab1ac3f04118bab800ea86438a370a1645abdf1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e178da310ab21699cb5d55713a6e6f09478d84b25bb5f03642cc932d6c4a99ce"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.rpm",
        "size": 158700630,
        "sha256": "d482e18040b7eccf5b0ff377bed9146bfd7d6c06435bdff47c737b10ddcca49c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f5d526924d970018f855fb4a3721e006920524b5e213177c57c9d46437126cf9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64-nightly.tar.gz",
        "size": 103057087,
        "sha256": "4198997113a6277cf9f0c82aeba92285cba9d9ad966539e65b56a4ddaf26d6d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "40b552745b4bcc3e6c1b24f6230dcd655d931e68329f93bdac80c88810039ab2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage",
        "size": 151579128,
        "sha256": "a34d2ebf4f82e4ebad2f667f345e97782c5c8ebcce42a8fbd267141d090765d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "031bb4459d3c260d3c1bfe6e84b64272d631b0dc2b57b61de895f9b26848e280"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.zsync",
        "size": 259385,
        "sha256": "ced639da1dccde01e9aad4b79dae531b96e9b9174c35d042d6063d00adfd3124"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f6ec50be8eedff359d27fa1006b68f7316b059c9fe7b8c7096d271e5dd15ea4b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.deb",
        "size": 164691292,
        "sha256": "238dcce701817abed7ca3ff66b5659db9407fe8fd58f743dd2d5d91c30919517"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6b9e3d62c3a6930a45bc48404333835812149c97abf861f863859c29f48f77b1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.flatpak",
        "size": 111822792,
        "sha256": "458faefb28faf3143a894429ad56807522b3c3d7884a625d30fbe81c6aa65300"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "67c0b556be8d1613e52b3f8ea003fe97a97483f43a683a977728c37fad65a163"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8036d3a857b51a23a58affddd715871e9f175da26cc2d273bc149684ffb4a772"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "aca20d807bf38c9ab026cf4a52645f0cfc4e62d91e4ee89f1d78c5e70b02019d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.pkg.tar.zst",
        "size": 117990042,
        "sha256": "a8cd2e665539477cf61185c1acd8605d18f288d4ea4bbc54e58c5bd05d8bf7e4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b2b8d4348d518c62d41b3dddb6a9ff60370245224fca5553d97205280ab2bcb7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.rpm",
        "size": 163782834,
        "sha256": "417126c328b1f0928b77f8a7d76bc0647dac05325b0f1678137195e5285300c8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "43e75683220b53034d84c82d2853fab57723162d7a59d3d9b51000607f937009"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-macos-aarch64-nightly.zip",
        "size": 95101822,
        "sha256": "d6601da568d10010a886145184da792cdbd7f0617aca003dd092408f1ddcf635"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261204.47294886849.1.gd5bdac7b2151-windows-x86_64-nightly.zip",
        "size": 98704213,
        "sha256": "63c200b3103d8c116c5251541a10eae11852aca44e8da44471204ee37a21d71f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "b45540aa90ca883a47d0c970dc1c4f39300c157aebc93090c09be8855512de92"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787",
    "version": "0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787",
    "publishedAt": "2026-12-05T02:47:07Z",
    "reconciledAt": "2026-12-06T02:18:06.654Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.AppImage",
        "size": 86845960,
        "sha256": "4e43996b22bb8cef31b86f4399abeb66f9487c1bc6f5661f2553924d5f5add75"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "18e92139ae3d3230c5ccd196356bab75a10dce11c19a42d2ffe2a79a5262504a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.AppImage.zsync",
        "size": 297185,
        "sha256": "1ba4609e693bfe08564d92ad1d93d581bb974b68a8941d79d1de58128d8efea6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d3ae5783f8980cb4a8a1c5e5f4cdd64e4a75dc3544b37a8f68409cd38e6ca3c5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.deb",
        "size": 99235060,
        "sha256": "5386f8ee69ceda53327bc549ae5bdc6bd17743ff4f82d1de27b5a1e1886a6abb"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e71e1b38074d8da5e8cd5090edd85a2b59ef1840d482e9b10530a7f0b812197c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.flatpak",
        "size": 57433560,
        "sha256": "5fd32c5c487547bb1e4efcb3635f7757bc7a45afcbcff39e4dc27de8a8e045d5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dfba866aa0f82e54777a01e1b23d6e87114cd0a7a1f54c814f97e73338fa4b22"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a0a92730f68705fb40d4d45e2406d02f90be373c39984e1710fd697401f88da5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "5e85aa9c83bdfca1dab1ce769b3b2c748e89e0c7c614d67fa1683180548efb76"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.pkg.tar.zst",
        "size": 66782448,
        "sha256": "fec3388ca9abdf1dbc6d3ca1c8105c235ff05ba8259fda68dd77ee1921ae0411"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "61f9083d6b90f497b2e09cf9572407fcdf80dfb87c9923d208f7aec0c3e9a83b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.rpm",
        "size": 98181460,
        "sha256": "fa987194e0fb521834ae77bf827d52330fe9db8620b853f36f51c8364b256ee2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ef194d7c6d19b156fdf733732a1c3abeae27dcfa0f5b7d2edf3e41c14401f1f2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64-nightly.tar.gz",
        "size": 55427948,
        "sha256": "7ff0ea00475219b06faf13f39aef56e82241a85780296c79fda11677f4a28873"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a0d84c0720ffcd1512a8d9d79252dfbb4dcfadcb22176c0d32812d0e0647c77b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.AppImage",
        "size": 93477368,
        "sha256": "3165754c9e41b0cbffe1586b97b87c38996ba5479114aa7c251f10fdfa7164dc"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6ca6d1b74b261105c01c0870e28681bbf6dba163c8be2bd25d404341ca1e3738"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.AppImage.zsync",
        "size": 319849,
        "sha256": "b20816eafbc6702f7143df51868ec65adaa3e5033c2fb5b886c7b94eb9ec6cea"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9b0a85a5383e67495e6bd166848aeb07562a568ce8a04deab5d8577997ecac43"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.deb",
        "size": 104197758,
        "sha256": "f1b3ca39ec9e764a2134baf90b1c899e762d72762440db5b2fbf8413a22c5a18"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "31d3532dca458ed962f79c8f8a04b8b751b505c5197345cb89485a6eeb51cda4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.flatpak",
        "size": 65614664,
        "sha256": "10e317ba061e8b8649bca5b1ce8e049bec0740970a6e06e52a907b79dae29291"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "11ca0e9461b199a88da677212349ad9230eda55043711bf56db8943432a384e2"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "09487e06b8ee04b9de67d8b636a71fa8ca6fcf933fb653ed98be1d534b4d79be"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "25b607b7a6118361e2a550257a4468723abbc1cae62cc8af924e9ed87ccf26a1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.pkg.tar.zst",
        "size": 71306694,
        "sha256": "0fed6101f03ef57c1c352e598356b932ea0d3ccdbb2f32ac6492a30e71c4041f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "096f34582efb3f58c3e0f75eb327e9536927777cf0230553c98db94e7cef469f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.rpm",
        "size": 103469612,
        "sha256": "d11767b797d1c76235be54259b388935b252fbebaef50f8aa916ca44566830d0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1bef90edb27d29f43070956707690e3027430fb6281a1dc60c8de60212f33980"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-macos-aarch64-nightly.zip",
        "size": 48224774,
        "sha256": "6ea3c3c24434a4aef4813936802bd3cfcaa8a3ded8603a70881543bff7a07832"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261205.47465011455.1.gcacf3ebba787-windows-x86_64-nightly.zip",
        "size": 51709636,
        "sha256": "ccecb1b2b520f0cb97edf49770cb5c2bcc811165f531a8b39c2870e6aca35725"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12647,
        "sha256": "c3c916e32bb7a8be32f452cc8ba131ba72e04bef6df8e879e3c70530ce2dfecf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "e640f8a55736c1480d80e8bbd5da4acb31ef42b8fd16f65e8b538e1ef0682086"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a",
    "version": "0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a",
    "publishedAt": "2026-12-05T00:52:09Z",
    "reconciledAt": "2026-12-06T02:18:07.213Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.AppImage",
        "size": 33860104,
        "sha256": "8241d89ead0242da2531548ea2ee12bf571ef3e04846bda072c371ffc155c9f2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "065647b8320915d8e5b15923a85581e94a781f0ffe7f7eecc777d07b9a602f6a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.AppImage.zsync",
        "size": 116073,
        "sha256": "ff00fed80d1f3a33ed3d33bdeecf0a0f28d01df1759b2270c96f4a943d9872ad"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3cf6b7612ec767a8bbf087b320c5df86961fcc05139a2b5b7f3b8f6c7da67aee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.deb",
        "size": 37330988,
        "sha256": "0ae8432c00af84c232f4ec3a38182d1b2ade2f103a5fccaf5ff721eb7280803b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b7d200f1e3114b9e3674302cc64fb0054cb4c35f0cce0210f843c112ade5734c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.flatpak",
        "size": 24329400,
        "sha256": "ca8d470bd16be16977d26ba80d68ae4a0729d8a315e02d4c1d59812f5ccad822"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2194259cc16df7d9fd090cc060b3d41d09b56f097afb89f54b1b4c1a080b42a1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e186f00d53b820db16d39e0de7d5464ebc79bfde3c764cca0bb11eb671e57ba8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "79a7a32867ff899b788d4eafd900d417824326089b184f8bc9fd06f517ea50eb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.pkg.tar.zst",
        "size": 25128136,
        "sha256": "44b16d9600fea19cdc341675e75ab9928905899741200e896d1d3727e6caa099"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dc34e19de15392cecc4c4218e750584cfb76f0923f8e7b3aa83df8a7f9965a1b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.rpm",
        "size": 36932697,
        "sha256": "71603c3795970c4a5b52d52b89098fbac77f8f6e3859d3c353c9c618d0f711e7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7eb1546b86415bff7a4bd45cfd830419b68a925d7fcc0cc694da66063a8b57fa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64-nightly.tar.gz",
        "size": 24943723,
        "sha256": "8eea8f247c24af25fd546fcfbd066f32419b031818c250061845f6f8a0370e6c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "597488bd60c76156739d9ea204bd79b6c68a1440c6465e57bda563453c03dd70"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.AppImage",
        "size": 36022776,
        "sha256": "b95fbc369025d75bb6eefc24013cf28d209d7eb146cfdb3df61a5b2e0ba804dd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "473339002e1f3a8bbb8a164a73a837e70715bca10b01c04d9700b36514c6d571"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.AppImage.zsync",
        "size": 123463,
        "sha256": "7a55d4122bb3a0c6cb7a71cdaed629d6a3381fc219f2aa78dcff1a141e6156c6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "59e5314133b384ca6a8fc02b2fc5ea566bbd222876af19017ccd49530d27cb8f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.deb",
        "size": 38889574,
        "sha256": "ee4367facafa239efc4bf38e2fff027e6acec1660130fd26a170f81f254c2301"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0d1cadfe224b5dc77318d1011d0d62c88088769cb1d398a65dea7e6319f009a8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.flatpak",
        "size": 27221760,
        "sha256": "a07ef2c418ca468a20f2a64df90b87786fa0204264eddbbaf599cef4dba6037f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fbd056d86e7b25d53e6747f582e670317598cc7a0406a8014310088c4a7185b6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e735bb92783a2253a05913a6390ccbe8198e18ddedb08bc7af3672bff50603ab"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "c75a49d00af15f16843ff3647719921630fd1228724750c71edffd25f146dfd4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.pkg.tar.zst",
        "size": 28962640,
        "sha256": "b92af7b721a3e5ddae8c5d78eca3b14343c606792b0ca994241672e1fcb299f1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7f06e7a09dc70a5e7912f4cc633497324e76330b3bc22ae6186cb7b3daabaf32"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.rpm",
        "size": 38625172,
        "sha256": "fd1d163be13d2b3d8994302bf8ad5d932dff1ddb151498f51e272d3b892053cf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3f2103c65c1c6c528e772be15484f0db7d8794c5f1bd127e7a803de6f2980de1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-macos-aarch64-nightly.zip",
        "size": 22896740,
        "sha256": "f0c1900079dba1ca81fc1da822b235bb2d32af32924191f8c44afb22928200f6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261205.47453474976.1.ga9ee73d5aa3a-windows-x86_64-nightly.zip",
        "size": 24210083,
        "sha256": "62733194df18aef082f82dfb60f77c5500cde01e4cee2bbf680fbb73ab3b9c17"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12311,
        "sha256": "6c561ada24d67cc1efb9b069afed70ff383c51ec744c247537c4efad63e37c2d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4943,
        "sha256": "6e9f90d4aafac893485c07b402f2ca2fc51e56ec9c27252340ae8ebcadf2aeb9"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a",
    "version": "0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a",
    "publishedAt": "2026-12-05T02:31:45Z",
    "reconciledAt": "2026-12-06T02:18:08.483Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.AppImage",
        "size": 138353160,
        "sha256": "1e2aec7199090e36cb9ac87d4344171c23c60cf864b97feb5e63bc331ef73fbf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0752c76f5da5324bee752c4b0a1bde4f287db4b63faae5327e90bc213a0c3348"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.AppImage.zsync",
        "size": 236790,
        "sha256": "bab1ff6015b59f523f79714f938fcd672feed7e5b928239e3e4e618c6c34a519"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e9bbf95e7dff19d15d3c9c18a99c6c87513a9270e07a9b90449b455cda20df24"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.deb",
        "size": 151544676,
        "sha256": "673533e398c7059353bd802d3f6df938ecf278868a3c6495a6ea6797b806454c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6190bd89d3c67e64b5bf1c57878ebd023fd7f5c311d1b70641b658069aa0555d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.flatpak",
        "size": 97631520,
        "sha256": "8c11440767f7df799d1fe3273916fe387912692daf7e242bdad42cb8cea05047"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0c771118b58d80b487e92ce442276ec7213fa61130e2bf00077df1545de8dbd0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "098103c3bca8bd0c19e5365d214ee1cdb43f2565b773e8154987b878c4b7b598"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "ca0f2e1a8c5706141a9a889179f6a197a1b1c03e505e2d13b85eeba9265004c1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.pkg.tar.zst",
        "size": 108088729,
        "sha256": "5d0311610b4f918215650e5db7aaf872e80edfc6681a7d1a6da3c66b01d661db"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fcbe5f907313fbc332d5a37a99c5615f64d31c6def9a0445384541a75b2cbe23"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.rpm",
        "size": 150483237,
        "sha256": "ae2f708d54a0cbd83e28dee8cfc7b249238593c43e78a7369f329fa3434fc8cb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "63ff8c31eec7cd571754d0c671365703e3c39bf6258e6c2a2860093d0809aaa9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64-nightly.tar.gz",
        "size": 97959791,
        "sha256": "bc918451da36c5d3f2e80b61acb6ca29217e448eba139260c4e5052736747f81"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4d0c63d68f994f681435d218d50f3507af95921fec0a5d4decc2a30aa712c406"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.AppImage",
        "size": 144062968,
        "sha256": "dd9b14cdc0ef3caeda458492ee5edcd800fc25ecd619a18e03a3db9ab8b2aadc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0506aed7c92e7ee37d266dd4cd693e27da69415ab3e34b71f83b8b41c06a9846"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.AppImage.zsync",
        "size": 246546,
        "sha256": "20404d84afee1885c0f4f25a36b71c8502d9a934be8ab54b9d434b81323a3147"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b47b2ac2751979ba08cb65021d43dc58ac16a3693ffe6f8a39f8b23b7b74752b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.deb",
        "size": 156668466,
        "sha256": "a515c331f01206d61a5c989692a3d35c266157a79cdb7968171e52d5a9c87bb0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "bb99348d8f77989a07534c6f0f4532985119df07bc361b4ebb3c50453ba95e9c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.flatpak",
        "size": 104160792,
        "sha256": "c1db2b41280573ab1c6e7bd552190761ef28e7c2d230126da08c85b0b62115ba"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "28c03e4f1486a53c5a3ac0f4c7ab389cb02cacb8d1ebd5e7507f6d75c740ff84"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1bc8851b94e1c3d2532123553d2adb294d87c73ba986839bca93086cc7b3b86a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "56b74f0aca059f7d44c653d6b1393abfdb5637f998ce11082c0f02d6bf3f3f03"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.pkg.tar.zst",
        "size": 111972082,
        "sha256": "b238c367cee6a13a85d9228552ef069cbe404304de7d8190bb09046c022e981b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "83b334eba938ea9c058f9a8057934011d3d7de993fedcdf1a33d703cff2c7354"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.rpm",
        "size": 155772074,
        "sha256": "a31a09480d968374ac7b501ca2ef37c31d99556aadf3b5f035f07a81f9343303"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ea3dbefa4487a038f04d5826a435d32a5134f9249614137988b41b049c091ae5"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-macos-aarch64-nightly.zip",
        "size": 91067709,
        "sha256": "113ac231b7f4e182c6a83978e4e59b35e2140c90fa10ab627c03e28de6b70830"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261205.47462732684.1.g1c3555e97a8a-windows-x86_64-nightly.zip",
        "size": 89906472,
        "sha256": "db0296e919cf9fd338fdb6ae2baecfdc08ab43ae4741fd7b375a849a9f27bc19"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12654,
        "sha256": "c51a9aad420c6af32458a58fa07f8ebce3e96bb36977f1bccc32030f51bd7b1f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5071,
        "sha256": "f960f79c692035d6fdaacbe750e56b81bf5f71f8e0cd599e48fa9b2dc25bddf4"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "version": "0.18.1-nightly.20261130.46342081301.1.gd73600f01fb1",
    "publishedAt": "2026-11-30T03:20:14Z",
    "reconciledAt": "2026-12-06T02:18:09.295Z",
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
    "reconciledAt": "2026-12-06T02:18:09.869Z",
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
    "tag": "v0.4.1-nightly.20261204.47273852971.1.g736c62544426",
    "version": "0.4.1-nightly.20261204.47273852971.1.g736c62544426",
    "publishedAt": "2026-12-04T06:08:28Z",
    "reconciledAt": "2026-12-06T02:18:10.429Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage",
        "size": 71051784,
        "sha256": "61d404429938bfbe32159254d9c22494d17227e7dcdbdef611a1fb09afd77f2d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8b35abe2ad6514ebf770a94f15d06ff64f536865f580735c1450a785bab4417c"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.zsync",
        "size": 243203,
        "sha256": "601759b04395e051259b90290cb46902f1204b81e3c7591b4446add75cacc990"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "38b98f9ce83367d33a9ef63d379a25cef559e27fd8304ddbcb513812aa651c44"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.deb",
        "size": 75005956,
        "sha256": "c3ea1442adffad9ee53b5c6debab18489acd1f2955ede2315c3e72e95eb3b4df"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "29069dd0ac88aa40b7493c750230e8788c67031a34ad2b8e7a465bd0b3a10072"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.flatpak",
        "size": 60142280,
        "sha256": "752b4b475ee86a02d0d9505358ec2996dec0b2090c6e558bd9d2954898495ba8"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0d503b53c7f6dc1525c0b2a5f63cd12ab806ae5980f5f8ccfa724428db29c0a9"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "17efee09e0c8466713303a15cf4b6c52810970df65a7a4e91942ccc99423892f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "36a7c6df70417e2303ab05ba9963fdccd0b14bb6db72e95464895238fc0776e1"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.pkg.tar.zst",
        "size": 63609922,
        "sha256": "771a6455e846257ffd0df363a8f7facc46adcbeffbe3e84c510ded04f9322d82"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "67dd80f0e7d91d04e9de96f1bef4dd60ab17cf232cffbc1c2c1a761cf1c01368"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.rpm",
        "size": 74594958,
        "sha256": "ca8b7945dc5346792cc09263f10e9300be87dbeb9d28311457b3e5c1d465e089"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a6784f6fd5595ab2c93ff8ad30f66eaa862ee9248f8861ec8ee81d46ef424e98"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64-nightly.tar.gz",
        "size": 48635477,
        "sha256": "73d8f1a58132372a8ea09025f81643d2250ff097ebcd62cf14a8312a3d23a88e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6a512d6b110de77f8f69e5646a3347a62536a5ffd99808b6f319afa679dbe2fa"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage",
        "size": 73603576,
        "sha256": "df41c184b51183b849ee0f50f71a31db550af27b9d10d0cb4f90f2c747691b8e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a5d06d0955bd10fcc14a27c9317cd577709762156c3dd2dad7c5efe0f7b231bc"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.zsync",
        "size": 251923,
        "sha256": "31396d886bc55705f6112fff3bdbad355b2cbcb085ff34d2a2514b4413a435f6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2c2811d85a839a6aff58347fad0b8bcbfc683f91988bb29b119900d5350ccc63"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.deb",
        "size": 76881270,
        "sha256": "55577a0cb7ee620be620d936c79be13e0bf6fe92330ad54f5be9195188257622"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f7e6d0303b484d733355cb020b98fc6e2cde8f8ca565a48d6f78f4f52eeff218"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.flatpak",
        "size": 63110544,
        "sha256": "7d480e5b835fec3ebf9a462b3264fb792075f86b61ee9009bc89db7108ca7f69"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3267317065d80f6e82f769b37aadc5e6501d5a6b17d55d9bc6fdada1d91fca03"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7e8854290ecda70a582f719a1a49157a91b8f9f206831e36266764c3acb695a7"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.oci.sig",
        "size": 391,
        "sha256": "5c1492097b467bf48676f2a1bd6cf3cc4279b12bc7bb50da9cd6e63081b68aa6"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.pkg.tar.zst",
        "size": 65205084,
        "sha256": "13e555e9e807d112a02479fdd201d6a7023f9450b5aa3d4140eefda37696f9a2"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fa44ffc6b4389d1eb1e19258c204dd9bc08dc0cbe64f5e4f10376d9748c53d3c"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.rpm",
        "size": 76600991,
        "sha256": "12423e2f07cc7d8dae7fa6efb19173084cac223300b0d54da064fcdedbbf4912"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b93bea50482e1e98d8c4c8b51588d7ef410b20f660f7bc58ef5677d2a640c17d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-macos-aarch64-nightly.zip",
        "size": 44658862,
        "sha256": "19e62c9730838be173ec9fac6eacb5e492edd9c97976e289c0d89ec49bc8b9ca"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261204.47273852971.1.g736c62544426-windows-x86_64-nightly.zip",
        "size": 46080218,
        "sha256": "03b5f824edc91099e744db465c482e1b9af591ee22a8cddff5b3d34cf65dab57"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12746,
        "sha256": "1c68b4ba4e63570750313978d9e2576f5205de8584b06365bd6fc568d67b7482"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5103,
        "sha256": "5e88021dd3b65085f199c962baa599f66bd0f56c696104e67488a4cfe23d2cae"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e",
    "version": "0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e",
    "publishedAt": "2026-12-05T08:05:14Z",
    "reconciledAt": "2026-12-06T02:18:11.323Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12484,
        "sha256": "ad3afa09095cc85532d308171844f90e8469ec8d00dab06e12ffa714518090c8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "1875d26cd9e73a2a698848c16ec1779b8614f2cb0316505275dbfd9c820185cc"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.AppImage",
        "size": 150383112,
        "sha256": "85d8cb989905cdc7b43c0d347f6b43951a9491385462d6d09734663b60253f22"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "2965a4c2e98eb05e99b6d7c0e8b921a5ef5192493ef1bd2585f1af368bbe89ee"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.AppImage.zsync",
        "size": 257345,
        "sha256": "5eedd7d017e0c325656cd0587e7c4d5571da98fd02554175ee9de0ffa566d2e0"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9ff159e80fe8d20a9495a2f8b10417ed6c8f01e151efe68dd5f7d9858eedc9a7"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.deb",
        "size": 166184418,
        "sha256": "e44becf836f6bae7ee254048913f739dc252969dad2752417fabb2b564fff90e"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "dcec3073a830830f004b8d60296a4bab511e4dbf5e1159f47f6ab62da854ff71"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.flatpak",
        "size": 102760152,
        "sha256": "1f0c6ba010c13744598d8866842955bf9876d5d618808e97402ea3161b3f2791"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d2f45cd86e60d2a79ea708d2186768f9ad4aedfab96c1ca376518954b0339a41"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "19d1d7d9dfdf5d851bd3c1717df1614ff7b7cb344b6d3ee04a04fb8fc4559562"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "8e3eb0d65b5ff9d3451f64a62797136ccb268d751730b9a4e0b4b5d9e6b3541e"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.pkg.tar.zst",
        "size": 114364268,
        "sha256": "7ce75c1abc8d97547884c9e63c0663a2c5616da06064682bf74be6c6aabe9275"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5cec6656174c20ae28db9fe96c8ca8aab8ad5cf7c035dd9baa2747d52e2d2041"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.rpm",
        "size": 164955511,
        "sha256": "d8d0db161e481a4b3a08b776f47e89fa8cc08a6d431e42cb34b4f42e62af36f9"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "85c52906f0b767d95ce4b0d3412a8fc4c1df5363a1cf6243ba65eab9443176df"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64-nightly.tar.gz",
        "size": 117184470,
        "sha256": "b92e05f5ae6c5b785b6bf276e063fbdd32453b94f44dabd09f41229e168c50fa"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "df60bd2d1b1e39fcadb9dca27785deec86de3ba51e7c578509e6303bfea64f51"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.AppImage",
        "size": 156068344,
        "sha256": "0b9ecb2eb8fcc56858d057737547baab4a9f38e64b6c29b00aa3172e112a11d7"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "22248546489a3b33803c89bd8747763fdc901691da235e46f83aac367ae54a78"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.AppImage.zsync",
        "size": 267059,
        "sha256": "4a959891a32e8b6be83a1753d2e33b1c75cfc48c4a219f008c8790b5bdcb9779"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e0cd475a27283ee45454f645a96d5842acf1cb1807a4e389165709e7f33f6190"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.deb",
        "size": 170470750,
        "sha256": "e715cd4d92e36e45618c514c30663caa5e8922270142bfae2a928278c58deba7"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b540ff3afcc8e6d83fa7e0673817a70bda4d5fbd98180b138dd355c2a6a2a0dc"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.flatpak",
        "size": 109354896,
        "sha256": "34fe8c90caf31a64b87fe5e69623fe685c26e18d9dd0632cc9c970dd28a00fe4"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "32f08ed7bf5a1d412442318365ebe36c765c46888956e22f6d34fa0807146060"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4071fa7c0d5aa64631e648e8107edf2d6e6397925cbb2e974ec647e4934bf212"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "156a50d4996c2904602de3e18a9efa756cd155dec15d1a2b7ca66bce1808653f"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.pkg.tar.zst",
        "size": 117965207,
        "sha256": "6e73e6be5569bdef6038191b5022ab195f78e70f81ae98bef5b7d4fd3cbc3114"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8337d25fcd2621fcb6befebf334c32256129c2b66012586d637a67c608799b8d"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.rpm",
        "size": 169480235,
        "sha256": "0201c08f48df3fcfd1b5793a60142a8da4c29920df30ec0c9e605c48d83be45b"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "55eded2d5756cb63e029b2c4aaa91541b3264c87de0d6b7c745306073ed6205c"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-macos-aarch64-nightly.zip",
        "size": 108254505,
        "sha256": "cc0e17253f398ee0b943e24d31771ba305127680fb59a53664958ddbd09e46d0"
      },
      {
        "name": "wordcraft-0.20.1-nightly.20261205.47491966738.1.ga4ad65c3721e-windows-x86_64-nightly.zip",
        "size": 105604189,
        "sha256": "6aaf9e1d622c3816c6a477f929604919960ddd094276d4cfe2b2ae5b5d66aa66"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261205.47484394867.1.g0eff297515fa",
    "version": "0.21.0-nightly.20261205.47484394867.1.g0eff297515fa",
    "publishedAt": "2026-12-05T06:05:17Z",
    "reconciledAt": "2026-12-06T02:18:12.087Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 12558,
        "sha256": "2e1cb186d0c853147b70c5092927f3abd2f2dff67dab50484fa4e62e5a7cc6a3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5039,
        "sha256": "3ae5ee4fe9cbc308da5c4185f0214ce469e479204a44db0fa6b88a3793e4873f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.AppImage",
        "size": 25692680,
        "sha256": "64809493fdeebf1f742bf06128b239aa88e13315ca5f8d1a89e1e4b49ed32e47"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4b5f1d4e60314c42873820dfafc0af7df31f3beb555ca799197751ef148adb0e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.AppImage.zsync",
        "size": 88163,
        "sha256": "1aacd7fabc362e0b9f4d10cda4d3cad084be2fcb642e040980064ef30fe03bcc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f403b82242f0c4e12ec12045d0419306375c5763170cdb221f02c9c110484f5a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.deb",
        "size": 28732976,
        "sha256": "84081f4e7c74e426fb14ea1d17684c888168fff3b3b67ee42a32b26d2d802faf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8bdb8b529320a399f693e79f5ae3820f54c8fa9b6a805ccf06777dfb43ced783"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.flatpak",
        "size": 17179392,
        "sha256": "cf6b9f7bc5706e1999a4db998eb6b31917bbee53555fd0c472bb1e3c7bf332af"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3203ff78244875497b1a8856b7edf5329618fc70767b5322f887cf2a52c3d094"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "23f462cffd69d23927028c91c6e022a549e3feedc14ec49fc18fe66960512279"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "69c552161b4e9ee2f66185085b36bc9f5d81c802c5b08a2f7c519e4acb63a0cd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.pkg.tar.zst",
        "size": 18838787,
        "sha256": "0303327a702de734811be5ea833807a176aa4ec0a6329b53b66ebccaca687549"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4cc83472cfd32b45eb0009df783bbcbcb6bd292b81d61cd4efb7d4cf5c0f7cd3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.rpm",
        "size": 28429488,
        "sha256": "6261762067e19c41ed9dcab5e294a0dc9a2acdec58b15b694f3dbb933297bc3b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7477bc44af33d2a919bdaddfb8c196361d70f41705fdc79020292aa0b69577c1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64-nightly.tar.gz",
        "size": 27149260,
        "sha256": "cd8a73d0cd73d7ca574bcb793b6b06b8be8ece28d283a44af5e00727133018f4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "81401fb5187b0a85ed6813e03bc15315bfbd7fc55039d6c53521d763c1e15c0c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.AppImage",
        "size": 27683320,
        "sha256": "67e91a5ea20a4aadfc5f4cfda99f15b835d24eabe580ff3366820beb80727403"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "66eb34c3cc23c3a6d0d61f72d37759ca91eb5bc34d61a2d0cf0bf892da23cc99"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.AppImage.zsync",
        "size": 94965,
        "sha256": "a192a663d666b594071508fef1b0842c2241398e68b5dec8986674045bf046c9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "06705c9a9a4f59dfc091ca6a67dba44e314348ade4861d87cc05d1e7117fc14c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.deb",
        "size": 30315852,
        "sha256": "419c48c5c640b54d576eccd630805ff91ffbb15b1cdce69d0e2b3f9e4572bf77"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c3de531c0fef53b4ca5228346ccccc28e75b44b362791ede7397b91647b81ddd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.flatpak",
        "size": 19483408,
        "sha256": "c94b2a9c612dbcff9c006ab240e175f2f03a244851b9dc5d9e75154d45a1fde0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0febe55d2e9d80b40f38380864201535e55f02cae6ff19b7efbc66c7856d99fa"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d216eff9361aba888b4a02c07de05e69244af6b8724978cbfa0ee80a15b1e3ab"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "8d6f20eb175368892dedc91441e546c326d8b99eb050e37292a76036d69021ce"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.pkg.tar.zst",
        "size": 19370727,
        "sha256": "9da558fd9e086cdcd2721e84766fab634bddaf9429e9d90c780e51676fbe9928"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "32ffaf5d77e9a5976a647258736fbf0b3b6a99de4746de8c283a484dba7e5bc0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.rpm",
        "size": 30103262,
        "sha256": "211cc95b2262ef963720ef11d8cf32c89d032a8eb98de8da3b2f2cc185dc5584"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "860ba4ab249afcdee6a830d34c169a29e5f57752d0b5a10d739ab5c64bce63f1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-macos-aarch64-nightly.zip",
        "size": 21885426,
        "sha256": "4f42919ef5cf5d23140e807b0c51fa937c595686dcab2b0f5ea3c40d3dba3251"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261205.47484394867.1.g0eff297515fa-windows-x86_64-nightly.zip",
        "size": 21871760,
        "sha256": "fd55045031bb7d90df91a3bf53046a4a9bbbc4ef234d9250f32320883894169c"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261206.47591050947.1.g053061d820d1",
    "version": "0.20.0-nightly.20261206.47591050947.1.g053061d820d1",
    "publishedAt": "2026-12-06T01:50:52Z",
    "reconciledAt": "2026-12-06T02:18:13.122Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.AppImage",
        "size": 122792456,
        "sha256": "845f47389d79ef80f38d96563d6de60dc187a20353524a1767911faaf9508c70"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1faafd83626aa9ea06b009beb438d03cf79279af3ad68437c883c25f9a357a29"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.AppImage.zsync",
        "size": 210193,
        "sha256": "b2f0569d8ba804461e0ef1594f99d240276c5bc767907b437b50c4865512f122"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9d0725941ce238b68f5a24aca6b201b9e82aff948913f01cb1f5083fa73a9c07"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.deb",
        "size": 134861482,
        "sha256": "b70dfe4a92771e0cb41e823c90cc2b997c7292657e0bd69a370bb14a0695440b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8290d81a1c38f992de161054a8abbb5b19191e62335f07a7dbb3bb26d4e74fdc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.flatpak",
        "size": 85062432,
        "sha256": "651853d20a6be3c16ceb6e3493dc7a70c1fd9ca9e2afcffb2e45fa906b977464"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c73fbf182ab6e488972932ec2ab89e09a923992781e770a28a17c7040a1d7754"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "75b2085c2c58355b22e9d9dd4262075f9982b839d0dfb21509cad382b8bc8971"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "cdce1c7d4902b787fd92f2ea0b57bb8ba460d83692e79e1d17b97c12b0cbef8d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.pkg.tar.zst",
        "size": 94147095,
        "sha256": "78b704ef722e45842d0ddfb56e62397086840f6792cd961705027513e3690e19"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a2d320aded9a34f72ea9a5a043b855a06b5d2dff9082ce31629fb044ca5331a5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.rpm",
        "size": 134084629,
        "sha256": "894ce5fa802306420ceb1f3b52f901a4b61fc9eba3f05e0ba4297eb69c948a60"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "94f146a919220a52476d2c578cff339b19f3a413aedbfe9d02386376026bff86"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64-nightly.tar.gz",
        "size": 95028774,
        "sha256": "6b023bf14d6a418d6a2104acda6f9356687dc14d294d7b3c7f17408bced78add"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3c545b83e86c3d3333b1aba235f5f02b9203c43aa42ea67d870f396caab9195f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.AppImage",
        "size": 127273464,
        "sha256": "c1455b47dc29d99223f1100e8c5aa657a32498782a0b4bbdc12895b9b2703c00"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2e6b65363c94a5370541029ac55f65a4638e2f1e8f306b304c589f20e1e5bb00"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.AppImage.zsync",
        "size": 217849,
        "sha256": "a966d0a3769ae95918bc970ff69a58d2ec1e36ac6721ddbce94bcd33de6c85f9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e31b2739a5cb821d6bf500dd3690becce3b6e66844d3a5242eb23cbc902e66d8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.deb",
        "size": 139384484,
        "sha256": "b0548231347f0462be48a22a09858b7463654cc72eb0e1171094c9a054e9b78c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c778847954e9caaabd56a7c295277f09a4e84ff87b89f83f18ffd5e9e27eb180"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.flatpak",
        "size": 90176368,
        "sha256": "0fe8ad40267d4b3953767066bcc5ec044c6729ee17c38b4bd017672d5b48edc3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e80936455d3473159aa4b5f8db8389f502e766ead548fa53e818cfd3fa04d996"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "38ef3fa80b4b1767d3e891dff519b97028317066e50ea7ef8a2d7933577c971c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "000816e7676267d66faa3238ff10102ad708a3b32034b3e9a893f868b484efc2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.pkg.tar.zst",
        "size": 97135050,
        "sha256": "4268ca6e9cd00965fc3243e00724855f03fe193dec3ece7dea2633eb0a2cbf4c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "66c7e1e285275d2348057c83df0021fcf278ec48b745f19df11cce13fa4f67df"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.rpm",
        "size": 138753070,
        "sha256": "507bf9ae3ea92ba84767f319b415bd6f0e71626739b582439d6f936c3f4e1db6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bfbb1b35c8e9a2416e66bb71ac24a0f0406fa4376d73257898e0dabb1f5ff8e0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-macos-aarch64-nightly.zip",
        "size": 85939457,
        "sha256": "1b47d1d24a5eb0469709b35a497008dc6d59ec1a17a6a43ba6c1de375f1328e9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261206.47591050947.1.g053061d820d1-windows-x86_64-nightly.zip",
        "size": 85891654,
        "sha256": "bcceedfdd26e9eee79b845c14e898cb41974921ed76c90d97377568388be1cc3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12477,
        "sha256": "c06a7aa49f724964438491f210b17a9306aa917bac2d8bf657ca493dee4a8acf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "e540f80a75dd8a8f7e6ab77198245d5d718555aeb180c9ff3945955c8768d367"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544",
    "version": "0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544",
    "publishedAt": "2026-12-05T01:34:48Z",
    "reconciledAt": "2026-12-06T02:18:14.078Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.AppImage",
        "size": 85592584,
        "sha256": "09cf1c05b2accd6d244fc719360e6673410b43a9ba82ef5644bfc6db8bfe626a"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "966bccd2197643a95a1fc59b2f1aa76789bebf152dea4da0b5f18e3027cc5e33"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.AppImage.zsync",
        "size": 292895,
        "sha256": "834502ad4f26fd8c4392f33681bff38ff6ff3d704760b5b12d2ab9e97ac99616"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fd0d241f2e01b04387827999c1a23bda847575055e1abcc55e5986ae80364cd8"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.deb",
        "size": 94129062,
        "sha256": "7023004289eef4c19f29261d43eeee5c483cef973971dd2984e9c267777f9c09"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "735f4793e0c5cbd9892f0c555ef3cd68049ac893a29fad594d420abca0476b75"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.flatpak",
        "size": 61329280,
        "sha256": "9d6806dbe74468c5e476b8bce1056f908e2c1b86323ba2ca177b1f6a1262f5fe"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "08f928728526b73ff843cc5702cb69322c604b01214a7b9dd0d3a1be1fc7495b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5fa44bd4bdd25375c91da1747bf8095459e8454132ffa3d6bac50b8e9bad6628"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "cae82dd92d0bea0f9ffc157a842507402642569efbb548bef67cf6efe56f2435"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.pkg.tar.zst",
        "size": 68203795,
        "sha256": "9a8043afff7d88a88acde1791076cfaf0d7fc193237211b89a88c3913ef88569"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8c889d2021170da7fcda72f4a0b48d56e949014308ee79d749f05e4092ed374e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.rpm",
        "size": 93344794,
        "sha256": "e12f12f96d42a2d0e3cb9ad6bab48667bf64d6a042d82567aae829375249413e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "521f47caa56559f0773250b5f5c2466728f761d6f7843f479765ff8b034a86cf"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64-nightly.tar.gz",
        "size": 63178337,
        "sha256": "86d35c3902758bc162ca64198ac8065b5f78d43518ad7617c513e5ad352c537c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c3c45bc97ade2566dcf6f41e77096d26b03881958d1f1f032c4b30a997daf91c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.AppImage",
        "size": 89602552,
        "sha256": "4ba2b6bcbc7a7d58358eb170915ed01814ecd932952a5c49b4edaeaf43d1d160"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b23c5c51f99713bd03fa5cbfc946c8fc9ed19061d0d2a01599fc881400aa944c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.AppImage.zsync",
        "size": 306599,
        "sha256": "57ba7aa2d9f0b6a7001091332165832262993aff2a52fc0a923a7580b93afd24"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "40eb3e2b084918340d477677212c890f1d4614f6e84cd4c3b427f4716895645e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.deb",
        "size": 97198522,
        "sha256": "c2500d5fb2908afae4dc7cd3a4c7879e9ba64f415d8e707b97cc5456a9235884"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "edc262aaaee6c5a691b3d3878472a9d9880160090a627907e9ca6e40dde51b0b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.flatpak",
        "size": 66457504,
        "sha256": "f606a051f37700cf34f0bb29a6ff809358f33f0ac473a1e3b89bade220b63625"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "409c65666b2cd2f84ba19d470f750cae644cb407114cd34b17e470fe65c140b0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "a184eba1c764c2ae17943b74b7ca7f515c79cd26f437ecbbc7f8a0d89d753e29"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "a5e2b10275426996698ee2c2497b1d9d35a7e83ff2be05269adc6c91acd6af3c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.pkg.tar.zst",
        "size": 71217313,
        "sha256": "137acd3afe76b1a04731db81daebabea28ceb12dd3723acc012ecd01fc2a4e46"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fc271a1a6c74c34bcd83ea1beaf8082a45c9d0bf8ccb960c312fad83703036f6"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.rpm",
        "size": 96597043,
        "sha256": "c9556f264fb9e9792e44a7183b3b96e442c9bf781df4032dea388827248cf473"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "265871b92f9b726a50d1fc8137fcda29d3089caf766f56527fea0131a9955282"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-macos-aarch64-nightly.zip",
        "size": 56646169,
        "sha256": "6a5f054de06c4e4e5c05c7175a05e118332f4eaeb4a252f3aeb140d12b083041"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261205.47456618767.1.g0fcbe92a4544-windows-x86_64-nightly.zip",
        "size": 56466770,
        "sha256": "e69c481cdc6c50506063c37f3f8a539d7d75041eefc832cbace632aa18c845f5"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12384,
        "sha256": "15d984ca2793e6f738a5d2b562567f049221f5722d488ec92912b953ef59d5cc"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 4975,
        "sha256": "ccd31efe0daec8f53c0ba90022c4fcceb19423a0a1d0d22502437041b9007103"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261205.47473794189.1.gfe6195d20704",
    "version": "0.20.0-nightly.20261205.47473794189.1.gfe6195d20704",
    "publishedAt": "2026-12-05T04:13:01Z",
    "reconciledAt": "2026-12-06T02:18:15.040Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.AppImage",
        "size": 57944584,
        "sha256": "28a7b1508b9f41d4196530eb63eb8d1a3460d79624589a25489bc19be4ca2e09"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cc800b8ceb38b3dab89d12b5177835d498e7d6d2ece215cf482c82d392e00e04"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.AppImage.zsync",
        "size": 198397,
        "sha256": "7a383ee8e9db28436d4e66c9ac492277f08a4cc6dfc530841c183457c5b32414"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "725c36dee44b1f42d3bedaa10e23c38554093142f128a7ea1d610351797aca0c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.deb",
        "size": 63315802,
        "sha256": "01b34412f5587d8c61cba005166e4bc5a205996d0dec21c773911a8157d9c220"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "973307b580ed9cedc9e0027465510ed5b4c1eda8d22acd7bf631baa864c6550b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.flatpak",
        "size": 42090040,
        "sha256": "34369115f937d678363cd6860c6c2dd4f90c52825a2f2c9786ac477dfe85f2cc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "137e34c1e04904053fdc027cdbb27d5d69bc14f78b2b2475f7919ce63c9dbfc8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "4cff9bb16e2857dec7f36f23403ace9a70cf88283061b352d2dd380ae92401c1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "54e13972836592e0e7bd7ce97ca999051a114790c37654d40feaf3c9d833859d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.pkg.tar.zst",
        "size": 45095422,
        "sha256": "85512d5506cf51a845b2a335e86ee58ce581a4878f6786cbff9e96765d19c370"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "bf379bc21fc031b6b3ca7c0137dfa59b76e188d1c8b958a05cb6c51a3c1aa157"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.rpm",
        "size": 62811325,
        "sha256": "e2a7082eb999004ae8f3c47bf89f8065b5ec56228221aa1bea032b4e20a6dc7a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2da573656da138e838dbd0b00291a8d5aa15f89b6457ae5d56d243f05d89d3ec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64-nightly.tar.gz",
        "size": 56499374,
        "sha256": "7b951741a4853c9d07a25ce36c02975b7a0ffd3074b0ade969580da605495163"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "18aa2ef6a175534071b0093fcb64299e62bec5b16435f1bf56a10e1192400cc1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.AppImage",
        "size": 60398072,
        "sha256": "b9ac3ad55116f366e68cc9a96395f58640d87224f25b61e1f8043eae85c7281f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5e7102d502a27a86a784f0e0d8a0f4c5af7723cefea825635f05e8f9b92d1dc0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.AppImage.zsync",
        "size": 206781,
        "sha256": "2d2b8e8efaf9ac5044bbd9bd55b967b57af819b4e50807aae6d7d6b293f7d908"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "daaa2dd908ff3576baebf0088156aae528c1edf397e3a016afeece24ab8e560d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.deb",
        "size": 65117934,
        "sha256": "da4774f0254e9b771bc607c8c036bdc09e940b0b4816fb9cf476536c4f07f186"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "50baf024bf36b2c64503bf9f24bbcc170bf2604a6c3ea23d6fdd87bf51ff25af"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.flatpak",
        "size": 45596720,
        "sha256": "8ad2916ada2ef37020943dd31fb2e1321d0c94feb1525b68003749aaf26ff061"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c6617e092b147917fd65252caf7fed5cafc7e9d23c3e73f2173125ca1494ebfd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "36fea42a54104bbc9d3e53879729b0e847b402db7676061d0f59d1a9aa52917b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "2c3dd4ad93773efaf548211758777b0f14daee1549f6b945b5c1f6d940971e87"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.pkg.tar.zst",
        "size": 47005676,
        "sha256": "086a1ac0f7f8ae0c85eca81a78215471fdf50b6378826a107e0c48ea556b0950"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5ec19f07aecc8b5edd50e2924f5da1dc9134a21389a388ddfbe7fe23459584a6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.rpm",
        "size": 64748486,
        "sha256": "0e8cd9c689ae8efecd43704be4154f01cb387c4f7d43ea5055e3f5fb9530ddf4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "18924953681212b1cc25df6d3c2fab9952e64357a7bc04b9a830f7f7170c7ddb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-macos-aarch64-nightly.zip",
        "size": 51696781,
        "sha256": "dd6440f3858f31384155fed6731b729e45da8971fe15a821ade36051e32331f0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261205.47473794189.1.gfe6195d20704-windows-x86_64-nightly.zip",
        "size": 51598705,
        "sha256": "0f8d55b7710987b2e972f8b78e6b2b045c997e74631b6c0a0d7642c121b76ffb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12471,
        "sha256": "fc84648172953f8bf0ec40d83158284827e2ee70dd0c034c636255431239e4f5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5007,
        "sha256": "5d6c620d5cb1ca29e4fe4963cc4f7629d950eea77261888385f2d03b4533cebd"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1",
    "version": "0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1",
    "publishedAt": "2026-12-05T08:05:26Z",
    "reconciledAt": "2026-12-06T02:18:15.705Z",
    "assets": [
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.AppImage",
        "size": 66136584,
        "sha256": "9251da14710396e52b5ecb41d0f69e4efd6cf6ff144468d41354ac008cf64426"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ac60da05904be59a93a3f80aa352268319c99fbff8a71a8fa8ef23fe4e338bf4"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.AppImage.zsync",
        "size": 226405,
        "sha256": "a89b6165815c76fd40d460e825a165e7335a19d2b935c0dd844739b868c35308"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7232d230b67154e1e7f1d4d620d8f09a69b9a05d5e3a3365217362f81baf9310"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.deb",
        "size": 71771080,
        "sha256": "31076e1f92eef7f3431224efd208208fd1929c97f09457bb264557d3c625c74c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7f8ec355d1cde542ddca11de86eae5b8605d071fbb2edf1910ec13938e72a2c9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.flatpak",
        "size": 49481504,
        "sha256": "d661c8720ea175e882901b01e9aa7f5c1dee1c3afb5b318f4759292602fd70e5"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3414de79a5cb8aba06f0142d1171af6d1dfd640ae87d1fa8aaa9354f56313201"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "7916df31de54ae5bbfbe09e9ee9087f4255d54126f03ebf387e151f958f37660"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.oci.sig",
        "size": 394,
        "sha256": "762e6d7a55cb19f92a853a107f392bcf22f1b63a7ba524ce452c641f13026278"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.pkg.tar.zst",
        "size": 54763940,
        "sha256": "5a5ab32c56569852493625f2b4ca28d9e7a02b8ee89d473c8bad151a8e2bbc29"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a419000dea1df4444ea1c3718c4ff2f12eb6d6d5f9a248dda601b7a691dff6e3"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.rpm",
        "size": 71079968,
        "sha256": "2492c1f6e622d4ed0efd2b0084c69dff4997e3e7f93a8d8d978a083bd53767b3"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "919f2295f3696ffd5e33948a789e78634427d7a05fb30e6de6ca640de84e349a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64-nightly.tar.gz",
        "size": 58268207,
        "sha256": "b26237f50d066efeb9a98940a22f2dcc87983c9855723e8cab40d356c3aecba9"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6809e8c40adfabaaf30ebc39d5d86b867be69770af584d349918524410b2592b"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.AppImage",
        "size": 69323256,
        "sha256": "997773ac25f491ce5a67070113aa0a15b8867df678b05465ed781f0b6ce86b51"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f3457a299d438f8b82e013fe9840b63b74d6e291fd58f4c5b8f2595da7735e65"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.AppImage.zsync",
        "size": 237295,
        "sha256": "da1be8b96b3779b4b989413310497869b726478d88dd085655075ff7585d8c8a"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "93ff86ea7b5ca785a2e4e504398e90d69a36d63c7a6da76c1123b3fda7134544"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.deb",
        "size": 74332738,
        "sha256": "28c82a240eb5cac31b90fb7e228623dbaea97edbbeb0c7888e51d5c23dcc80a0"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "69e0d8b0fc41af01d145d56b4008fa8a5957cdd5f9d90185a5ddf6da41ef6183"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.flatpak",
        "size": 53269224,
        "sha256": "cb350882f2842140813f595fba9c945ef1b40ccaa37ccb963aec50cccbb873ff"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e595379495a919ed77d5e306910eaa17e744eb7c71d10313e7bd5ceb185eff60"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "4ce4f04c9a29c8ca70ab137321c161d4480a811b765b71069e1ae1a45041d086"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "c43ed5bf703c3a5307fa15dc30d217a4cbf9ede72288bc84311402da7306a0ad"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.pkg.tar.zst",
        "size": 57287658,
        "sha256": "36631403a07ec44488eabc6ed94ce8a71a0b41d1f7a08902f141ac78d8489ef7"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a4093914caefda066a27fa6aab85c43b113424e83c52487ebba4fe16281ce4ed"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.rpm",
        "size": 73845579,
        "sha256": "6e69882288055869cda60b1d4b273769e528abb8d362ced359f71c617b9a1ea6"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4b06ea11b8deaf07a92e69fcbf293958ff9e3518f503e155094daa8c788b2d8c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-macos-aarch64-nightly.zip",
        "size": 53816736,
        "sha256": "821711c55f18ef8f7532d93bbc940b31e140932bbd07147adc1a470b75370b2c"
      },
      {
        "name": "craft-anything-0.6.1-nightly.20261205.47494664280.1.gbb3209f684b1-windows-x86_64-nightly.zip",
        "size": 55266851,
        "sha256": "be2a7d9477cdf0d044b2743d3da3c1ce4e96a5103e33d5aeb9a556baa1cb34af"
      },
      {
        "name": "NIGHTLY.json",
        "size": 12833,
        "sha256": "447ef40f1f3f59578df974406552383d6f2423f39269ccd548d01615bb03c323"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5135,
        "sha256": "fd865539fbf9ea51f4ec349a12f2efdda8b47313629890b1b7d347e3036a1c2f"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "version": "0.1.0-nightly.20261204.47284813348.1.gccfb9ba96b93",
    "publishedAt": "2026-12-04T07:50:33Z",
    "reconciledAt": "2026-12-06T02:18:16.027Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.56.0", version: "0.56.0" }, prerelease: { tag: "v0.54.0", version: "0.54.0" }, nightly: { tag: "v0.55.0-nightly.20261205.190.1", version: "0.55.0-nightly.20261205.190.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.16.0", version: "0.16.0" } },
};
