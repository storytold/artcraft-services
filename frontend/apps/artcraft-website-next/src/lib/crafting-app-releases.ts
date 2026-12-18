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
  "0.21.0",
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
  vectorcraft: craftRelease("0.26.0"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.23.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.26.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.21.0"),
  texturecraft: craftRelease("0.7.4"),
  materialcraft: craftRelease("0.5.0"),
  wordcraft: craftRelease("0.21.0"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.22.1"),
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
  photocraft: { tag: "v0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042", version: "0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", version: "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7", version: "0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", version: "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", version: "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea", version: "0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd", version: "0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261218.50202687044.1.g017baaa827ee", version: "0.22.0-nightly.20261218.50202687044.1.g017baaa827ee", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", version: "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261217.49988995357.1.g73573603560d", version: "0.7.3-nightly.20261217.49988995357.1.g73573603560d", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f", version: "0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c", version: "0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3", version: "0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d", version: "0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8", version: "0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2", version: "0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b", version: "0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261214.49229209906.1.g85dd66a75516", version: "0.1.1-nightly.20261214.49229209906.1.g85dd66a75516", flatpak: true, appImage: true },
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
    "tag": "v0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042",
    "version": "0.24.6-nightly.20261216.49723038103.1.ge7f21abb2042",
    "publishedAt": "2026-12-16T07:15:17Z",
    "reconciledAt": "2026-12-18T07:13:18.654Z",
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
    "tag": "v0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "version": "0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75",
    "publishedAt": "2026-12-10T14:23:01Z",
    "reconciledAt": "2026-12-18T07:13:20.165Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16722,
        "sha256": "59237ca308a4d9d84ec59d9997d7cb6de7bca134ce261d520eb90207076bd0ab"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "102e32813b44d3e27ddb97ab4211a76b20b9e43bb486508110b70079a4628974"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.pkg",
        "size": 125327353,
        "sha256": "3b0c3695d5f9d4075cd0507fccfa9d15e836d6b6f3395ed84d2b5ab4de86739d"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "38d0c8fe01cb3818f2113b8ff1f193912f8463d56659639859839f14540617bf"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.tar.gz",
        "size": 173555614,
        "sha256": "c3bf0257bf97d10ede085e28b46e22809e49d916c8326cb3d01b3374e066259e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "39368436557b8a0221d30758c73113df907b6cbdfc927b778c56ee8af95654e1"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.pkg",
        "size": 132860750,
        "sha256": "87a4c12fe8c2ba56692f3e943ac6be5b93dd541a4e667c198af8809e82224d29"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4b92a12275d2774a0019dcefe966d0149ea41a78cab0f1158c9be719f0542a1e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.tar.gz",
        "size": 184249864,
        "sha256": "54a2981c63377be32c774da673076d31e093baf15f7468d4bb5b70115e061321"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c3a0d0c06043793a8285c0e3957290f527a322b7375afa2dbcfda91db73e7984"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage",
        "size": 234502664,
        "sha256": "81a829cf0522ef13ae49910f894ffbc5616fcf918925131a858214eefe2fb2d2"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c3a70b6aa5b82be59606b21033acf15182fa392eb2fe86e642e71ae7cafc88f1"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.zsync",
        "size": 401108,
        "sha256": "face253f1644467da9c5838a6af3f222e918a9691e3fb5043e459b40d8d5e335"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cb35b17f26cc920a5996b7f277a70bfaa5280250ffbf0dfa40eb879fedb90a48"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.deb",
        "size": 262723974,
        "sha256": "2413c02c9c12ff1d91ba052913dd88741a9093f9d6197960cc68a41261fee9ff"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ea3655e4222220587df32e4757e43032b4f41cb30c9d2029588576e5124a4ae4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.flatpak",
        "size": 160154296,
        "sha256": "b74e080fbbf2e76d69ca730aa3f716c812f4f36b871fbc9b69400e613bec75d7"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5ceb29f695b7c5514202a81f111589620d7b02c86be356b1c8f136590137d86f"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e3e3bed15dff14863b0d4fcef7b7a6b37dc84db4a503bdade2538e766122801c"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "4a85a2f91c344410323698a70db3b94244cb0d36595749cdbebd34e4d6b772c4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.pkg.tar.zst",
        "size": 180774950,
        "sha256": "33cf3e72d44070351f66fcb2eb68fbfbd8c0aae100ecd5ffe2136d5cc19c836c"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "928750cf338bfff9f4dca58e115c79b6a851ac71613021152644056bdc8d906a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.rpm",
        "size": 260337735,
        "sha256": "95e363ae26760e527203a50d01cc08840a35abe07c94e954ce5c5635d881b103"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7e14cbabd8c39cf433590ec6fe425a85d94add7e0e753e98a1ab06c85f863b35"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64-nightly.tar.gz",
        "size": 169521429,
        "sha256": "dc0fd6fc428f1e583aa57e805a632abed3e23842af323d0ac514a854c5d9cc0a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "52077e3423d750f7aa0e53e51cd3fa4df96fff3fb0c14be9878b8b0c904cb393"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage",
        "size": 245983736,
        "sha256": "6d6fd40212af2979e90eaee5ecd3f841e31c380624d2e1d2b71a026126538961"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0690d1acd30c6764e2a01c2a90f14582d781b364ef802efa8dc8fc8d8980db6e"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.zsync",
        "size": 420727,
        "sha256": "23a49ffa69e8d395cb30ece198c9417e44537b1f72836a1ba668f50ed8ebe10a"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3d7a8ea7459db514753d8c4ff919eb44b5c85d9593d8a174fb08d019329734d8"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.deb",
        "size": 271491524,
        "sha256": "fd9b109135154626255385b5deae864cf1c135e1234920a50addf870ba571ae4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "10a2185b84157c3f6dcba8693c62ebfdb080b0898d103f03b5373ebb3ae03678"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.flatpak",
        "size": 174497344,
        "sha256": "083b91f95b1d0080f5a0ae8b7bb0505e5a8470eb02f620754ce0525c698d2cd0"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3f7008e23bf63e4da40a36e03b99975b98c11665a2f936b68a1bee9e7baa9405"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "efeec0c9fb3bcd5c77d8e0710d01ae7eab40714219f257ae4a71226f72bad252"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "ef890d1664844b45f5aa8fe8f3e4789d2943b1c07bf64f9b23f787a38b30869d"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.pkg.tar.zst",
        "size": 188740007,
        "sha256": "893586a49b9d7eab8bcf3f1df6af71a7c976200385bada337d3d61431893dbe5"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5d1d0b26023413f89efd3ac509b94113936e2e2104ec8e0f4cac939666d2071f"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.rpm",
        "size": 269731996,
        "sha256": "ff9afd48ccc96185a17f95d671f287f090a7eba515af3dd8900df30db2052af4"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ffd9505c4ae4c28b97f4e9167d16be3c07f1d88fb6eea1b878bd0f8395d55b06"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-macos-aarch64-nightly.zip",
        "size": 177036108,
        "sha256": "f32406225e12bcf379b8ef5f1f9cec8bf9ac9bfdf1e98c62bebeee8e1dc7afa6"
      },
      {
        "name": "vectorcraft-0.25.3-nightly.20261210.48490319672.1.gf6f77a6eaf75-windows-x86_64-nightly.zip",
        "size": 175284943,
        "sha256": "14f08ac52176add05fd0598ceb4ca6235f1fb322344b075dbfe6eacb289b222d"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7",
    "version": "0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7",
    "publishedAt": "2026-12-18T04:43:45Z",
    "reconciledAt": "2026-12-18T07:13:21.698Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-aarch64.pkg",
        "size": 81713791,
        "sha256": "872166fc7e054a87f8f8beabb8a1ff56460dbe797ea5ab3ed5276fc91f711fcf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "98e1d076d703cc824882e917805c87ef5281c2f65b1a7fb3678aecb2cfd4b049"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-aarch64.tar.gz",
        "size": 112737064,
        "sha256": "9ea3f3055a938fb1671671f1ba852ebef8378038f535587e6a78bc9006d5b74b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "57c9e77746467cb426765a49bc74f130c524b2a47c055540a901dcc1d6f30637"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-x86_64.pkg",
        "size": 83889879,
        "sha256": "a47df292390482bde692a26e2f0e87a5ee5f2d1426d561f845cb2b7b39650539"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b05f80ed14a3b0683a74567b343efdbe03cf42d90c9191d5373defeb73e4bbd0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-x86_64.tar.gz",
        "size": 115859170,
        "sha256": "bd2bf71384a1db1e2caf87f4530ecb0beb6cb8f7333b56acdfa8937d6945e627"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e8103cff3f5588190daa9e7b8f3565fa2795544ba82ec5a6f5e66d39d191c192"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.AppImage",
        "size": 146860552,
        "sha256": "a55ad7e1fd1be709994b7854a53c25b08cba7939de1b0f099dd514d9e036e45f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "86c04ca1c5c985493d1ef136c5edd0e252f2585abcf7098c768a31e92d0805a5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.AppImage.zsync",
        "size": 251325,
        "sha256": "8684280ef54dd1ac4e7f2588675d12d27046407e981cd17e63abb801b71963bb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "160690b651bbab201c8f5c62839e9672475b04d2642a430b895265208162ca84"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.deb",
        "size": 161685518,
        "sha256": "7f9e9be27ecd3905f191b5a24fe52699b20ee5162fe004acbd0d3ca9ff93da64"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a44c11f574605f3f7f013738dcc02eafb324569ca4d58c6865be54beed408a57"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.flatpak",
        "size": 104382952,
        "sha256": "3a22856036063f6c2b6eceb1c34292dd11f914bf4f8dda0b69ee2d6078657d7a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "383ee3c0be6f583c369e6182ada29902340c4a58b6fe9bc144bab2553b5f95ce"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1f8108a18729be9fc9cf869515081784ef1564fe738fc4c9605a0fc4b6cb5c24"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1d082eb01f5f06060d10ad0fdc1666c266e7be3e9ab42987d4eea3c4782268d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.pkg.tar.zst",
        "size": 117911345,
        "sha256": "91662432e3670fc757c38a5ea456f31a1f3156a48ca32b1035e430966bf54913"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "33ad154d79e058b8b7f007da77680ac4b1f4756de5cfb611588d94c49f02cbdc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.rpm",
        "size": 160256314,
        "sha256": "749fc275de35180978eed85cdadb8a6cacec54215259ba5f3b6ae2202929ff5a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c4897eb5a37db875939334c5ae51d3f3f291b6ef5606cc3ce926c790746683d0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64-nightly.tar.gz",
        "size": 108628612,
        "sha256": "64300e897905096098f489b7a94a3cc4621b47a731960bf502f99d96d4a69a59"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d97f0774340f1203d20caac5b1d38534c9a3e099d7090aa7fba5e08ac7f2db07"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.AppImage",
        "size": 152726008,
        "sha256": "f6a10ab3f2f0f0613ad41f1ee8533234e2792c13e1235aa944e5bf72f2d379a9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "0f4aa399022080c7132250d28cc71ef3fad6db7f0bc875708615f382a149e207"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.AppImage.zsync",
        "size": 261347,
        "sha256": "75a1d0cf67d550ffcf0c2f8e19261567baeffaae8c698a4d13f48bb496c85316"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e1b5f38e797b626d3ef1a2d11c9ba937251cb07be68ff15e83f25ba4d41358dc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.deb",
        "size": 166420152,
        "sha256": "da20cc5c25e515f20c66b0b1188e1a03c7ff91ab67938609d8452a2a8f3d8bb7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "76c3d8f4aa9a7f8825a380e4d7d9ca2e5b16d0e78847614419d340c2ec0db14b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.flatpak",
        "size": 111810312,
        "sha256": "5743ece5c4bf108d8ea30212b8967173b08dccc72e6dc277adfd6bd2bcdc6d3d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d826806a498dbd48bff53b645ea093850a47e684eb3198e2bdc6872d01eca338"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8091db38f5d4bb7130a0be9dc0c56e516f5b419ae62063b36d28f5b004096e0f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "a37073134b380ff14acb2cc34b6e0fd432a3f96d6cb0cecd90edd8e957cd5be4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.pkg.tar.zst",
        "size": 121704081,
        "sha256": "9996e95cb87de33745957cea71d824c5f91cf6064ffde41a571f1492549703c1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9592ff190160e0873063914e1fc4c1978c7234e76b888b27a8a92754c22c7d1a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.rpm",
        "size": 165316126,
        "sha256": "1c51cf9d72475e1f4dd5477bcf42ac6322424b15fd9fe5cecee063b4c839fa25"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c07b89eea716c9ff97727573fda894e9da570f6e61389a92e12e137a649c8e62"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-macos-aarch64-nightly.zip",
        "size": 99122532,
        "sha256": "4623e47ad98046faef3649f65979b2406f64531628df1961f570f83fa9f6b9a5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261218.50214411083.1.gcc68f986edf7-windows-x86_64-nightly.zip",
        "size": 103334556,
        "sha256": "9e52b4170bdb3da4c333d4685e431ef14b976816480c8efb311a4ae92a0ed52b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16489,
        "sha256": "bc813db35880b21765ea76a1a8c347bdfcf88dd303fd05584892abf0d0a1e66d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "5f2815af6d389d4e2fa60679860d3004f0fe73275222659a0bac44c57809fe8e"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "version": "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "publishedAt": "2026-12-17T05:53:35Z",
    "reconciledAt": "2026-12-18T07:13:22.792Z",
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
    "tag": "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60",
    "version": "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60",
    "publishedAt": "2026-12-14T09:53:20Z",
    "reconciledAt": "2026-12-18T07:13:24.296Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16375,
        "sha256": "7969f0c9aba20d63d552842acab5b02ab76ee8750e96d1fbb044bec0628e8c9e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.pkg",
        "size": 75674668,
        "sha256": "a069f513b6fed0aecd177ddb44b8c1bad2744a1b47d332dabc9cc5bb5560bbdf"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6bbcdbf7bba8ebc82f49dab1ece5a7a82d579dc3e50c0a34ae4501daf6a93817"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.tar.gz",
        "size": 109990120,
        "sha256": "9d656bc8bd5f493587947f72222d88c0bbd6f1125bfb92fcb9d3419a2c63d1fa"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "dd4bc9bd0cb270619f3e6da9bca0e6b4f328cb1622ea6f4fa77d80310c885ebc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.pkg",
        "size": 77783491,
        "sha256": "594b9efe819418445b2555dd194b8deaf18f94dcd1f6493ba6e2c940fc202334"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ee2bc5c423d522b5e4919a963ca206c2aab69eebd076e27b88537fcebb0bcf71"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.tar.gz",
        "size": 113408283,
        "sha256": "b409a39c9eec3ff3a60c3b61ca6fe59373e15772677331a77b3514ea34cfea4c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "49fd5897f4e3b051d527249c13f241263463e9e87b776b8d319b18adb9b69927"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage",
        "size": 148552200,
        "sha256": "96454052691fe0f985a8506bc47d657d378756b1f428802df7127754ea24b5c6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e2745e829f9b4642a6d373bf4933d6a2f7b40792322363b5b757e727aecf9e14"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.zsync",
        "size": 254214,
        "sha256": "ffe3827ae9052a6a7cce90ccaf43a67b079aba39b5f355aa5958e3649f2b4bd9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d820b7f83d0ccef2cfa496d10cdc7cda0f03e6d6ffc03f7320429105d1984b4e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.deb",
        "size": 164708952,
        "sha256": "307c90b1ee5e8ee7b00e5f5e6ca510d7dc0ee61cd39025b6d01d25f46f88a7e7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2f6b68c8db8351eda7959d857f9cca97d643abf672a978b08e8e6f69d488ab82"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.flatpak",
        "size": 107557488,
        "sha256": "33d449f5324073de01aa54075185db146a388ef9299c11271164ee944cdd89ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "bffed5e247162565b99d7439d23a1a2fa0de6c2f5eef6fb5db568c75dd025de9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "96eb558b6bf6642905b26da6e096ad19920ddffa1e0ca2060220bd3f93390d34"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "87630222d863da4cdfdcc3ed582d1fd74cedb677e46f013499d1394cef5b7bae"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.pkg.tar.zst",
        "size": 117869552,
        "sha256": "9765ab59f40226b4ecd12c19d3df1a7708cc537cb79cf1d135781d2c1326c5d9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "aca0991868476b60e873849b3f39dadb8c1b70fb90bbcc845be94fd9315e5928"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.rpm",
        "size": 163525998,
        "sha256": "d67d489f8f65e4e6bf4f6479d173749885228af80bc30c8fc569101089ae85ca"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ba428d133bb2821ec540421bc8b6cb90f08e8240173c872b2065ad3bf65ed2b3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64-nightly.tar.gz",
        "size": 109239488,
        "sha256": "700e7031352a61585824b1f5072f9c246de411fed29454755b798ca2f4b94439"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bfe7c8342951a8ab045ccf8f0c1ebb7c02edfdbcdb289a97af25304a840f03d8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage",
        "size": 155527672,
        "sha256": "5f1e6b5ce04950959d65252b9313d9c29877484fe55a225d31966f9c2455fea7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "981fbfa69bb9f84b712a2b6c2d450b6d494b7fedd09bbff454bcc17e429a3fb5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.zsync",
        "size": 266133,
        "sha256": "7940a1d4b81834261fb1bd90737f233878387ee5be71ee58add9c7bbc2a69fff"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cc28819845c8cdf596788e7c50aa194dd913e8649bf1da1db0272612c072dbbb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.deb",
        "size": 170060320,
        "sha256": "f8831fc59d197b0c27d0a2628aa3114ea367621847dab3fef01d5975b4d3ba96"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "151276c13d4098e1259b28a8f960e72aac732814985bea324be719d4cb9f37fb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.flatpak",
        "size": 115579888,
        "sha256": "769f1e32f04baae3adcfc9a03c4933ccba6de3a4be42810c11a529a50618c0a9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fbd423a0cc63dba6765bee5f828cc008cf1734d71abd6666a10cdf2e662fa192"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "8430393f5755d0611b0c3348656a30012600337b492d05433d4bda9f05c8d053"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "a4d74ab9e6bf1e06dc46e4be869e9ac61b3a42cb2b2320e94dcfffd7076da65b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.pkg.tar.zst",
        "size": 122320043,
        "sha256": "4df48ccc752800d0632814cf7187bdc6f15121e3820fe157cc88924772f3c9e9"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "095ed0cc4fef190fc4cce2da5084d8390f46f78282d191d56f766bde319a4458"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.rpm",
        "size": 169164274,
        "sha256": "07f00b4f5578262e954b0a26b0854bc46ce08cf85365b19167720c4dde890577"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c847d896ec6fcd95e1ac88887b04ffa995f86dad8da07c075c4107fb07b5d8a0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-macos-aarch64-nightly.zip",
        "size": 100620980,
        "sha256": "ff6d1ce5633c20c6e4471be4e94a9515f48d9bb3ad5b7df2c21326e384b01c94"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60-windows-x86_64-nightly.zip",
        "size": 100296534,
        "sha256": "b08758171a871e3e5c2bd08db68ad695a92e6079604f4efab3d67858a5c3c8e1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "b6c562656d4ae6ece9e1d839771a1cd456f32550d298cfd31cdef111c21de4ac"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea",
    "version": "0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea",
    "publishedAt": "2026-12-18T03:36:48Z",
    "reconciledAt": "2026-12-18T07:13:25.573Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-aarch64.pkg",
        "size": 44922031,
        "sha256": "2bd31451fdf7e717eed43ac0459fe034ef730b4444242255b907508c7454dade"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "10e092fe3c87d445887b0611d37f1578b517dfd7b3f5f48784bfcddb497283fa"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-aarch64.tar.gz",
        "size": 63520937,
        "sha256": "f416086f9ae28fb40243928accb5e5c7cf4534598d979edea8531a96a70391da"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "eae55d4c035818dd36b8165e16388feb2d17f04160a5ed17f66279c95943031a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-x86_64.pkg",
        "size": 46814399,
        "sha256": "a30d9a983bb2597262713c4836b379f39c22b477361d70bc9ef5a74f86bf5945"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d9f155944d7675a3a692f184665ae1ec8053bb1ec98360815616a33addff267e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-x86_64.tar.gz",
        "size": 66149862,
        "sha256": "bddcd5786229c66a29f1ce7ec989fa900a0341185e8a42cca2982c3816a9bd33"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f251f640d754b10910b08da1179445942739f6052ca9faac5f76171286e2f8c9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.AppImage",
        "size": 93280776,
        "sha256": "b2830e607332a30255090faeee14b6ae610ca721b94cfab13f9f2d32e9bedcc5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "858366a5818b5a256f694e9c9fee074399a93440f25e0e457348afb7ff3b7643"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.AppImage.zsync",
        "size": 319179,
        "sha256": "40e4c2623e5d4ec808c35cb8abdeeaf5374a5f11524e135cae283c09c32c867e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "18a5ad50629dc2c2b26038fefa9c439f3687f2a3969ccc8fb38f1988941f0d82"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.deb",
        "size": 106294698,
        "sha256": "923b45208a222b8ab1f303b3a8b09a62fbc3dddfe5aaa7d5703b49ed017b6a22"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ed17a891ad410fff1269d0de67ed56c1567d5578d5f64bc7c6c6f820a5a8d0f5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.flatpak",
        "size": 60912208,
        "sha256": "a420a80f8ee9b10cde45fc478f239a400745b3fec3ae3c267c4e3fa89d97363a"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f357fadf612041aa481c3292b11f0db3942416f8609f53f8c15db193e30037dc"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "8e7b966d4c365a1cd5dff6973e191e8972dbbb5eb440d204b270a519b19a9635"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "955eeafc6145164a4b32730a7517287e4cd70c46f728813aa1259221100c6226"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.pkg.tar.zst",
        "size": 71033149,
        "sha256": "db3b2327550fdba95364c21919e3f1ffe021f844d470216129aa4060c40e26c5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ea9acd1cb21c28397beddd9c33aa3cab0d2a8bfe2edb90f11cfc28c8edabdd97"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.rpm",
        "size": 105160541,
        "sha256": "40ce778d080717208f9d7f3f56ca33104018e4d15973136916c0ff88667cadac"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "811839e6114f9fa2ccb65bacfc48ffe3990c3c1c60e6b8eae63db6bdbb453dff"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64-nightly.tar.gz",
        "size": 59297408,
        "sha256": "f1a68c13fda7f351dd97d148c88c501132bfd225df891a6a4dc77ed355d3b051"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ca43198e05423be68e47d1d27a71a21151dbd2e73e74806d5d69b18841b1c9f9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.AppImage",
        "size": 100051448,
        "sha256": "bf3a8756fc3c133cd494104e248fc1e3a1c414ce2b2986314667245be6670eab"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "da6f428e928682e41b6eee037dc3132ee0956c7f8531712d8df51aa54779b901"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.AppImage.zsync",
        "size": 171331,
        "sha256": "ff72414bcdf998127d75ca1bc8c32cc72e79487a83e781dd49205149f90e1591"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "eb2253a4ca5d5a2cb3c98d98fae56465f5d493ae1e27aacc3004ef42c00f9fec"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.deb",
        "size": 111375276,
        "sha256": "6d5754d65f377b81e4c1074c56f1634810add2147aef912a4df0d7ba2db026b9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b354c9c57f2dcdb3a1ff645561d6c299fb81e21b12f7c76298da6bb20150400f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.flatpak",
        "size": 69426704,
        "sha256": "d9d0acbe9cf45345db0b1ab43288bcd1e19660d4ef458cb527316d2f464e8c55"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7da655cc6c45b05c7f12869c8ab40e10b1acbe9909cbd64f38ef953e99690b9c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "cde4a7e518fadf70319ed5de686010d08761920436599297a9bace0dea7bdece"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "d80947157fb8b732667b27afd0fe07d05f5bce8e4413817d8e66be60470d9336"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.pkg.tar.zst",
        "size": 75522855,
        "sha256": "dd67f29e57f3aea3998728cccffc2acdc8e6b343efdb325b44c6cc623d52a041"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d005c5973740aaa4f9efebcad0a3e224ff9b62e54cd45a88b39f9361dc9ddf93"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.rpm",
        "size": 110592516,
        "sha256": "ed200befd8c8a79438dc605a7f11db8b218320474bb05cf0742353784f2945cd"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c03f284d7c680105be8f9da885c64750eb1a0d87ea87018849dca5219eab49b5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-macos-aarch64-nightly.zip",
        "size": 51823336,
        "sha256": "93ffa7c6325c224e688478a693d71d34625d3c76bb7ec665d2938dbbc5f01eff"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261218.50205958754.1.geabfa177d6ea-windows-x86_64-nightly.zip",
        "size": 55226983,
        "sha256": "e4be5e272017308ba57a7cd95ad8b9370d7f26ec4f87c348fc85bb08997d539e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16710,
        "sha256": "82f80cec836f36673fbd39efc6bdbe5cb0e9156de8cb044b8bd932af9cb14217"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "e66f1146601296ee283f0b792161aa23e22032b4858056183c9643e60d849e1f"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd",
    "version": "0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd",
    "publishedAt": "2026-12-18T01:10:15Z",
    "reconciledAt": "2026-12-18T07:13:26.266Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-aarch64.pkg",
        "size": 21148167,
        "sha256": "1b868d44cce5325431408c0f44079c7136d6f17c11fc380114d104f95761fac3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6d29cf87b2fc625b43fcbfefa7d8e33123743ec9995804e6a287fb6a13c47068"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-aarch64.tar.gz",
        "size": 28491112,
        "sha256": "cbc81bf02d2c75aa097685e72489e181fe4df228531593f86dbbd641907b459c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "60cd7f245e9964ee3fa43c4fff1a6c1907c8a6b63fab1827d5239973d28ccd0c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-x86_64.pkg",
        "size": 22006291,
        "sha256": "1ce8900c2403d2fdc19c9ba8244414284a79c6cc4e66b6842aa8fcd5f71e0185"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "23bcd87f5db65bfaa42ae19c1ba8425d244e8455bb623fb71f1d49d8c84a77df"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-x86_64.tar.gz",
        "size": 29638720,
        "sha256": "3092f5a86d97b38e4cb31f0ad1dbf277469840d6f4c50b1282a4ca35089b81aa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "476f97badb2ab3c78e048e755e7e6a6769a686c0ef5808ee0ce15d34e2fccbfb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.AppImage",
        "size": 34630152,
        "sha256": "e6753b970baaac5a29705fd76ac68c68a49f4b86b43d40e7c6321c78ab31da44"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a58788dcf1b707d2213ad3bf70b098105862e54a1b8896eb7a8f4e348b53ebd1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.AppImage.zsync",
        "size": 118705,
        "sha256": "f949cb2bd1bfb85aa1f56e7e93c97155d5f4ebeb28d843cb1d8e72f53b4653b7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ba07ed73416b156bb85e0e701d8b245a397e6234060673e483c10b8ee60d654d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.deb",
        "size": 38233236,
        "sha256": "9c654f1f629b1303ef66da922fc30361ba954c66551115e3d2a3bb14319cd093"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7e5a3e2fb1d8cfe5807544de1c64747c55efd2621b7260473ccfb618e5c46fe3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.flatpak",
        "size": 24846472,
        "sha256": "accf3b094fc19b72bb4ee3667744a72284c0377cbc7ebe244e4a90fb114dee65"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "49464b8aee0446538ed2e34f9ba82121ca8e43063a7d1b4bb910f0ed702c59d8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "79f6985bb336cce0eb45a5553224ab78bc53bf55a4597e35646f75b09d898e61"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "550aee83d61fbacc8041573f0434271551219c1388107850dd038cb57a07628e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.pkg.tar.zst",
        "size": 25673457,
        "sha256": "c2eb9f6342b836f8f66cdee7a7699deafc78a0667044d73d36e04e5d46cb31f1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a17b141dd68b755f189ca662d3951d5b264c0541db218910a6533abce27f217f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.rpm",
        "size": 37816176,
        "sha256": "8658ba9b32be5f70c91dcd390a3f2319614a32b9cba5eca207a57e971d0a92ad"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f18692231de08cbe683cb69f7ef9c8dc65dfc9b2b56f55b36d0724052cd831f8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64-nightly.tar.gz",
        "size": 25537865,
        "sha256": "ef9579b664596300ec104facddb38739b94c433e3e1bfff52dd3b9e59775fcbe"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6ec950a1fcf230b3ccfeb5763dd1babb7622cdf8c1c34458537355b6482a058b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.AppImage",
        "size": 36866552,
        "sha256": "9a2554fdb26c0674e50e8ef413a0c72d082c40516b3355878b3b39fe2d884439"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2c45636bf1fe0c920edd8cab5bb4147a0b3113e0892416e15eac07f2ac7c3f3a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.AppImage.zsync",
        "size": 126347,
        "sha256": "9fc36a2dc29e5d1db1c5fe8db9d591b3100909f9c44e10423aafebcf7d5f54bc"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d0a56446980bde018a5281596ccee783c5d4995451aa595037bbc5a0b7c6b266"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.deb",
        "size": 39840702,
        "sha256": "30bf3db57dcc8cb0182bc73155663f916601f9c0e58594fd887d2d8ceb90b571"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a3b34677b0bc805dcfe0d283d7fd5d8695901e2fdfa35bef314dfb7751fd9218"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.flatpak",
        "size": 27825936,
        "sha256": "987b32cd0502e5f9cbfb777479eb20b3989f844b409a40dea31e8ef9c96e6f2d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "139605a4980f3faf0643a8482a3e98b44bd382436c974690be719e7fa47924bd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "01b602886a5ff67c29bacb09c6edb2bec9063eb1f72eac2f2adaedb418777835"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "94079d50b2e0e6ba6bdf3448a6dcdd00bbfa5c76c7b4fec2ecf14dc2e7d4fc05"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.pkg.tar.zst",
        "size": 29608938,
        "sha256": "31f65c39e35e93894c7798df581a5d8bd39e17eb18040b1b8aa0a820cb47c880"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2f5366c4709f8d0912c159712b52bacb05341186b3fe3f25412bd02ef2423fa6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.rpm",
        "size": 39556528,
        "sha256": "2b11903654af267e482f2ac707970288dfec60a6c82ea87954d1dde96004f806"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "12f186223c7268f7eb473531c04eea80aa8291701ef259e5ff17b410f0ceed79"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-macos-aarch64-nightly.zip",
        "size": 23473891,
        "sha256": "b7cfec1a0a4972af84ddc5a0e4adda344c2b73ec52978e912218dbde2418ecc6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261218.50190885728.1.g89ad30ba5dcd-windows-x86_64-nightly.zip",
        "size": 24822447,
        "sha256": "54d237a2ed1b96d3176c183e4709924518f6f695c0dd0d0eb5cfc41ff6a33f1f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16263,
        "sha256": "d5c4c1d1460225b79f5e30c1043385a57989393e81dafcd6c08d3758a9dc562d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6143,
        "sha256": "cd4255644fbe0d3e604055ecb1b5fd6329e46d7c2d3c9af88f317730df459dc2"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261218.50202687044.1.g017baaa827ee",
    "version": "0.22.0-nightly.20261218.50202687044.1.g017baaa827ee",
    "publishedAt": "2026-12-18T03:08:10Z",
    "reconciledAt": "2026-12-18T07:13:27.521Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-aarch64.pkg",
        "size": 78249893,
        "sha256": "e43a0e3a36676a31fc3bdb2be8b37b42b825e1bdace4879c2d116a601598557c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "16fe7593746ee59fbce7f4768c5fb1578b7b21c7874f961cf9a93556966b7b1e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-aarch64.tar.gz",
        "size": 111099132,
        "sha256": "9a499ebb4d33f6dd7a805ed78c30be23bfbc73b22c295e405fbb3c79858e9815"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5b37da66b45e8ad1583c8d7aebafb3e063eaf42e1dddc988fb2362db46751162"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-x86_64.pkg",
        "size": 80284321,
        "sha256": "86768611f79060585618119a16ae3a1a6a9beb0764006049e57d6532ad4f4c04"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b56b8fc7550ef2c63062a603a4891e78a4d61a22ef680cf0e9722d683b0cfebc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-x86_64.tar.gz",
        "size": 113924332,
        "sha256": "ba08e171fd5f5445d96d2eb78c12afe26a5bfef4a7ea9472a7756edeef7e0809"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b6a062f2971241c07a9c42ecafc805d94a6dee60a19b2263e88f74a9c3625122"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.AppImage",
        "size": 161880584,
        "sha256": "334d04dfca11b19d31427a8e32a59e787494c4816eadfe704fbcca65ba828272"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f6e243589edafe0f060da43fa7a765239475d001f3ad5fe92cab653395bbed6b"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.AppImage.zsync",
        "size": 276998,
        "sha256": "aca7b18b8d98a1e01d8d8e3b50a5a4f789ed4c09eb550a5948de6a036fa77053"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e3744ec3d52748eaa4cb9d779a267d62da46bfeb676588c8aa5bbc18a67a2a2a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.deb",
        "size": 178064186,
        "sha256": "877f3ee4066cd1637f2ffd4cd9b8aec33f3a2838ccb3413f3c7cc0a97af1e1bd"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9de05ddbb85b10dd89aa43ccd4477326afa829a579742c95fd4fa489a824bd96"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.flatpak",
        "size": 107949080,
        "sha256": "bb17ca8cd323671bfb3c39c78ab7a80dc9f7f1b2f9c33354c715a664f476cc4c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "12fc379baba69177b1a123c875ac266af3b73ffb51b73ad815ebe9c6bdb4a167"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b41cc301543f48a136f9308016eb9645f6bedb123d2bc937a320c9dce9920fce"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "6a2c4ee32c6870af764ecbac2a8cb04a853f1e37c3da6911584316f3ac4d9b8f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.pkg.tar.zst",
        "size": 120203251,
        "sha256": "dee7e7d1f16775fe8441a34d730638ccd1513f330ac9fa2745e7bb2ad5013711"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "71cff4f621fcb77b64ea5e481f39ad78d28601e0b4ca880393c59357f2b01ea4"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.rpm",
        "size": 176694947,
        "sha256": "00d2c0a02bc5a0ebebf7a5158fc3b7836e50964703b72abb2f336b4e527c189f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "624860640edb8d7698197ce1934cb2ffcbae088f3bd13c4e50c9df3f0a716a19"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64-nightly.tar.gz",
        "size": 113540507,
        "sha256": "6d85c689e4117eab0fbd32aa3d5a45dfabc8478017dd7cda1b13056219580541"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "979871b3a72695263ab5b3ffe832a690f3ddc6660d54be1e20441d0b0565b5ea"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.AppImage",
        "size": 167983608,
        "sha256": "0990bc1bffa88e3464a9c56442d58e31c25d6043b6d205329a321614c2e8c081"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "368feec1642c7203ec69d293ff5c248a625bba7bddeae1c0235bf9b27288eac0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.AppImage.zsync",
        "size": 287426,
        "sha256": "6e736f1993c1a04a5910efaa1c6480449d374c67a8fdbe576b17be10505eb24e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fce2bc0f0b8e8931959f47a69664d3d98c107366c0b812b4a5e3905784b2ad42"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.deb",
        "size": 182725824,
        "sha256": "b3c177334207fd22362e0935f5140d2bec10f1c86be49cc049918bd1d0d93479"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d5f85d0ba8c5de6ddd37a2fdec61517fc8b4cbed2ac3ea872407efbc1008e5b8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.flatpak",
        "size": 115190904,
        "sha256": "38dc41ff249ff95656b26ab22442c576b1b4b45cbdf7b74d391e3e9d5d92f9ed"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "d9210426d6ebd623f00f399da79f90e49e758183177f1226debeeaae764b9c03"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "7bd57325ec90160c76cf20c92759ab41a8811feb3dc5324f1b2e193ef2e04be1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "dc032cf893bacb6ac2282e7fb578803e8a92b68b6a7af55ff0f07d251fee5476"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.pkg.tar.zst",
        "size": 124462444,
        "sha256": "eb2d2d988690b670608c2dbae69d270b8ec9c9cc9513c3786cc3924ddd6df4db"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "83f24c821d0d50abfbcedb6daa7e77701f3a83b1f2eecdb8c15bae84b29db4fd"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.rpm",
        "size": 181596230,
        "sha256": "3c003f91a6a668be17d4a87684590e9d5b620ffabf0e630ca29c299042e54f7a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4e5e5d0d52ac0970204125bc7e4768c3a9338ddfe232ccafc8ec9cd1607364c3"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-macos-aarch64-nightly.zip",
        "size": 106505498,
        "sha256": "2ecf2281d95f6f9a7df98c8fdddc64d27a4896cd4b1dd523b8a260b3db340fb8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261218.50202687044.1.g017baaa827ee-windows-x86_64-nightly.zip",
        "size": 104183340,
        "sha256": "62533d364fd658eea04b6ac8fb87a025fa969464f55cec4f8a92d0bf21ad407f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16720,
        "sha256": "c59546e500dd57fe48cea1b5d06c6995631735d4caedcaaa66ddc4acf3d72352"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "22438ed4ecf10ede480af248c043790bcb388dfb9659429010effc60a834af59"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "version": "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "publishedAt": "2026-12-14T04:28:46Z",
    "reconciledAt": "2026-12-18T07:13:28.857Z",
    "assets": [
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.pkg",
        "size": 63713432,
        "sha256": "16634e894a1f6678cb9a613a4c5c8d91e0350bd4ea030f71105a061447bbecdf"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a454d73b2f73b8916e0f093cddbd848488391a6d29902092640aa16f3fc5f556"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.tar.gz",
        "size": 86091954,
        "sha256": "dcae19d0f096ed0f3978a86f0cab992c0f7de2548003b7e6652ceff8e3b9fddc"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2a5a6b726c32a0a0d2b63e3b7e037297fad1a52ea2bf705cb09bf0c7498a8b00"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.pkg",
        "size": 65856530,
        "sha256": "dc46550dbc36482d38176e648c3552a16b9303c5491a74aca66110919173d5f0"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1aa93bc1bd74a18a35db0fe60c7f3ea59d99c0ff61b0d9974a2fd2211bff908f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.tar.gz",
        "size": 88996919,
        "sha256": "8cf1d5968df6485289b26abc9100290a3afdce3813f189b03d827e3e3f06b385"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "283ebe4bc0f124d00d6d30341200c499ef2b5b2983cdb3d4fc658dbc046508b1"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage",
        "size": 126523912,
        "sha256": "8d92b611f05a81cae7e793bcb559cb2ab7ea462985281744b57ac848f4421d62"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "07a8a65c73cf54a62c9bf97ed11821c5ef7ea23dd5df6b3327ac5113ae06fbed"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.zsync",
        "size": 216568,
        "sha256": "05568a23b28388fb6c5a84484f1017efa9aad6e91e4f24de6281d1cb6a567e82"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5145042fd5909b6d23e4ae45e9fb149e4688834f5091787b0f60b69fb810838c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.deb",
        "size": 139867162,
        "sha256": "95f23a87785c038a68912cf2fe73c4182193bb447a990f3e50425f81e5d4ced9"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e2ad2fdb5989f6a1a7a15b6d1966d00778fe2f74d4301792cf5c4fa5f1d009df"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.flatpak",
        "size": 52164520,
        "sha256": "020ea67b180380d1658eebc065df265dc82c98de2ab437edfc2ed1fcd8c2a8df"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "74b241ec21015f63ca9af50ecd15df135bafb884b9deee10c48504c578186c38"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5f997932a5b2f33c1f485a70acb30ecb363287cf1d0cd52f8a3b65591b1aca2e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1d9ada465cc8f5cd67d71898dc0a1c06c82ab7002942c5d25d46f3d1dcb1c19e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.pkg.tar.zst",
        "size": 101359413,
        "sha256": "8b8ae97f5cde6f77c3b28967f8cbaa4b5bbc4ef41b14018506b06a5b610be9ad"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "20bf1b2f085faa9ab6781748781a5880a2309afb08aa3a8ca28ff0c73f561daa"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.rpm",
        "size": 138792104,
        "sha256": "a37560883100cd7cc3643d98eb8019049911c06a7286745a61daa7286fe7c847"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8136ced21032990ad530e69c3bec607187622f2e47b11cb507658fb7d0a880f4"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64-nightly.tar.gz",
        "size": 86982783,
        "sha256": "ac0decb87d30f0f58c21f638710665d52a259ee4cd3a0912b065ab593d4e2ed7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a7790cb3c1e66ef5df82fcb3c9faba7d222c9e65854c6a3ad8356efc45b7b8ae"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage",
        "size": 132712952,
        "sha256": "5a586713be927f67c310ef0eb3841c8f4bad394ecb0d975a72cce8d59c44b13f"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f60320e255914d6243cd6fa3b97bc8f25cf5ebaae061d83cd1ac3835979b544a"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.zsync",
        "size": 227143,
        "sha256": "50f5d20dd271e351c640b028585c575d7373ac055127ed7a110a1bc0647c369d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "41416372c8c2413cdf1488ae22db4cbb73abc172406ee17af777ab1c3091754c"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.deb",
        "size": 144805138,
        "sha256": "eb0da1dcb5611429949695de6868051c7ccae35c7cdb145f1f32325e739bb74e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f99d674ecbfbf53d8e7986c13f1e73d6e3c9a4dbb48d3a845b27a3eeef07a9b6"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.flatpak",
        "size": 56697000,
        "sha256": "bd667779b7b7c69340ae875f3f2347c2576e39217b169dac2121411b7091f685"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "35934622ab5b1da9b5a152c81ed709bc2017125b0a6bd07b4ae09d63d7994db7"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "90fdea36c9bc26ad97436f168514c0dc824aa3bcc37ea0245521e1fa7697a5b5"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "887c3e903347f9a9783407f4dac6854e7d5710edff237a8030d582bd6598da70"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.pkg.tar.zst",
        "size": 105882792,
        "sha256": "00ceec766217e591f3694ccacee27c5e69d1fe7f3a2cbb1a299e8a32d198221e"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "36743500a8bb7a8f39778b0b380d061ab8af18c5c0d491b11bd006bcb61c313d"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.rpm",
        "size": 143984825,
        "sha256": "62e5586e53848cabc25d552b1516c006a8675e0a72cfb15ac78ef0c6e2c1a071"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac6459e7a12f361f024534971133a4b95a84b15512c89140f72eb77a9bbf7836"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-macos-aarch64-nightly.zip",
        "size": 80047991,
        "sha256": "8896f008ccd2c9b17989d4cd4cbaa79f12de04643c092270564a8a5c3d08e709"
      },
      {
        "name": "figcraft-0.20.0-nightly.20261214.49200257984.1.gd805e400d97a-windows-x86_64-nightly.zip",
        "size": 81270246,
        "sha256": "1b1b526739b4b52b75fb09c93d78bf01c40a4c4696d864922dec0dc8bae3c27c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16368,
        "sha256": "62cb24a7a5ab5e5dcacb49f238429ef7bfd4438341dde0d527ee45d7d813403c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "e6c1b6c1c36f6bad8b52ea909d980bd353487cb0c92401babd6ce43a4eb5a615"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.3-nightly.20261217.49988995357.1.g73573603560d",
    "version": "0.7.3-nightly.20261217.49988995357.1.g73573603560d",
    "publishedAt": "2026-12-17T07:15:30Z",
    "reconciledAt": "2026-12-18T07:13:29.670Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16723,
        "sha256": "02842a4a1ed4a7fa52822348d9d6faebedc1dc560c697277667d1da05e064a52"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "4bd97aa778a61caf18e446a2077d68713bb448b655f5b80605b8d89e157ada75"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-aarch64.pkg",
        "size": 46729315,
        "sha256": "ac588ca0898f1d72271031a6da0505e37fee84bbdb8ac0ba7e3937e234c93309"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "58516cbf16b9ef3f41fa3e22d050a9b8f27e2bbd938dac4b7631ad7517664381"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-aarch64.tar.gz",
        "size": 60885269,
        "sha256": "ec895fc852d0b4bfb9200f9d25b9f027792a4bae60292b13c0d8ec85a00f5d94"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9799be3827690824eae713f883ffb41f296c644ea23268e62a34b9f959bf51e2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-x86_64.pkg",
        "size": 47883981,
        "sha256": "9b092440ea6fd54c0e9042007d66cf4b1554dd9943ee160cc8000fa55bf8f029"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e227cd5f6e8b9fa7223a50bb3564ba6b7709ea8e9d167f83faaa5c872d554a54"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-x86_64.tar.gz",
        "size": 62608707,
        "sha256": "4c4b46a8e5c40405fd220b253a72de66a1c318d84b90922d3fb30bbaeafaf852"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9eb35f24468f5b902adfb87a007c79e07dbe4157ea037dd7c753bc5a0ba8f9e6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.AppImage",
        "size": 51792392,
        "sha256": "5743a364694fc78f57a08ef471bc4a3bd37f070d6a3a0d7e02c02f0468c910c7"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "24fb1f2a3649dadf13e5fe7516a96df70a5b52c061d315183527180c45cabcd8"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.AppImage.zsync",
        "size": 177373,
        "sha256": "363e3f166a6ce0e27c82521b00917eafe7e6836d788552aada51521a9b3d7011"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0987508a246d323ae195e321e0e33830e4f3df3cf1edd7f6eadfef70cb6855cc"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.deb",
        "size": 56299810,
        "sha256": "438babcbb1811bfdffc469aafb289c24b075438b7ff05ba3a4ec9c664a2fd0e6"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ff81fc7bfad090744aa829d351edeb0bcfcd11457b6f9b3fab0cabdd7d3bb852"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.flatpak",
        "size": 36893344,
        "sha256": "203dfc00cc98878a5f02f2a3b38d36aa6a864af5a2d24021f6ac613926a2e533"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "86960d23de32e35e9981292bed9e1950dca7387506d9ac53d565e9dff908e2d0"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e55b87eb1a9f89584a2a43431843fa3facd89145dd96dea7f311280da75fea89"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "88d578477584b5bd78bf8416d904b45a54bc7d9adeba294911c55865be0e7795"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.pkg.tar.zst",
        "size": 41816708,
        "sha256": "d5e0199c5ff7e65cc4d03e17cd6981f586ce3f40378795369c9efa41d3040102"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "273c7d11561dda691ee89bb214260ce33987fe346d1fd49568ceabde93ebaf45"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.rpm",
        "size": 55789360,
        "sha256": "1aaf121ad32eba4d5b8b8f56aecc640dc66ae0195e743a3aef49b4579fdf8854"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1ac05ef207b180b253dc77f181e497ebcfc3157b2be5ef0725053065eae13ccd"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64-nightly.tar.gz",
        "size": 59075084,
        "sha256": "2e5d61fcfb859aa42ace5322efba02821cad8153add38eaa9028e3c23136180d"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "27b2a11a2326a38d0f3ece76d4c5cb3fa8175118e9089a989f54544846409c77"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.AppImage",
        "size": 53869048,
        "sha256": "76069f7d8957131db36bdeb1c152de4d07d80a98460673b600eaef634e1a3df2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "31b8a01cc2f0f94b28ad0eb2484431e59f3d3c7e95cae8d9b7c471e7f9ca953c"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.AppImage.zsync",
        "size": 184469,
        "sha256": "ef77ad76652b5635d1c4c87b47cd9a2f624b12b6700a55bd8903091f29ef98b0"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4d4bcd66accfe0ae5c69353616c79ddd423110c422acc153fcba651ce6c50d32"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.deb",
        "size": 57805742,
        "sha256": "7e4ecd74a90fd41f4f69d6db7379f84cb29d1c54da4113a4275bac7edf061aac"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7ea181f37540e0256d15b0cbf3fe9c17059a328fc01aeae5234b1091a88acb93"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.flatpak",
        "size": 39695704,
        "sha256": "f55bfa22244945ce9d4cf0d32741b36122ef6581994600bc14b5ed9c1c8d6c76"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e548fdd26f25e98f65e06a434d62d91922afd1262550dafdc3240fb58e4b9354"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "7b62cba5763bb88fbc585342c054885ad7a786dbcb9b13fd03508612aba39ca1"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "c74677000b086f3bf7ee5f01e531d7ebf89ab9ea28bd0d3ce033f86e8aee345b"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.pkg.tar.zst",
        "size": 43168203,
        "sha256": "0496b2bc5998437ebc48317d84da0cc9b81a48c0383afa4ac8428c29f94ddbd0"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5c90c17cab6a6b0bd932f5033b7949582b757e0541be540c479003ce2b637808"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.rpm",
        "size": 57414989,
        "sha256": "74645639a6ee3495de0a46aedb9817619cb1f6f12a59e40546716f16cf7ff5bc"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "dbc22783a85cdd28ab1a4944d9c98f76d791b28995cf54c4265c252aa90430c2"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-macos-aarch64-nightly.zip",
        "size": 53534390,
        "sha256": "0f80c8917403a4f5b5c864305d7dcbc3a21d8ac0cc7ddd98d1798bbfc4bedad3"
      },
      {
        "name": "texturecraft-0.7.3-nightly.20261217.49988995357.1.g73573603560d-windows-x86_64-nightly.zip",
        "size": 56094157,
        "sha256": "941183cf287213b91671f73cf33d5523a8a0bd41104b092e0b26df9bef9b5927"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "version": "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "publishedAt": "2026-12-13T05:58:40Z",
    "reconciledAt": "2026-12-18T07:13:30.440Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.pkg",
        "size": 51459909,
        "sha256": "532f62083e8ee5b5d41d831f393639666266749e1f3bdd84d73ecaaf76c5c152"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e2601f22b0bf1e3fab08254ad1a99c005767a6808012e6de50a678ec2af2d170"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.tar.gz",
        "size": 66601807,
        "sha256": "2090788a0fc7b22896a4bb8228435e5135cfbe9c12b893374ff91b4d745bb66d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "764596425d4556c3f03c02087f6c1224b372158a0b9feb02d77ebf79087a1f86"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.pkg",
        "size": 52601611,
        "sha256": "b527bb9c1a375744efc94148d67aac68dea154c365eabe62dde2c3cf99196fe0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "2fb4ad9a688427db6662188faab7fb6935638eb710b03f8c0604cd0499c605b4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.tar.gz",
        "size": 68359945,
        "sha256": "fe8e66917b1b14703aafd004bec59f89d232e8ed93ffed3f259d3c62b8b86201"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8bec169f5a16d9a0c96f8e56fb53ee9c88e83e36faa3729514541671178e5838"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage",
        "size": 84421128,
        "sha256": "38069e8bd187bdfd8d51c57c63eca3e6deee2ad62bbbb57170ec63bb576f06c0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8916e4343a01d93fce800bf55f57475a9ee0fd0ad18ee11a42aee9d536337638"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.zsync",
        "size": 288899,
        "sha256": "28b3f801eef09c15d4ca0d83fec83acbac649695babf584146babae444e00965"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "729fb0af5652870f57469f85fc0bd7efb676766952d46206522b4b6fcef1602f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.deb",
        "size": 90281548,
        "sha256": "aff20fe982d5ae7a7f762052e26864268a744edb3bd78042a09e603bb8fe3f82"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d2c2255313fc88a596f96c3aca11b0921f0b97be58fd667777166f0c87806948"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.flatpak",
        "size": 67624080,
        "sha256": "716587e768b1a846257d8b1cb7a5eb3fb44354a662fe64883c0f3823811df133"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cec7744b7fd746f0dc9f05a35c39535f675ea9e4f8e8bec30a378cf6201e2ff4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "f797e9efe2766c1e0efb500d7fd46d0ac17f008419f3711c61903b8e2bb1748d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "53e51e979f1fd9b6f3763d0f793163224994d745db1729bed50c13f3e790d86e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.pkg.tar.zst",
        "size": 72578505,
        "sha256": "860482d8cbc64694e09c4311215c4bd0b84081fa707ef112f7ee04bbcff4c23e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "13bf91ac9d6d0124cedaad4a2ee3db0938c2e1bd0610933201c6727a5da44dc5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.rpm",
        "size": 89724807,
        "sha256": "90c1241661ce7cd81c4f37d2dc297edde6e9aa7832e841cd7939146973fb3d8d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e84bd39610b68ffbf38deea3d9849d7de6e2ff23ff4a086f674382339cf88d1c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64-nightly.tar.gz",
        "size": 62521306,
        "sha256": "ca52ffcfb092ef1d0c11c130ee26bd0c2db8e117aa0c9d7ba43e2fdb2c7b8c4e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3cbb6818965ddb873bee79cc1fb3c7002bd3d2f1f1216a98802265a718b85f3f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage",
        "size": 87452152,
        "sha256": "568e25f0613c616c0e4a1ce6091dcb5da8cc08bc47679e2c8ce58974fa8bfd4f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "4c97d653c20e6376df0a17084119ac7f4cebb8b85b3834aaeb01b86443ff037b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.zsync",
        "size": 299257,
        "sha256": "a4a0ccfc38f4ddf216d2bbe9188c76e9b38e812fddd67d0ffeb9da21fc37bf4c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5d3170c13312f8153495f8fe9401aca87b7ceb42c4b419680c2c84791d218345"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.deb",
        "size": 92618918,
        "sha256": "2dea7ed52ff5c62aa3eb63625094e5ce59972efb6639bca82e66374aca059ced"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ad413a3f5ec0c64ca0e305ef6d6a0c7ebb4cbf96a34ee690a4b8a15400228640"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.flatpak",
        "size": 71547448,
        "sha256": "280f4c7e61dadec6373c2c62ee142406a29cc9503c1621e652d9fbd8aa0c0742"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7f4c568ce701e8ca9a7089d6a83c9ec31bb22346018bafcd2598fb2ea21191cd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "1c5a21f6e604d4d34758adc43e12153892ed028899ffe0342e85f72565543b93"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "58ebd1ff792b1513ee74e7de7be27d30c006c085c8097351ff0d6b5b16c38ff3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.pkg.tar.zst",
        "size": 74618867,
        "sha256": "af54c02198836403d8a57563d5098a64c4e41557fcb1fdfa9c4f7e04f86d9baf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c73eb2355407d385b143a18f2bc453a321c6aa379fff41051daaf5eadf5d1ded"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.rpm",
        "size": 92240726,
        "sha256": "d464be9a54fb257e2ae36da13061a1e1a830a2eee5babf011752fcfd1f227ab0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d6b191935d6ebb14966f4d0e3deafce2ef5b6483ac11c5a88bc2f0a485443f73"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-macos-aarch64-nightly.zip",
        "size": 57406085,
        "sha256": "94dd209ce599c36bd4c4d2e8a4bd7687d03ae9f9741a3852e5b8491615049cc1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa-windows-x86_64-nightly.zip",
        "size": 59150242,
        "sha256": "429da83698d00cdef3e2cbec8c85b88d0be27a7f9e611315c4798eb1c012b96c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16838,
        "sha256": "a181d1afb5b0d235f8cdb6eea155c42076b6655ecf226d317c6d161015b9db63"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6343,
        "sha256": "665e67e1338475979f75af22d944f4adedbba3f6a24db662a9be8f638c3d8aea"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f",
    "version": "0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f",
    "publishedAt": "2026-12-17T08:50:24Z",
    "reconciledAt": "2026-12-18T07:13:32.034Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16490,
        "sha256": "13d8f5c9edbe569605ff2fb15b30a4397ad043120cf97e9a02c642140942fa16"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "cfc4fcfd7782307ab1962e3faaafbcad5a9bbf8cb87d60f688e3a6eab1f7a423"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-aarch64.pkg",
        "size": 85352670,
        "sha256": "acd2fbeb22217c2671ea7856e0f7e02dd249db7f1519053daa39c105ca64ffb0"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5e0d50f2bf30ee16b08cf0533db5ce0ce5c709ccd8a7cbb359dde7a1a443e472"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-aarch64.tar.gz",
        "size": 120653718,
        "sha256": "eaa8c311b7e258e7bb3b30c9546900dca8898945c9862804743687b9626c86be"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "10b4f41f03ee692634865737208e3a9b4243f307e451a1fda4e699001786e4c4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-x86_64.pkg",
        "size": 87183366,
        "sha256": "9f07db01415581e97212d28f3bf555c01e9d0a9b1932148e3d603a21f927d330"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d948e971c795a06cc92fe6089f12a459ac07a47e6c554e28f5446e6b106153be"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-x86_64.tar.gz",
        "size": 123669328,
        "sha256": "75d2b3cac5ce74557e45ed10cf232919d40d6d9ccd683b688c558e81a7aace07"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a2f9ba8ce78138d6e55d0730a5b6e3162a0ad3ad9b914eb0b8b61a3e5899176c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.AppImage",
        "size": 156645896,
        "sha256": "b516bfe650cb718103a60fd9ead3382fdb119b993ea203c1ad7061352a425c2c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bf88117230fd0b37cf770ea99aa74b1ed0fdf7c0eb71134db48e5da161cefe46"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.AppImage.zsync",
        "size": 268048,
        "sha256": "5bf50a56b2714b74fa35fc4fafc7b3f8b2d141b9d362e6ab5258af7ef3226895"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "98ba96951ff0c72b364417fc3134414e1ceab2adb85b7afa56328c9c10492897"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.deb",
        "size": 173585674,
        "sha256": "806fc807e11fe03f7ee4d49b406ec64dd9e96cc80deabdffd22398738a73f5dd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "837f5c9f6aa102cc0d05742f29c79fc9c26ff1674ca94aafaf909797d8b06b56"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.flatpak",
        "size": 105994872,
        "sha256": "fe7b0f1c7e8c92453fab9ef5002098c713774612849f1ed49d0c8aee0855b125"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "28c968b58b979a0560e00c766db08786c68fbfba843a38677b3f11ce28d02dc4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1641a85684571ba0f3520c7362636e6fa1f877e5517d2db04156b5a46565f603"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "d0ae5758d3c952ffb0019174cf69c32f905a471eaae47cf2660a948c7e7dcd99"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.pkg.tar.zst",
        "size": 118185053,
        "sha256": "0a7857460a1b7b2fb51a9898da4b55158cad74bd7c4e9101be91311252858db6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d5d94b326fe060122bc2fb1025e2dda6d3e314a263941bb49c5afa6f20d46d76"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.rpm",
        "size": 172279827,
        "sha256": "24881ea733da9a1bb5583dfa1104358b1f28c545443a0998e0d90c9fc33f8c28"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1fafb16a76e063b8808eed95d5e3015733f7e9d51bd1c1f27b50276c286f181b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64-nightly.tar.gz",
        "size": 123400423,
        "sha256": "a84bbe9b791104fa4ef7753c80a462238bea6e827d8d86e6c7caffd8b4cb9cc4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e614e4a141afcbf7d5b3b009eb24f02550a5b4861049968ccb618ffe1c3d8d96"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.AppImage",
        "size": 162613752,
        "sha256": "2ee8872f44c344f1d76bb1caa2f13325516e62e67e2e5aa318348d97a4b2bb70"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9e53a2e0c46af7acb6161b292a90691944df1573c8dd35ba0e7b728d57f813da"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.AppImage.zsync",
        "size": 278245,
        "sha256": "cb05f98149bd09e30db79e07763c0b6b13f528197dcb3da7c7bc93d0273686f0"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b5eaddf223a070a15de361fc32a6b2a16bef3a0eda1e058264998049482af5b9"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.deb",
        "size": 178061648,
        "sha256": "b158a5cc178361ef3b56b10a6029d66935f8cafaa64a4ea58fcb241abd29a1b2"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1bfe06f2a70317fe1e61d7dcd079abbafa44d9e7ca4012a49cfe5ea92dddaacd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.flatpak",
        "size": 113084856,
        "sha256": "866cfb5fee663ecb4984c45bcb912359f40a726cc3a08f356d0de1d3876ca5ef"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a5423b39c11d0a38df15f4744d77d64a814bfc3c673eb8fb4d47b334750e644d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "59e95ca1b54f71649861943494fa0d6fb3210532ef819bbf605fd04ed7a6234b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "bcaefa38d2f8c0ac959490f6392097dbd4944e4c4b1847ac2f57a632da39c43f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.pkg.tar.zst",
        "size": 122119189,
        "sha256": "7f2b5a42aa1fb39c10a551c66c6976850528de7968b906c5ca0a6cf00af6139d"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1c1c037c93d729fec56557a3ba6d1bbd25d32b4c6558e772eb30e3585f8dbc63"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.rpm",
        "size": 177037255,
        "sha256": "96f698986d6fd15ba5348bfe5a253a48df3b67c6ecc738c8b111364b62f96ec8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "35885ca8ecde496d835ee13da1f461f818f25001047ec47bec67cd0aa42271f6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-macos-aarch64-nightly.zip",
        "size": 114116932,
        "sha256": "dede3812eb7ce48387ad7de9c215e3a62058a1f2baae2a1ea6a6a643417f8b98"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f-windows-x86_64-nightly.zip",
        "size": 112011775,
        "sha256": "7908c7e32cce36b64ebe6f666020186c2860968ba141d93beca034ae7986cc41"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c",
    "version": "0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c",
    "publishedAt": "2026-12-18T06:26:37Z",
    "reconciledAt": "2026-12-18T07:13:33.346Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "7bf9a6433c60fbede12f0b80b84154e9d48264fb6c161cff2eaa0e1c108d825c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "6b3d8418e76c589eeec4e0b7c73f32bd88ee47035b27f2a94c30dbdfee68ff46"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-aarch64.pkg",
        "size": 25398494,
        "sha256": "920ac0d049a43266585fbfc1af52e4615110d874ee45f537ef72d662f83c1b0e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "16c0662ffd27f6a6b0f4d9af8e0f8db1c4332216c9213b348b2646166e788f0d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-aarch64.tar.gz",
        "size": 35593101,
        "sha256": "943621fba14c7d0f0826f90a555837ef8aad76f8ae2785755350ef8abddccbd0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "209ecf2907335c2504ad11768634950d52b52a90a31039f18a38e720f01a3dc5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-x86_64.pkg",
        "size": 26300778,
        "sha256": "a07edb10f982b8200fc4e80da44ab1a70260259bb917beaa4bee319591a65571"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7ce657a59c2668035d9e3c1a7d65a5c65dec8a377fbe270153dfbd31603d9a8a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-x86_64.tar.gz",
        "size": 36838295,
        "sha256": "11bda9913c851aeb7a0db448b21cd0fc5377600fda582e846fef183593977bdc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9a70f5e88ca33074fc5620f06e1fef5b9736b4de41deb80f83d09f30c34fe2a2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.AppImage",
        "size": 35424776,
        "sha256": "42cd4d2ac255a98b2de03bc9a8631ce3f819617f9529b94e340c6f3d5b473e3c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1d0710fa92aabcd42355f9dcf04ef6352487acc2b6839d84169a7c06d339233d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.AppImage.zsync",
        "size": 121427,
        "sha256": "c6545fa2910cbd6546ea82369a4a95ce402011df3ea6bb2d4b505fd1dba11a7c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fb862120615a04c5d24e9259c3ca4fb7fdfa7d52f1be4c1940777ffede8df804"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.deb",
        "size": 39856172,
        "sha256": "fe821944321100ff5eb82105fb95b52661628061cb97b85800ddbdd596a4950a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "28bd1bca1a358b73f5e32a6de0e898ab65c378f91ef945848d0967745ea6483f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.flatpak",
        "size": 23117472,
        "sha256": "8e15eb49acfc6bab735faaef37985bf6d1979fb390efda7f98139f49f487377f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "51e086be696fd72433ad13efdf8091cd483db528072182ff0646006cf8f98cbd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "58b46018279942832edb1a3b3e087bb9e76668771d23779a8251ba107ecc965d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "b6bbb55e51b0fd75f0179cc6fb26bf4195ded45543aeefa6071306deff961429"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.pkg.tar.zst",
        "size": 25593277,
        "sha256": "9d6f5488c0b482309315196e105cb5c232b3ee842c6d88b924ce8a418d57c022"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1b7ffceb85642032603c9f6f40011cd72188b948eb6f1141f82dd2f3559640ac"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.rpm",
        "size": 39429444,
        "sha256": "c9aab0f5e54087842dc330ba8bccca519a0a9cb2b6aa7d75a29f284583354e36"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "98e546280d08f0d914cc4a888d4f3ea5ecadce467fb30fde17f06087facfee0b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64-nightly.tar.gz",
        "size": 37035465,
        "sha256": "e89f960fb5f5662f6ec5f45e0812731c92cc67e55958cb8fa658670f5a96d18f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "bb3dc2f59bc7c001fe1a2a4e151a791e1fd2795cf41ba4444945babb084e4bae"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.AppImage",
        "size": 37816824,
        "sha256": "fe513c32ed66d4d767fcd079fa5d1b1fbc69486da306e42dfcd1fdf1c8f8915b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2f571f84c10dc0e2f21559b35caf93747370b7fcd049942ff0e25290724d934c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.AppImage.zsync",
        "size": 129601,
        "sha256": "4030d2d255dc9630a0c7fc6d6a44603fb3676448abfe9d81f9909ad55edd1b61"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b547d8d234611fc82adc8aa2ad322ecd6431bc6ac38db8520f911f698c5f42c5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.deb",
        "size": 41616232,
        "sha256": "e9fce7d03f163640479d4813f375fbfa4a7c9bc1b0c3b18aab79f5ddac05dc4b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3cedfd0bed5f59a7cc225e038fe29127c901c7000e055961f39de77db0da7680"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.flatpak",
        "size": 26189184,
        "sha256": "63330f343e1ab58c02ad54b4b5ae1e1c1afa15a3698eaf9fc15f7d10354179bb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f204f7b4bff7f0ad97a88b1e986f23b0b182052e4595ae5e17cd554a52dd971e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6a4100fe0d5c42e237375f09bf70aefb1dc907380305aa1f10a9290ac42fd564"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "3e9e66dfadc18a062bdd1d17ac39cc6f54c74aec71244d271f74db552b09691f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.pkg.tar.zst",
        "size": 26806227,
        "sha256": "973674e6ad02030651ac2b2778715eeef29fce0f51549a1a3d149f42acd9e7a6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cd8f1be9ebd1b1f52a8dfbda4363761c3c81552c755c349697ba024663cab716"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.rpm",
        "size": 41315082,
        "sha256": "c31d2602842d78a99ca8932bf99d7fa31125d1ba94f0cbf6a77134a56a9a41bb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fec7fa4f550d957a65b73dc06a04fd8629bbb095ca4ce48236d4757e45b8ddbb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-macos-aarch64-nightly.zip",
        "size": 31147569,
        "sha256": "b81e275f97e9d92811a4c0feec038f406e8526103715bab760cc5d3d09b326b4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261218.50233031897.1.g3eb1734f112c-windows-x86_64-nightly.zip",
        "size": 30448915,
        "sha256": "2654e3cfb5fc3e7e681c73a744fc67371ba99e9b19dd6bd1449d49bc1a98621d"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3",
    "version": "0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3",
    "publishedAt": "2026-12-18T02:29:45Z",
    "reconciledAt": "2026-12-18T07:13:34.858Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-aarch64.pkg",
        "size": 65453795,
        "sha256": "080f86362cc2ee686ee0dfc722a665b9965a193da46ffb1bf97df5747f2316a1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2befc8621607453c11a5030834939999a87ae9d94b6cb0263eed6306bc912f8e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-aarch64.tar.gz",
        "size": 92135951,
        "sha256": "89ff6a8c628b8b68749ae9de86f764515778c26c99f36ea0a5d90944be845043"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "49067222852466e41be404227b126ab3909dc562b33a27ac4239ed20ced2a5dc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-x86_64.pkg",
        "size": 67176903,
        "sha256": "3cf5797206f8a5f63b85398564cdd53d78c7f80c690ccb7c2253810983187a10"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "79bab8e9972ddd3749c0fc61c2655e464e02f9f8731ae9eb120ec5649a83bf5c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-x86_64.tar.gz",
        "size": 95818953,
        "sha256": "3b54e9a4223a970374b0f83c038aa5a54c6354062662fac5869a0ab263599ca1"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "25180e0cafd8ebb6fde50572bbee884dbcb2254a64968348783eebf77052ebe2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.AppImage",
        "size": 123255304,
        "sha256": "0e00f138113318a05e575b5aaac206182319029e318ab889762621b394304e05"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a04397b40a4a07b5fa3860ba3402ad916b5778f057f26573f21e720d45c9b338"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.AppImage.zsync",
        "size": 210984,
        "sha256": "650e50e303c7e8f6de7debd554712a552932e478ec52bc245df905280a734782"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "96eada18e1c7250f24489ae9a3e653a10b144d4a25cbf29acdcba177f374a6f2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.deb",
        "size": 135417274,
        "sha256": "d728e595e2faf6398fa8bbd91042e59a6c40bdc0872fa867f7dafeab5c4b213a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "28645c186e2c521844da841110c6f4ca1bdbb1ade02b5609a75ef4c5d5e43273"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.flatpak",
        "size": 85247168,
        "sha256": "e83b1a30ab56595db35fe5d2e2fed29e2872b78c01cd6698609ef537c79d6200"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a410f98fab90aec25e5bd9d8376408010ff4b711f8457b3488f1de7c47eeb30d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c0f03397dcfa07f38b418b3cbfb4b2a532c49e6de35458cf5caf8f3ff21c6a3d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "ed8806b5c4c8d9da1fb3ba6a0412c3a9f711a9e4de5ef5136305570ed2a51c66"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.pkg.tar.zst",
        "size": 94344948,
        "sha256": "9d2372bfa26443a5605809fed1ab561be1773bbdb5a07ebfe2dbcdd97c5f1aea"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "24e3757fe84129a10270f6d685fb5383d8f88f81e2564339c8692cf33650f0b4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.rpm",
        "size": 134636163,
        "sha256": "0301565dab0e61d05d6bcabf922b35655e9ae00c9747d04f61b6e6d7ea21afb9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "df36e7319032aae39ef4d12fa7c2b9941feb851462449c4f1da812743ac5d76d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64-nightly.tar.gz",
        "size": 95221937,
        "sha256": "cc1f97bce7a8eb7510e9da62e3469f5adf731f1ffe5778cb36a5c1b6301dece6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d7baa4080a56cf2a412d3f670c380b161ba09a0a1396b45631612f4b4a0ff26f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.AppImage",
        "size": 127760888,
        "sha256": "cd91a7fc54e3157d13d26fe9991dc44950d9e412eb94bcce71e35ea8508518c4"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ac89802fd24397e878fa3f074b6bae63c1903117a916736ab534c02efc527045"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.AppImage.zsync",
        "size": 218682,
        "sha256": "0cffd635e2c3bdd03f1f6eb4291bca10c9c3487d23e9c5a83b62a97d1c513221"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c80bf59877d47fdefa1ccc080eba2c024d1b3dbfff182dc7b14f84e8b77dda72"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.deb",
        "size": 139847478,
        "sha256": "5c2015cdee3574e53cdf73baf86250b9b32b28c6d798a485c255dfd0a380cc77"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "797bf3dd6d9d86cb28b2614255bbdeca97e8e71ad034f0a08257d1811155ef89"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.flatpak",
        "size": 90276296,
        "sha256": "f3c842b3640799f9f8c67e328018858456b2eaf43a884428f0ba353da6b9e164"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "968ecc28196d2db3249e74624d33c6091ddd4815891ecc68057bddcc516beb63"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "21cd840215f870a90273ba275303f2bb48285f6c212bc4ba78c0d2448423b2ab"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "3ce2872798f0c71b3a4a88172f9b5285543a0fb6053454a171ba21c10a4fd188"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.pkg.tar.zst",
        "size": 97241613,
        "sha256": "29a0d1c693f1aa47f257105b4df2443f1937a93794109df2e2ca59664d60e404"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "40e7e20126a566cb24d43592bd814f3e18c8a08c716d3c417096a9c00231ac23"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.rpm",
        "size": 139210067,
        "sha256": "5bfb1b4a039f47dc8f54a4f64c7421583a11b6b63532dc255c6aa236fc7c8338"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "95977d7c9e1252b35577b71b1cee1e14376592fdebd516455a37d1311ec72140"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-macos-aarch64-nightly.zip",
        "size": 86342760,
        "sha256": "93898b861991c0c2e9964969d8fcf2c1e2e7a32e0bdb48129a0efd72f8582992"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261218.50197768294.1.g06a698e8c9b3-windows-x86_64-nightly.zip",
        "size": 86167341,
        "sha256": "9c51d058c28a177507f83964a363ef73b3e00e6c2ec6bc5a38b0f4aab0c658a7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "7976200b1cca7cfebd285c0160e05d5c51294d3eb5f6e5b24fd0d6e4ca08bcc0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "075a7691c761bea0efc96d70131914f114ae1a8894597981a00b598f1d3f1b53"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d",
    "version": "0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d",
    "publishedAt": "2026-12-18T01:52:52Z",
    "reconciledAt": "2026-12-18T07:13:36.301Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-aarch64.pkg",
        "size": 43339351,
        "sha256": "ebc07d030b1693c77ed20ae5272e45c592187d3e1e43a3501043e46fe5fa287a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "de1e3447c231afe7a9cd714680c84c51434433ba23e1cd73c2b5c999e6795e80"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-aarch64.tar.gz",
        "size": 58842443,
        "sha256": "a7f2e375a0a7b9fa410b70a4eda8ad74b3d44046a6bd44a65f9bccefbe2486fd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "04eb3a2713bf3bae086a0c0318f55bb7b437b0ce698600caa79320b1c927585d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-x86_64.pkg",
        "size": 48164046,
        "sha256": "cf8ece5df99857cafa809792951aea12182b9ddbc1c721f0270d0ccb42da97f0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "597486d3d9e40850a5faa2429b18bd0cafa7b8180ad075463af8f8c7af66f970"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-x86_64.tar.gz",
        "size": 65441365,
        "sha256": "9b4c9d2800632d62ec3acb5bbbaafb30e79ac50a9a31644c17f5d57922c1f414"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "17477fd03f6fc1b93563e79ea071a185e6dd635ac93adc3c506f177124eec546"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.AppImage",
        "size": 87566856,
        "sha256": "376540250ef3418db09e2e689a2991290b2307216031a270693e5abdce8da422"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "281521b16105af876ed1a05f3eef9d4a60e0f999d35def13fc3f8199d22e02ad"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.AppImage.zsync",
        "size": 299643,
        "sha256": "d631aab70bfb7f3141a53a926a15e5767779b88f03df4c1f6853ad8b82dd0823"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8de98615754761cde6bddd2b8a04c757835b975d059d5cad6896357c19a46d6b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.deb",
        "size": 96414430,
        "sha256": "2e1c3b6cae6ba4d11c45c497dbb325c98542b5f5842c7db35eba4581f51613a9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5dbd32ea65b693ab1b5a69821914b6b6c2954310a99a5afc8ff07f97d3d05503"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.flatpak",
        "size": 61965696,
        "sha256": "3dd8852606c13e56580128504ab0e62a819527c32b47dbc4351c34e9254758c0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "625a2c3e41081a8face067ecc0afbf714d020fa8075948711374f618b90c2895"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "159df753d58b38b13d3fb995790a508d0ba41d81a9d148f1e42e88f7120de9fe"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "aa2c3f800b8104d37cf785f6d729f53660b4e7849a13770a80755f1d1a56d0f2"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.pkg.tar.zst",
        "size": 69036623,
        "sha256": "1c8b9b2c5287f0fd9bcc904963a23457264216e31d9daeba2e8672d9f7bb5aa0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a08b3bf933bf5e10ec79a647da42e5ddaec324c6bd90b4e5478cf7aa393d72ce"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.rpm",
        "size": 95596186,
        "sha256": "9146ce6de035da866ee62c576ff13ac4fb7a2468d1d6368f0c371f96196292c5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f4e0821b1bcf6bf33a647290ca22e5615fb93e7785885ffe13280088312349d1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64-nightly.tar.gz",
        "size": 65293958,
        "sha256": "a622bb7b22f73fdfc862ce11de1a1d72729b07b60c620130b811ee17fb2774c3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ec4f1b5eed4c41ba24f3a0e5d3a6b74349ad2d43d6ab5c76bc08a4f165797d1f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.AppImage",
        "size": 91785720,
        "sha256": "38188bd476d520fa255122b074e4e41d998edef134971c923c041dab9b94dd73"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "49aa46990591f9253bd961bc0e503deaf0a4c37eaa9fa48c90eeb9655832056b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.AppImage.zsync",
        "size": 314061,
        "sha256": "617d5e2ca03c160ea01bb0e8bfa5531a4d819367d0de845d8e096d28950c3c5a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "891a32255ec8f1efb0a1df8608221ea1ed7478159aeec5363d2148b4dbe60833"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.deb",
        "size": 99660070,
        "sha256": "65865383538334ce4e00f7ba0e849a93de3603f20ea49359d0f8efa77b971c1c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "433c74351cfe0c3e6064141f783ab301d5d52a69d7b7f6ef4400dcbaeb3ba5ed"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.flatpak",
        "size": 67280192,
        "sha256": "659a8272a9f621ea1fc4aa1f296a44fe9f85bf494cd68f22809b422c9f01ddf9"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fdc32c16c97bf86641441f614f9ad730884ffab2270430e952a566c222646cc1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "9a50e83181aa6827076b23e492a9e0b4277239b8e7f92d4e7ee55d70ff1e4a89"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "0c51c0f517da27abe8b1da22f20ffd2e4889aac4e3663f32c8cf0156c579f499"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.pkg.tar.zst",
        "size": 72160967,
        "sha256": "5e44ccae787ee54edc0afa4fa1919bcaefdaf6c3320abe614a250fde4dafbb70"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "09e167309d655c3417e145c81c8f4bbe85d7573bfd8e4e612cc20104e226c5d5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.rpm",
        "size": 99042344,
        "sha256": "94cabe9e036e61e7bef01e3bccdd56e747185914de0609e16c36e59c89bad002"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b9d019e761f31b1ec973be1ada4eceeefc564f333c5332f94e5993f6079b5537"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-macos-aarch64-nightly.zip",
        "size": 58584446,
        "sha256": "9e9293a718e7b90251c73038045d32570a85543fc86343ad543ae43b11fc8c05"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d-windows-x86_64-nightly.zip",
        "size": 59078280,
        "sha256": "af2591967e1642454d06e1be189562f2811781d7f109e49c4196611dbe943f99"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "0b326c3921ff5300d6556e6396d40a254fbe13ca470534b21d551cdd9231a255"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "5b1032e4fffeef06914c0a7aaf8b7fb1b3fad2e41ac590859dbffaeea1602b6c"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8",
    "version": "0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8",
    "publishedAt": "2026-12-17T04:29:39Z",
    "reconciledAt": "2026-12-18T07:13:37.533Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-aarch64.pkg",
        "size": 43114984,
        "sha256": "88b1cf0a48fbabeefe7f2b6446fc9cffbb1f42b5cc4cc27073923c3b9bbe8628"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "02b7e46a3eac0f2b478c13bf8aa8511030c57b59396963dce1a06be4281a806b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-aarch64.tar.gz",
        "size": 57857565,
        "sha256": "29abbe5928b9954e78a6229b6b5aca68ce0f57c5dcc21d50baf80767100728a4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8a954e0f5cf0bef47b1c266f342dcd8f079d488bfc16475de9046d718acbfc5f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-x86_64.pkg",
        "size": 44068987,
        "sha256": "53149f831c42216c1ec5574b61db819a7b27d4b899fab3c822fcdfd4f92c370e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a508d9722c48a616697cb40b5f88fdcc40c9fa22e514535ace75bc1e6481bbbe"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-x86_64.tar.gz",
        "size": 58952878,
        "sha256": "b20e101b3a6fe3250376647140b444580990c22cc8beae10199087f5c574bd95"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7ace384c0d042677bd35c7734ce54e977aef17785bff9a2903088cedc1fe1c83"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.AppImage",
        "size": 60639752,
        "sha256": "e46301c15b53b91c8412019760e156cfa428632c6308b4adf6fbffe7912dc66a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "777769697d8066c3a9c0ad72b1cb020285aea87959a7b7ac66a96dcd10f181e9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.AppImage.zsync",
        "size": 207609,
        "sha256": "3951ba120de993d62c701894356116f86df9caafa896f3f9611c84f189a173e4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "021caa38702552a1d20fad74713d1bc0e62ddfae7d24ccea3c065ea40888a841"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.deb",
        "size": 66538810,
        "sha256": "c8392ccde01d5faccf4a1f12cb2b922f3ccccbb73c847db8339712582aa772a5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "007b985f8a409c0351a2642507817eab2465a9d1d8903eefba64001cc2dc2164"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.flatpak",
        "size": 43511312,
        "sha256": "65363a5b605cae00903ba3df495f3ac3dfd08fe3e2717d58867ba4355339ac73"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "081388a11b3ffd040b7b7e0553ec9caefe9b0c9ed761dfac72e9c949730d61f6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "567383d0d80cec7090bd20fcaf35c0beb6fbee5d6129822f97dd5e5c20de0a2d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "ca63603125466a343b642ab97d2e145d90f2b548d8e1a12e6499a743b706f47e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.pkg.tar.zst",
        "size": 46728160,
        "sha256": "8327df1c1b5220747159578874797cb5002846d7e176736ff502f682d47cbd30"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b97c3d030020c35e7253f42cffe1f484ba55b8a05882bbd40e09c2d6c622beb6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.rpm",
        "size": 66004054,
        "sha256": "a02c1c4ffc6f5d137ae695d8d22542682596f9674d17ddc60e0c1e63ca6ae041"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "27e40156fe575eb73b638bc161dc9e195e3d250cb3952a5f1d45a0f2c14d06cd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64-nightly.tar.gz",
        "size": 59060066,
        "sha256": "cdfd1848fc54fc261f92f5e402a70d05c02a0d9514133b68224520557d3ce9b9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b9b6076e62cf3388277fa1f0696fafb7dba00cb5c95f0141e0d7fb68947a3b76"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.AppImage",
        "size": 63367672,
        "sha256": "9879dcbfe642c3171c43f721ff2e6a01239af0d0f2e88d7437604899ea54e37f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3ae0d63e2745d77a7487912d5cfed2d3ed6cb197491c0f7dea2795e6164353b5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.AppImage.zsync",
        "size": 216931,
        "sha256": "0dd14a9eb3182b9f4a6873a137d6f79519c09d705b7b42dd977197bf68006243"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c09f0ffb825a242aa2b7f12340a54e875237840c2edf4b3ebf4cec0bd207283b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.deb",
        "size": 68494502,
        "sha256": "16b4c092123601d4ec322e559f310a7cae2e9b7265ac93556867bfb15fa7a13b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8ead680dd876e890607e8639aec8d3dece87a024cdc8166a9f6c062f8ac1e44a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.flatpak",
        "size": 47202736,
        "sha256": "ea35da2ac827427ad5995abb9a801558b14aa9a78f338289a924150a02662f52"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1f8754c39a2e359649c1c3c0f35b15af495fdb9ccdf239c11139109c7cd3a4ae"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6c78578b94f6206150bddf9ec5d3f1ad440c6bcb8f95ef43a8490e92c7238ed2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "884d6a1cf221ab9555a3239964498035662d6eaf1c999bc9ebbc18bfae216a7e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.pkg.tar.zst",
        "size": 48806509,
        "sha256": "94654adbab9da85828fdbbbc4146aff27ba877246d61e9bdabe59cb39c177c9b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5230ff67a8bb8f28512dee3962ff02ef61ad5acff240402dc9bfc9ad58fa0426"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.rpm",
        "size": 68093209,
        "sha256": "0d63712f1a648aaf03e3fac007fbf66f804c5d098427603f4dd82a2b7d14fb2d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8dec885fe8641d235d33d06cff1c077a365eef52f48293729c75566eba656936"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-macos-aarch64-nightly.zip",
        "size": 54076864,
        "sha256": "866deb473aa4818dbb2879f786dd2674b0f9a901df51c71fefa560f42f3ddbed"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8-windows-x86_64-nightly.zip",
        "size": 53783067,
        "sha256": "c2306b798cbe237789dca2e909e00c87e2c2f034d01030a64a4d6931ef0f7d68"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16475,
        "sha256": "452e25cd8773dcf1eda7adc74dc35717db4d80fc0740f593ffee1604221ecdd2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "a7221fc457676dcfaff3b1d91b1f06ae45f6becc20956c32cd7bdf8283f0bdc3"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2",
    "version": "0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2",
    "publishedAt": "2026-12-17T08:55:31Z",
    "reconciledAt": "2026-12-18T07:13:38.364Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-aarch64.pkg",
        "size": 47627210,
        "sha256": "312eaef2bf41081fa918fc1d9e1ba1079cc3883c241a73cfb305cf3986c207fc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d09cd0182a4243d1b85dcaa908bf16dede0381c42779c60eed02bd0d9909a2cb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-aarch64.tar.gz",
        "size": 59923223,
        "sha256": "909e10306b9df3438c913b9b2924bf57995cd00a80fbbc38fbdd1d82c3ffeaf3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0e47b0292f972734b105958510b17c02d9ca6a87081639c99f2671eaf21e2a1c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-x86_64.pkg",
        "size": 48501418,
        "sha256": "3c510a99d1ec86c7fbe7333820f180f8e1811c970d691ae89d39688687cbc322"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "c6514480b4a5fa5eaacebd06c6198504f22ddaed8e92cea10a9a43f318bde355"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-x86_64.tar.gz",
        "size": 61161864,
        "sha256": "ba2ebf5f0e13ad3dd31e1fbaef34696fa0dd52d71830574bddbf809d627c37e6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7872383f4fc6729c48759d9b6a11a31b57293b74a04048998650947bc6eb2a99"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.AppImage",
        "size": 68147720,
        "sha256": "454282e24e2b51a6e5e3bff2c7266e00b1646d1bf14a3950985a722499ada56d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d57c2c639fcf2a967839a8298ac907e031ca3aa1b6180f956985742b4b9fd16f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.AppImage.zsync",
        "size": 233279,
        "sha256": "46556009e85687e083d977fc83203c3135af0363572174c34b938aa9dae2d61f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "27327f5bec1a0fd8090dabd6b78e3cb4224d5258d9d31f2c5f9044420ac1162a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.deb",
        "size": 73948010,
        "sha256": "29968dcf9ec93e0f55175c93ce9bbc779db6f4561c91592f9f2c97113969398f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d53e05df31ba1f861dbe8f671b3a4d939d78b91719c6d22d2cc98c56ca748e21"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.flatpak",
        "size": 51065216,
        "sha256": "28120ce364495f27e38a1d4c4ca488422049d786d33d424a4fac7f7f21fe96c7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "59a1154eb01dc28de075a2c7db0004f9262df2dd8795723cee44bb7b84e25240"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "35b7d02266ab6a151216f961b44dc1d6890011e9e2f137a08b08d4bbc343a743"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "01fba63a194d0ebb8537006a84aac19b7a9435515e544d0a6b9db14cb556c19f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.pkg.tar.zst",
        "size": 57050994,
        "sha256": "22c9f38f749d79cbf0ad805125021213fdc8ea482d0e610cee67bbc8d5033797"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "89883bd4570f7fb1a2f4c3b27a741670d4e32353b95340ce2d1f278721b03110"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.rpm",
        "size": 73240266,
        "sha256": "8b6179a0a691b442af5125141f00aae488cb7e008a5d6974c98ea47529525537"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "048b0114463b9e27f4e975ba7477da04c71628a5ab63c32ecd682c471fa9ea81"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64-nightly.tar.gz",
        "size": 60099852,
        "sha256": "a6545638666ebb4be2173eb38ea3b73a6ef74a1aa45303c82f290c50343187ba"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c75cbe179d53f4bd27aac0f2b348a4420e75d53c3ee6d7d34151a846c8812750"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.AppImage",
        "size": 71383544,
        "sha256": "40f4042367bcc392b9cac077ff3cfacea9688da99f60f6d0f18d13ec66c2f34a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2a1b5503bc2e6b9dad68d24ee12e08040409c84731ae3f79810ce33e87ca8de8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.AppImage.zsync",
        "size": 244337,
        "sha256": "17e280de14cd17b174eb309d645ecf301d5b7d5d9e63a2775cb964699f70d119"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3e5c2e1e1b6e604f91062999c0fb6c31f3813b245fe9bf436a25ccd9e592b921"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.deb",
        "size": 76612824,
        "sha256": "0fa8214bbce22c420d6db25627c8b9fd72192a16f4c56faf1fdbd9f48402c5cd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "065a1667c665633786f00a0805e9c0d4ce7fe0e2af9c67d5468e5803b7211b70"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.flatpak",
        "size": 54988128,
        "sha256": "9e898761e19580fbad1905e498d212767f31b57226f4547df2da86f156f82102"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e0ed6c09a4fb1d19fef8b609476dfcb0db557e646f78ca452d92a60cc4939234"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "192a508eb2da6cd3a41981a4627db2c0ddd35a3f05c3def91da3f4f631b3412b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "18ee94f980d9b37e3b0b94fd962e771be8c16780f50024f124412842db55df52"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.pkg.tar.zst",
        "size": 59138572,
        "sha256": "45ca8049474e03ed1ce06c2ec16fdbfe5f94b07810fcf492762e297deb8641fd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a7e9e8b58a4b9acee8438f7c9e2b1f76eb4a479e0ae91235d856abfcb8be256f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.rpm",
        "size": 76115325,
        "sha256": "2ea2b8ceb3f992248df80bad2241278dba45074c030ad3a2c3cfcf98dcc757cd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8ec76c92a7a1a711465d085fd8762a89a5f706423e7eb29cd3070d05aa7bf095"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-macos-aarch64-nightly.zip",
        "size": 55665618,
        "sha256": "24923645d79991cdd5f3d99f7bf6aef616fc06302d9923a731a4ea4a7a6f653d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261217.50001727041.1.g7a2ac8cf5cd2-windows-x86_64-nightly.zip",
        "size": 57228967,
        "sha256": "8283e880b954b29a7a7e98ffef8fd8b20efb2d529e5510fac55b61ed183ab1bb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16953,
        "sha256": "41aca4d59b2a5d1bc8cd38914e6f6cb0e68eb74a5f68e483617dadea2047e73f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6383,
        "sha256": "9dca555d445b12944f14ee8a64ce09818a8d4167d0835d54c1fd28300777e024"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b",
    "version": "0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b",
    "publishedAt": "2026-12-16T10:17:08Z",
    "reconciledAt": "2026-12-18T07:13:38.760Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16732,
        "sha256": "050bda5c2230ca3fd6a5b8a3d6b4c1f51c92b4931d46089b83fded2f986db1a1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "5c5f5c364dc55d9e91dc79971c36c53d4471b0ea7169ee11ad42fd3e495239ad"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-aarch64.pkg",
        "size": 68087856,
        "sha256": "68ec5d2eb487b59767d118b727d7b61caacc2a1cd73590632ebaa71f4bbf7ad6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "887cb391d96488f4b583159533f88fe055a32c6126d45f5ee063872fc925bfef"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-aarch64.tar.gz",
        "size": 92281969,
        "sha256": "42c43dce7df78fb633e8ebbda640ad55f760591291386bd49d8971760ef1e198"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1143b25bbc510092aaa0eb627a75056b78948f058d0a9857af9293c321829bea"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-x86_64.pkg",
        "size": 69990925,
        "sha256": "9dfd2f2aeadb12b11c3cb0ad41862a2310919a2a3455cf08b35d3c713af0c7a3"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "906821b632b3f4e749b7f2b291147dcf3411aaffa808be65be45d92d04ede7dc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-x86_64.tar.gz",
        "size": 94970994,
        "sha256": "078ca94ec69e8e6035e3fdad9238cec8a4d97c85ab3680b66525970aac7d5e81"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7d6c3f9e7d743ab31441c90ae4d7b5bb96f7f9ec5b259d77970c427ff703afe2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.AppImage",
        "size": 135477768,
        "sha256": "de905df8f4ae11a40e2747c4687fc0b86556775aa32fe554f1058c4d3b827c49"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "abd0536a4b56a19b7d070314ab59a0b061c89909147ef593fd4e9ccb67df8cc8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.AppImage.zsync",
        "size": 231876,
        "sha256": "a4a36b6bc94b7b47fcad3b285e405712ed02cbafc4493ed14e23bc7c80fe1ff2"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4c72111632d4cc288f9ef0b59b2f9a47df1946a147c5a525881c73fede04a581"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.deb",
        "size": 148939482,
        "sha256": "95ebf2afa5f4a982693ad320d04b55df36893979bc1946d22e0e72985858369b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fa62a147492fef167fc33231661661fdc7d8b1f9d44e1eaac0cb72c541684818"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.flatpak",
        "size": 96917112,
        "sha256": "59fdae95aa1db865284bcd51980af1460153ae5b85a92555addbf09c89e1874f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "b4780376bb46742d433bc656451b5df76c4e17f6bc3810244a157f29213c871a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "5fe38c79320e3dc660d141891333fd2bc27ef5862c64dbc8cc8b941dd4073b4d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "94160e9e16b2a154bdd0e12bfe74c862da17d37affb616d94fdccd01dded8d2d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.pkg.tar.zst",
        "size": 108698282,
        "sha256": "df39580406089e0b87311507cfa1b853da7a23607b63b650c65e6c9fc3d7bb81"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0f08409fc2c88634de2948b430bd4ac18a3724135e491379d1d62484ac8e31be"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.rpm",
        "size": 147672628,
        "sha256": "f19feb31824d3bf6f55adab8dba35d181aa6cc8109e8bf60dbcdaa6ab99e26b1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f43d9661b38504b3ee393755cb461baf11f550cf9265ca688438cc251c503db6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64-nightly.tar.gz",
        "size": 92573904,
        "sha256": "5a3bd1a0b0d1cc105222e234cf2247b39c785ad332c5240a2db4782fa2906992"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a64288c42bb0f4ec1713695a833035cba12e140f9e277f75fb6d8604751f4a21"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.AppImage",
        "size": 142113272,
        "sha256": "f729e0c21e90040ad7c748eb9056bca447be0903d4639a959c8b8c9ea78b606e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "df008f8a91db79419dfee37a470579e3e70fcc76dd4820113f97fa1720be022a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.AppImage.zsync",
        "size": 243214,
        "sha256": "8f6afc58628e026aefce3f5b4d726da9d3eaa9927a7adf5f60f6963687bc59fc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a060f444aceaf0f9882e475f22b6d6e4723c68f0b0523da1bd22c67af375bc52"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.deb",
        "size": 154184348,
        "sha256": "4e9202aabbbd94e29248e657f814898bed278dc1e99845cefcd2f2e7d9c729fa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "dbc146eb6ef1d80431bf455efae36399fcdce2b7b0734d858b71b0e4c34b22cf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.flatpak",
        "size": 104546200,
        "sha256": "650e5f6c41d2807b8e851e02035c9a57a538f467d54771bf0c0f366a3680406f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f398156c1ad86eac8471eaf68eb4146819ec00dbf0bc58890ffabb30862c9aac"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e0eb3c68a06c2dc2374c558c4cdaace179395cd7e2d36ace1c858b5687e75af9"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "47edd84c42c592cd27cadd0e063a85de448de6f9639359a06e96191327ecd2bf"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.pkg.tar.zst",
        "size": 113379492,
        "sha256": "64e5d0f93992dddf8386e00368831c28d8ab0878b009a0431156b6ba5b3dc331"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d2d8f8b0907b8eb9391f385df16c338a62e6aafc8899cba9eb46f0bded22832e"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.rpm",
        "size": 153216938,
        "sha256": "0c644f4212e208cd836880c36467013a58b967c6a8e4e949044f2a9b7f12fc5d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fa7b1267712290ff67e63b092b867e64d6ba842ce862325eee5d500ea2124ffa"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-macos-aarch64-nightly.zip",
        "size": 84551917,
        "sha256": "a76c613bc97a41994bfd59a19909e7d6c2ec954b1778d81d0d23c09ad964b25b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261216.49755057770.1.gf2a045b8249b-windows-x86_64-nightly.zip",
        "size": 85473791,
        "sha256": "01b6f73af5c33f0461297ffc02c5adbf634ec34fdf87519b9721beda4a9acabf"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "version": "0.1.1-nightly.20261214.49229209906.1.g85dd66a75516",
    "publishedAt": "2026-12-14T07:17:14Z",
    "reconciledAt": "2026-12-18T07:13:39.148Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.pkg",
        "size": 28670105,
        "sha256": "007a1a1c9ec764627f06aac404608f472b21ca5d8f4aa75d2e65b86996f16dee"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5363d4c553f6652298dbf0e4b1d553c808c783c1a49426dca6eae0932fe3b307"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.tar.gz",
        "size": 35239582,
        "sha256": "55222d4d4af634cc7cfb0e1d4fbb3199b3dc4acd9e5060f7a92ac81d43eacdc3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a19bf722ca2e7f9e5f25dc7506561fd3b084b7288ffefa7ca9df172570b932cf"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.pkg",
        "size": 29151711,
        "sha256": "3ee8850de34621678dd778099d7e7366dd35a07f657e1be3ce8f3f6e726dfbee"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "bbc1c66146c5c6102b7854cd0d70d44ccc6fb729f2cf1ff3ab485caa4671d94d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.tar.gz",
        "size": 35870188,
        "sha256": "774c09abb2cc8546c3f75ffc7bced7622b27ff0bcf600a3dc5f344c1bfb6c642"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8d03bfce0f0a7bc939de537d68b3b63f89a84db50383b10b2eeb06ab2c6831d5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage",
        "size": 34982408,
        "sha256": "a5866da504d562b9fd5c97f6fcd99ec34ccbe7cff6d28d140c7cacd100463a81"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d426beaa13e71c82e135c4952da178a03a2c59214d7c02bbbe1f44efe0d896a4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.zsync",
        "size": 119911,
        "sha256": "8928be72a6505077bfb1bfdb40ff18ff06606d45b2b3f8226bdd68aa25bb0c73"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ef7f50673cf51c5ca59e546d414385e0a34c9ed4f3bf5f54f70f0ea2dda57a87"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.deb",
        "size": 37099522,
        "sha256": "14cffb1759a616501a5e55b12eaf9774a6411da60300731ba3ca9fb083c206de"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8bc21cf5f11b64e6d6ec0259b4963e3a3e395486959a6f7a8554e823fa588616"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.flatpak",
        "size": 26606648,
        "sha256": "5aaddac7d827c105b650293c9a249f8011b1bcd94ec196a27e1539b1c5b5b29c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "771e0f6053c0bc8ab21705288f944bf47faf361568ff5806e2d1d2bef5581ad0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "9ed3e380336edfc3ccf1b1c3d8ceaf2a54c8db7611fe7d865821d38e16db1ee8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "95575d9e41ef3b3d415866efbfc00aebb15c6e2e7f58a0efa0170d82cef51812"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.pkg.tar.zst",
        "size": 29726646,
        "sha256": "4c2339b5fb9d7125745a37a67e4bb5c642599e4481eaa9c99f9b8e15b421e2a7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fdaf488407d0c2778e8a5c9fe99d9a137b6635e79cc1dfdff9da697a878a2275"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.rpm",
        "size": 36796317,
        "sha256": "41482634f8bbf55856ad47cee8e68ca128b01574fef84d81c4a26a95f5349beb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2c7a8cd257a248a320fabfaa0701b7a03c2587639d8eab5127bcc7d83c74fa57"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64-nightly.tar.gz",
        "size": 34406880,
        "sha256": "b6bb4a13a61b622f376bb8da0c05f1a833782441c0ced40e81f70e78835c9f55"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2a29d68035f4922b5bdae473250e8e4655ccd8ac9c442e5874b19957b6839edb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage",
        "size": 36289016,
        "sha256": "6f6a913416d1cf7d567cee73b0d8250e093a7dd23828d2f1991020b0ae252f10"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "974dffd4596abdc4546e387e3f1b76ba2c87688a8b8af1d9772a3a6b0e6d4e06"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.zsync",
        "size": 124375,
        "sha256": "898be053f4371dbfdf5ae20c873fef92de03a82175c691e7db9b2465ee43d793"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "af21b667fe49630aa03c5660a5dfc5549e3a8869f39eb914533a14898eb2fa2e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.deb",
        "size": 38145396,
        "sha256": "9f628607b9ce47e39dc5cabe458ae19ef8e2943bf3197d66a3326d0c6678498b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "1e413654fca48ea93caae771932eaf92608b1ce4de9b951744b00220200684b6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.flatpak",
        "size": 28245456,
        "sha256": "a0b5c7d3d8fd71642184801a2b982707dfcacef4a72e68f925fa31c49cfeaa85"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ec9153bfe054f9565e6a6caf27770ef7e87eabd31b574bbdb8ab6e0e5644129e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "77dda2850fa88ebb0ffec4c3831d2191ee3d6d6cb4b83f8e3011c3309cc47218"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "5c5f773ab9708cf1ed97696a541fa9e3ba2a36d81ff722de7552474cc229b066"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.pkg.tar.zst",
        "size": 28497297,
        "sha256": "2baac3cbf95180bf88d3024e26be4a926b577d6f47f104f6a8034e8cc6159f16"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4ce75da6282c007a2de516d84ee90cc1bd1256c82701f2a3b31d36cacb2b395b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.rpm",
        "size": 37918103,
        "sha256": "22ef2ca5e44074e90d8fc12800a084fd206db7143d8972c7f29fd7c971d6cfcb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9c252b0761cdc8afc2de5bf4d6c567899c03bcb6619516db88141faf48f39e96"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-macos-aarch64-nightly.zip",
        "size": 31913320,
        "sha256": "2fcaefc87dd764f860b58f9873a3750b82d53102b944ffd906fa163641b9e9f8"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261214.49229209906.1.g85dd66a75516-windows-x86_64-nightly.zip",
        "size": 32035942,
        "sha256": "67c396dfb90719e731ccefc44e06d8f4a15ff8a15c80f743078f3b22cf10c5e4"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16378,
        "sha256": "b604e38612366ec8934134fbfd489554d61e3facf5ea4eea8cf2a72e0885f44c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "8be9370e707c77d4af3cf40cb35c36aada2933581999988a641b6f7b1af8a6eb"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.67.1", version: "0.67.1" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.67.1-nightly.20261218.224.1", version: "0.67.1-nightly.20261218.224.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.18.0", version: "0.18.0" } },
};
