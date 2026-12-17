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
  texturecraft: craftRelease("0.7.3"),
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
  filmcraft: { tag: "v0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68", version: "0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", version: "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", version: "0.23.2-nightly.20261214.49241633321.1.gcf6d7a863c60", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.26.0-nightly.20261217.49955712304.1.g4f9764be527c", version: "0.26.0-nightly.20261217.49955712304.1.g4f9764be527c", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff", version: "0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff", flatpak: true, appImage: true },
  designcraft: { tag: "v0.22.0-nightly.20261217.49952282902.1.g76128787e839", version: "0.22.0-nightly.20261217.49952282902.1.g76128787e839", flatpak: true, appImage: true },
  figcraft: { tag: "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", version: "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.3-nightly.20261217.49988995357.1.g73573603560d", version: "0.7.3-nightly.20261217.49988995357.1.g73573603560d", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", version: "0.5.0-nightly.20261213.49067619405.1.g98c6be8ff8aa", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f", version: "0.21.0-nightly.20261217.49997004886.1.g0d2bc699200f", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674", version: "0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0", version: "0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25", version: "0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-17T14:11:33.357Z",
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
    "reconciledAt": "2026-12-17T14:11:34.872Z",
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
    "tag": "v0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68",
    "version": "0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68",
    "publishedAt": "2026-12-17T04:49:18Z",
    "reconciledAt": "2026-12-17T14:11:36.412Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-aarch64.pkg",
        "size": 81740156,
        "sha256": "142030454425caa3a7c1279db4353f605b66b40d4203688f3c15439a96b03978"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "295d8a3ecdd5023e8a6456ff9d006a6bd462700c7f9edc8b7fc32b86986695e9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-aarch64.tar.gz",
        "size": 112723774,
        "sha256": "d380bb3890c1797b5f6d56b516ca9a0041e67c222ef54123d242219bbbf4b9c5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c2e6fab8c32b56d0e15834aa8bfe09762c1c355204b476e1bb1c0ac8cdc6b874"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-x86_64.pkg",
        "size": 83948272,
        "sha256": "bb39bbcc3d8d09ff96602b63e8d7466e57fca65094f121f9a6cedb6425cd9636"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7393133a81f2d58f40794b2b58aa1bc05787b93f818ba9314a107e70bb66eb3c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-x86_64.tar.gz",
        "size": 115856478,
        "sha256": "f9e675875b1df431ddfdedcba3e9d7d60bd06b0ba9cb915379d3448ca1109265"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9a77c9d92a10c7ee249610c310c13f94b40955d685287fa3404fef9db41a35da"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.AppImage",
        "size": 146893320,
        "sha256": "a5573694892a49220a8528a629394a524c0348ced30fe817bcec4bed28ba352a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "07edd696fd71c62e037f4e1e18eda9507c4e5571f7db36a11e56f1ac230eb3ec"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.AppImage.zsync",
        "size": 251381,
        "sha256": "bbc5e827077169e8f438501370d2d49295b21e472c8e7c5e6ad67c233959cf7b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "971ec3f9732a27abd94f2cd7fbfaee08e95cc1cfbb181b22ab2dd0d748ef1a8e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.deb",
        "size": 161569842,
        "sha256": "40eb95001c59330551e3c86d159a3aa8c2ca3f83251ca6a6df1fa3549123c165"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7e4b415f2fc9b68ace77fe2ceeddea564138e9f384e0dc5cabc6ea9a5e320381"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.flatpak",
        "size": 104331760,
        "sha256": "275abd9b940cbca10a8068cbfa454512dcf921dc49cd3e2a7981a28eb82ad54a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2a32e30e515e7db7ab75c81d2e998bafcb5cdec19ac6ca599f068ee2b2e5ac10"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "74e4adb3793a33de56aff4e32d5483b07f61478913292fcf1dfa924a8926b696"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "e9bae33382a3a15dd381f9a0e157d5f400672ef170517cfedffa9b8048f22331"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.pkg.tar.zst",
        "size": 117816613,
        "sha256": "b48b499729fde39b59fadabff33cde7b131a30aa910bbe8d2c1b4ceb9b37930f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8414ba416f4a4278ad0d532eaf78e650ecb9af566fc9625b377f9931f7ef60b3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.rpm",
        "size": 160129510,
        "sha256": "2d823f9c1d9480908551627b12b1edd50d5ffec027f1f10e5362e403c130e24d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bb7c81b80e5cb0fe4ae55d5049097f085a60ff396bc21c9e34b81a8043e38443"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64-nightly.tar.gz",
        "size": 108579732,
        "sha256": "d8a5db34477d09b2bf1bc483eec0f5b1744ecf67f7fa625ed3a8112a1fb5c470"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b09afd24870dd64a6ebb37a24b477ff5582f2f7ff0df96465fdfdd753ade1d17"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.AppImage",
        "size": 152689144,
        "sha256": "55dc398d8a4b71cadeb978eb9a3e1e389e71c7741fd6c23ab8ea8bcbffa644cd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c1736c70535a60c3549c619e5f2171e0633555096c46580500f855eb9072d8de"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.AppImage.zsync",
        "size": 261284,
        "sha256": "c9b0342cc5f5e744f8b47321393e74e36468fb2669210c52e8d1fd15b1d0a65c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "131795dca003ca817c019aacfa986911468c692924616adaf2ecf25dbb16a817"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.deb",
        "size": 166284420,
        "sha256": "f4a5ea41b4a00629ac4b0c31fa1057aba92f12e3e0b2253279887ef96024e482"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "defef61f5bdc67de33a36efded719100b16146e46cbca04643aacc54b3c02f6a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.flatpak",
        "size": 111727560,
        "sha256": "84a5effa8136efb3559b3a9c07f4648bb15a0cf2b567ba2168a09ba365953c8f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3640538bd71d79d95782b3c7e9186d769c9096caa1b27762cb17d3165fc6923d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "66bb9991de97356763ef83b7e18b78426ce004698eacb3f9f22de6b18684d3bc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "f66ffe4b35e3eec2a059646bd14213832f9b799b1e874cc86a80400b00c681ca"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.pkg.tar.zst",
        "size": 121617441,
        "sha256": "03ebb85c19ec07ce119da0ff07df49851341e2241985edc87ea49a970b8b20f2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "989470aca58b782ac60aca133af3a79d7f871efc867976e717260ec57ec80649"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.rpm",
        "size": 165190307,
        "sha256": "432658c3c75b38cca86df00fbf220f4bacd1b9c14364fdbeddf0958258c1be47"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3c59235e66504523ae649621b4ca4370ce4161d4a7473f3f6b8d5ded19fe737c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-macos-aarch64-nightly.zip",
        "size": 99104805,
        "sha256": "ec7a6b616d53357d1011060b9d36ca768083cf3db3626a9d1077ceec4dffed24"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261217.49964665365.1.g7e11b76f2d68-windows-x86_64-nightly.zip",
        "size": 103311373,
        "sha256": "af01def81516a1ab45e6d058db9ad435eebab505feedd828c3c0e26697d475eb"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16489,
        "sha256": "81e8b45ff9b00a5528222e489225952c08a47acfaddbefd9e1e86426cb8b597e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "91eb231cfe866f2360114646d43a903ce75e56b04bb2bc70243fb46d84a2f3e3"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "version": "0.23.0-nightly.20261217.49973865393.1.g2a3e7b9714f3",
    "publishedAt": "2026-12-17T05:53:35Z",
    "reconciledAt": "2026-12-17T14:11:37.639Z",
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
    "reconciledAt": "2026-12-17T14:11:39.073Z",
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
    "tag": "v0.26.0-nightly.20261217.49955712304.1.g4f9764be527c",
    "version": "0.26.0-nightly.20261217.49955712304.1.g4f9764be527c",
    "publishedAt": "2026-12-17T04:14:43Z",
    "reconciledAt": "2026-12-17T14:11:40.875Z",
    "assets": [
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-aarch64.pkg",
        "size": 44841573,
        "sha256": "ad059e107eed2ca231ecaa7597164f2b9a8f67ae4d4c0f477cfb25f5519dee9f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "4a9fc00b684c2bda4fec8658560f9f23025f4734a2970f6137bb0da868930a9b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-aarch64.tar.gz",
        "size": 63407626,
        "sha256": "a9393f7c180f426add7f2622908af35c310a9841ad20334d3a87f7e7d04eda2b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "daecc0d8d1c8c1932c39600c50749e3c74cc2ee10a2aadbc79b4edff4788dd46"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-x86_64.pkg",
        "size": 46734689,
        "sha256": "ea7d47023550c206373daccc8f415ec01338c3d0246256d100e29181837c4ab6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b01fde0170e6f64f54e2c3c3744aa4df14b98f7b8a41c0b0683c06c667290b66"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-x86_64.tar.gz",
        "size": 66052398,
        "sha256": "d1f4ecfecec68c0b5b7224c7327f3e4a2a34759945e40e1b287582309f052ed4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "139e5340eb79a9db354880ff5eba35a0955007b7693dfcc9d9d07e995e9a92ec"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.AppImage",
        "size": 93239816,
        "sha256": "d940cbede1ae8cbc2e759588331b85b26636388d5aa5628156f31f8d702a9656"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5f21d9e15c905b7f225811cfe69bf3c5589322aefb1549831094f8f6a5cd270d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.AppImage.zsync",
        "size": 319039,
        "sha256": "824d5a8c49e7c94d751c0aead54355736ae20c7baf7984a86f528d033f8b41e5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "91e69eb6445405305fad934c4c603dbf183ef8183c6cee5bf74e012b6e273bba"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.deb",
        "size": 106242124,
        "sha256": "4105c3d18c36ac6f032786d0c137edde87fe37893865c2bc55690eaf9a6d5c46"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "42e41e90541bc0fde95ec0fa19053b8dd0499ede7503465194e92b7d170bc555"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.flatpak",
        "size": 60886096,
        "sha256": "01d989317a40eb8d87c19b4d171ba3efb5d2b8b1a2bca18ed153cdca92ab5c7b"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6ec81ddf372229706a909e8f7fb9ecdb49b17bcc0495ced384f9c3c3c8bb416f"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f16f2650fc9ce4742062d6dec805d74b63d85c67c8375cdf4814ed2a217020a1"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.oci.sig",
        "size": 390,
        "sha256": "8dcb778719f8e93487f84fc76e3fe04d76a8d8f20a06189daf2a222399a8841d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.pkg.tar.zst",
        "size": 70999815,
        "sha256": "a966eee6c91dc66b3af49aac103bcd901f1053f6158aee8edbcbcbc36398c567"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "40cba44afbd6f3e21dae10784ce0affae2f2588d18a02e3d4e4f900787430dd3"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.rpm",
        "size": 105097341,
        "sha256": "bac8bc8cf46a989862accb0f27620edfd7e5c832dc7a05cd5907025552029a7d"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f4b495fa34857d15b6b1e213d88e2465be47dfe26eb39fb86599f20c215fb83c"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64-nightly.tar.gz",
        "size": 59275832,
        "sha256": "3f48769854ff83d10b5242e3ab7260663030c1bbad7d1c3f449302937e9c75e5"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "5fa79568c574baaa4ed4b0976b78b811fc85f6f620d51d0d25fa3cd23d5388df"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.AppImage",
        "size": 99994104,
        "sha256": "e3fab795ef03fdc3f835568a16524a7cfb0ad58945ad866af6ef20d896f763e9"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fff9490cf038b4eca68ec129e884c997e14d4c945416437c7d813cd739d3c7ef"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.AppImage.zsync",
        "size": 342123,
        "sha256": "e80af0b4d6e63296260b6169ee63c727640bd4eb01d14ae5aaf3530842507a63"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "988f84924ed202078f7da3e698957fc66b13c136d4459d2a324c1e0dd40a85c6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.deb",
        "size": 111328384,
        "sha256": "357429909cf759c817bb5617ac3a95f74940c14aa2889aeb2a9bc90a095f6bae"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f72d7f04637c7315100aa2a5ebe1b8b903f11346186c0d5d285c5e1c1109af14"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.flatpak",
        "size": 69393808,
        "sha256": "0002151a34ae6a44332574327acc9c1ba427068ef5774c64b60907b1c3b3e012"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c6d343b7dc994b3fd75241b3293ef39aeac3e9378fcb7392baa9e9241ebea02e"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "fc35105550c5109eb18c918b68436fe9efe9133bc7f919e8a6fd812402e81010"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "2d3c5744407dc0bb50a6417b02596d162540a6f3911b62bc76ad9f9c0923cc18"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.pkg.tar.zst",
        "size": 75516558,
        "sha256": "4534e6a29688f94f01e8c40fe945221d57ecdd5f3680d589f8996136172b2af0"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "24ca825dc6b9842fa361d14f5034e3d95ee6396e0e7da41401be8ebffbbc1fa7"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.rpm",
        "size": 110543561,
        "sha256": "07d9ade442670cc12ecaab74f2a781425e81e95fe8328100ba0d1edb8b78aeb4"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "53904939293e9935e63a36c5fd731da4578b3248cdce4211ba504e8dd68eeb27"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-macos-aarch64-nightly.zip",
        "size": 51798324,
        "sha256": "aa82496dfd5c6573c1c9d280edcbf1812683d74c4ddfb514d5da55fe0a9500d6"
      },
      {
        "name": "effectcraft-0.26.0-nightly.20261217.49955712304.1.g4f9764be527c-windows-x86_64-nightly.zip",
        "size": 55200300,
        "sha256": "22d6db18fecdb2c67b9da1d2ba715adbb6e0c4c31917cd17915387547f50cae0"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16709,
        "sha256": "b9d3498b74c9eb3040e0948e0593d65487b0061a220f4b047adef7b90dbc5f3a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "1389182637c772dfc2372d9b387ede73a250efac4fc483bded7c1ba72f8c7bb7"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff",
    "version": "0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff",
    "publishedAt": "2026-12-17T01:16:48Z",
    "reconciledAt": "2026-12-17T14:11:41.527Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-aarch64.pkg",
        "size": 21137203,
        "sha256": "a2a54568b2e84e9d897d099dff1f1ae5f4c6fe6d645fcab9c300edf016b53af1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "172ce3c9254742d86b140a43375c27c877389877ee85e2604d1e8fa04474605c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-aarch64.tar.gz",
        "size": 28489897,
        "sha256": "1601de7ec0ffe2d447bac59ed0fd81d0e5852c62b6ad34c374dd0d15f8c85b8d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8e20e0f735c0e993ff020efd9e4aa272ebf6217b932d7ddfdcbe26055e18d894"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-x86_64.pkg",
        "size": 21985898,
        "sha256": "046337b36c8102c9a690d0c159e955f29e68fe5881570ed1ac1466df3655df06"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "c0af2abea5cc0da21744772b65614b254f1997b8c4397b13e47f7bfeec1f7d49"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-x86_64.tar.gz",
        "size": 29594105,
        "sha256": "df6ac7f7c44f4fffa1e2b8ef4642781fdafb57ba8c7a7c9e5524af29cc316a95"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "a27f90e20b2589d5cd2c4944c7fac0ced46f85c367fc8d9feb026bdaed678a7c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.AppImage",
        "size": 34568712,
        "sha256": "48f0c05936678f914968eacbee6f7ec10ccd6c13258541c4227d641e6b2cba12"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "28f616bf1f2ddbb9fbe037d3ff53e68a756af5d8977bb5e94c5e1658ad1b4a79"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.AppImage.zsync",
        "size": 118495,
        "sha256": "45b59afb205f1d8725ab61cca61bc2fb401992a64fd65a45af76fcf606a57c0e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4a584dd55d3584f4da4d2a4eedbf48bd91ce6ab12115bc473aeeaf4f591156a8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.deb",
        "size": 38174662,
        "sha256": "cb92b33ce31fe30e00f937236ce37d753f8bd99b386405a4a7a0af0814c3c337"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a211fdae4faae497611c6db79b85fbf96df852662c298b73ef57b0cf6599e88a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.flatpak",
        "size": 24815904,
        "sha256": "e01de3df59f6b65b7bf1da1dda655890e50edca0113ff435838422de51355c9a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "032abe06db3f294424469a5f7503476d82d987168fd8e01ce82adc6274db0ad9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "28a9b2ca8f22b17f6dc6fc85e0d7e56da597ea27905c749c4c53b4b7ac0173ea"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.oci.sig",
        "size": 378,
        "sha256": "b848228e05e493de1a427e8171c5c91d3bfd3e55f86e7df75110c5f2bb181cab"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.pkg.tar.zst",
        "size": 25684952,
        "sha256": "658a5600ab89c6d7c03420b7686d7b3f4924df22e4e7b93835434b452b47040d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "de1d9ba31eebdf70f2d9427ebcc1dc1b0c8f0cbf6dfd9fe0bd411d288c43fb79"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.rpm",
        "size": 37759900,
        "sha256": "c56ab58f77de718bf62f32e0b8814114424073360ba36dc1abc4607ffd44c0c9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e5f01dae7350d2396b181fc26817256f55a13663d13fb7cc92c69da713dabd93"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64-nightly.tar.gz",
        "size": 25488851,
        "sha256": "34ee6690d8adf52a00d89d9af957b4cb4bae040eac055e266aae3f3d8096121e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "56f1cf9091786d65b06e51bb062e6d2f9dfd4fd769ed08bf51929ffd7bc32167"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.AppImage",
        "size": 36821496,
        "sha256": "a895e8db684ffd08f15e5b875a64d830db573857caed5faf758c038f6b58f3b8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8391e047b68c91662b54ff8164ab851e5d8587fe77f2257b4ef08236515dea63"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.AppImage.zsync",
        "size": 126193,
        "sha256": "4c5bf7b48f6ec663e09285c8cd4a91d2bd704fe33ba3fca49381a646c3cf09fd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "5bf30728ba47d13037f9018e8b48925d5870864c48d21cfb79cca48259787111"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.deb",
        "size": 39773908,
        "sha256": "1f01b568206c3b677d9cdfe34fc2e25cf07fc16af459a101ad4882ded4d03d10"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "22fc939211ee50ee7f24d1e18df8da48b1359cb7c072cbf9128b0168a605fe80"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.flatpak",
        "size": 27801312,
        "sha256": "73c0d42c469c285243882f4629652b39aac16140280a31b299e792e10d0f8dcb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "f16a0acc8e197070b32396f0c5a3a7ea39911c759123eed79f730877ae99f545"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "dd1eb7dd20c5ddb4d46685a5c34bb9b6fa4a54447baf24fe7a2afb53ea7e28da"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "4bc38dfe24734d360d11183c470196928805118762935475d0aad07f7b0bd7f3"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.pkg.tar.zst",
        "size": 29564265,
        "sha256": "398124b38868ff055d99d0b781cd25e5e360292a40a7a31a41df379e9da6db62"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0e4f3c253bb8ec5cac8a8f24aa03dd098d07b5e710f041cd20f828d27a226cbb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.rpm",
        "size": 39493503,
        "sha256": "89a3650612c8d6b95a8e3dadcce2cc63d26371e426866ceceeacf22dd2586e2d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "eb4d23ce2766eda5b4a81147543ad13614c2694d792c44f64cc9a82deff9c1c8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-macos-aarch64-nightly.zip",
        "size": 23425340,
        "sha256": "585669d855ae698a9062fc09b7b54903c0339b70868cbcbc1015aa1b149c495c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261217.49939700087.1.g1f25f54f58ff-windows-x86_64-nightly.zip",
        "size": 24765930,
        "sha256": "cb11c1b0e1de9d68dbdaf363e75a410fee8b177a6e6e983d5f4d770bd2cf1d21"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16263,
        "sha256": "ec80a734b5c6d308e616e1ecce11e4ee4eefdb88d54fec4cffcc728cd81ada0b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6143,
        "sha256": "0de972188233a15afb2c0ad6fb557cbe506379b63a397c06a11a2ecdaef5b3f7"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.22.0-nightly.20261217.49952282902.1.g76128787e839",
    "version": "0.22.0-nightly.20261217.49952282902.1.g76128787e839",
    "publishedAt": "2026-12-17T03:03:57Z",
    "reconciledAt": "2026-12-17T14:11:43.068Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-aarch64.pkg",
        "size": 77654001,
        "sha256": "d305c3800e50c92380e9a7405900a0818d42800bd54973f32da6f70c4a7a7733"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "fc679764bf8797af1baa9faa90f0194a98e13de0884d49ac93ee41b0837f71da"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-aarch64.tar.gz",
        "size": 109932305,
        "sha256": "089731f2de3df43e2a1a93e64f228445b063d488b5b41a10120b20ffbe555f5a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "120890ba4e24eea42799b81b5353c7f13d89eebcb8e7a456143cf2d3e855439f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-x86_64.pkg",
        "size": 79596258,
        "sha256": "f1684bf8f991704061d2615fccbca9edacebbd4846f0f995ecba46f0bc1dcb2f"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7897ec25ae9771a7f007cc8b238acfcd268b3545dd3cc195e8dc6ad866a1f8a9"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-x86_64.tar.gz",
        "size": 112635861,
        "sha256": "cb465face2e2bf7264703e9bece7da55748c4e5b5533b4e9e1fd5368708fd31e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "d5e2ca3b06b57041788ca298fb346a2ddec314b6b0f5076d42955855e22f0208"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.AppImage",
        "size": 160844296,
        "sha256": "c3c107700cbb9b3c70748f60aa5a3d394a0e347f2e0ecae2d73da5c04cf28c02"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "abe0865203a36372cb75adcea53291bd72b1f765d562d2a88efda4b456bdeabc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.AppImage.zsync",
        "size": 275227,
        "sha256": "a9279f1acca126eabfba309cf59eed950be3570091b8f8f2795d508368442a79"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "86ee4829991a11ce84efd3a7b0af02d0cc6ef0373ba417ec0fd7d978054a91a0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.deb",
        "size": 176903336,
        "sha256": "1d3a5d5e2aed5d616c53fbf2ff4032bc1ee4e56d4863370f8bf5b6e49b63a7e8"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3e0e2e30011101793294d71cca1cf481620d8eb7a81caba627f1c687e29c3b42"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.flatpak",
        "size": 107611208,
        "sha256": "f26e8abac748605237b5dee77fbbd9dc0de90c08042f342fe567715f3f1ec586"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "3ab016d5d9a49973d65652bda1669949897cb317f97e2f11dcf43ccfff6b79c1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1734397875b8d50a03dcf6764b9dc78a82a0d43fd29a77fe48c6e716247808ab"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "f245b03e089c00df83d6433f24d1af2e2fc3d84c3b7a1eb04a5b47bafda590e0"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.pkg.tar.zst",
        "size": 119869471,
        "sha256": "8ad047a029533962b99346981d8d04bf294dd514aa8c19cd43eeab281a846c3e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0b5593ae5bd1ea84aaa0d596f612e0c08905c33d6651e781cab59648ba71d4bb"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.rpm",
        "size": 175541759,
        "sha256": "805effe7f4ed92f5e6d800659dc5236ca58a5060ce395aec0f89d8426007ecde"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f4388f9aa8f72e6bb1856d2925604fb45061f2a001c581c959401e6f69a40511"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64-nightly.tar.gz",
        "size": 112239613,
        "sha256": "936e8206348c2b5870b5eee6b33414ceb604258bd09e53885dbdff2bc9b4052d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2918dcf455bfb3c23b168b014bfe4a4da1a29e9644ffab15a8fb5f66b4a1246c"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.AppImage",
        "size": 166906360,
        "sha256": "a6d08d09978e89ce99c386198a00dcfc4c1b4fb4e609a20842ad7fc61e13375a"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "021e282258d8aa88c0f6783a3db51f35e4be2f8ab33f711fb1cbdd8331d2ec17"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.AppImage.zsync",
        "size": 285585,
        "sha256": "a92acac82a57902231727a37f4c92c7bbcc16010618a6a8eec899cd42fdec916"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4d3fc713c7e9f705eadb3533fed7836ce0166a15ee73f453ac6581e7338c2fdd"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.deb",
        "size": 181446182,
        "sha256": "f9db3cf9c18d5379a5d2434a325886742d3d7a8414084f6766075b2c34547799"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c70af270200d64906a75673c88992c78548bc459bc114d3541d466ca4de0a2cc"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.flatpak",
        "size": 114597312,
        "sha256": "366f352bb5102f411e26f9db8c85932e7d4a78bfc60fc32f21ec1d7dcca82e9d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cf036c905544755dcfa3124d1fb2b5994d31e9279dcab34b1d97d1c7e6da6dba"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "b006dfc5f6aae22c673389818c69f52d9a9897ee5340963c953c271d6de925d1"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "37243a181b16ebe9da570261c7c2c2d8f1daa7e33b7a7e4175c53878f1769c32"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.pkg.tar.zst",
        "size": 123767813,
        "sha256": "b01429d7d0ad4c5778864d02609398d3d37378f72a63a834f1e066dc937d2b3e"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f278bfd486d4128f88a784568c8b04eeb42de54f72384151534e79dfa35998ef"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.rpm",
        "size": 180320762,
        "sha256": "ac727ab5e89893cab17eb70bbb07c4374b0e0b0c7404167f17d28bdb4bc96a5d"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "1059a4f5c83b89bf679d6c4c357ed0003258e68de0100931fe93bdb2fb7cb9ad"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-macos-aarch64-nightly.zip",
        "size": 105137675,
        "sha256": "a1904b6666e7abf7bc60afe6f8c52aa2ca5e27e5ff659287de96d01e7d51bdc2"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261217.49952282902.1.g76128787e839-windows-x86_64-nightly.zip",
        "size": 103463990,
        "sha256": "a40443353b45dbb71619daf94a2afb484bec0508f27aec099cec3ef0220ecf8f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16720,
        "sha256": "4c227febcfa592fd83975c5cf6b8c3e055568659ce732fc1b3dd91f600b0391b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6303,
        "sha256": "cd6be3a46846f45099931f5c7fd63f6bcdd5b73cebf7defddcd6c142a5b25d9a"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "version": "0.20.0-nightly.20261214.49200257984.1.gd805e400d97a",
    "publishedAt": "2026-12-14T04:28:46Z",
    "reconciledAt": "2026-12-17T14:11:44.244Z",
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
    "reconciledAt": "2026-12-17T14:11:45.150Z",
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
    "reconciledAt": "2026-12-17T14:11:45.883Z",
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
    "reconciledAt": "2026-12-17T14:11:47.371Z",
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
    "tag": "v0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674",
    "version": "0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674",
    "publishedAt": "2026-12-17T06:34:27Z",
    "reconciledAt": "2026-12-17T14:11:48.647Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16590,
        "sha256": "f64b601470a7241d33d865a27afcbd8134edf097db85ada4ef91cb6c41b17342"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6263,
        "sha256": "61a9a1b18bcbe7f9867870d7f0be7ce17cd48eeb628a6aa7a066da954780d168"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-aarch64.pkg",
        "size": 25313598,
        "sha256": "1f06b00861af250b1b51937154ea8ba526ae8a046444d978e646778b49e56173"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "16ca0b8041c2c0b51f06240e698c347565a970ce8302a5a3ee700803be572ace"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-aarch64.tar.gz",
        "size": 35428794,
        "sha256": "5f13691a295056c07b5d5c3da9579359c4f139e863e96da54fcc10e63d6abb85"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f73bee4176bdf059874fb7a0d0611d82c927a6aab31a74bb9f5d2e82ed4dab1a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-x86_64.pkg",
        "size": 26217174,
        "sha256": "48152d30c69e5c2f4054df53a5bd5cd0892260fdfeaefa4710996f5da4d7aad6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "72aa139f67e8d21f62969ff9ce26d551cb6f72d2db480530122dd91f9c0b90e3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-x86_64.tar.gz",
        "size": 36687886,
        "sha256": "3d150225628ef5524b87b0a4d7e1a8ae4d5fcd5fca27a05fd748900ea6140a96"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "efe0b4edf8c21591ada617f355cea505f7e159a27f181ea623972eeec634c88e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.AppImage",
        "size": 35285512,
        "sha256": "a8c91241e723f2b6b7329262cf7a58f281dd531f6d90647c2a451f7484ffa291"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a1f299bf9649e9401deaadb7af22f1914efa282ac0b1c126b45c0d2a62eaf7dd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.AppImage.zsync",
        "size": 120951,
        "sha256": "31e4411f159d73e58aa9263757919d4c28fc8ec30e139951f36812cb42dd2584"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "319e820f591f444c6177a445889c29c93c23568fa41045471c5d9929d5b8ed4d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.deb",
        "size": 39673752,
        "sha256": "f6d346b971d934a112979f54fd4ce92018e8ee18842313766c10ede2034f4715"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "59e392f9be0838986b25ee593cdf150b02ece69100be838121552061b161b007"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.flatpak",
        "size": 23027128,
        "sha256": "fad24fad894b11b11c2d57e5548e4f9bb24c7f4261c1adbb40bff1e2f700c148"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2202c1b73be26c70f6d54380df193161f5bf6e44662ae3876dd227926b6617d1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "60e9b1b3fc418fc166bb54aeff2002b897fc9c15f4d2528615daa7b8802b7097"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "4f5f82a652687a81f42f5338b76a083665c0770340bb8a7dbf3e68e0e7cea4fa"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.pkg.tar.zst",
        "size": 25492536,
        "sha256": "bdfc2cf67bdb945be6114982cc212e6cb4ecc149dc799d475df179955e8ddb06"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fadfbc23374123239a4ee3600d611a6e7c1f5053250783ef1cc4750cb63e2660"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.rpm",
        "size": 39245309,
        "sha256": "97d133945fc539e2e0386856b639b393c7e6ad57e5e5d72b2c0c503aaf60103b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "1dfb08051b3928b57f9b082d802478ee41c10e16d4c6451c5b5c8e84e708e32d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64-nightly.tar.gz",
        "size": 36874174,
        "sha256": "a6bf6e55839acab5983992e4ee78b0c7f8c703ab86d6450c5ef0cf5dd23aafa7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8a10f64e054024dd547b447043370a6ba63aec740f6e2a06080fc1c748643ced"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.AppImage",
        "size": 37652984,
        "sha256": "f2c681b11e28b52ab1caefb0a39c4fc989c2e48ddece809b7a70f929439dbed4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fb9570850002f3d0ff4d6e2fe6bbfa66341713b5c9788e5fbddef804476086dd"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.AppImage.zsync",
        "size": 129041,
        "sha256": "8b07eb8a0f0d7ecc5e90743017befa12296d9e2e21a0feef480e6a693f1ba362"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6d35ea3d9471d9de2554a3c2ec56cd316f89a231c555d3400625491443066bd2"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.deb",
        "size": 41423052,
        "sha256": "13f2eadf85a54c98247470e41fd3e340968098f539d60418d3eedb19b18e5677"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3d40f1f8535be0288d75fc57daf718cf22d933eaf9a110e3220137909a967e34"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.flatpak",
        "size": 26082768,
        "sha256": "7e55702c2aa1fbcb1b0bec331960afbd2f0eae9e7daba8f8bead14d28264f9ee"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9ad1ae5c956484e6fe7869e9573baf5c000fb569cdd2674c7fedfbfb116e1be7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e211778467e1bc2b35b681dd48187b2c862155aa0bfa93d6352f2eed0a779570"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "71bb11d6e5ce3740ced3951daf10e8b62929e93c0a066378e6feb7ef97704155"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.pkg.tar.zst",
        "size": 26696898,
        "sha256": "bc8f6a3bc24b9519e7e1481dc00d9dc628a8840ec4f5cf4fde6670bb77538ea1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f17e803ff6e036d4a16d746e24c82dec89aff7e44c117f9a0f9cbe3fb0b9c088"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.rpm",
        "size": 41115811,
        "sha256": "29bbc11d41e8cec2a03558272a48d02fa7edcb16395d23451f247315cae052bf"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e74739ee5638bb45c701245a48b270cdf28253f0a53ba4a7f6d7dd5d73594400"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-macos-aarch64-nightly.zip",
        "size": 31029820,
        "sha256": "0fcb309260bfd721720a6ae59f2656205a8ad709402a1a4f6a87e044a90ec6d4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261217.49984515993.1.gab5ca5ded674-windows-x86_64-nightly.zip",
        "size": 30227694,
        "sha256": "2650f0a8ef4ee34fe451959c9a21d97cf2e8f1eeb78654d92b02f5bb220aac99"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0",
    "version": "0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0",
    "publishedAt": "2026-12-17T02:37:35Z",
    "reconciledAt": "2026-12-17T14:11:50.143Z",
    "assets": [
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-aarch64.pkg",
        "size": 65451981,
        "sha256": "bb2a7eed1148674c6a0efbca740d087d8478dc1894d9752bf9690428bb51d58e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f848ec1375dd6696a7d833c7a6f8d9a20fec53ba02b3513fc999e5b3b75d96aa"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-aarch64.tar.gz",
        "size": 92166546,
        "sha256": "06c43ad4b29a21118e9f9714ff6e960b3b17ac18b19f7d24942df4320cc94857"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "934c020c0ded4bd6aee7f1e806554e1a1b979aa80595286ff39bcf65a996156e"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-x86_64.pkg",
        "size": 67178886,
        "sha256": "9052617ad79380dad906005edad5407e3260a50c0a627b970e41ea74d23ceca7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f2b382ad6689d5602a585fed06f09c6cd238ad9c8e6d298a215cd4eafc44e1a3"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-x86_64.tar.gz",
        "size": 95814154,
        "sha256": "24aab48f0fc79de16f91074e1cf391498e4b4297168a5e90086b1679cf3a0012"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "cb9a173adffbb7505de8a915b4cba065c28d9dce8fd9ae276e36ff4e66e4242c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.AppImage",
        "size": 123275784,
        "sha256": "df6555e89324150989befe878ab15020503d7ac367c073d02e738948b81e93c7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "623785453c04bcb91a58fe4c4025dfba23b4194da02161d4ccec570afdb88c33"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.AppImage.zsync",
        "size": 211019,
        "sha256": "333a95e616c509d92ad7601908e2b273d2afc38c7f745576291b4741f0d4c125"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3721b3f600e5cb1f9629434f442ee862a959903c4dfbe60db0926b51fe83bfd7"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.deb",
        "size": 135421226,
        "sha256": "982c08304d7f5d45298400edd22faacff81fe0580e84e2b4328bab565777f50d"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "78efa84b0a1e1f2ce491e4eaba3a088536fe7839355289d2b688ffb44018747c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.flatpak",
        "size": 85230520,
        "sha256": "b48b1cad1bb2ed5444fff9af10bd1bd366aa558e176fd9a24d9230c238b21f11"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f0be4663b437295a5328d47bb728b61e9e21b3ad42419586cc889f0968d678cb"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c1a9122df677393418197f6b8a1ab3879ca2d8f47074785b62093ee85ccc9dca"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.oci.sig",
        "size": 379,
        "sha256": "b643f5e9d9af66789642b7e9c35feb16fc400c928cdaf2d4050f9021a481fad8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.pkg.tar.zst",
        "size": 94341273,
        "sha256": "c99c89d07abb1a6b4379c4cd09bd0cb25278642727edc1c58d318eb3ec0cf333"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6629f839e68c1efff334b449bbf97a811b9612b803763b13f3781cdb49fc9266"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.rpm",
        "size": 134629217,
        "sha256": "e9516aa6118a6d1495300f4419957888238a3a847a8bbf4afe208d028c3effa5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0638baa26440282a4bc53e72ee116d556d048ed962b61641e84a630b87b407d6"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64-nightly.tar.gz",
        "size": 95219371,
        "sha256": "5b58000a837918a7a9579d32de91d98c3c0b16e92bfff2f8b844487f6403b59a"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fb00cdb074d641cba5ad5b063a3301d20fd3bd9d83b562748c18911702a48c46"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.AppImage",
        "size": 127744504,
        "sha256": "aec4ee51ffd0556553ead237fa08e0356b794531f07c5e2bf0749e03f72d9e71"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "486af8c089fb0b54536aca01d3ead09fff58a5fa53584ff5384dae77f025e622"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.AppImage.zsync",
        "size": 218654,
        "sha256": "c6f7d09b2bc7a2a78ff1f5757422d15f9d903b67d86a3a343c1af8ecae70f9b9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "397c614a3c1e759fde6c08b56ab0feb4af95dfafef83dde128b051ddb86d9af8"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.deb",
        "size": 139854654,
        "sha256": "c38930cad9f0c020002d489933e5a27e0c3f10f8509d4cdb2abba13badd0db17"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "28d7941347088eabbd482f4485fcc496eb97600925ba16c7e664fb6cbf143bb2"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.flatpak",
        "size": 90264392,
        "sha256": "835bff780e4ae34a1939f7c96f12edda941d280d18232ef03f755a05a3c9dfaf"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "59b848b663f9f23d860507dc0ec105d9877c5aff7ac8f730a554bac10a79b4fe"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d0d528366aad9c50616519c923030d69d8163abec3f135f4896f1c443dac8b33"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "17b31612967ccf6188b858308e3f3c2a346693d7e27d5d1ad406a8334fd8fff5"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.pkg.tar.zst",
        "size": 97234026,
        "sha256": "dd6afdaf687f3ed85c9a615751beb81fbc704d4b78d74f16c6bbb1d7a7f55f4b"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f64f22fd5c5defd24db54a6a416da21f663e6abeb845f5bdc8313100e28cfe62"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.rpm",
        "size": 139210004,
        "sha256": "1e102bb67685081d330a2d1231ac31c2a52627807216d10affd62d3d444add52"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ef72adf8f89c516a3772b218b98a9275a54b92d84c9504b6fd08f0a042beae3c"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-macos-aarch64-nightly.zip",
        "size": 86344994,
        "sha256": "15c7bfe3d1c735c71aafb3fe0f06469ab3d0664f7b08bdb841657227736e19c9"
      },
      {
        "name": "deckcraft-0.20.0-nightly.20261217.49947055937.1.g92476e1c4eb0-windows-x86_64-nightly.zip",
        "size": 86168265,
        "sha256": "3c28dd33cea2393048d83c3fe4b223fba30f55844dbdcfdc1f7f6abe99fe51a6"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16481,
        "sha256": "f938f9e4f1894673401cf1f6dfdf994e9cefbdbbadcb01d3809cac284dbba5a4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6223,
        "sha256": "5f5825fb86465b014c5ee6f65e2474579eb20d6a1bb1872a958fe7e229b5277f"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25",
    "version": "0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25",
    "publishedAt": "2026-12-17T01:50:34Z",
    "reconciledAt": "2026-12-17T14:11:51.583Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-aarch64.pkg",
        "size": 43270124,
        "sha256": "5af0b746688d72911d3dc4dff05e89e09f844cc27ca13313935a876c1bf1d014"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d12717f9ba6db26869d7d6f151c326f935ab98e7c458e93e373450fe6881bab2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-aarch64.tar.gz",
        "size": 58807985,
        "sha256": "ad1ca65d628d42e64770c01cda32ae4d0528068b3914bab79a23d26c0e4ce8f0"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ec6eb75ccfabeedae0a0ea9d4e006da0361e21bf1438ec43bf0f032211347ae3"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-x86_64.pkg",
        "size": 48143561,
        "sha256": "dfe7be0c663e7f15f97feae035d3ee4f8bd302138968ea93c3b4284b333bce27"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "16e14ee7d8c453ea9e186d36fea8a59c9ea5f5628257f21cd236d448c7d6ba7b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-x86_64.tar.gz",
        "size": 65437456,
        "sha256": "10ece6af17bb50521f15b23aa7f421afa8d9789f466d61001572bea2cc10d053"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f0368965e4b510156f82d426e16f41c4159540fede76fc911f2b11151836bdd1"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.AppImage",
        "size": 87521800,
        "sha256": "d2678c41fd47029636b9d20fac89be920dc766e5d01d033d0bffe43109b99824"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "dd9175f1254db9c2baf26f39182904c13c5e9a1764ae0f33272cf630266a29ad"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.AppImage.zsync",
        "size": 299489,
        "sha256": "67284f73d46deb1cab09cba82c6fa402ef41efb3967b4a219cab9094e79e97c9"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "efeb9ce25d46038f3dca2938307590247fd8e41a5301235b64dade01a6085004"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.deb",
        "size": 96322892,
        "sha256": "33159f82f926f345cb7da4c587dc38df684c56909265538df608f4e1fff84018"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "37c8fd82931b8dbfbba9dd725ddb3f5b8cc0e7d90ed010a8293037600249929c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.flatpak",
        "size": 61882936,
        "sha256": "581648ca5d21210a094f0d43065c6fe8af0d2522bc7db0eeeca7dc084ed54fe4"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9df1592cba03c971e559b7af9ffb16ae5809cf809b38c41a130a744bb946f942"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "2c4ad5305a2f6293f1535e0440d9a8f03123dfcc29a481dab8149ee835eeef67"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "959c43e95e630479c5e587520f70e8679bca9a1e09b98084bf7b813a2c878d96"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.pkg.tar.zst",
        "size": 68951160,
        "sha256": "400d12ff5354668da305434d0f69ae53f14e27f07f8bc3de7ceccd4b68afbabc"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "084e95e6e21a4a5c1e1729427fa803d39950adaf68a32df49d4c399e5180a515"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.rpm",
        "size": 95510256,
        "sha256": "c922abc78b70b2a15ab319fc3d987235891e9558bf2a0b4ff63ce21a35034a7b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b6c926d0ebbac6121f764fa0de9536dc37cc2e96ddb4a738eb35061904ee5855"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64-nightly.tar.gz",
        "size": 65296945,
        "sha256": "51303f2ceb43a7099378ee7bbdc63cbaca354bb7264853a553e54f923104d197"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b505fc0733d070f1907e9500c19be3f9796037f2ea346fe801c6885538d67e30"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.AppImage",
        "size": 91736568,
        "sha256": "6a4e76ddf2c375fbbdfb5bbb2c45ddb4df693e57f277017f4f57b7df6a3be377"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "2511823556b91ab16560d7f3d0046ad0901870c830f7d766c6e9c66bb641ff3b"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.AppImage.zsync",
        "size": 313893,
        "sha256": "631820699183630219437c80095545e7fa901f0b209bfbdf32e2f5d4ed8f3f1e"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ebc182d751bcdea70dda305e0535e85bfd259a0a14445e190b626f2d6e82d440"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.deb",
        "size": 99593486,
        "sha256": "3bc5ff16111fbd1532bdfc98cc71100517919fbd254e379e4975d2fa3aa7e876"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d545da9dfd00577cbe876cf7266d43e90967875f8e7ac0d337d31cf7072fa790"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.flatpak",
        "size": 67160424,
        "sha256": "bd12e26fb0f1b166b4919250063bcc11088239e629792486836189c61bd44116"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4b49a9a657e2df669179163c50fff190365a16450f6cfa91bf8da985d44c3256"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "8487e19fdde0b93aaaedcbed0cd989f54dafe3e30aa7ded5a6a6817170fe75c7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "57071347e33426b66d35bf0e4f59bc6e1ec80c45d80c5307ec97cb6dad4c4e99"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.pkg.tar.zst",
        "size": 72040201,
        "sha256": "c041003b904bf8ec84f0d00b29948d333739c3ae566cd6210ad7bba35ce69a66"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6ac469b663c1e45d86f33f3df2972af7d1649accc608c17effab95542d273f97"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.rpm",
        "size": 98975153,
        "sha256": "2a89d497fef913ea9c31972efc5001cdf6f55ca4c77773fa872826ba6036f1fe"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6f9d08fbb9f8b1a5b77ac11f8c6db2c879917e95cabcd5da0bc68d4cbb4bff4c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-macos-aarch64-nightly.zip",
        "size": 58568396,
        "sha256": "c994af83138fbeb29f2e28dee6f0d3f66dc25f97b3af260a5de990372621e6f2"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261217.49943716393.1.g35b469e5bb25-windows-x86_64-nightly.zip",
        "size": 59066303,
        "sha256": "b2e6cacc4acc7b06ccb5f89c2cc3ed4dfc8b3cb9dab2a995fd0146b111093015"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16360,
        "sha256": "49ee6eaea39ad64dce5045863ace8c8d99c1d2059378d50699a649fff4c71a25"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6183,
        "sha256": "672df7552e89949b531c961670123380c77f753f798d83d4b7645761cac1a8de"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8",
    "version": "0.20.0-nightly.20261217.49968391393.1.g8011cdda74a8",
    "publishedAt": "2026-12-17T04:29:39Z",
    "reconciledAt": "2026-12-17T14:11:53.061Z",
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
    "reconciledAt": "2026-12-17T14:11:54.047Z",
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
    "reconciledAt": "2026-12-17T14:11:54.481Z",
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
    "reconciledAt": "2026-12-17T14:11:54.900Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.66.0", version: "0.66.0" }, prerelease: { tag: "v0.58.3", version: "0.58.3" }, nightly: { tag: "v0.66.0-nightly.20261216.219.1", version: "0.66.0-nightly.20261216.219.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.18.0", version: "0.18.0" } },
};
