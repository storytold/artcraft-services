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
  photocraft: { tag: "v0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042", version: "0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", version: "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261222.51014840392.1.g323d3456cd12", version: "0.21.1-nightly.20261222.51014840392.1.g323d3456cd12", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", version: "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", version: "0.23.2-nightly.20261223.51282902020.1.g49dcfc2a199c", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8", version: "0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6", version: "0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe", version: "0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261223.51229406490.1.gc1906c055775", version: "0.21.0-nightly.20261223.51229406490.1.gc1906c055775", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", version: "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", version: "0.5.0-nightly.20261223.51459900616.1.g0fdb194ed159", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261223.51424123926.1.gced7afaff157", version: "0.22.0-nightly.20261223.51424123926.1.gced7afaff157", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", version: "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261223.51214406176.1.g85ace087cceb", version: "0.20.0-nightly.20261223.51214406176.1.g85ace087cceb", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2", version: "0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53", version: "0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261223.51277066909.1.g1b08a293b855", version: "0.7.0-nightly.20261223.51277066909.1.g1b08a293b855", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261223.51288253927.1.ga211239a4af6", version: "0.1.0-nightly.20261223.51288253927.1.ga211239a4af6", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85", version: "0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85", flatpak: true, appImage: true },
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
    "tag": "v0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042",
    "version": "0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042",
    "publishedAt": "2026-12-16T07:15:17Z",
    "reconciledAt": "2026-12-24T02:20:25.594Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16607,
        "sha256": "e211cdabcb6ad467bd5487323014dff2d66824b8f178703ed2691b664f163482"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-aarch64.pkg",
        "size": 116968111,
        "sha256": "885c190d3d7419269d25b20a1eb50989aec9ef8513025d70500f186496a8be5e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "40ef23caa19c49aafc8b44d8c8300cd427a49afa3ca7f2c3bf994c72878c2422"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-aarch64.tar.gz",
        "size": 160177228,
        "sha256": "f690a2d5963c928efc8725a6a7eb57525c1172bc816f915e1c3cf80c1816f73d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e3bde0b7afe42401ad95b36ae633e69756272e8847b1eb53cf1df5a2430382da"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-x86_64.pkg",
        "size": 120903418,
        "sha256": "d2a4edd206837b69b544597465e4a564d7a4e03689fcf6ecda6c82daba3db88e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "5fa5db93f3654f7c0aef6e473da074f001aa1af053c254ddfb5510d5d8008ce4"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-x86_64.tar.gz",
        "size": 165466836,
        "sha256": "5d3ae503ef7ecfe6edc5f5c9735167da78a4b88615acda9077b573d899cdbced"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "590bdd1b9d1194bf0b9a97ee514d8beddf219ceb645d489746912d1ab9a90676"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.AppImage",
        "size": 199076360,
        "sha256": "171ee04bfb0f8be4ae7a5f56bd9c360895b0bb894f30d786cf893016199faaae"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cbd6330abafe2ad2fcdf75ed841f3a1b17c96b2deec8b57d06c6c8aa86e1906a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.AppImage.zsync",
        "size": 340563,
        "sha256": "2f1ff8f381f4b4a9955a72fc22d1a6f1231e5342ea2f0047ca71c231073f1963"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "dfe92239a0d4315ccd806d4cafd520812bfab6914aa45dbc01be943bdb73b310"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.deb",
        "size": 219903308,
        "sha256": "092d8709ea3f28a842e14e9a37fff96d2dd36d75ad9a0d64ab53a3720180e081"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "91117dbc013cfc1657496bd5f29ca1b21ca8e133fa7e12fe817f822df967321f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.flatpak",
        "size": 142599792,
        "sha256": "102dc18ea2345be9f5a8accf6450cf13b45df207b70dc352000aefdebe84a06d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0e6528f76d8878d6ec4b31a19be1c9e6981bfe2e8e2eff7dbc40d723c2e2a56f"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "5e61849593d65bc47bc20dae15d241da6208c7739a9d72bf04341520917e4935"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.oci.sig",
        "size": 376,
        "sha256": "fd3955335a3e57e2d6a08c6d25325f5ff06eb843561647f9a31526940accea78"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.pkg.tar.zst",
        "size": 159477439,
        "sha256": "40d1c4e9cec60f885593fc0ab73cdddfa2313d04028df57b3a9793640f215778"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4df8445be9ce2b67de9af4af1e9e1e05241fceeb6fd46d287a2577b7de7a641c"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.rpm",
        "size": 217839209,
        "sha256": "3272ab76a9fbfbedf6f5b171728810e163ba9e6a5a4ceb55afd453e396d6740b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "dc04464255f49bc598c9a2e5ce62aed2d10394c983c49e297e0563183c8345bc"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64-nightly.tar.gz",
        "size": 151998383,
        "sha256": "2fc9df6f2c25645b768adc1cf2a3b19cc71042df100f3b9b62b9ba888f331a2d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "02d0c66ffd12d601bfedc7a7b4c2583ecd555a3e93bfac8ebe8d9507ceb4c4c2"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.AppImage",
        "size": 205801976,
        "sha256": "c043d1ae59cbf103c32b54abe34fbe4104897451e57e46abc231efe723476c59"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a008803591badb7c097daa0d1ef7d8f75bb683e9f427d568b67e23983666b815"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.AppImage.zsync",
        "size": 352055,
        "sha256": "e91fb010486d9096f9fa03f81458992152e734c87f9f7234f7de3755310b81ef"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "99c0055d4bebbd0ad185a2238792185f4ee276e36712d4bb8989fd880eb01636"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.deb",
        "size": 224784458,
        "sha256": "60451836a43ab39fb012d6a714c6465296ae8a6901326bc0dce9bed0d29b6797"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "aaa2704d0670a1f0f0823e92ce8b19e0c0bd13a6c9712483f179909271c6b133"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.flatpak",
        "size": 152158968,
        "sha256": "6cf191d6f16ab833eb06e88ee23eafa87541c7f049189adb2e358cc9fe06aba7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a4eeab00bb4666c0afa9427f39e5a2631464afcac446952307a8c84194e8e157"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "28a38cbe731b41a553b5f66663d57af430ca8c4a2a0624bab3266b4227b26090"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "52a5e8166fa508beed1a30e3f69fb220306e1ac74699ee4c09d7a41ab14d0ad7"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.pkg.tar.zst",
        "size": 163939960,
        "sha256": "7f0bc94fab554b60fa5425afe6c8a906c41b7b640dab33789aea01c15c8bf4ef"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "eae105804c002886f4f89fe9abe9a06d2bbf8d9ac331823d1da996141c88702b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.rpm",
        "size": 223210851,
        "sha256": "3c34b166cbf4c4ceee08e4756c0a45f7e28eb9a4f2c589132b110651278d1b99"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bfbddf9919ff432f2977514c88528d66b4d8c5b7b1b2702fcd0bd79f69d994c0"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-macos-aarch64-nightly.zip",
        "size": 139417386,
        "sha256": "c9496c474322ef83b2dbb85e6533ef77561b320a6b85fbe8631b4eeb2981de59"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042-windows-x86_64-nightly.zip",
        "size": 148439966,
        "sha256": "d582e203c51497d909ba666d88d984d9445a0bf56b6147d488bf42bd6c325556"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "ea3a20430011a0488f92af0106698e55cc90c86e7397ce3d22910c29d420f2e6"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "version": "0.27.0-nightly.20261223.51386875022.1.g4fb9c3339196",
    "publishedAt": "2026-12-24T01:49:01Z",
    "reconciledAt": "2026-12-24T02:20:26.922Z",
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
    "reconciledAt": "2026-12-24T02:20:28.422Z",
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
    "reconciledAt": "2026-12-24T02:20:29.542Z",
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
    "reconciledAt": "2026-12-24T02:20:31.164Z",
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
    "tag": "v0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8",
    "version": "0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8",
    "publishedAt": "2026-12-22T07:09:27Z",
    "reconciledAt": "2026-12-24T02:20:32.779Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-aarch64.pkg",
        "size": 48574251,
        "sha256": "3f92cc1dfdbc5720a11960d6c7b2f7220a3af7e9fbb2ab13bade5b7e472a3a32"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "70dfaf18cd0f0dc963664abd5cae15f621998ed61501bb2a3fc45f5e8133a51c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-aarch64.tar.gz",
        "size": 68406936,
        "sha256": "b3276ae490a73b58bac75d8fad686ad8e42600fed85499560b1a68926634ebc5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9c893a25c51fbfc26efad31419a58fb0089d8d7894ccfde3316e95962ae7399f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-x86_64.pkg",
        "size": 50324582,
        "sha256": "cbf492289d1249679f11563d7773a919916505ad0754843a6678a456a4c2a0ab"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cd2ec73e1a2a6323c7c50d670baec213a62ce66527c0c4e15cb4dbdf9f086b0d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-x86_64.tar.gz",
        "size": 70804529,
        "sha256": "42f64f9209db6e0337b9a04941c18a76fdb94e570eb0026d1fe87cf17d7970f8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7933d87745343b206f22f703f30fffa12bd1aeb2dd2d3387e078ba47579552d4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.AppImage",
        "size": 100846088,
        "sha256": "c4e29ad2c79fd87ccc3f042ed928ea19a4ef1aa3bfadb30e982a3c7e44581709"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "77e72b38758cbc9b5b5fe31110474f8568ca86531149e754a295ac4f1e8e5580"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.AppImage.zsync",
        "size": 172691,
        "sha256": "9f0577b61f8d9a586ee696de6a8e59e9876447cf171d1b46bea82f6859a183e5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9a3f8ca3555a7c790bb30fe2ba93b1201ed0b403d9d61b8a166f46d6d54d1420"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.deb",
        "size": 114662286,
        "sha256": "a09a6c80f8ad7ac9cd9ca886930f754b4472cc32e2d15b9580ca2bdd8ee49b95"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "499ee279bcf431cde0a9cab719e0c10458ba3025820751ae378fe6d3b0506a70"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.flatpak",
        "size": 66002376,
        "sha256": "879c6f4697cc8344b174ae6822c161dc8d9ef43409e3f72d5b037ee5f5b1ec69"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a37fda1e68694cb8babf637b2f247b5195055e8e247fc778a4cb0de52d0cc70b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1c593ecbda35a812407823769729da42f6bb6eb434c8a6b760a4de39bf7f0ce9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "4d10104c2fec6a3c921c6f6a177474297aa0988e13200ddae6dd96c9bfa7c804"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.pkg.tar.zst",
        "size": 77024702,
        "sha256": "eaecac3d015544ed564b6de9ca145adb6890c5ac57e05966281fe46d1d1864c6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3c3eeff03904a52a0c0a8c0a5a82893ad609e77dcdf65275726ca2c116280954"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.rpm",
        "size": 113437094,
        "sha256": "532536b6ced07f07d04f2794b52a614ecf0bc555bd09f36aad8b512516c839d8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c0d4dc5b69405c462ab19285596514830dcd7a7896ba3915d5c8f49769073aeb"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64-nightly.tar.gz",
        "size": 64077683,
        "sha256": "afdf5adeabc83b10a01bc1d2e683f32b32d80ef7b3f7831c1d0b8143ad9c1171"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "89248530796e6f38f57f63baad152a78bab6e89080933c55e359f5c4189969e1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.AppImage",
        "size": 107842040,
        "sha256": "b05054177a655e86150162f274817c6cdc7889405edd3cc3d8ed3b6dd170cbfa"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "869fa38aee1ac403bc6d80cb87499081d612bc80c5ac6621658c8fa0dc776c77"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.AppImage.zsync",
        "size": 184645,
        "sha256": "c161e270f622a748f42bd6b382df093283cb6da8f8c7e09672bc86151992f12e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "05ac66779004526c3936741c59248a471c749151d61c94f84e94a5c9928bc3ea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.deb",
        "size": 119956808,
        "sha256": "0c59671cc8b094b0d17e7fb43943a43c4447e00d1c33087aa89d4e8088db73ce"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d4c7f25163fc275e7c3c47cf4359290087773d220658792bd190a101faa21241"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.flatpak",
        "size": 74779032,
        "sha256": "66055b34db5ce9f7b9ec51efa2b5b919bd6f6f22846744cfe6558bf8d1c15aad"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6628a839308f90f287ce1ee0ff20b3558c7c753c6ec30dbf0ee9efb035c70598"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1b17eecee958a94fe94cd2f6f716b56465dee93ca135e8a2e9c04c6f5221f3d6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "d1c4f19de4dda374cd743cc4c21613105c2162570741bfab626fd54cdfd54565"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.pkg.tar.zst",
        "size": 81625843,
        "sha256": "2df7d606fcb96951f794c67386bf26b983f695248e8b7d4d5b216dd1d8cd9270"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "721709dd9d39262d174e7c57af01adaf22ac514bf4b11d3fbe347723f66f74c5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.rpm",
        "size": 119093233,
        "sha256": "c19542b324f8a57ee081d80b81781c6d2e04349d26a3c495c660cd4bf43a44ee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b8dcef0d5d86d0ee59107e608a59b2399eabc4493aa990d6489fd107fc149804"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-macos-aarch64-nightly.zip",
        "size": 55708044,
        "sha256": "27024585aeb56d20d2bf02130f93fcd41e2487f84aefd9d66c32e93c3df33400"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-macos-x86_64-nightly.zip",
        "size": 60394655,
        "sha256": "90b08ce31a6f0053db7f5d291a58869090058a940e4976252a4a96859c5493c9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261222.50977207326.1.g0bda17e35eb8-windows-x86_64-nightly.zip",
        "size": 59474383,
        "sha256": "666f1b3c71187a956b24c07fbef824944d44b0d7445b81077756f9f24ace83d5"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "edc174c0d6943e8f29eeba75fccb89cd4f455bae23756be87bb9f8c5306e7c88"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "cf59947253a20e249fbc2927527515ade0fbeb909b728552589b42ca8c2d0026"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6",
    "version": "0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6",
    "publishedAt": "2026-12-23T01:55:44Z",
    "reconciledAt": "2026-12-24T02:20:33.558Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-aarch64.pkg",
        "size": 21337013,
        "sha256": "56aa8eb65365945e461991085ab561ec094805ac57326a00a13c96214420b745"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5bee0485d596cbe03e4c3b9a17878fbb99394c8f12754f8fd0217557e09ff1ee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-aarch64.tar.gz",
        "size": 28750663,
        "sha256": "06f0ccf0060b53d7e829e6b691b17b3f6371420539f168fdef1953c71cc3dfe3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5613b74c5faad88b62dcf7da76ecccc3d16ae4f124fde27fd0f3c33ed180a31d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-x86_64.pkg",
        "size": 22188920,
        "sha256": "2152a67acf6d5af117010c3ffffd90c5be9fbfb76c3fd7abbc19b920a851319e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "8dd401000cd7f7de6a8f928e89750ee2426ddd037966c8b6c7b45f68215360a5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-x86_64.tar.gz",
        "size": 29908418,
        "sha256": "6c0bbf0cd01985bdbc7974c4c2023224833e9b6995be4bd2c5b55a616525e4ad"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9a72784f47f13879a4ba6431f126d0085a232247dec9de6a4f54ab44433d12f5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.AppImage",
        "size": 35031560,
        "sha256": "dd4be3646898cb65aecb150814759725f65e919ff0a625387a81dbf030409c69"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "547665b2d50f7f94de8585cecced771da43b82ed9643c953816905676d76b1e7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.AppImage.zsync",
        "size": 120077,
        "sha256": "3f0a6a006fdba3d0c799cdb1171fa27f80d1041f68fd1b6ea524588d2fe7ccce"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2d5d141c296114ca7d19eed59ece807a0f84364083ba3c50945a95fa26efab7c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.deb",
        "size": 38701958,
        "sha256": "f1980b41ed586743928b51189fb162dc8dde8b909a8a995c5de0eb8813959714"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0b407353858b8496bf2b120bdc31165d80569325f2cca9132c98a2ae56ed8ad4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.flatpak",
        "size": 25124240,
        "sha256": "94e1da7c3dee76f31baaacb663d4fe16d75a2c2839858d1d9fd910f52bac2859"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0c87d517d092cef4d45a31b05ae8ad2f67e5210507888a9e80d16ada9e1a1b11"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f0d27538f0bc4a20c0406a00ba764c92f85511bfa77edc9ef59678d2f13b24cb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "2b0d3670268bd6166e58dbee5daaf5549893ca4fa77ed910b0cd776d4804a18a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.pkg.tar.zst",
        "size": 25993462,
        "sha256": "bde9f7888a47a080ed0683e12a6e5e8d6890498d5e399ba0e98d05087612bac6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6a2cb33aa95c1f70d250c8259bba66a47b76ce8140fc8b2d269f4775bd21efde"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.rpm",
        "size": 38281709,
        "sha256": "20a3ecbeb1890148cab433f6df33583f2c74612419409979ec018cd4b8eb0c91"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "44fa0c9785aee19f1a5474a4dbf8c5f49a441ea067b56e7cdb5fb4bfb3c01ffa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64-nightly.tar.gz",
        "size": 25936041,
        "sha256": "f487bb19a9ab2d0fd03d8b90290ba6e860297ae10c0d01b970acfb816fa52aa9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "66d04b9ef9367b5a5e7b3c80c003579ce2efaa4d9a285249573b9a099d7cde92"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.AppImage",
        "size": 37337592,
        "sha256": "47d08724eaae487132a1623243d6e6e845a21bd3371ae6a3bc73c705e3e40423"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "cd13ae60c899e52ca0870c5c9f823b7015e0dec6014116eeed7b05c61b89cfeb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.AppImage.zsync",
        "size": 127957,
        "sha256": "fe8a44e445d0e00c4286fbb96f7735c8b7271a6241538462fff710ae11162a47"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a4ac44dc1be75f1ed6701c771058b5db7958caa22b85c7d227a029d61aa59fcd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.deb",
        "size": 40359994,
        "sha256": "51399261adb4a63c02e1c5c1d771f557b17e1a625d50b91684aa27b2d9d30c22"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fe5f72c46af6ede09d94e14057ee424b824a4f37633fc2ee47c00c86012cbfb2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.flatpak",
        "size": 28153832,
        "sha256": "3284bbc6c8159728ebcc008403a1ee324bc493402fd1b4ea81e0f95fb2a43144"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "784fd68c08530dc69848e2c444026ebc10e9d14fbbbd68287ec22659416256a6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "68c140fc96345c7d202329bcd008af9858b746ccf4b44b887a4ac6595386b196"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "ce443e0ba8c154088da507a75e146529f06254d12277ca40d8b9a5a0fbf19751"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.pkg.tar.zst",
        "size": 29952653,
        "sha256": "661fbb5df33f3c4fe36dd9fe4a11c80143ef124855be4a54bca4ea962b6d3575"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f0334c71027473c79c152859c4095405f5973daeb24d88cd1ba7bdeadf997c0e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.rpm",
        "size": 40078658,
        "sha256": "8d9f7ed78531db5b84b7bd690dab5dd681e213becb39138598ed5342d0a008f1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ee6b2df42cf2d837d22808b40e2a457c23a154a63fc70a8750292f6156b266a9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-macos-aarch64-nightly.zip",
        "size": 23684423,
        "sha256": "938164fabc89e60e645987223b7624628e20986097e881dca7dfd028362b04ab"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-macos-x86_64-nightly.zip",
        "size": 25369746,
        "sha256": "3d7a52a0d5122f3dddf8d2180f0c4c4235c0d1b3cf1d55bfe21b29bbb652eab8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261223.51206425283.1.gf6737c57e8c6-windows-x86_64-nightly.zip",
        "size": 25061988,
        "sha256": "3532f5a05a2c2670017818246304198bb788e3b92a6079c82354f3f4a3d0b14a"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "04352fe120d3bab22e0d0a071c05077292816cd653d7dbf67803313838842e88"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "834c1db0314ffe04de7185624d562ef75ea332c3ea1e0403e90bb0e276b67863"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe",
    "version": "0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe",
    "publishedAt": "2026-12-24T00:44:39Z",
    "reconciledAt": "2026-12-24T02:20:34.991Z",
    "assets": [
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-aarch64.pkg",
        "size": 85299526,
        "sha256": "c86e76fdbb5acf9a83e5dde81cc0d6c5c7b2fb3afe5182f9a327bd973eb0e7bd"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1d05e091c1a9fd9b8b2c6b9054bc381d121dd64ddd77cc7d6496d3a3eeea9a05"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-aarch64.tar.gz",
        "size": 121200424,
        "sha256": "43acc2ce79651cc7b9a36fd853e0a873e6d56250a30363aa6a85593287368366"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a93ff7d39da371b8d4c7078bd1779e56eebff73fb0ab087ee4a6f0475f969271"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-x86_64.pkg",
        "size": 87526665,
        "sha256": "96b159cc31557c529f431b21abfe4f28ae7c76971e93cb1b22963039b4391b28"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "23d130d8bf876b7beded5737a3a33bc43aba4a358b1b1a9c5d6801eafe41f773"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-x86_64.tar.gz",
        "size": 126369660,
        "sha256": "e480b12e811d4c8418d54e00389d48440748432993490d9cf89c61dfb6814239"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a2d4d040416aac100e0b641a91688046a771973931c1099b54bbdec8301d3751"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.AppImage",
        "size": 172702216,
        "sha256": "d8c80341ad270a9bc34607e8c540d6730d6d849c1d43253a412c08f2b1681be3"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "64ba01508de86c0418c9a68bc535122a830218b7b4d5352c2a922ed9b6175968"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.AppImage.zsync",
        "size": 295492,
        "sha256": "2684becda31e58e16bef74adf5bc1f4beadeef3fdd0faba0bc7c9b2a37dc6e87"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fd6ceae16a0fb21c5232fc5bd9cf01d6fc5cc1faf46ae7baeaa0c745d085b471"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.deb",
        "size": 190838380,
        "sha256": "d83bfa3ff7ffce34aff1a27301a072993c213729ad266dd0fcb658d3f268d5f2"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a7739fbe261e8d4b521ef60b96e2ce71a819c7b91e8ac4fb4fbc2afbdbed47c0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.flatpak",
        "size": 114535232,
        "sha256": "fc51ecdc6d09607079e118d089f028cdff444c8cbccf155feb39599bbb3a213a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c9b3316fa229c0be9704ce20799f8a61e9d3b8a642376ac72b0ae7bbf63a6ec8"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "8cd00ce0e485a9593e477800fb615c4508ccf4b1f4b2eb4f835bc5ab5af758e7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "60ee5613d29222116355c1dc5e29e7933db595cbc0746cfbe3b3e97852e2e006"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.pkg.tar.zst",
        "size": 128315043,
        "sha256": "1a2019c649a9b1f8d4a8b13b0fb0045c527f51083caa755bb776f357ff1d9a05"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "459c4b0b35d2e7f6b1e05dbdcdadd27e84f71fe473ac6a72e2b54dfcd4824420"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.rpm",
        "size": 189302483,
        "sha256": "335789967e948426699a6929e4bd04e492122353dd13d73cdda8b5e482858229"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "78acd9041dff9501bba4e4970c8b027a43ea0e5dbfc22a6b1a31aecaa0a52fa0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64-nightly.tar.gz",
        "size": 126179604,
        "sha256": "a07a9bc5a9249daa0de10d011edfb6c0e48e11c93de615346936cbd040b7424c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ac899d12fef992cb49b94550d0eecdbb1963181d9997f37e604e892840a9176e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.AppImage",
        "size": 183343608,
        "sha256": "84bc67cb6ffb7f1d9025ab3507337395cae8fdcca7d60dc846327490f8a4796a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d6a80a220b9a5beeb0dfea39baa882c8c29bc99478afce544e2bf59183f5b1a1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.AppImage.zsync",
        "size": 313676,
        "sha256": "718288222c07b780700422860ff657749596522f1a85e531e393defd5437ebf0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8c5eecb532eed48133bad275ab424a0c60dba52aa54348434d829c109dc9e67f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.deb",
        "size": 199921122,
        "sha256": "a4c701419a9c6a1d6408302e50b9dc5af998a74483efbe8b9731446ef242b33b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1cdae6964fb60f132c4a326c8431aa48d69481c714843349dac15dd266944d09"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.flatpak",
        "size": 122985208,
        "sha256": "a0c088919f615725f813278eea502f16a005b55073e3fb9ccf1c4959ed1f9955"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "75eebb91d56fb8cadfef21b6a288ee456133729bdb4d103d1d2172274b9c5bdd"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "6af0d2ab8cc7ca03b254468fb21a736d61c4f537bc3132f27a34960961ebcd44"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "530354195378e16bc9ae7485087144d9289358e49fd52280aac1aba4d60281d0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.pkg.tar.zst",
        "size": 132930051,
        "sha256": "fb0e03faab649e1b5eeaa5bf8f75ad3da899962f24a1817e2e4d428aa31833ac"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2d72e9fd96679d5ed9ea9331bf4d0f49d7900500e0be1fbf84d315fe53b48dea"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.rpm",
        "size": 198617603,
        "sha256": "42bdde3fa738972ce1ca6e2ffbd7b1ba945797ff90deae61b26cd9c6d1491417"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2f44d37caa1df615bac2b135d01f84d008d948eda75280fc5c4db3b83593c55d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-macos-aarch64-nightly.zip",
        "size": 115835175,
        "sha256": "e6609d62106129454a4f1525ec53fc2ed2940b814cec55a123197f056c7de8cb"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-macos-x86_64-nightly.zip",
        "size": 121591903,
        "sha256": "8ee1887db8c8269bcc073a3402c4af6781f5c26fc8b642e8d067c2dfd74a40f4"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261223.51455110704.1.g1ec9deea5bbe-windows-x86_64-nightly.zip",
        "size": 115791779,
        "sha256": "3f8d92d992bbbb9b7e6ab8cff8c40431796043e9fc1c5b8fa823e5eed6528506"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17337,
        "sha256": "553acb316508bd6c6942a9f744b46740eca121ed814b988eca7b1149f44a7651"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "bd570300384d9b4aa1c6ff605b0565425ada06ca2c3c96fc117fd2aa97db48a6"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.21.0-nightly.20261223.51229406490.1.gc1906c055775",
    "version": "0.21.0-nightly.20261223.51229406490.1.gc1906c055775",
    "publishedAt": "2026-12-23T05:26:04Z",
    "reconciledAt": "2026-12-24T02:20:36.258Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-aarch64.pkg",
        "size": 67385752,
        "sha256": "c172ee7c5ec8338ce430812b7dafdc3f26a388f4d1d4baaa00045f97c8866c70"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "69f3d8645267a3a6d9683624ff0a32610c6add60d460b2258a55bb8dc1ee9e4f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-aarch64.tar.gz",
        "size": 90435678,
        "sha256": "028064a7ffbce3a654b27ddfaa61d3571305abe5dc8591f91335460421a5eba7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "41c19f9cdd28dd8c0930eab467364fb5463f110aba3ccc58979ba3711ec06699"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-x86_64.pkg",
        "size": 69585432,
        "sha256": "bdd397dd129ad2ae622d63689fb10c241e27a124d3d643fa71b22b09933fb001"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "05130df3ade44f4ca1bf96d59164639fa72aab7e58e7441ca40665b3b4ced3da"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-x86_64.tar.gz",
        "size": 93461974,
        "sha256": "185c4836d007a0e3dee2bcc2e12ebc9af53c782e286838bedfb1a9476639651b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "539a3a87bd829f7c127a5529115ca9f1c86795c2c096a55dad0ea43dfcc1a540"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.AppImage",
        "size": 132971016,
        "sha256": "5b3d90dc0a18a3826a8237f7062c1adbd861f3b2e4b7e237d4601c27e8168d65"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "94e2944b9b15c6316e9ae8bdc8216556def02afd29f8f92d046f435f375eaa13"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.AppImage.zsync",
        "size": 227586,
        "sha256": "7540d8493f88e32c6059911c4e9196dbea073a5d251b4d6c5bc339f4dedbd2f2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d8d5d4da9ddf49a5e4381026f85f61017cba7048164a57c491bbb7843d59d1fe"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.deb",
        "size": 146945360,
        "sha256": "dd9a683fffc6aeb76fd6bdc0382894a060eaaddde5800cd9861f6787666922fa"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "df6bbec2e6bff7ddd409c3b9ca1f9d0a05a23990e442d4d2e5af4ed6ffd189e2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.flatpak",
        "size": 55470416,
        "sha256": "a2dd38f7e64746e08ac17a5b1afaf2a923802fcee21dd8c10ba409d8b40cc025"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c8069bc0ace0c294bd16e32db172b952e8ea3bf3a544283f2264109296c4e24a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "b528be91a651385937920ac7001ac09320e6fadbb402e3771c55596581f59f34"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "7743beca2160b81501c15071d60441d64ae8be6159195df4453ee6f6ac3db7ca"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.pkg.tar.zst",
        "size": 107207443,
        "sha256": "49d7a8dcb8c4eee15534f2d391db9c5db223b5ba5f9b9df59fe481d9092ba981"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e8928cb783e84abb7c9e817978da26bf6fc49bac5cb0b8fa85a720df39e5d268"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.rpm",
        "size": 145781288,
        "sha256": "5fb9a6dc568928f219e0da5418f2c6d7f4022e9ca318f0d4e816679e6260d8f7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f98f50effa988c3c02e484dff0fae260ca6ec06ee610b18b7cbbd447b821e4cb"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64-nightly.tar.gz",
        "size": 91898225,
        "sha256": "d2941e4fae132ceb87f56f2d124b7fda9019a3925a9b7d902c93fc2e7312af67"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "74320923b160fab472ef5e55f4f2c318b05ba8b804a969018c6940f5d1a5c8f2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.AppImage",
        "size": 139495928,
        "sha256": "a88ee878bc2a0e2ce329b8ee27c16455ee1eaf6176e961c1cfbf09feb187076f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3a972a12cc54b6775c3d8e85032a55602ce0ee5859e8524b4ce8f8522ad9413b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.AppImage.zsync",
        "size": 238735,
        "sha256": "9e78b2310eaab899d4d982fdf7ff2006338bfabd8e0a66dc91c0880580b8695f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "892f12f512773999254c9eb945d7a6d7425be2475950b58b40fa0d0fdd010145"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.deb",
        "size": 152111942,
        "sha256": "d1ac159d738b5ac1a9939e777a27009f42325d426246f1018cf6d3e7b3c9e4e7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c90ce7d7c9ad217569ce6eea6e84921d4afb3f7e07d74b2161dfb388c002d4af"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.flatpak",
        "size": 60250240,
        "sha256": "64d89915d316a1c770a9809a385d28a691d3ded9879dd69c2ce15ffb3314f3f5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "90c5a7e4973772f5cfb2b59b9b2844becfa45e578be447b3ff2bc53f2822323a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "343a8b2382dfefdb9a1607bf712e65ace11ba6246f9f05c597868985fd974249"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "4e35aa7f636e8c26ab1aaa1c5a00d7a2522b119ea8af6d1e7b6edb10e5b2e58b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.pkg.tar.zst",
        "size": 111829515,
        "sha256": "e8dcc48765260fc9686589140c09d815696733a30a0154aa9588349cd319a440"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "98ba8d7e8bac9df9dd90692617009ee00224c66f360450fbbc4daf4fa8f4cbc8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.rpm",
        "size": 151247957,
        "sha256": "9c280f70ba37a18d2dcad9de6462b66a647e72a13a26b158444878e421ff9c59"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f519cc36a6d706325a279a575c5579a87f9f65fef61d4adf3de970dd9d6be700"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-macos-aarch64-nightly.zip",
        "size": 84454917,
        "sha256": "d51bd3fc8ec52cc1e6fff59dd4121adf4b8b8131c00fbaab7e52032f8898506d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-macos-x86_64-nightly.zip",
        "size": 89131211,
        "sha256": "e4d52f0e4fe4513d6996d64abb5b3e69b24702327d814fee5e7bdf6c0369309d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261223.51229406490.1.gc1906c055775-windows-x86_64-nightly.zip",
        "size": 85768040,
        "sha256": "2a43b291bf0eade6875068a52b48c6134e4846bce74d1c1015ba1e3a8b6604fe"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "8336162f860c53b660fa3bccc085be1f516d00232445df1b8f9dd7134f363df3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "9fc2d0369fa0f9e192babb7bfba376de0b1b9679258203209270d1f57512d49c"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261223.51262414933.1.ga05b554834ba",
    "version": "0.7.4-nightly.20261223.51262414933.1.ga05b554834ba",
    "publishedAt": "2026-12-23T08:49:30Z",
    "reconciledAt": "2026-12-24T02:20:37.175Z",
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
    "reconciledAt": "2026-12-24T02:20:37.739Z",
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
    "tag": "v0.22.0-nightly.20261223.51424123926.1.gced7afaff157",
    "version": "0.22.0-nightly.20261223.51424123926.1.gced7afaff157",
    "publishedAt": "2026-12-23T22:25:33Z",
    "reconciledAt": "2026-12-24T02:20:39.172Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "3bdfe3496a2444f3a23429b261667a35dc191566a5c8f2a261ebceeecf59175f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3545448d509110ebf616e47a5c862dbb8b6aa1414770366ab46af64751cd7c99"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-aarch64.pkg",
        "size": 87050513,
        "sha256": "128ad97e53a0629b7bde096c0e80c8a48abf5e04df0cdc8fe3da605454aae641"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "81dc7d095a01d673d959442075a1fa5459140b51a85be5ad6111b4c4581f8f66"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-aarch64.tar.gz",
        "size": 123576339,
        "sha256": "df59abd4e72f83cad8b89c30cdcd75bcb36750c2dd657c74f93ba63871bc34c5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "94d3cd6cf5e6b73a8cfd71419ca8d13acc0673166f0ead164db6a4386c355a91"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-x86_64.pkg",
        "size": 89084403,
        "sha256": "651da711bb87e676b47dbd7fd603bf725c3be85588fe8077ed537049cfb934a5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "3c97f2f94163e1967df648470fa7275cee776092e5ac9490647ab463e12813dc"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-x86_64.tar.gz",
        "size": 126588682,
        "sha256": "f29176c8cabd0c50ec316ed7359f463109134fcbdcf47209f11518b3b3023e10"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c88840fb1adb558bbca12001b32f8c2faa622ab0b6c9db6e7984324b2894e0e8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.AppImage",
        "size": 159509000,
        "sha256": "d3a55a296c43e199ad570eaf54adc96e3b15b25b0c6f6f7386da9d74e49871d7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a95195823758f5a5a30cfe769886253f46e84f3642c00f7d79e77dfeda5ad76f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.AppImage.zsync",
        "size": 272941,
        "sha256": "59a16787432682fbdfb02598eb7dacfd02071fc40b198c5052d1cf649d166872"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "49d9713a86b6da18fce79d93d38ca696d819f8a6ca2223f804160d30a957b346"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.deb",
        "size": 176875606,
        "sha256": "b197cfc679df00f967426a936d1821f041bff16d8f029a0858c15ca9c38c1d0a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c873ce3063ece3e8dbe033b607fa494da920184a4884267a10c541fd7a6e2e3a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.flatpak",
        "size": 107758440,
        "sha256": "00e759610fcab4d17b4805fd0e95a1914a1e998dd9b9e5f3cbf7ae0a7e1066e5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3891db2d10ea5be71e3f3639b7642b07f2fe51577d8906bb992ee2d5a887587a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "736ba9395ecb2c5af75632c741ecc45da66e34c6a21de0eda36b7f6800451257"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "e897d70e7286add41f5af81680073ae63c19bed8f30a3433d4818e9089569b37"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.pkg.tar.zst",
        "size": 120264384,
        "sha256": "b16538a8903933c0bac38102f70849f100a889e3d3451d6c242c72854113911a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "058ff881963c80413b3eca580ca39206df28cff0a6bda0d426109f585c22ecfb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.rpm",
        "size": 175549864,
        "sha256": "c22993ff337d262fb70e524aa238652b8f531deb7f08a47426334aad08629540"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a8953f2ac95b3d7581f90a85183eec7c287b394d3add8c2920aecbd7bb85bcc8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64-nightly.tar.gz",
        "size": 126450981,
        "sha256": "78a575c72a874fafa795894ca44212c6e9a1f9abe850487649328fc572998b84"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "de2cbf7620472158457c2914fd7dd7ad7774fb278eab4fb90e663ecdd41354b8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.AppImage",
        "size": 165681656,
        "sha256": "b19753693c9ebfb8977acad8294961827c04904aa0eeefc10b59ab430f46889e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "82ad101660c656de46842522cfb771f135e90d04a2b93efdac5b6a66e08a628f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.AppImage.zsync",
        "size": 283488,
        "sha256": "024e1ff5f950d4817affa400fc94195aa131380923276f3196e146cfc3874bf4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "067df60e70a3dc70b46f99073697ddd8cdf22c43f571e63eefe40ae90e517ce0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.deb",
        "size": 181466276,
        "sha256": "fdcfca883982b856116cf4d183793e5545395dbe05b32e25fd6d0b2e42144ee0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c0650f937942d45268e84fe8615fa6a3db98352a8b29702a5da7185f5ea83e7e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.flatpak",
        "size": 115351408,
        "sha256": "377c976f248a03b94250233054465ec934f28ff7b328afebed9308b4718c9d4e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ada216e6b0080fe87fd22336657a3c666e657a04160d445c5cddaa90815af09e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "1d8f32f014c977928f71ade3a48865ecca7f4a13f7e46359622ad93e157bf33c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "951bcf69d9ec76694977ff427019361345bd321d6fecf026669f5a59aca05133"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.pkg.tar.zst",
        "size": 124213298,
        "sha256": "b745f06cb9a3a43e0b6e0a3596c75e68185ff67a3f3e7195e671d0355c06f992"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3652797066530b45d066d00427fe666d269a041744caaa8bffeff276f73ce81c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.rpm",
        "size": 180419146,
        "sha256": "2d4fca09801e209e6fc544b5a4e2df117c990c0308b0c53c4b8f84255b48ef46"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "99d7886eaa15f8bae6e7e021633fe3090216de1a9346fc472a47d5ee0c97494d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-macos-aarch64-nightly.zip",
        "size": 116262773,
        "sha256": "9eec2359ecd6dd8f12762f43f1f4ffa74ffa0c8d800069fd1c9235e40b018e6a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-macos-x86_64-nightly.zip",
        "size": 121898811,
        "sha256": "b97ca4b22d512d764d71089331c4ed43a26d86bfc8541a92f7fdf950f2854b5a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261223.51424123926.1.gced7afaff157-windows-x86_64-nightly.zip",
        "size": 113838612,
        "sha256": "a60b2a2642578827c315c75071d9b5d0c6b50a0976289a0c81a52094d238f1c3"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "version": "0.21.0-nightly.20261222.50981874780.1.gf3897b1ebe4e",
    "publishedAt": "2026-12-22T07:06:38Z",
    "reconciledAt": "2026-12-24T02:20:40.426Z",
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
    "tag": "v0.20.0-nightly.20261223.51214406176.1.g85ace087cceb",
    "version": "0.20.0-nightly.20261223.51214406176.1.g85ace087cceb",
    "publishedAt": "2026-12-23T03:27:35Z",
    "reconciledAt": "2026-12-24T02:20:41.839Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-aarch64.pkg",
        "size": 65543065,
        "sha256": "a4dc7dac867b41839c059de065db8e6e43b09c89a1480c040091b9f5cad4ddd0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0ba79ae28b5a851631fe78c6029bf5003af8a8d300801f38eb8e6f1b825e10ab"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-aarch64.tar.gz",
        "size": 92227923,
        "sha256": "28db1795ad0146a3a69a15b96ceae3a0489e546294aba86d8938367b9e4ed239"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ca3d77c436b82fec61b1a716d700cc3d4476827b9737fb399f9b5553fe9bd113"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-x86_64.pkg",
        "size": 67203021,
        "sha256": "96b366cf52f11c10d5de339849033affbb56571b08ae41e3b7bbce1fa8c3ab57"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "76443c7cf0b8dda10ec16bee020701734fc9e01d66f09f128864e5ea3e35e467"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-x86_64.tar.gz",
        "size": 95794789,
        "sha256": "390102ab3f916662428a988a026d8663dbf1d200dc160dc0e953e36cddd7f393"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "55cc8a838d45708f759fbb5d7a3c90d3376983f7a2a5c47081949d310bdf35a8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.AppImage",
        "size": 123296264,
        "sha256": "d8e8b16b4e595083e7ef9922860c41fe7485a1b1dd86d3196f0b30012cfda4a5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c5198febbf2cefda888a7926498fee745bbb4aa6973a369ccdc07dd4b057e1ed"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.AppImage.zsync",
        "size": 211054,
        "sha256": "f4654047ea9a32f62a920d2dbbc40b338a86ac6c9e2d36a2ec80ca64937d0601"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7c60bf380b47963851746e07430021033129fd6e040b580d98595514ecf7bbcb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.deb",
        "size": 135493480,
        "sha256": "f41e27a1bc4dc053bebfe2c3d4706eed17c6efda9009639460754f1b283bbde5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "23bc39bc7366f4f475c1effcd2ecdd1c4468bd579c47cf8f50b458b7a94085c9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.flatpak",
        "size": 85287344,
        "sha256": "f658627b986f59c558e01d81dd164067b7336f2e834f996c7ec88260fe9fe46b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b681599963df034e0ace2b8f89222eb8f298440dfd640c8fe507de8ba79923af"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9a2faaae6aba94797096aae57a2bab2eca61799dbefe86d0d54191d1f241441b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.oci.sig",
        "size": 374,
        "sha256": "b787319b06c12dcb87c9ba5e2c6c822bbb15579084a3eccf82e728754b35d16a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.pkg.tar.zst",
        "size": 94409917,
        "sha256": "626eb6c6dd53fa0c761602af44c7067832c53cc2be745195cc66b9f2ac01097f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "faafb2561425538cc81155b38d00579e3016e2885d1762287b67bed0bcc3feb5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.rpm",
        "size": 134713875,
        "sha256": "4537d9aea6a54548fcd28247f50a5931c882628446d70a0203319fe129281ab2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "56bab65a25f4503f4d9e2a6131416d197c749e7071ff96bd5b82933296ade790"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64-nightly.tar.gz",
        "size": 95198576,
        "sha256": "48d2b2c00666e6b413a55e0dcf54a5dd02338677ae3f7d590976e5f0c32fe4e3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d07f90714c5bee48e5fc0037fe0cf894e147a1f1ed81b39f3cb131d2207552bf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.AppImage",
        "size": 127719928,
        "sha256": "0198552e121a65815bab110b6d894219c763279ad6f31a4a57223c70220d9a75"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d8438b75ae30cea92dfba7791779dbaed701d629437b8ad1248f22210825d18c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.AppImage.zsync",
        "size": 218612,
        "sha256": "eb7d8a149f679747835fbea6c6f5ac1fbe29cd4640807e8a7ddd28a4e49aa2bf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0532945a5587b7ed30229c0655e8328f8a92a26fe87cd98cf68e310b799c926d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.deb",
        "size": 139813590,
        "sha256": "d10784b883df81dfbddc72391fccaa2428b84876e5be33b8d7fb555bae733651"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e8ff75fef1b9f199b7b7eb0379fc2e415b54240a0168393a98b1674a97d64e1d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.flatpak",
        "size": 90291584,
        "sha256": "195e1a7b7fb80b1981c8cd7c39aae4d04f5363df55189a3d76698fe175b65690"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "eac1abb357340781fc10189380e0989f8cf7f4d2cc80535004f105730be32d86"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "460bb97c51c16dffd8f958d018c67e44985a2d7583b732760e92d4b8711af918"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "c7b78ddb9d028c25516af52fd7e86336d5f6ee595dd699a091b05f4a7ed006d8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.pkg.tar.zst",
        "size": 97265813,
        "sha256": "48d252f01fa6978ecf63c6f1d0ae633bc01ad9080a4443dc7d4eccb8ad94dbd4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8820edd49a5e29157c85eddf03224d756cbe74959bcba3ccdc79cc65854c00d2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.rpm",
        "size": 139178438,
        "sha256": "59966b62027bb50171cc278c28c8720e82a7be879799aae219733f85ddd6f77b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "106b5275b5380f7378c934d122bc17b165760a089f977bdb19a9681dce7c53c2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-macos-aarch64-nightly.zip",
        "size": 86413001,
        "sha256": "a62987985d39f4dac39d9550df4499f68a75617f6cd3024f8848f55c099da7fd"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-macos-x86_64-nightly.zip",
        "size": 91483996,
        "sha256": "ef8faa4d3696352ea792fe9c5058dbc1b7a996960d44e5e4344919834e29061e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261223.51214406176.1.g85ace087cceb-windows-x86_64-nightly.zip",
        "size": 86203344,
        "sha256": "5c93dc0eec851e310e1999577b2082612e882a976933977a8631282b00a19006"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "e4f170402c6ba3a39379a23223223227356311aeccb19e9e7462ec20a933f21a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "a66291402b94c6f2fdc632da4accde56023d370f38f0148e05fc51ccf6740574"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2",
    "version": "0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2",
    "publishedAt": "2026-12-23T02:58:35Z",
    "reconciledAt": "2026-12-24T02:20:43.361Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-aarch64.pkg",
        "size": 45876265,
        "sha256": "679fd501c17ca4c96c2ddfce6374c9ddbb3b0f8bda063c93e6b70a2552026fe9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0f9afa2c62de28836838ea3a95ad84412a43d09599993e245104475e49b9740d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-aarch64.tar.gz",
        "size": 62612619,
        "sha256": "b8b7f84a3d21ed4109783aab1a51312ad71be246d75c83ef637b06a86a8b4357"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c23bcf0f5fa787845b839f1b3fe902dba9919bd7c0da2081dbda42c7045ad887"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-x86_64.pkg",
        "size": 50799591,
        "sha256": "4a93d5858d8dfe18785bf13d4b5d109f4447ab8ea0a09c2e3461a525cd86e313"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "6ac050f786e0a81810b4e8e15f1a703d14734ab202c5d9c60cf63166ef9d3ada"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-x86_64.tar.gz",
        "size": 69346777,
        "sha256": "e002fe55fade32e4fc48cf97a67a207d9bab8570e205dac642da518299bacf72"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "d4cdb9951c3c49af23f6c223f8786608d53c662b2959770b6f92e41b3590d695"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.AppImage",
        "size": 94661128,
        "sha256": "f3f5a2c37179596a555ba15fe52a961f469df4ece98a5c15ad44d7a9e235c9f6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d23e892f425c3ca0019500306fc17f5b84505c11b14125e8ff95196bda5952a1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.AppImage.zsync",
        "size": 323891,
        "sha256": "5f21c9871d2f6638164409e5987ebfd7a8d9fbaf64bea5c8702540f5bab75273"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2feab27d3cc5ea62ad98611f0c31c2b7a01b398a77959edf8ae66619be5db282"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.deb",
        "size": 104344618,
        "sha256": "742f22a03db1e09df32fbefc62ac866b352f11cc83ecddadf3a3c6711fa1a7cf"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6066af6678553279f685e85b20dc85172544089386cbb77cb1739d3d64f8540c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.flatpak",
        "size": 66419152,
        "sha256": "ae2fe5241b5b30b63b5c3df9d334fb19bd157eba16aef6662ee7128353491f34"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "390c3749ec637c8655d5932f2644131c01d51b24618dd5e632564bfacaf9c0a5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "69af274d2dbd0c5454336fc57c6dd3cb2b68f2ad0ced5aaf2d49ac5300ad8ed7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "6689c4adbe3c799ced7a746f550e1c0c9f2e9fc42029fc0518a8cfd14d6b1629"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.pkg.tar.zst",
        "size": 74153224,
        "sha256": "9c7c2bdd7313284f64c2bff59bfdaea51eea8f4ce507584904725cc350e2c361"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "57e631c32a6bed2976e5d4fec715c8801b9d592be90e5f407e02322890602578"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.rpm",
        "size": 103450341,
        "sha256": "8c5dabcc238f30856130c5759c0b43c827cf31f6400152daba20fe013f897461"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "fb1022b08c4e50abcf428add3e721a95a7d643a987c475f18530616dd4f42e0a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64-nightly.tar.gz",
        "size": 69192101,
        "sha256": "dc2d5eca2479c81bef7e91254c4ddf1bc01f2ac806c28936199222ba74533fd8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4bddb9313faf0d26d778f3cbc53838d9aa696686efe31434ac08a156ff5a90f3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.AppImage",
        "size": 99195384,
        "sha256": "4f281f4f1773231d79215b2f8673b626c0df44800664bd19527987db1868339f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "158e9e89073f2515323f4ffdff5ecc4b8e26e163195fec23de5b30cfeb43ab84"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.AppImage.zsync",
        "size": 339387,
        "sha256": "6b970f85e1705fa0dc193ebb1f7a03fbc9fdd6f0ead252182c8ea881e89d061e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1724678557d8d352195f6fe61bd2a5695490f13e3833a9d7fa01130fa2016bae"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.deb",
        "size": 107859308,
        "sha256": "c8a2a9f8f50c140e3e642c39b34aabbf8106a75249b11dd083d60834385c1246"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a6bd9534dad75f687755d0981579f06bd6d54f6403ecd2c683897708fd51c5ed"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.flatpak",
        "size": 72023872,
        "sha256": "ca2cafe53fd11311aa3f26bd0b9b1ef84250e57a51e6ae9d51003f724902f2cb"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8c6ee1ccb43e3827658687f1d83c5a3736cd7b557849975e84cd6aef463c4688"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "b753f21304dffe3060b0fb1aa7fa49a86b415379fb5f66e5d18a6c4e02b1b319"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "7bea66dd05104aeed913f8ddc5cff99d017b7ac28340a90616833c87323f28e9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.pkg.tar.zst",
        "size": 77466410,
        "sha256": "98755050f39a45a92f4c8ca6cd539133c0827ba8dfb0088dc6c575cad2c188d0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c60c092e73c164d0919b64fce1362e81c89d5ae14389b210c9033125e1af35d7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.rpm",
        "size": 107159422,
        "sha256": "cdbb8da66690c3b3e06aad0af187fdddcbc56f2181420a3902028d7a2c85c37e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f6a0868c918d788aa9f8bea588ccbc69a2e7eb5eb6b15a18f25c946b25d32d9e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-macos-aarch64-nightly.zip",
        "size": 62417312,
        "sha256": "a0f552cfeddf51317a20bd00cc677d5bd927e1db1137c2f0604ab345bcf59ddf"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-macos-x86_64-nightly.zip",
        "size": 65950621,
        "sha256": "f64fc5b4069c4595cc8e8f930d9829634c559fcc146ce3e8b0757c1339e33a00"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261223.51211051624.1.gff7f6073f2e2-windows-x86_64-nightly.zip",
        "size": 62826000,
        "sha256": "25f69d7ee09e8dd21f09c46ec59f816f20b6221e89504de141801cacecf3ca4f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16968,
        "sha256": "0e6dbc06ee0ef265b46ac42cd9f4dc8d85c9d5674cf180b749674a4e7aebe497"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "c603f43fd0b18ce0b137a4d0a21c32ac6c4cb860fa9a113c99add837fb7a37e1"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53",
    "version": "0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53",
    "publishedAt": "2026-12-23T05:39:20Z",
    "reconciledAt": "2026-12-24T02:20:44.690Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-aarch64.pkg",
        "size": 44427171,
        "sha256": "9ed0b5639551c81dc254987c34377d8ba9b7b3853d60f2001871ec08f7c07182"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "058e4868d2af1ff6576d382c0be9be3587ad918b48b157ed1bdb2d305ead51ba"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-aarch64.tar.gz",
        "size": 59790720,
        "sha256": "025b1368137e40d3329d7fb48ab0b08be355103c3b5a7a119f6f42e949b334c1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bc7a546e6d08c20fab2afb5ff1093b12b7421913fc26d649c6b83ceb3b7125a3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-x86_64.pkg",
        "size": 45376543,
        "sha256": "156d28a8cd2fb7b30df8e9d6c9b9bcf8ad521fbde402021e77970ccb599933b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "03a5864f89bbfa24dc3df1a7045f0439004281b9140258586d91f2e42fe747ac"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-x86_64.tar.gz",
        "size": 60836863,
        "sha256": "ab3f6fe1d94183c51e9fac6144caa774d3b2179c1754b42164b65c8e3dc69384"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8170ef57664da665e431fe897123e9a2723662bc9b9ed33d80fe3fcf6f4de3b0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.AppImage",
        "size": 62671368,
        "sha256": "8d07ed520351e225711fdda29488a641d1654f45032b3d408f952f7843376017"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "245b011cca95e7e88c2aa4173c7b977f21c223470c0f7e827dd0478b91204b42"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.AppImage.zsync",
        "size": 214553,
        "sha256": "ef2dc664b7ac5a62b53ef573aa97e41960bdd862c3372a8bbb5c163f4c4632b9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9213e6385ff31081689209c4daef0e4c4664619cf2060a2b59f64ffcb7e2f5e0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.deb",
        "size": 68706798,
        "sha256": "98bd1bfec073cd9f9834badadc7591508dde5bc5d6f1b6975b9edbf19db18565"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2fabe83be58dc50c45fd24bfab5be1b25ac32d76e57cb2b7269e62c4c8669f8e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.flatpak",
        "size": 44580248,
        "sha256": "b7bebd53bef875deced73d6eeeeca98f62299b7851e3e2c826d586d4c607bd2c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ed00fe65fae79db8beb0c9ce62ba1794f6e60688f26ff6ac60642dc2aec61e51"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ea3c074e0300c381a0afc5247d924f8a6f1abdfd8b58f5476dac49dce81e98a1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "355e9897a6d09151f79f33bb7b2e7a1c6d91032c14f59ca20533ee66f2b974ef"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.pkg.tar.zst",
        "size": 48046560,
        "sha256": "eb0d13e9dbd7a1d13051c07c4917e7d7335237d4383e0656247592a1a076fd4e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "db7c992064493627322802d2dc0512596e9c45af686f3d74679c398014001797"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.rpm",
        "size": 68158342,
        "sha256": "e62108041f4b17978062e679ee943641f431048e1a9aadc39c50007eaab100e5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "af91bdf7cfbf12899273fdbcfba13d47715ab2e5d8463a860df52a2c00564366"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64-nightly.tar.gz",
        "size": 60958958,
        "sha256": "57e4b59f851fa56e4611b0b80b3f760944940d9586f70432a976821b712cc60b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6f3e7515a96427e2da674bdea4de12f22d62bf5344802244d5d7770b36ebcbac"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.AppImage",
        "size": 65341944,
        "sha256": "8f15abff0bc8cdbe49c80458b85f395e477c6a3b35fea4bf58ec96ddd05a73e8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "49e00cb75a90907dc323bca84b03bf5b32db04362be712ebb7aef559f79e90b8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.AppImage.zsync",
        "size": 223679,
        "sha256": "d4c0db4660a6b3d4915c7e07cc9c6260a74d4140f22b9dc60dbba0057edfc93d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c9a00f12ee486b578eaf0c2f97148d78314cde79be9483a5cd4ca58529ac9206"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.deb",
        "size": 70612510,
        "sha256": "8d208d8baa433802b52e04473f994b012af4e60035968f33f79e9cb50ff8bd29"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "436bb05a42b0f050a3e14ae1b576d4e73f246406d893556daeb87d10016cb242"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.flatpak",
        "size": 48395712,
        "sha256": "15756704b5cabac9fde99d62d36e50961fbc61f92f88b064488bd87aa570905c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1adbefc5b694f3119ec8d7530eaee4cae0e5f4a0e1517e0380379ac10282e783"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6151ae36ec0ff01fd4a6a1405a91715e4e3986fa791d6cbdf3bd3f822fc423b7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "c3c6098cb87434dfb964fdfaf9114b8dfbf58138bc9e543997b3aeae24a37241"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.pkg.tar.zst",
        "size": 50149218,
        "sha256": "037a0e9039a62f29584a135074209da691293282c11c797b4bbc66e1c3307293"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6291f096243678f1ac3915e9d1d835146919127d0e4fb00091d6ec465bed7002"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.rpm",
        "size": 70188976,
        "sha256": "b6acc990d45cc778972b4437e768eb1e96e4e4c6fba3562202026b304354d08f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9104b31965a475164eff19b4d1c4ebf5007f3635f542d606b451ef438e9c8135"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-macos-aarch64-nightly.zip",
        "size": 55969200,
        "sha256": "440ff30ac3fda4714d9caecc1ba77d2099cd64050441442fadfdbc26413b06d0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-macos-x86_64-nightly.zip",
        "size": 58047664,
        "sha256": "11cc5ebd155496ed0726090c1a921545b05944836526ec480846e2438a24f055"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261223.51238529793.1.gc69c968a3e53-windows-x86_64-nightly.zip",
        "size": 56237362,
        "sha256": "49a4fcf24260830bca08a16b3737c63b14043f98c8f72169d50783d8c6847c5c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "8e64fcbb6c06acd1008f0a03d2c454b31af814942570f647d2a07eb62b1fb88d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3fc95429fe389794f50ac5d9721286a7481ba9a06c23cb64d1400cffb9cdb4a2"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261223.51277066909.1.g1b08a293b855",
    "version": "0.7.0-nightly.20261223.51277066909.1.g1b08a293b855",
    "publishedAt": "2026-12-23T09:26:06Z",
    "reconciledAt": "2026-12-24T02:20:45.637Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-aarch64.pkg",
        "size": 48053991,
        "sha256": "a8b19b2d7ef0bf7cb4047dca63fc2e7cbe28111e4aa0f64d6a88f3cfd2e82d88"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "593eec8c6e3d99edda39404754ad17d90a640b9b3cd7761c88b61a5ac1950ab3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-aarch64.tar.gz",
        "size": 60547188,
        "sha256": "0a9bd1599bbd38c75133d08a6cb183b81c91656dc70b3ecf43ff71927ee63f35"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4d6957247c1b800a2606abd3ba418a8d22d086f896616c5e6f7b1b68586ef435"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-x86_64.pkg",
        "size": 48955271,
        "sha256": "76dace1f2d6cc97d34c06bda655f2bccf4c02a97881f63c6663f98b30027e894"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ef85ca6dfe6772cb6257d20858ff993a79ba65c9870e74640d5a8ab69b3ef3d0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-x86_64.tar.gz",
        "size": 61825777,
        "sha256": "2d03d2250798135a5349ece1164fa5eb3490c3d18e2677e714f087640d3dd77a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "38db36f17988d7139bfbfca45bbf4df14fcbd0450fbdb3e39dfdc3c34d868afd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.AppImage",
        "size": 68786696,
        "sha256": "9b1c3d1cca0f7446a6d2228e06d1d8e07e6ad621cd3dffd858c4ff5bf1d5cb51"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "304e08a0decbaac7e4c901e774b71bdf935cbfa5f91da3a133532ed87ab7f216"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.AppImage.zsync",
        "size": 235463,
        "sha256": "4b4892df12f4b321e13e76a252e888c65c9e167703709ede41d4899e15779957"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "48dc57b6947853367e11922b1a916caae9887b9b8d558eb543ad94919e35dd3b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.deb",
        "size": 74681064,
        "sha256": "14045d7b5312e2e9f295f9cf47dbe8866d284fc090472077988512deb1d1883e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7de4cc173a28582b60e6617ec06bf3cf45324ac20bef61f8801f11ec694312db"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.flatpak",
        "size": 51466640,
        "sha256": "24467cd142b91644625c7c40b76ba3785c2992d7c112122327bf3b1a058e66b8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1eec6b7e50f30e6016d95ed59d93e7152a1adec877ca275e09ba8626ce00befa"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "62929db97b9ea0a73463ef437b885a47f39a8a40ebffdb453b8a0b8c3746aaa9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "8907cadf614293009193b500ea2cbe0bceb010d9acc289fb14a2f4d21734a54c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.pkg.tar.zst",
        "size": 57629961,
        "sha256": "3588056bd38db8de503d685e10c44b75a54f7fa79bbda018d104d51b5b3dd248"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "868affecd128d873e7d159b0b48a053f55778cdaeea12587ec4d8431fb7656e0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.rpm",
        "size": 73956320,
        "sha256": "9eb796dd98c0c4f81f6e9442dc15bdb63bae68532c82c5daa118083184ed8c87"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "33c16c5047a3e6a8293ad3272732e95b46d1dfa9d4a14e148de976e11deb3e97"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64-nightly.tar.gz",
        "size": 60696962,
        "sha256": "16a18cfd2720494f0b5391e9447885de9ff2335978ecf20c14dd61563c42092d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "70ae05481dee7e3f81c39f4042461a174bebd338d5142a57a48aacdc63e82985"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.AppImage",
        "size": 72063480,
        "sha256": "6315cf6500a38ed8286fa4848750291f9b048f1b7073c30a98224767dfccfdd5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "50dc29b342df60342a08359bb7370d82451f093a8f29fa85a8e0d3fa30142a57"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.AppImage.zsync",
        "size": 246661,
        "sha256": "6e9cea82316284ce38153e89785ccbd3e8a5fefca1f038d93e237f80ea611e60"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3b63441bb610462aa0eb2bb83a5ac53a8ee3922c81d99ad502de0bdd678a75bf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.deb",
        "size": 77369842,
        "sha256": "9d99410f22a92c3171c8fbebb3623cf68e94928dae6bc35d2bef840029263cb1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "277a70628f1a6629184d352174aeba743e031b806882045fd1ee987e08fa0667"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.flatpak",
        "size": 55443032,
        "sha256": "1a1f0ac7c5148945fd6c5772a7d9b596932471b3e39f06e66c8abd0fd0acbad1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d5ffd279be7063bebb1285de83052d1b508fd0f827a585d1b26516cde3564ee5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "cd7c39736b2cffa14613c909b0b062ebeef504f62bcfc7f59f7c07b8fb346cf2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "a540897c6fb221306f04db1e692d16164e62e478d856b6960cdee44eb8a1d2a0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.pkg.tar.zst",
        "size": 59660644,
        "sha256": "71695a1db395768002dbf9a06dae9a2fe22fe589bd9dc5714f98c25bfc5e0993"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "60dbf35a2ae7122b22b801d72d318b1aaa4c5e8bb78fbb39ffcc4a8a41c75491"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.rpm",
        "size": 76872076,
        "sha256": "0f505f2d63c1aa2b334d88dca322b47c07a15fb9594a24372fbde1985c4b197e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "307fc1dcb8059471355a82f804951da3045d357454b21561b55c7cce9f55e2c1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-macos-aarch64-nightly.zip",
        "size": 55839850,
        "sha256": "fb969475b8232594002d5be669d459069e13c48f4dc18bedbbcf9e59006d2f59"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-macos-x86_64-nightly.zip",
        "size": 58094369,
        "sha256": "eb30a801e7e60d733edd07ffecd745cbdc90d6558fd7a5d9e373d6357577c980"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261223.51277066909.1.g1b08a293b855-windows-x86_64-nightly.zip",
        "size": 57408526,
        "sha256": "4f6616053349c11f1236ee53c8534e0badfaf19fb7d31e22a4577c51fc865a80"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "e9b405cd499137c6cb14cc4942d0a7ed6f8b9f6ba632cd7400ab0e2122ed8d3d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "26a0cfd9bd2babc75f7c89bf374b9f973b321a9b6a0efbf96f3d0b0c8a474f88"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261223.51288253927.1.ga211239a4af6",
    "version": "0.1.0-nightly.20261223.51288253927.1.ga211239a4af6",
    "publishedAt": "2026-12-23T11:30:24Z",
    "reconciledAt": "2026-12-24T02:20:46.314Z",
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
    "tag": "v0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85",
    "version": "0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85",
    "publishedAt": "2026-12-23T08:21:27Z",
    "reconciledAt": "2026-12-24T02:20:46.677Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-aarch64.pkg",
        "size": 46388526,
        "sha256": "004bcdb9bc976ef4335d35f2a9bedb4e9053d7f8234c2e48ac9415264b901b73"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2557d5790bf813606a45b3354d1fa2a1652a3621357a3e271eef7fbd9383f33b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-aarch64.tar.gz",
        "size": 62080681,
        "sha256": "0197f779e86d90ac59307e7e8c82fe80332195642d3ae7ec439013a475d31546"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b9ac6e94a194e478e213ff9302ffa661e6dfb2293c6cce666695fe698fe5d93d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-x86_64.pkg",
        "size": 47370601,
        "sha256": "078e3d3077727b71cce6f5de0758a1c9788b7149b0501bf1467f867626c804d2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "92c3b4bb1b07528e56bbe3fedcca82d2d046dec639673427baf519c63d2ef381"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-x86_64.tar.gz",
        "size": 63543167,
        "sha256": "94547c7318209686ae381f15f0f9115d16b1e185ddf085e55933cd92322e2e57"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7d5a345c0bb098a0ae0ae385bf1188faa2e3cd04ab4cef41068d098229334a7f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.AppImage",
        "size": 55466504,
        "sha256": "9d2164548238894dc488e9fddb0f68beb3d0f6784b905b12d95240a89751f636"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "404d4d507efc8323392ea99ca8adf6be9039efb657a63ea046726af3257a55f5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.AppImage.zsync",
        "size": 189925,
        "sha256": "c80f0bf5051f31fc1ef4de29c5754acba05d11fd2ee042c85d2cd847394a45a7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0bec6ec2c1eba72478d936c22a9e458d55e1cfb81c64deae9d820d14aa897ae1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.deb",
        "size": 60735214,
        "sha256": "cbc909d9d55cef8f58a1d3344d6961781f18f551774b67f5dd93d44c8864a4cf"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "42c7d387156dc67902508900aa7447328d2a6ba48a48fa2675fbb9ac2dd435e3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.flatpak",
        "size": 38591280,
        "sha256": "2954fcae0f6d0e079c391581d22351d9e2635a327619f62dbcf7271249ac4ca2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "464d4cd14a84c977dfc5f0306173e45b1bad54cf73890ffc2efc0dfe77086109"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c195d6093ef1ecd1c424d0b78dd6b8ff5a94bed572624940e1fa1011cd4512e9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "f5de3d944cbfa59ea99772141dc763f67b9ac010490d7c5fd43951d000d475b5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.pkg.tar.zst",
        "size": 43919955,
        "sha256": "ab3f4234211f1c435ff26244d469e5fe81e5cb3a75cef18807a53b9fd6ebba8f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e93a4055e4595c13213b6457a8d697d564b7470cafc29c1a861e0010d79b9be3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.rpm",
        "size": 60154048,
        "sha256": "2ad0b7b0de4efd89d62a4a492419b9724dfedc09958ac7cb12e011e69e0fa77c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1453e99ca9b22a1adbfba968bf6faad14cf479c9fb7984a98c73c77667ca3b8e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64-nightly.tar.gz",
        "size": 58796047,
        "sha256": "bc3823e9bfd50b1b29f41d7f42d04b50e7562ad107e08eddab0ba94c0a94ced1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d89f00afe44ec62e7022b1b6c24b6875df047ce1baa40483ed714a6c50b868cb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.AppImage",
        "size": 57559544,
        "sha256": "5eb821854f32844cb988f2d0f0a99aa511f197fbd5a9e7f14cccf005bdf2b3ff"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3f0217d084280f06dd831f03ad12f54d24d946a2fc66f8d1698fcce480c0db5f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.AppImage.zsync",
        "size": 197077,
        "sha256": "da2f480e991287d9ec893120eaa186eb164f80a70267c70e02612b4ce22df59f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7b1b0b06720d37710dd2620b9d3e7daeb6bf41634e1b96697cdf14c8a24ddded"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.deb",
        "size": 62398712,
        "sha256": "fdf8a831eb7146d4b93dda0c5988abf21fcf02b107d7a8a7139023920f06ddfa"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fe31fbf08ddde089e5f3fa1a02765e6184675ef38f345c74777b0cec1c55bb5b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.flatpak",
        "size": 41504760,
        "sha256": "d49fa75ce37ee0fc05e7e596933a0155f071d3fd86a8edc47fe0bf771ef94ca8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "231780e116b5dad9de17c895c773340053017c0d6ec880c6413322e29821ce6a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "17d020c2ebd9da8436398e4a253bdd79054bb38455a8ce37bab06aa4a39700c1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "ed673bcfc5ef9868705d8c95ccaf938c2b5e54e8fbcfcaf7ea45f888bb744c77"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.pkg.tar.zst",
        "size": 44769965,
        "sha256": "2c10ce80983c1a0c9276071f8c9d349fefda9d31971ff6708cbf042218cd49a5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2f23a2b1a2626d137bc4d1400b47de847797cefd77fda5ab39306c14835dd64e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.rpm",
        "size": 61971118,
        "sha256": "1eacb5c6ce86213f76bbf8d0b03ad07a44e22a1f64cb84e799b83c2252ef1288"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f75c00aedb95fe8cf5d65b61ac3fad307dd940e0ba8c91a8c371cf00f3a0cf4e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-macos-aarch64-nightly.zip",
        "size": 53585935,
        "sha256": "9e82b8a760a783be259818d34b96617e594a57ae8dbaa7c12477adfece432734"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-macos-x86_64-nightly.zip",
        "size": 56711979,
        "sha256": "e2e9cf75dfdf56f563114620c13946d913fc5013d17653be0fc867cc238e85b4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261223.51265782769.1.gbdf456d04c85-windows-x86_64-nightly.zip",
        "size": 55043541,
        "sha256": "7ad409178c78b958936e11e3d5d12a0edb8ad90bd519dd655582883bba3c7928"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "9f2fc957a130269ceee847552cce1e80c7de368c2a7b0fac5f47870302eea483"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "cc56fb8a0daad2ddb0aff3993e82f73022a99e365b362d0f14c8cb3637291981"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "version": "0.1.0-nightly.20261223.51455847245.1.ga296a6abb796",
    "publishedAt": "2026-12-24T00:30:51Z",
    "reconciledAt": "2026-12-24T02:20:46.942Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.70.0", version: "0.70.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.69.0-nightly.20261223.238.1", version: "0.69.0-nightly.20261223.238.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
