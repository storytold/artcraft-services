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
  effectcraft: craftRelease("0.27.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.23.0"),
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
  filmcraft: { tag: "v0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b", version: "0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", version: "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", version: "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf", version: "0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36", version: "0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261218.50202687044.1.g017baaa827ee", version: "0.22.0-nightly.20261218.50202687044.1.g017baaa827ee", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", version: "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261220.50589231628.1.g3102cd13e182", version: "0.7.4-nightly.20261220.50589231628.1.g3102cd13e182", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c", version: "0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82", version: "0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9", version: "0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d", version: "0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8", version: "0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd", version: "0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1", version: "0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261219.50453940577.1.g05aad58a8444", version: "0.1.1-nightly.20261219.50453940577.1.g05aad58a8444", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-21T05:13:45.249Z",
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
    "reconciledAt": "2026-12-21T05:13:46.601Z",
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
    "tag": "v0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b",
    "version": "0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b",
    "publishedAt": "2026-12-20T04:57:06Z",
    "reconciledAt": "2026-12-21T05:13:48.017Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-aarch64.pkg",
        "size": 82436636,
        "sha256": "530ebcd228703006e6f1671a1c4c1bb900789a5f18edc8ee721d9a504ab21cce"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c9e0d30ed44b0a44cceb8c8ef29f851c9e59ae59b92a6285bc60de6d8f814b48"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-aarch64.tar.gz",
        "size": 113753762,
        "sha256": "69193cb49458fcd375d121511ae1ccfe72ace7106b2ae053a8d2b43ba18d3b9f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "07d2abb0e9e054fac7011d26dfa0c7c919847b24346a34304d04c6f1cd9ec418"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-x86_64.pkg",
        "size": 84785101,
        "sha256": "3306ded6c09e85213877bd60815ae4f2b37a44a769f4c9e0f2f9131fd33d072a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "07954970248c70453a8e1a5dadbad661bae7d934b331176f2788ad8c13a65161"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-x86_64.tar.gz",
        "size": 116959932,
        "sha256": "812f9210f1c39262f6e864545b4cafca2650abca0339fa8bb368deae8520d4bf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "da94143de0a34dd80e231ce29a12acf943bd14bd3f98ff716268c228186a07ad"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.AppImage",
        "size": 148191752,
        "sha256": "27368a265faeda868fe9ab1055af135a4b300f97fb770a4d12ca59f85335974b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1dfd4cd47a1f950eba4ba6f150c0a7c08dcc1b66c5a3f2db3163bbdf235fd94d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.AppImage.zsync",
        "size": 253600,
        "sha256": "27accbf042b3783c86f99121f2f5ef5dc933045d4473dfac429ece8597abcc8e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "eccc2f9013bcd5c566092e59ea8e970dc0d6020b8bc6a18acb42dc645ced9929"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.deb",
        "size": 163084674,
        "sha256": "fa22d669871ec78feaf198d846647e3fdb0b66464f52acc377da0c9d13da4abf"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4a303e83c0075e48b26268f23b607a4ab2fa240793571faea6fbc241ebdf3ed5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.flatpak",
        "size": 105091656,
        "sha256": "7dc2fa75ba35742ae1a4c95203634aafa2e63c4dbec7b9350c10c0c0f9b549d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a1b0b84db0083c66f14188819f6ad4fe2f3e9c837e02cd40984324c2496bf5b9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "5cf1fa108faa952d481ec080753ccb6dfe3505f8c4857877680339da3791d9d4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "652763f3d92bc0f98157c1d6a9deaa5161b19aa4c8c55c5971f83b39c34d89ac"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.pkg.tar.zst",
        "size": 118697841,
        "sha256": "c5f56d798c6abb1dd24c9c0476bc70a4676f9f66c6de3ac05ddf4e563bb3e83a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "32ec0dfc5ba0dfae9a2b13b866e569324ab28895711ec9052e6b5e6802aa30cb"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.rpm",
        "size": 161630224,
        "sha256": "b6015b013386ccec524e559e3c5087c563253ba2696103f2d4bb6908a3aa1b75"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "10ee79543362c7416bdc8691afa8b76d4765b45c42e14c2eda2180b77d4674f5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64-nightly.tar.gz",
        "size": 110041777,
        "sha256": "9e35e141631aa3907f3b7551047180bad9f40245f40dc786cb9c856268b8c4ee"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "19bc76dffd66b93d0bf32a31650196ae3e2a5f4e11815a6941c065dc7d697ca9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.AppImage",
        "size": 154024440,
        "sha256": "247220128910b1be755c6ca69f6c6f13e5e1fdee754976f380b058c24b2f0ac2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "5bea99ca6152b102b25d697efdb25969ed51151a60208e4c4c5793ef1273d222"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.AppImage.zsync",
        "size": 263566,
        "sha256": "ffd319b38d52cdb65d4141dbf740d563de932d685d6d7bb1c16dea8194a3300f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b0958e3a64049548e9ff2b53dd77b5163e480f3ab89d8323e521b19d91a22e06"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.deb",
        "size": 167846808,
        "sha256": "accc45be585047d578fbe495c4a46f0d48e16e79a7550839df9782d061c7496e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ee5053a180462227eb26bfd50d8e04223c8f5d16cdbeb32f4d9ac2010832a1d6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.flatpak",
        "size": 112628992,
        "sha256": "cfa6c6dbb63010c51c4865e77144265cbde4c778b12b65d9fbe200bcd232198d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f9fd15a6d23dcd3df31baa71209a1056d734d8b46972cc37761f70c76a19c280"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "34e753761ff83b79f6716c62e5a592ee6df97b0ce77d9877b9dd4f0d713cf9fa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "dd83ab64a55ed848cdf94edbf7a223b0460bb71d85304ef037f6001379676e7e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.pkg.tar.zst",
        "size": 122584359,
        "sha256": "af761082e53858d8f0aa732f293123d71c4b7154a8a0941651814b17b0c47706"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "69eabbe55a7d2579a8c0f8ffe01f1ae903f4ac3f76fd288558e705604bee2a27"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.rpm",
        "size": 166714688,
        "sha256": "2e5dcb667001ca8a7cc37ae0ced361469ab28dc48b1303cc89bb4c8f2353c7ef"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f2621bef5f4afb87df131fba007a13727dbf5e13f6e4ba2829623eddc5a771ba"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-macos-aarch64-nightly.zip",
        "size": 100359964,
        "sha256": "8cee57587a275325b48f9642faf652c9f3a59c8dff8a275639d19fba33b2d4af"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-macos-x86_64-nightly.zip",
        "size": 107068033,
        "sha256": "3d198ff424c59d2b5955bbdfe75b9e71c7287523162e75580311e79aff3ea5ec"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261220.50573740178.1.gc4e987c11c3b-windows-x86_64-nightly.zip",
        "size": 104751973,
        "sha256": "3b4e8d500d115e835572e3db239018bdf7be4dc56eeb8995ccbc0d54fb9532f3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "66479a54553986148f671f9fe297f36f4f31c393d5832b0f5c4ea287bd7f2c34"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "9d4eff5b37b64a6703a6ca8cca636c0fee38e88e10fd60af52b55c433ba01b10"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "version": "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "publishedAt": "2026-12-17T05:53:35Z",
    "reconciledAt": "2026-12-21T05:13:49.254Z",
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
    "reconciledAt": "2026-12-21T05:13:50.536Z",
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
    "tag": "v0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf",
    "version": "0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf",
    "publishedAt": "2026-12-21T03:35:00Z",
    "reconciledAt": "2026-12-21T05:13:52.343Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-aarch64.pkg",
        "size": 48089267,
        "sha256": "241bfae346724457b3e9426fbb2e101fd7d1e8911df62141e5bdd1d55d9312ff"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "02fbc4dfa9166b49ed5ac127694d62b3122dd80ada69e67f4207c7e1eff8b34b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-aarch64.tar.gz",
        "size": 67600385,
        "sha256": "67d901fe04a5bc72224daf9bc29b25cb3cce427b43dcce9c90fb608c1c73d8c1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6b8f300050de41b714f08ae7ac83f3cbfc514b1374fc4520046e50d5698755a8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-x86_64.pkg",
        "size": 49801231,
        "sha256": "3f7412ac5d2c3617fd6168606eac30932fa0e9862788d2713d3ec92118f868b8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "e216aaec4beb8f761fcb202d554cd5c9ea7f575bf77b71237f2681fb571bc14a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-x86_64.tar.gz",
        "size": 69973998,
        "sha256": "16302a7055a3ec15aa5b448282bf8cfb9859e7b38cea416a346430368a0846a5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f45b7b1edf3af40057140868724296da4c713c55177502ce21657ac772b18ddf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.AppImage",
        "size": 100117000,
        "sha256": "04086db938d48f42ddf71f90dcd872ce62c3f1a0c3e3554f85babe36f69c6619"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "41a309e9c478884d00933bfc430176e52c3e2d42ebf9bf29575ec15e7af21577"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.AppImage.zsync",
        "size": 171445,
        "sha256": "1e588570eed81a54ad910a03027952bf607deb3f2ef0aa56841d000c6519c1a4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e3e12038ac08163d8f23606344dbbf91b3480c28ac33baedee87d5b322c55af0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.deb",
        "size": 113797296,
        "sha256": "bd7cd81508eae38e05243b803e14a53f5be0ddc0b7d8081450dc951f6deb0f91"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "6e7f042cf940e681e5b60cff90b55a0c151eb7a62689854e12b8f3204b743bee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.flatpak",
        "size": 65668888,
        "sha256": "98f7a9a0d811ba778ed5b4495fe3776a60d8968574b226592ed45c2e39b1dc7a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "24e019ff6154cdcfb3e3d922fa91f61220c459bd547e88744c4a772545214bde"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "5eb3391bd74582efde313e6416ca7ca40f2884a1eb0330072d3d76fbb65c6fc2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "332bb7822a83cd0b2137571afefde24bfdd6e1f6b28a020a1a2732ed700a050c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.pkg.tar.zst",
        "size": 76640381,
        "sha256": "3da32dbf74d6bb61b953d0eb1c53b8971792865f8000c3ca249883acad61a176"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "70016273d3f211589b5bc2448489a3d05ac43dd87e2ed4c97deb7d39eb641841"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.rpm",
        "size": 112569567,
        "sha256": "586692dbf2cf7ecb7ac85c5daab048ece2d906ba589a567c5521d69d2c9c2e26"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "88a508b5c7edca84503f7cf4a73d7dc3f0be86f993d76ce0e019ad87b4de9847"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64-nightly.tar.gz",
        "size": 63225543,
        "sha256": "33360c8aa64202be766134128b13c61e05472001faade86dad4aff15b58f1f31"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a8f8c265c6ae7a959a0fc6bbc522031b401ec8f1e731d07c24da48622dc9056e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.AppImage",
        "size": 107121144,
        "sha256": "6078f19b69472034dd2571f655435f72829bfd0d060ccab25503a42ccfe061e3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ad031d613d2b93cf5320511dc0be29e1aeee1b984def2f019d80e47a60cbbd88"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.AppImage.zsync",
        "size": 183413,
        "sha256": "56ff56dfefc15e481aee7bd1d54322b6e6cc5dc12f1f406ebe8c6bd7f89279dc"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a31a7049c2f9d2987fa3b1281b234c7c26812ead942d28294492651005c9751c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.deb",
        "size": 119068192,
        "sha256": "b484cca7a88d8387ee712aba2300acdd2e6b6cee56e340515524c08db612ad17"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e1abff793fd3464bc9f0471d76c9b7a5b82add5ad899615568d4dd4c88ad99f2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.flatpak",
        "size": 74482712,
        "sha256": "dc5d044c08717f9a8e11e50d535f7db6332d1e7d3e53cf1f17c21a4dfbbe3201"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "464a86d0bce6983f99ce5f8e49c07cf4dfed0fc48046c6c5b8a8a63f11b6d868"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "11f5387db9f41c41c65b409580d79d0f5ec966bf2c742a1cd23080248c3edfda"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "20042962a80deb1ad355a13c621637bbb7a1ece48e23be77c0797bcadd171849"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.pkg.tar.zst",
        "size": 81241670,
        "sha256": "693baaca7a8edccf7de9f8a3e05ca81a5875b1fab42a220af523b2c300ba4471"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b85941a804b093cb979454e7ea09c9737468b5f35e16c5b420c23fb7dd3a502e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.rpm",
        "size": 118205021,
        "sha256": "b66215035a3bec717a25d6d95d6d22c6cb12ddd6cc8f7fcf704176f51ae3e8ee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7f7d63d489272b950683e103bad2ad4eee0e5a645e658a8dd607bd02af91a15d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-macos-aarch64-nightly.zip",
        "size": 55590704,
        "sha256": "5bdcaface230a7e815412e32ec2e3037cf4ea29811bb288db5f9b83ba3ff4974"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-macos-x86_64-nightly.zip",
        "size": 60259414,
        "sha256": "a1c1cac1817b39999e43ac5927eeb286f8da98878d5877dc856115eb2c98b8f0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261221.50711342001.1.gfac86c57d9bf-windows-x86_64-nightly.zip",
        "size": 59080064,
        "sha256": "80d142fd91f053d50a30333b7cb036275aa7c727275938e0ef2577c27ab5fa23"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "6229f066a35ecd7fdab0069447eefedf8bb206762c31d86493001bac9e6e3f6b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "a060d520a41f1184ad5907d1da21c6a99ecee75d5829769d745425feb0d91330"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36",
    "version": "0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36",
    "publishedAt": "2026-12-20T01:15:44Z",
    "reconciledAt": "2026-12-21T05:13:53.122Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-aarch64.pkg",
        "size": 21310774,
        "sha256": "408cb6a6215fa4cc3dec73544296c09d82d89887eee6fc4607729cac12def231"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d316a843990f4febbfce317ae061ec9423e049b8728c9606a9856f4d974895cb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-aarch64.tar.gz",
        "size": 28745449,
        "sha256": "611d50a73c3d32113f5b8c827db5dfbf7b6bff5bf9cd3c8c0696c61503da0c11"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "823255503086197726c50e33b06efb37cba636e15019e30bd2ab01d31275b16a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-x86_64.pkg",
        "size": 22163425,
        "sha256": "44993cb8e7493235d161e1020db623ef57eb68fde72a3116af84acb8cd5c8e68"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0d22fb8c7c62c28cbda75815b50323ba035ffadd0e95abac42f920dea7196255"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-x86_64.tar.gz",
        "size": 29865104,
        "sha256": "09f80dfd0284afafcf54851db59cf5478abc920b0310ffa5106f653f5ae08a16"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "055a61537b70dced90eed5017e69eed24d5599434d6a4245c173fc2ab49f53e0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.AppImage",
        "size": 35006984,
        "sha256": "a8e994bcfbfa07a6ca4ef4360ff13cd73296709f3c13a458b71eedb50cc2d6be"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "419eb4beb377cad6121540e0289c703c65075e402edd419c71737d233fe5cddb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.AppImage.zsync",
        "size": 119993,
        "sha256": "3dc4b1367572ff7c4cf649e11fdb68c8bb4032e44ead1dbb206bb074e1f1d320"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2446b2f5b3202a56e5424da2b39228bd81854fbb348a7d4ecd25f837282fe8ec"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.deb",
        "size": 38676554,
        "sha256": "8b5933049aafcbb6dbe8a0a56ddb40a55917429174fcb4b8435d6880ca8a7511"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d0ec86f5dbcd7a11adfb34df39600228be48f4c6600b7f3c7d5cbb3601e7fcb7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.flatpak",
        "size": 25107208,
        "sha256": "b43262b64261ff86841aecaf6843d498b14942a65e34631cc6d70b8b221d00cd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "cec9b899db32ab0b4c9db19364e0969527a571d535f60beb600127f6866d4042"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "2d0eb1d1a1ce8b33e6b7a28c5193e3a3ecc6f3ae6ff9b358ce7b7cf8c3cad716"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "22e1f4dad5d5ff8ce7aeb159e86402fde3f90761a1aa1b3ff0d2b14f7f43499c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.pkg.tar.zst",
        "size": 26024696,
        "sha256": "e012cd27ca93da48422e3b0725d259e3d85c31559d06e8b5bd47614d547f68ad"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "efb8099f74f5f02d4bb4fe11cda265c3772c137b26818b81191df328c2483c19"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.rpm",
        "size": 38258840,
        "sha256": "7d0feaffc86b2fab1da32296c7f733715f5d3ac1459a7852ae8445f3fdb41a97"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2cb96ca4a59242b0cb3822ea4581e3afc850e698cbb3e6c263868da706d4ebe5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64-nightly.tar.gz",
        "size": 25921242,
        "sha256": "422f666ab218d49934e9302428d762ee4f66bdf66ec7d3c9c50308fb322f3734"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a20383b288733003b451ad628264310ae9c9e472d8485ca3306df55ff7b10c4a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.AppImage",
        "size": 37353976,
        "sha256": "42a02a2dd0fd68035cea902a63a8d5553dcdbd9f7ac3a843c557dfccbc93cb49"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "39b53616702aa7f186f368ed0226d472523763f4c0a620751f6a163fbc8cac33"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.AppImage.zsync",
        "size": 128013,
        "sha256": "8ad43c803f761c2936cbea62223cc07a4b99787e126c11afde28896f0f05b9ee"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb19d1aaa4d0aca138ccb70c1122e5b02fb67b8a768217eea7b59fa6192d21d6"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.deb",
        "size": 40334214,
        "sha256": "c95163aa9de4c31bd1b93936c9dd24525876f088a469d214c3eb5afb0c140454"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e79fa4c9c7711907783245b47429eb442925addfd35f0a427ec034cc9d812d1b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.flatpak",
        "size": 28131992,
        "sha256": "0a991a27ef394d3ea20d1e6f5c855736c1fdf0373e6068d3eab820cfa60cf4e2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "21a8379334c160f9b52c768b0fb29a6e7d5db58df1f1129ce491f2cc9a7d7953"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3f6c0aba92fd0004db942e445bd28f43a1c085b1e0c6fbaebed9cddd0160d236"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "cd680be48e74cc6ecd7f2bd947b98a0a7e6844dbc540cbdda77fe7e86d86d7a9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.pkg.tar.zst",
        "size": 29941204,
        "sha256": "479a85bdbf3e8e583bb0bcba8d6cb3bebe69cb7a8b8eb91e09fa8583c130a8e4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a633dbfe0d945c79b47c1f53b8cb9bd93b460877b1cce8caabad7b94148e4411"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.rpm",
        "size": 40054910,
        "sha256": "8ffc3ad2290135d38199d91331087f272c1d03f3c01649a71165413fac1f5a05"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8348c979f06dadc11ad4755f193156106ca6c9ca284d5db55e775f2b14298823"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-macos-aarch64-nightly.zip",
        "size": 23666985,
        "sha256": "14881125eaf311b155507bf5982f74ed2173ff167a032caeca0e9b48ae5af832"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-macos-x86_64-nightly.zip",
        "size": 25352715,
        "sha256": "ab8246e397cd02575b070ca0114e8155712e73a945f5b8cd74975059b97a0330"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261220.50558421964.1.g08ab8e5a1a36-windows-x86_64-nightly.zip",
        "size": 25043344,
        "sha256": "de73921bff16a5751221b09e68d7b68b47650397d6f21023fbf7ebd481c5f285"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "3d73fa09e1ea4120947684d2b0e803d085b0f2f9d4d54c5ecdc9731c926393c3"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "0b7eb42792bdc1edfe1c9aa50ac9c4fca008fde7123f7f8ab88b0e4a6b317df6"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261218.50202687044.1.g017baaa827ee",
    "version": "0.22.0-nightly.20261218.50202687044.1.g017baaa827ee",
    "publishedAt": "2026-12-18T03:08:10Z",
    "reconciledAt": "2026-12-21T05:13:54.803Z",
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
    "reconciledAt": "2026-12-21T05:13:55.983Z",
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
    "tag": "v0.7.4-nightly.20261220.50589231628.1.g3102cd13e182",
    "version": "0.7.4-nightly.20261220.50589231628.1.g3102cd13e182",
    "publishedAt": "2026-12-20T07:53:37Z",
    "reconciledAt": "2026-12-21T05:13:56.858Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "4bab90097f4591a95f93b24f2591635c761e8457e7389a240803417d6d291eff"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "663ada14ff300a14384c60e515fe8a6de4888f88887c0e652de9fea95a658ee2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-aarch64.pkg",
        "size": 48414346,
        "sha256": "19b1497abf18f54ae38a44f1e7b75314368bc047c96e9dc001ed9999720e5d1c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e78d3a52d0a105b5a8ed6d9973c1bb58b55f09651a387b612c4112d7818f8499"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-aarch64.tar.gz",
        "size": 69201516,
        "sha256": "bec97835da38ff40eead38ff8edb1b323b5c46000c5698d30d52ad15d6e2a1ea"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "92838df9bc2c6954644898c30fbf2b4db21f727c4087fa71079e27ca4421a09d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-x86_64.pkg",
        "size": 50011252,
        "sha256": "890fb1b9d6850b661441e3d470d386139704af1aac8d65ca340cfaed0bf2ae1e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "be2da8b2646f4bfea91be5aff12be153a9dd38f78775401e014eafbcfe20fa08"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-x86_64.tar.gz",
        "size": 71546240,
        "sha256": "2e89e1ef5c1310f954db37df8d542410716d698abbfba635efadae53f8afe9f9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4aab2f867a80f8faa0453e13b3445016dfe58d38907e60f1e1ad5ca0815734da"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.AppImage",
        "size": 54413832,
        "sha256": "0a0a6d0e90b2fa9afe9b6ffde20f3b9d810d75fdca8eae6a9a3faffce05a8c61"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0e7d382637be492b71f7e62ce10c8d8ff4dc284fc086b2ed032aba13a1abd96b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.AppImage.zsync",
        "size": 186333,
        "sha256": "2252ff595d9ccf0a3b68d0c9f907bf6f88d0063159857513b161e5bd7cd909b0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7ce79ef2da8946a92f429059e46ca0d47f723288cebbc002293e00492193e51a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.deb",
        "size": 61256996,
        "sha256": "f5f8ee0abe23df262eeba8572bd4549043708f0a6ec75de83f1b9a1d82bf145e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "44d1064656e026af317200f2e5d04fb13a6094c127b08f5a6770b3fa8cd9e369"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.flatpak",
        "size": 34831288,
        "sha256": "e77800bbd656d29bff03237c617f700cbe011a450718c9b4e634c22e9cc8c3a6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "00a700d3850fce036570acf2ba7b7c4f83cd82c114e2de20e531bd0495705c6f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "da14929c696adb2aa07cdde443e6e3a16700e8762706241ebc6d419cdaf15aa0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "aa78f13dee1b1bbf7a6107bcbcd5ee9e762c6f373d02e523d07b3ec898d1f944"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.pkg.tar.zst",
        "size": 40477208,
        "sha256": "0636cc3b8678cfda0c71bd1c57f8a2f0c071fec4280a1a8ec9005e2b2f9f4e36"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c9376d9b4c7ca4a1f1753d9dd2aad9766e8e0dccfbb67bd3e8db7da44cf737e0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.rpm",
        "size": 60637426,
        "sha256": "29cdc8ffaaa6a297c93f0de6fc4145af58be6b4cc028a06259b237ceb1374c2c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f2f754cedb7b8f84d09189af2a18a3ecb639410a54eabcacb1812ad027f2228b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64-nightly.tar.gz",
        "size": 65723792,
        "sha256": "2626a70f3075f65954312241fe4a7387394b09c0bcf8f8fd6bf23c444c1d7b3b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8778dba9472c84774a21252bed671b6b686f89dcd0520a1ed6448189bae507c3"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.AppImage",
        "size": 57207288,
        "sha256": "ff582d065270b49d799ea1173c7caaec57abfdec350a86a9cda8359d9024ad5b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a10d1fb3036ea6ba6539233fce1132db286dc46590901309dba95ea54d705239"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.AppImage.zsync",
        "size": 195879,
        "sha256": "82f69947506b252148071ca7ebce775e0ca4f91b8ceff67b497cd1bd71ee9eef"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "50eca2ab6675d076baf4bdd3712d74ee30e6dfe91f1cd94bb47928600fad1bb2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.deb",
        "size": 63522884,
        "sha256": "94ddecc062f82b48c0ec365dab8879859caa1d43b2e24487a34d518455e08b6e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ea481263c81f6e23476d2b6d4028b72301ae2e51f5813737522195a6e7513e1b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.flatpak",
        "size": 38719792,
        "sha256": "7421bf6331bca16e69d508babb717be0c18b60945eedc458bfa8a4cc0ae6cad4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ac546f52b09ef79caea00c20dc1f9f2f904653adc83111b3000d35b27854572c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "74cb708c561b2297181fbdba421080feafccc3cfebcd36e41a9fc68529a9383a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "beef6a334ee5419d0f6cc958aad93ff2509c25c5ff77deffd0e60fbcac73b9cb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.pkg.tar.zst",
        "size": 42334757,
        "sha256": "929d2b0fc83cb73cd996643baf0b118412020722e1215f2eccb3c063b2382d52"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "99678abfc2fc4e3b97e60cf21480ad1c92eb17314d46d69bfcb429eac87297fb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.rpm",
        "size": 63121375,
        "sha256": "4acfb299a514b5fb657744b4012f497dd30a8159710bc77ab68596155754f648"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "89224a9e616788f79c5d6bd67ce9c3b013ac0f477c296bbaf20b0eefefbe96ea"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-macos-aarch64-nightly.zip",
        "size": 58401239,
        "sha256": "9f214f395b5f06f92ad83067a48feb5b9a8ff470802b9f483f9144c9f2f046a4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-macos-x86_64-nightly.zip",
        "size": 63537015,
        "sha256": "98a7958a7c0c242ada581d9fd9e04495d293a876c35d26a226c5674e36bd15cd"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261220.50589231628.1.g3102cd13e182-windows-x86_64-nightly.zip",
        "size": 63443645,
        "sha256": "205e000749e733f57f395bf18f94b1a8febb2b7b4dfc432f9a702a658841ad82"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "version": "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa",
    "publishedAt": "2026-12-13T05:58:40Z",
    "reconciledAt": "2026-12-21T05:13:57.557Z",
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
    "tag": "v0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c",
    "version": "0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c",
    "publishedAt": "2026-12-20T08:56:18Z",
    "reconciledAt": "2026-12-21T05:13:59.108Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "5dbc4a7be36319aa9d47e158261147b4f6d843596d2e87124fa23199898b9fd5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "edf7adc8ea1c680797dd0bcc5c5ffd8030aba76d7400720e8f4e25538e07c068"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-aarch64.pkg",
        "size": 85644963,
        "sha256": "674eb261822af465393b3adc4b2e2d57e46500477c34e4430ca86b55926fc535"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "212a09a527f4b202292bc65612a716dbcd5da7ee61233c6c80aaaf1c3492c42f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-aarch64.tar.gz",
        "size": 121034081,
        "sha256": "033c24f09a1ecbb619fe2bc9606532d3e4fc718001efdeeecbba998c537d6ff3"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "059eda80205b6544f70d05f7b55ef7b2d8d44cde8bd032c5883bf191366c59bd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-x86_64.pkg",
        "size": 87531968,
        "sha256": "849494d5f4498f826490cade1e55564d265badc260498a63e68013776a18a5bd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a62f60f50a210ddab87df04d8987eae24def4d217c08016d58840bfcd741f642"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-x86_64.tar.gz",
        "size": 123871988,
        "sha256": "182f3cce4c8af55fdf95a1a61b2dc8ce627f42e990ab0928da2dabf8880f88ab"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "65254f963c43d36a3845cd7fdcd264e55fbd9973fc6a84bac7c4befe647771fb"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.AppImage",
        "size": 157366792,
        "sha256": "fd0cf7830676797afc09e226113f1829955901a1bc812b18c0d9fbcc605bd7bb"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "70dd6c87e7222234613c84a14e69a9ac6e7a48f09c080b557c01d48fd15b8fbd"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.AppImage.zsync",
        "size": 269280,
        "sha256": "9788e83b0a21eccb0e13f53ce32747d95a6682b2e42868578073c56c1df97168"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2b3acc07a3b132c35d5b0be9f17dcf90b7db47fa241437e212831d2248207262"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.deb",
        "size": 174311978,
        "sha256": "5e8806a4874543b1b4705d9662e15d38d6de2c1c59a1df47c6a48f2d58ef4a84"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5132929693e25d3db3199fde21660d2ccde9f3bc93acaac2f07ddfca3ec22941"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.flatpak",
        "size": 106500304,
        "sha256": "77184dcccadcdefcd9ba6e8dfe833d19f1b76cd5e10bf36569975b143eedc9cc"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "94df6e372099d45cea2c190c0766aa558cf9f6185eac002e342cc26f374a8df7"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a8cdc62ac1ec8c542934cd803cc7fb14b3794321f5772fa93db1021e61780fd8"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "3c75b18b33410210a090f2fb1c4455db877b442bcdbe6ae66e838d59708c277a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.pkg.tar.zst",
        "size": 118793945,
        "sha256": "7f2e5765a4c07b9ecac44dc93f1ce4fee0af4090e05352b938f8fcaf62eb0503"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c5aed2896db9de9a920c894e6b777d7aa712457504e42380c59a856604ec8668"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.rpm",
        "size": 172995086,
        "sha256": "a9225b283168f385cc964c8fc1a499fd69fb9cdd470fd32f671e5c85242e3677"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3ffe9790692347371594978f4ee9e37618cf009d9c50ece8507f71adad8a09e1"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64-nightly.tar.gz",
        "size": 123968445,
        "sha256": "7ae6bcee613771b64071278112f99a9df967a744ac17d171504a4778b63a8cb7"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3dabdb2352f29509e9b72e404b3caee9b726ed224cb7e5b0c4005b5ba0728b0a"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.AppImage",
        "size": 163326456,
        "sha256": "66416da2333d72bb2bdc943a71a6090f9fd40a45b61aed1cb8e84990ccce4b95"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "33f1a3a9a9c48c26e57c635855fae3697a8d74757e5522106f6e648d0021132c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.AppImage.zsync",
        "size": 279463,
        "sha256": "949bdad5abbb2f07bff25dc84ce640be215e1694beb86963f2d5bdf97ebff374"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2ca742be2c82cad9c54a924f05515ad84078bd8ec558e8e4e14c59677c6d546b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.deb",
        "size": 178812720,
        "sha256": "9e02ccce47598d296f42e5d6f579dc1d6ec89cf5b43d0f6c8fe340a85859b6d6"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "257a9fc2f1479f31ca04643567f72dd30f87641444369abffe56b7d886c693ed"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.flatpak",
        "size": 113943296,
        "sha256": "60ef74f5e3988715f13f81ab2a424f9feb646af866edba22e32d22637140510b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cb9b55720d5072a2433c8e497a79b2e6af8c7b82d6ad734336c600d7ffd1c786"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "63f756e8fde66ab6e84a9ce4fdec9a97492117c4242c52a5bd27fb9654acdc55"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "a0e2ae82b2fb5ed03c7b1949ff3bd35aff77ba2834c2138ecb8f08317a67e65f"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.pkg.tar.zst",
        "size": 122719595,
        "sha256": "299405a2c5b6a673105e86eedfe41f116d70c58455165f8ed08ddab0c33cfb84"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "20a13cb108bf2dbf18215a208b015d042d070eced052782084b4a5b619e84d4c"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.rpm",
        "size": 177785727,
        "sha256": "210d761f7f98ed3a7bfb779685bbf12647a7fdc8f0f14241931b30499f50add4"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cbf8c8f6839e5ba95a7017c3827312d96cbe86a86756ec77bdd4854fd1baf3ed"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-macos-aarch64-nightly.zip",
        "size": 114169370,
        "sha256": "6f795c11ac690b1623e4b737586d137f3745db1959927bf779fb4be01fa71c84"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-macos-x86_64-nightly.zip",
        "size": 119656796,
        "sha256": "801549a49248b3eed4c9bcbc9c27c11a69c46b49031fb7d94660f02e2b85b67b"
      },
      {
        "name": "wordcraft-0.21.0-nightly.20261220.50594162255.1.g7e1da8bae68c-windows-x86_64-nightly.zip",
        "size": 112340719,
        "sha256": "abc8e732eb8494dd258b4c9c5854d17e2a91a42f183cfdda08f4719603044a49"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82",
    "version": "0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82",
    "publishedAt": "2026-12-19T06:39:14Z",
    "reconciledAt": "2026-12-21T05:14:00.349Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "67eeea0761d10f35e63ed33b2330625f151bceaa5c0ceefbcea65ac5c6e62aeb"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "927aed7528f37bcce5f3d3ed5def2b3d257ef96a5123a545b8ae94ac068baf28"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-aarch64.pkg",
        "size": 26422463,
        "sha256": "7c7b92f5d47791f6a3403f40ced7c53005743aa3f191439bc3a92122aaed6944"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "4b1f7b34973c1c547ae65be9501b43c2fd11c0552cdb16cb34465eeb49c0c6f6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-aarch64.tar.gz",
        "size": 37001587,
        "sha256": "6db8cba10c9f78481700e88987a18eecc3de11d371d7d5c0ee7a9e1e392834cd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e35427180366babd710d427eeab807be09a891c3c8c83f00905c29a3dabb35a4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-x86_64.pkg",
        "size": 27376703,
        "sha256": "14676d880907f581a30e2bd4896f5ad0927a4494d85b45d6f03a0b9d6d2e900e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "fcc7e9725e86ed4aab744e34c7f38a5fccd203b382af5068d8e89300146e21b1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-x86_64.tar.gz",
        "size": 38296869,
        "sha256": "a8c7913f1653cca93231e436b4607c94cecd8e9b2c8f32b3c7b0c1beb2606a00"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ce9179f7d353abea3c73e593d1379553487e744891038dec10a2f1e54138af2b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.AppImage",
        "size": 36870664,
        "sha256": "d19daebc1cc782b07ee82131f892f013a1eed7d42a7eab9479fe0092769b22f0"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "6fff5ccb7eb95ed614ee5e1d79759d50886c563860cfe4f9a348af4fcfe30a8e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.AppImage.zsync",
        "size": 126369,
        "sha256": "13653f3fc45f844caac10c64330661e38f28b54f885c198f323151947d2b615c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bd756b5c642cc88912ea516dae365ff9dfd967090a3f706c7d77e8d2e0dbb3db"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.deb",
        "size": 41531628,
        "sha256": "79bd9d51ea6968793196ae1949c9ca25a8e2146bc81dc84a866868e02342ce4b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c64fd065cdfb3a5ba3ab50f32c98255d6a7b7b2e900e795fb226c14a67ce5414"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.flatpak",
        "size": 23988288,
        "sha256": "a21d168c5a7a4df776342e9b060480db7f25c019c414d96dd3a2f405cba46cc6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "659586e6fc5f285b15ebda5333ec98359e86d3e9c4546c2848ea81a7a208f97d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "fb14e7dfe80c9305584809eeca1fd4592c33906032ceee9089ca4dc9f66f1108"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "8b340ac08b701ca2734640b0d16ec007f2a1d3fd0ce079fdcfbb1f0322cbc8ca"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.pkg.tar.zst",
        "size": 26571513,
        "sha256": "e7033c3053441178225b305219db0d2f22fefed386f701416151d9efeae64fff"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "dbbf062ed6e5d058d022df6b9c4166b08e72c58c82c62a95d7312a375153e0c5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.rpm",
        "size": 41086750,
        "sha256": "e9f017c123abc27ca9d5b3eba6addc5789e023b135d73c105485e085206e7929"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "45c49adb36db63d6357879dc310f6d3be57236f59f1c0d39d548924334124191"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64-nightly.tar.gz",
        "size": 38453202,
        "sha256": "7113155afa4178ac4ec9215a77bebb14a9aad10a17a4c8041e4364545f345a60"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f3c8f5be3e4a75048b609fdfb08859c179b93b4426a58640a82f351e474715ac"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.AppImage",
        "size": 39389688,
        "sha256": "fff83ae3284e670fb5b23669ebfb4546cb26ccd0618847f8b51b0aa845a53ee8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2ff727afc92b848c49c2e860ddb5c2d82a6c22efc7d1ee1be471faf69f5fd7d7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.AppImage.zsync",
        "size": 134977,
        "sha256": "c73794a33805117b858306af3824a3b60b1fa1857918a0daec99a9e04deb80b9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "867352d94c4e6aa5e45918a7333ba50450e1eb08d91c0915e57ad03f25374e89"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.deb",
        "size": 43388512,
        "sha256": "ba9f189977d9585a1f0d3e9b49fda37116c6a7502c7441edcd8f0deb34f0aa7f"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "794e9ae267c0de0a6bbd33270d0ea4a2de62bcce8562f1ee5a97af3d59458451"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.flatpak",
        "size": 27225552,
        "sha256": "51222f8c26c5d0107a4211a5a428543fac5a63c2043435308dab9ca8822b365a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6db318ab1b407de091f6773521a62e8b5eb1d95767b93f0f4b09abd262369286"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "caeb2ca379b5ad5eade9df634e24bfba052e5928b5a591618a0cd03a12506222"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "5c10429d0377463d7bce79c5e1368634a2fc4588d2ce1ee6303f3e6e416c494a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.pkg.tar.zst",
        "size": 27940411,
        "sha256": "7784bd24567e3237abfb242d3383595f36a2df56a0b756a0958fbe8dfe9af5e4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a6cee791db3d02b09eb80008b748e5f91835519426c14e9b75be3b4d488c41b8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.rpm",
        "size": 43075226,
        "sha256": "8229fa2401ac45c2abf094fb97dc16c6ef64f0b49ff6c86248d122c735a04d2d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a2a004868c55136895e8bd2da228773fd721f91a5d84d9846f561cd5390cc341"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-macos-aarch64-nightly.zip",
        "size": 32486432,
        "sha256": "f7d9b2fb15a838fd6d600d7ab3e4683b96ddf8fb725720e2fa89669fb9277d1a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-macos-x86_64-nightly.zip",
        "size": 34979506,
        "sha256": "4463ce17d1bcb5a9a91d14284f8e47108899b27d05292f2880412d612f7cdac8"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261219.50449383618.1.gf37a63b8ef82-windows-x86_64-nightly.zip",
        "size": 31793310,
        "sha256": "ec41ba7f440e6550eae4b1138d48a69a75b17c42359ddc7eecaad071648bfdf2"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9",
    "version": "0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9",
    "publishedAt": "2026-12-21T02:40:08Z",
    "reconciledAt": "2026-12-21T05:14:01.716Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-aarch64.pkg",
        "size": 65522632,
        "sha256": "cbb308a21c930d42a2554e0705cf2b0731cf3a52a7dc84f983764f2e150c0f0d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b8ddd8471b14a36b3cca916abaca9ab25ab0de10ee2c6bd947572287c250253e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-aarch64.tar.gz",
        "size": 92228974,
        "sha256": "36ddf04368361cad357f5e9d6c2748af8e2e4576fda7f536b7a03ffdd150fc86"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a7e6f929dc1d1a7e0d760068f75a732f149f6deefbfdce01ad3c8d9b5b389a90"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-x86_64.pkg",
        "size": 67223264,
        "sha256": "27188739ce786420a9f3c5f480b5f393efc5dd1c8bd29ee73b7bfcfd86ab5095"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d09b20f7e8c8c6680d7a76d594305977cd6b87ebb0b2339a826001cfd7d7adf0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-x86_64.tar.gz",
        "size": 95840330,
        "sha256": "c015a583e52a9054cef1a05024950f689eb042bad549558fc3539d2c89ec42fc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9ad3a89a97f26e5bb0fcd6ba9c35ae76d874fa257a009d9956a5e6ad6b2e9344"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.AppImage",
        "size": 123329032,
        "sha256": "4497344f8b18993f39890a112412e307ef03a33fbc11916c85fcfc81811156e0"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "61448fa79c61a6e4e484dc0c9e819b94ef17d21998d0e2a4a6cedceadb0bea60"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.AppImage.zsync",
        "size": 211110,
        "sha256": "89de92a3a92191a10eb25eaf76aba8b96ea42e40039ccea51f9f306e2655ef3e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d4de8802133309044a1efc67244373da622c276a77a340d5789ef250ec418c10"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.deb",
        "size": 135499650,
        "sha256": "7299b173845d10b2fff2c4b8d99ab729ea6b60ac4a779fdc7e08fc4cd44e0b8e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "d20ccd029066d79b66733e66e39dd3b5a0148bebabf2ae0620eb4718bc300797"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.flatpak",
        "size": 85279584,
        "sha256": "026c14f13c95eb801ff8f55fe5c90db3020acef66553e1e9abec0155f5ea3d8f"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "7c6ff231c29f16edc6e651412a2b6bb733fe785584bcdd982426321cbf2f08df"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "ac575fba519f1f547de8c82dccfcea0c9e4e8d8716e8b28a8b518f1b21b05e4b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "336281e1ebe3c8da3739d3339d337b3e75b1f5296748d145360f9d0dcb35bfce"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.pkg.tar.zst",
        "size": 94395289,
        "sha256": "19979dc5cb06aca905fb0ce45510ea0dec1a37942c9129d3c735c4974e88098e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4616580ce30b666b9733496b12f9c5b24b6bfd444798657a1e9cea214cee63bc"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.rpm",
        "size": 134718421,
        "sha256": "605d8b770b3a478567f2664edd58800c24dfb4fc0ec1f384bef9301512cc0954"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "80806c2fb15eaa7c518886633a4e85c265c8d48534f47e8ec138d49fe245f803"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64-nightly.tar.gz",
        "size": 95236377,
        "sha256": "acca95ef61b5302984c1edeb3f6d0cbdb6ba7618b3f31a8432de4956102b1c6e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "697084c65e6f67b7b325367fc574fd448e560f11b9674966225263db58ed3bde"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.AppImage",
        "size": 127801848,
        "sha256": "282d0fd696a915e1eb4510cd460657fe6dfa65772741e886f88f7c6c865e73ab"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fa5528f76aa4d93d4b81e37cf53c1439b8499e3c8e7ee20e0e7c7584cf0ba6db"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.AppImage.zsync",
        "size": 218752,
        "sha256": "0f97cc6449c92620c41e54a46cd1fa1967a14fa5895b0f1f5d3fe47c618c3d45"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "290b700cb2c3fa5d791b84816f1251547f08bd0233315c1274162edbe1974e9c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.deb",
        "size": 139895752,
        "sha256": "3cc153acde57564129609087a9d885651f9830d7cd11daf014d3c3447a89b368"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "093552ad03c9c1812398fc897b1ab6097ed1a57c8787c438469316bee11965f5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.flatpak",
        "size": 90356648,
        "sha256": "c90c4fd55f120ce9c2dcf527eab4160e4d121bbee9607cf0958067fd5da42760"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "272ed0034fb2ed7349791b06537a026be1786a28fdbf8ec50174ca0280e54d61"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "c1f3302e89b501dc2a15b4fba05f97f651c34ac2a46d70d3c8b194f568965a5a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "41a092236b6ffb9f96f1b17e067589d5f2c3f90b5f610b6e0936c192b9f7e691"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.pkg.tar.zst",
        "size": 97328645,
        "sha256": "e37471dc0431418986aa77c8cc43191b3e5f2bed81bd8446f56463f97a9ca49c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "256e8c36b3866b58c602d9ca9fbbfa0bc990b138e4b3714192f0cee893cd1941"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.rpm",
        "size": 139272164,
        "sha256": "cba393641c65f6ac8d65d6df37b486ef0a9371cb9ccc324e614232eb10119b18"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fb8d29f2bb39f12e33f95d810f042d848b7297cbee3c5b2456842df2095466fb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-macos-aarch64-nightly.zip",
        "size": 86444541,
        "sha256": "4435fc08f0602b52198355ec3573838e6ef05961a4de474c02ef3a343a6f3549"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-macos-x86_64-nightly.zip",
        "size": 91545326,
        "sha256": "c90357a938d1eaac32eb3d6e62766471a1959248ecd2300a7f3af1f988a5a2a2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261221.50705357076.1.g3551bfe16af9-windows-x86_64-nightly.zip",
        "size": 86194831,
        "sha256": "294966fb81171c239ca69d30a8834def6e228e5f8c5811bd9efc10d0d19508db"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "05f40698f2df7ecefc0f4f4f5c60d0a65c766e2a66a69026eb3bc8183153df10"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "f7b82e57b9c4397b341cc76a674c4f0b77550baad581568746618a65c39e682e"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d",
    "version": "0.22.1-nightly.20261218.50194627600.1.g4a6cf5f5250d",
    "publishedAt": "2026-12-18T01:52:52Z",
    "reconciledAt": "2026-12-21T05:14:03.258Z",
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
    "reconciledAt": "2026-12-21T05:14:04.644Z",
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
    "tag": "v0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd",
    "version": "0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd",
    "publishedAt": "2026-12-19T08:34:01Z",
    "reconciledAt": "2026-12-21T05:14:05.375Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-aarch64.pkg",
        "size": 47696888,
        "sha256": "4f10c4fee5f9afca5b72e7d0994822612a0ae99de6f59b43be8263053886aa47"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cfd3aa0dad921c09164edfacbbc2b6429524d1ab6bfa0ebd93006bc6d9209132"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-aarch64.tar.gz",
        "size": 60011325,
        "sha256": "107b6071811cd6fe7c05201fa744c06a84976a49ff1a2a407c615c0c00ea1c2c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b6d3ecd12d33ea053e6cb9f146393866de22f41d8261a63692a2cf974da55b9a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-x86_64.pkg",
        "size": 48597227,
        "sha256": "80122f5ac335a1f4cd177bd6bb8b4e81935e4a50bd56861d33592a08af8787e9"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "3e1dcc7f65397beb73dde98bdef9273587333d9454795eefc1da7f3216af060b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-x86_64.tar.gz",
        "size": 61221986,
        "sha256": "d9ca81f5eccc3534bc3bfae4202bb9fdd9ba8ed9be9f3ef2c9e84e25408ef3f8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4e9a780029be149511707924efc5f99dc0bacbcb2f7f1a42f9acebcacf2bba8b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.AppImage",
        "size": 68266504,
        "sha256": "a4ba0b3f9720cda9e7dafef9586f84830c5731cb2cf10034fbb153ecac669913"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cccadb9e155bdc9d98edc7962ee6a7561911f742a5c67b525d9738a9a35ab6a0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.AppImage.zsync",
        "size": 233685,
        "sha256": "0b0b9e923f147b251cd36789e304dafd8772685ece2c9fe7a30e020077f34592"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "697d9c6b3ed48e0c28611e4d0313a8dbf4eee52067fc180dc3e845fbf68a3d5e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.deb",
        "size": 74112024,
        "sha256": "a1d29b74ce99dde8faaf103ba0bed896a2bfebf538f3a30fe807987639382cbb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e02079d41fb0160f9255138c7e5049826bf40d719903c8c79a297688442a004e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.flatpak",
        "size": 51170256,
        "sha256": "c74aa4570dfa0634a16e179634ca8c9b48fbb33d3d308ca4fc792554eddc107d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6378efd1773d7ea4468afd1ce71452bb2257d75afba08f6f4f08227b2766a732"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c9f1d4db52126e0ff5865180d78feb11ef9c722230621f597432f09947cfaddc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "d80b17dfb282d92a4c7692a2c80a1260e01cf352fd24cebb7b7111f70098c7c6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.pkg.tar.zst",
        "size": 57208793,
        "sha256": "6431e8ff1832dcb9441ff8c1a052dbfc2e221ae4aa5597ae1066783839f638b6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d40f31ea136029836db23032ee907a5fde941820b7bc231cfad1fd2b71a0285e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.rpm",
        "size": 73394989,
        "sha256": "0378786a4929c53ba7b3f7361419d3d60d85ccfd1e4468a780a5281946dae432"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a6d7b50322036eff9cad3c6c18103f560c4b4e0e28f22452c3f9aa885c9aaa89"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64-nightly.tar.gz",
        "size": 60187992,
        "sha256": "d0fe2a8c0ba1f006080ffaa5bc0a912c8c7e55947951340f789656b570ec8f0b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3f59045a0a589033a52c3d8a241af959f7d745f66c7c274907491488d0905cc3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.AppImage",
        "size": 71604728,
        "sha256": "9b17c53894a3f7f88eff8ff725aa899c3490a45faf4484401d7eac848c4adc88"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "53cece7c8f68bb6a3c607dafe372cbe27e7ab45cde61bbd7a2e7114fbaf952ab"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.AppImage.zsync",
        "size": 245093,
        "sha256": "0cf0a9a62fce6b0b636c3448246fbf016dd0972ae4795d6ba40cab9500053468"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2ece71e77355fafed355ca80c406844bedb1b284246de9fb18c9a3c387f723e5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.deb",
        "size": 76779678,
        "sha256": "f7fb3c71bd368862286097e4a57f021d907f8c71be295fe3540657cccaa7c22c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "428b0aa2bead0d7280224b276be5b7203d107693047098a5b40917539f324c85"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.flatpak",
        "size": 55108752,
        "sha256": "06c1f1145558abb7ea381fc96a1f4a768dabadecd201af77bd81f925451f4acd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7004f4eff2ab775b34008a293fc358d28bbe6d391ad8d41de0308964414f3637"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "10b71b6d9e6c610d196e4169c7f5ca74593036efe03d601627e149f9b5bb6e65"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "c8e62a63a0e2f879b34efb4a6ec0c9008fae0044112af7fdf8f567f46e7c0919"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.pkg.tar.zst",
        "size": 59302007,
        "sha256": "1d17484073ccd24a717a71b12739d62604133ab284dd7ee1154b8f279b92d11d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cd8f9b3f7d2b703023aaeb5c9b1599d74fd79eeb60e6a3bcd3096305a19db0ff"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.rpm",
        "size": 76283695,
        "sha256": "5d00af68cc77aec22bd9a41fe7d160f4b0ea22af810c4655dd22d62540fe9b2c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6c112a33d287bc0fa88846365ba9912d5beb3f26c788c5a4c290ba442e4f4aba"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-macos-aarch64-nightly.zip",
        "size": 55748139,
        "sha256": "b09e0f1e5f3457e5d657f3cbf15531fff0cdd5f6ed923142ad671be1cefd9f4d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-macos-x86_64-nightly.zip",
        "size": 58000031,
        "sha256": "72603ce6093fa6d4118d0cb8e04970e927f7061f5953158035537cabc6d24bc1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261219.50460372865.1.g7a7c4017addd-windows-x86_64-nightly.zip",
        "size": 57323852,
        "sha256": "b5c906f95063bf74657bf8887115d52710775c0e20ebb599d3edf82c39033acd"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "a39d3e22260edebf71f00bf49e193fde24f2957c64299f343c27035bb37e9029"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "4f1642e0ee8ede2076d06d305ef862e48aa720d66b339c0e418c6860d000f730"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1",
    "version": "0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1",
    "publishedAt": "2026-12-20T10:01:29Z",
    "reconciledAt": "2026-12-21T05:14:05.891Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17349,
        "sha256": "d89b1bb0c9f4ebe7b5a8c9678dc56942cde24c9036acf3f5257ef401b32ac2ad"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "51a058af1a15f912a4217bce8d44023e81112418e074ae062b365c84152a0f1a"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-aarch64.pkg",
        "size": 70519928,
        "sha256": "b4ae7a96ad94c16f696dbe36f92b77b41825e9d0b24076fb022a7e61593d1b95"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "97aba36f1db56dfe9fba18e0356c68d1073b629e6a42f52fa17a1da1f93c92da"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-aarch64.tar.gz",
        "size": 96207595,
        "sha256": "2e7fa5b5f00bebecf07cf34ca21c31c3a3782b62fe6c92bcacc7d928efe9ca80"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c0aa38521e388bde364a2f2937eba7269fd61fea05b876cd5618566a28f3324d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-x86_64.pkg",
        "size": 72653925,
        "sha256": "abc9254986c01f28b7abaa26cbbe0d34a7bff803937bb11294dd46a1812abd3b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "87e95d485d16eb50b1639e7563edad81a77180ff9d13e93f366d9ae80ffdb8f6"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-x86_64.tar.gz",
        "size": 99157074,
        "sha256": "ef53718cb23a06d09cc8e55800ccacd1ec866ca1168b912a63382c05de5d7959"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "70262ede8d816e08ce638937568ae1e8acfb4dbe65f28eecfa0bbdefac97a517"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.AppImage",
        "size": 139102728,
        "sha256": "bf31713707afe2574847e2f4f4fa01d378ef49bd4f5ce3f0db0fbe98ce4fcb0c"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f59f18718c759fb5fbfbade15ff02d301e3d871355e0f6373bc923cbe5ff7ce8"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.AppImage.zsync",
        "size": 238071,
        "sha256": "6179a9dc1ebbe54d2f9de5c96952f3eaf1ee39131736177ee05bdc81d21557f7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "214274601f07b49ef0394233cf58d8c40f66f0884b85654860b1049ba1d1107b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.deb",
        "size": 153176270,
        "sha256": "318d0d1e614eb1cacb74f1b0e497b957ce9326c0a7436ee163dec7140a8ea682"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f915ca46d31ad5da7a32b5b38c8bd74fa11ef6cbb4e35b27130f802a60309002"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.flatpak",
        "size": 98743848,
        "sha256": "b768ed3a2106e7159dda9e57069590a118c397281adfd7778d127db5a5289407"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "248404be993a6fda2ce8568b33c766d276622ae078c16a44fbbb45b292cd7785"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "28eb61f4280c5a2959bed536917a754b7eba12808cb775c83ea4e2ad02ba9a8f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "1de7b7e450557fdbedfce8b1aade7b75b3ed52f10f00e763766fdaa2c8563dd7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.pkg.tar.zst",
        "size": 110961206,
        "sha256": "dc47f330fe1c88bf307d0c49ddcd53025a15ffae3edf5fc4ec835d8de67d9417"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "84fa5edc499060459901e926c741f38ecfc3302ad26820942f6440a477450f4b"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.rpm",
        "size": 151858356,
        "sha256": "5159c58ea4abb8c5f62aa6c438c651d71e43e174be1adc4e7ac73743b96ef2a7"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0048026629c3cc55f3ecf1a8c7d6b28c6e4bad4c6c833e844d44eff958f3c064"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64-nightly.tar.gz",
        "size": 96848188,
        "sha256": "310e46d46060456b037df35df2b172ba6633d6be6da9d926555559354ba65df5"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "82235fa362543be14f04170f7471e307d9f94bf028a3ba82c378e1a77d5a5519"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.AppImage",
        "size": 145684984,
        "sha256": "aa72241fb51b1b5837fe96160f883b2b9cb024be4ff5845b093b6766ed868271"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "455761985fa4c81a858e1d8acd3b1f3046c596c6921c1931d5b4002c9fda1cc1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.AppImage.zsync",
        "size": 249318,
        "sha256": "5e5670f51b632aebeafef93cf015bd400faa5e95bb036df8edb3b9f2e025f1a1"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "418eaf362f0cdb4c7567098ff4d4d22d183cbd6901501b7ddf227c6e05664716"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.deb",
        "size": 158458820,
        "sha256": "c518ec985ad750cdefc4f2eb005952e7cbd465d51c6d2e6188ff5d32732dd56f"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "df3d56345d9b70b5f79f7c896ac1fb10b65f29521ac69355c4850acf94e33626"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.flatpak",
        "size": 106749080,
        "sha256": "ed5b7c6937e271674c1ac0266165c6ec75d3ee7bec774279df98e2dda38c2857"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f00e99bb548f6d68816421030e11b3b27c1358d23be96163cda8e95ea8a7d900"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f540219d08cac90474191dd8330f91595f40bfc751b6845c4da5ddc5c960ab02"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "5536d0183064a390375a68643210eb8ddc3ce6c79c423a490de343778fc71147"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.pkg.tar.zst",
        "size": 115888420,
        "sha256": "262b75a98c9638bad516174e787f9767d43533f5ba05aa4e4c6713d8353b5230"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "574984524db6d971ff018ae5cd53998770d7535b502c6fa97b22b09c68157d61"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.rpm",
        "size": 157455496,
        "sha256": "be77cea4e560df7965f07d36de53aca2b618e2445c66314a90f1b6c19ad23919"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6fcfc12d412980c164898ec54eb0e75e484e18bb41bf50517f4f488bb864778d"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-macos-aarch64-nightly.zip",
        "size": 88501260,
        "sha256": "0f189c446b05f257d1ad80533352c815f72bde58d874daf66f01229ecd1509bc"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-macos-x86_64-nightly.zip",
        "size": 93743001,
        "sha256": "504b89acadffb83921a7e9901e9eb495423941fc8317e789b3cf79b535ef0951"
      },
      {
        "name": "stencilcraft-0.1.0-nightly.20261220.50602638316.1.g9c5d31fc68d1-windows-x86_64-nightly.zip",
        "size": 89618494,
        "sha256": "f345f319f8109eda6cf45015c0f28b54069449e9621e2ee82e68bcf71a749753"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261219.50453940577.1.g05aad58a8444",
    "version": "0.1.1-nightly.20261219.50453940577.1.g05aad58a8444",
    "publishedAt": "2026-12-19T07:03:29Z",
    "reconciledAt": "2026-12-21T05:14:06.345Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-aarch64.pkg",
        "size": 29391384,
        "sha256": "bd8ce84226bff678ba1310085b5bcaeace1e81d09ad3342d31dd4e9f0fb8b9b9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a2d60e953e4c086a5da5fb3a0d2fca326377ec6c8c7f337377301ab9deccfcb9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-aarch64.tar.gz",
        "size": 36255196,
        "sha256": "5d55442de6ecdfb9853d48b4966b1b1573fda02b70b197486f4303a3e677f64d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bc90fd35564b88834f7d507474ac80c3efded37a93cf4d9eee8faff253955196"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-x86_64.pkg",
        "size": 29899853,
        "sha256": "ca41ae778ba19514fffa686f6489284513f6938d304f5e240305f42fc50dca66"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "db9252d84bde14620e673f257306e9f7f27e6da2f47ca23f4a9b288094c2ea0b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-x86_64.tar.gz",
        "size": 36908099,
        "sha256": "7d2a2c0b9824427ee9a37cdd1e973b22d0071b9cfd072e6d97c22a5a510f1729"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "424c21ee254c133049746dd6a3b8206e99d410976b34a976c6cb8a6d0ff2e085"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.AppImage",
        "size": 36215304,
        "sha256": "6a918b63f649c7fba833dc743a5c9c5719359556dfb1d14eaad9e74803f08603"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "558cd785f622de0d9cdbf5eb44154b162ac85d62c1882fb35058e50fbc1246f2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.AppImage.zsync",
        "size": 124125,
        "sha256": "7e056766cdf3bfeada62ce5d8cb76e6899e0c97daa750cb900a1264fffb076df"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "09e6b8c72d6dc53e1578032aecc2dc37add65a664da8deabe4235156c9c64d3f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.deb",
        "size": 38480106,
        "sha256": "d49f9f880ec870c56f6388583a65ee8a54c6152cf46b68180be32412bfef04d1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c70eeb9bda9629288478869f61ff73f9ef9c61678c23f5641ae5f97a5ab1fe1f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.flatpak",
        "size": 27433144,
        "sha256": "eb81779441d72f5f3ccdeabb2bd79fb7069b683d5d346aa332dc8ee2a7276f05"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "17672fc38c4888948a632205b4d4653b8455e8dcd66c2b021ce675a58fc7561c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "0367cbd909db73e60c412f5b6e524fb20225e539bcd75db77235414dcda9703a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "83912eae0d36f7b60e1face0bed08835ec51ceface4afd3d23cf9998ef6575b0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.pkg.tar.zst",
        "size": 30693832,
        "sha256": "0f42b799f99adfe0619fd6e3f744727c5cf6fe2af11896ceea47452b4759c654"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "da19329a7cdb5c7c113af8c1abf38b1a2d9eb5106c6ff3bcfc856293eb4f37da"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.rpm",
        "size": 38165855,
        "sha256": "9391ca681f1dfc9bda6ac707936397a89dcfe6ef77edc2d443f4626c88d2ded0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bb0a6a9fdcd7d1157a0d4d41957946523525908572148b83e72a68eed93d0863"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64-nightly.tar.gz",
        "size": 35284355,
        "sha256": "67290e726761daaa340b6b995d67faa0c177bc54b8e5f4b72aa11770b780d8fe"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5d416f35d9f57a08af75963bc709f95047115f438a81e9bbe065b78d36f8bb89"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.AppImage",
        "size": 37550584,
        "sha256": "4dd68843ce7ae7965fc904567d88ec91218f43622a209f33b66a5d5184dca207"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7099bdfeabc84de58d26c71157e697c1bcd3b83c5633170ab24e8053d42d0bf3"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.AppImage.zsync",
        "size": 128687,
        "sha256": "19c534585641405b294e467c6bd6fdb27270b0800f2bb34c111598eaf1712b1f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bb8ac2d94950da0928bba197af19d9b06bb1213d93fa76e4860e345567bedd83"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.deb",
        "size": 39573412,
        "sha256": "a7aaeeb7e702bbc0ef0618826857573a2195ddfa8bf65df1835ef1d719cf2887"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8e6b9b59f0916643b8321d714b5dbe87c87edb427b5ef39b1ad119fd311fdeb6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.flatpak",
        "size": 29183680,
        "sha256": "4ff87ea86c0b77535d8a38e7cd2fc235a1a157b40bba0ea9eb2b52983e94847a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "15d4a1bff9bb60b957bc1f5361893f125a0fa21a2cfd75f787d8a599863a54ef"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "98ee2c1cda4dde85e0f477ab1c84376b9069309f502cc4eec6a15e8b1a538012"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "7f745ef5dc45ae02a4d68bce4da1693eaea39b6b0b006c304d4567582256fbf1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.pkg.tar.zst",
        "size": 29350766,
        "sha256": "0107d3c3f66885702c5b8ef6b7ede187e44ad3168c00bcba3075e4949d537810"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1f72d87367f3d39e375d3ecaed2137f88c6eb0809e0eee144acc148321d834dd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.rpm",
        "size": 39326043,
        "sha256": "9e04c8220b72c0b0635c5edf6e8c447724bb3e67157ca7e0c64aca70a283e28c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "76a8f99a5a4a7f9230b3b2acec15abfbc4e8a4c9f8f06d975abd5b0b47488c80"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-macos-aarch64-nightly.zip",
        "size": 32567581,
        "sha256": "ea842b81378261b222225cdbd14f0e3c0bfdabf3f2f0421f641ab0b68a8949f4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-macos-x86_64-nightly.zip",
        "size": 33727782,
        "sha256": "72279cc4560c3503ae4a856dd5fef9aba95488cecd3fe9b6c3e6b5908115c373"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261219.50453940577.1.g05aad58a8444-windows-x86_64-nightly.zip",
        "size": 32669200,
        "sha256": "95ae9c0c6781e7bdd730b0d22837f683ebf8a60d4958d33d2d5cde8a8c5a139b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "43b3277ae2f32e41861bb0517ea9df72b1f0415464a4de3fc2aaefe9602947a8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "c39dfb45552686c62200e44e7ae8c18a882172e0d97911f477bcdce76573ae48"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.68.0", version: "0.68.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.68.0-nightly.20261220.227.1", version: "0.68.0-nightly.20261220.227.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.18.0", version: "0.18.0" } },
};
