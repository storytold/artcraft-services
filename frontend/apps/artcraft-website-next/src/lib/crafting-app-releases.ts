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
  "0.20.4",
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
  effectcraft: craftRelease("0.25.1"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.3.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.22.0"),
  figcraft: craftRelease("0.18.1"),
  texturecraft: craftRelease("0.6.1"),
  materialcraft: craftRelease("0.4.1"),
  wordcraft: craftRelease("0.19.1"),
  soundcraft: craftRelease("0.20.1"),
  deckcraft: craftRelease("0.20.0"),
  cadcraft: craftRelease("0.21.0"),
  gridcraft: craftRelease("0.19.1"),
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
> = {};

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
    "tag": "v0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a",
    "version": "0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a",
    "publishedAt": "2026-11-29T01:43:08Z",
    "reconciledAt": "2026-11-29T01:44:48.808Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 2532,
        "sha256": "77305a0f7a7735015b5ca5b900845fa9970f940bb4dea59684e4f82e81deeb3d"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a-linux-x86_64-nightly.tar.gz",
        "size": 138289208,
        "sha256": "50ea164cfe0b48a6f6419dcf1902c3bd06f1ff6587d4cf10ee700b6d1c37758e"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "47d68af3c6dd0bec5e3f46b4c570a4702f4d9a5de4434e6eaad16e32758363e4"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a-macos-aarch64-nightly.zip",
        "size": 126962428,
        "sha256": "88536b469c7c7bd3e2432d2187f48007366f4cab27afba9c29b8c731495cdd94"
      },
      {
        "name": "photocraft-0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a-windows-x86_64-nightly.zip",
        "size": 133848894,
        "sha256": "9c0748194befa657d2152b524691294e27b8de321339e941d83769a54789ea24"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 713,
        "sha256": "f022eab622139cd1d1b548c4f786cd2b9ad544f37a29563fa3754dcc70fd4c84"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7",
    "version": "0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7",
    "publishedAt": "2026-11-28T18:03:55Z",
    "reconciledAt": "2026-11-29T01:44:50.375Z",
    "assets": [
      {
        "name": "filmcraft-0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7-linux-x86_64-nightly.tar.gz",
        "size": 71148611,
        "sha256": "b8e05318afee628e09ac07928ab38f90ae2a58169ebd8fc57d1dfb19413127fb"
      },
      {
        "name": "filmcraft-0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "13f4432ee7f8b794350b514b823ec7c784797865c024a0ece9962f6d5424665b"
      },
      {
        "name": "filmcraft-0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7-macos-aarch64-nightly.zip",
        "size": 65797047,
        "sha256": "da7e33ccd7139404b96bc75f3e1fece95e71c45d09b97197a9da3f36e226bfbf"
      },
      {
        "name": "filmcraft-0.20.1-nightly.20261128.46170501336.1.gd409bd8a87f7-windows-x86_64-nightly.zip",
        "size": 67888320,
        "sha256": "99071da6e99b392fb95903d8ef2be7ed419623c8c6911925b9aad78e208ca94f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2512,
        "sha256": "f669fbf9b6f7d5353f29e3d3ab87c021a4b587b9173222fb386a6a97c723499d"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 709,
        "sha256": "8a127ca1a4ac385c17557e8448187f3ffc98897215fae4c11c9d056c9d8a6046"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.25.1-nightly.20261128.46170506392.1.g3137db1ed785",
    "version": "0.25.1-nightly.20261128.46170506392.1.g3137db1ed785",
    "publishedAt": "2026-11-28T18:24:00Z",
    "reconciledAt": "2026-11-29T01:44:52.605Z",
    "assets": [
      {
        "name": "effectcraft-0.25.1-nightly.20261128.46170506392.1.g3137db1ed785-linux-x86_64-nightly.tar.gz",
        "size": 55098326,
        "sha256": "af7c0e1a7785fdc2b8ab77f7cfa88e92cea5d72fb0a03fef163bea140bc0d5c3"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261128.46170506392.1.g3137db1ed785-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a2fc24f84e00555d011f13cf6b15ec9d8d5e77425db62e0f3646d3057e04d0f3"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261128.46170506392.1.g3137db1ed785-macos-aarch64-nightly.zip",
        "size": 47917780,
        "sha256": "3dacc2e5d573c58c4d1a0f53934165d6bf1feb8d732573b76455363a53a357d6"
      },
      {
        "name": "effectcraft-0.25.1-nightly.20261128.46170506392.1.g3137db1ed785-windows-x86_64-nightly.zip",
        "size": 51348691,
        "sha256": "fdad98cd6c130c4b6a1f742e55456d90281ba84fab7eb95dcbb01bbfa676e91f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2546,
        "sha256": "47658b3b91a157eaa6e105f2b28817998557096727b7617a393c4ad6f15505d5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 717,
        "sha256": "183123fb8bdcc792f0a187316279eb895e1643a80a204bd6dd5f8a19ab0ee22c"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b",
    "version": "0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b",
    "publishedAt": "2026-11-28T19:16:32Z",
    "reconciledAt": "2026-11-29T01:44:52.983Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b-linux-x86_64-nightly.tar.gz",
        "size": 23325920,
        "sha256": "b45c8a11ebcedde0780cf8c7fa6b8d078fa946b222e976ffb35c32231be7a373"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "9d7632e2dd4b46ade2a657bf324c8de5ecd91f7f335b51616a19cb5f20eb56cb"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b-macos-aarch64-nightly.zip",
        "size": 21430974,
        "sha256": "288c6921c93de5436f5e757d87bc30b1f0168cf11e762ba98ddb61027589e62d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261128.46175251706.1.ge1e212f05b9b-windows-x86_64-nightly.zip",
        "size": 22403774,
        "sha256": "8b562904e322b7e7a9aee070c7eae62c18ba5811d9df3eb9f0b89719a1af132b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2482,
        "sha256": "af221981cb37cd2dc8d4c1995358d11a78d114025ec97d818784e30b977678e2"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 701,
        "sha256": "27e831e6e8a5f8ec5f38687ee2bee274009370fb0eabd1ee3816150188b50902"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.21.1-nightly.20261128.46170255033.1.gabd40399574a",
    "version": "0.21.1-nightly.20261128.46170255033.1.gabd40399574a",
    "publishedAt": "2026-11-28T18:04:04Z",
    "reconciledAt": "2026-11-29T01:44:53.840Z",
    "assets": [
      {
        "name": "designcraft-0.21.1-nightly.20261128.46170255033.1.gabd40399574a-linux-x86_64-nightly.tar.gz",
        "size": 80731015,
        "sha256": "23c1f751198b8e2332ba7409de551e37cf0702b64c73a9d68918a3f8cb7af85f"
      },
      {
        "name": "designcraft-0.21.1-nightly.20261128.46170255033.1.gabd40399574a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0979c8d74f0fbd8a3d7f7b7d3b6973882040921e885599e5dc362374faa1c544"
      },
      {
        "name": "designcraft-0.21.1-nightly.20261128.46170255033.1.gabd40399574a-macos-aarch64-nightly.zip",
        "size": 75842541,
        "sha256": "d68fcf58d751606b6e3b8485a893fe0efc1915311708ee959f1c5c1f551f828f"
      },
      {
        "name": "designcraft-0.21.1-nightly.20261128.46170255033.1.gabd40399574a-windows-x86_64-nightly.zip",
        "size": 75686057,
        "sha256": "2834b17479dbd1670541e09a9105b1433b72a3ae4841ebdd7acc6fb855713a04"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2546,
        "sha256": "8b1ce40a4bf464f75cd6a656bbf31387d4024aad246c156a0653487c2710cfb6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 717,
        "sha256": "af62f64f55111eb2cffbecac03e79b9f5ca0710054761bf09ca4a1ae88b95566"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261128.46175678174.1.gda542e24d01d",
    "version": "0.18.1-nightly.20261128.46175678174.1.gda542e24d01d",
    "publishedAt": "2026-11-28T19:50:00Z",
    "reconciledAt": "2026-11-29T01:44:54.616Z",
    "assets": [
      {
        "name": "figcraft-0.18.1-nightly.20261128.46175678174.1.gda542e24d01d-linux-x86_64-nightly.tar.gz",
        "size": 70699536,
        "sha256": "a5311c8a8702f7b955f479697f0d46fcb7b49aa9eb698aeb205d8d1f96a9853b"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261128.46175678174.1.gda542e24d01d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "cf7b604e6b29c8733d9311a98e20a95243e15bfe84f048181b4219afa9bfc58f"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261128.46175678174.1.gda542e24d01d-macos-aarch64-nightly.zip",
        "size": 64667896,
        "sha256": "23cfdec01f936bc9987f4eab5a1f879b310b50b7443495692895b32a90b6658e"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261128.46175678174.1.gda542e24d01d-windows-x86_64-nightly.zip",
        "size": 65139282,
        "sha256": "95253b8b9d621387ca76de65ffaf2b339a03ef1336f2bd787cc53245d94ba79f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2495,
        "sha256": "f6f5b6ba9f351f9bafda8462f41b7428f485cea912ae8eb182cd71ffa029a868"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 705,
        "sha256": "8866be1263446f76908628c9ebe6cd8e13e1faf9674f0e37a36afaad6186535b"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9",
    "version": "0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9",
    "publishedAt": "2026-11-28T20:26:31Z",
    "reconciledAt": "2026-11-29T01:44:55.034Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 2550,
        "sha256": "202961d0dd62ceb35463f45bba3d314aa0d079484c5366d3425dd2425c17457a"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 717,
        "sha256": "f904c7a3fc695cd05ce0bc163fa936399f48388972754d483b43933e5ea9370e"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9-linux-x86_64-nightly.tar.gz",
        "size": 52709283,
        "sha256": "77291d7413e38f1c2c074db1a0125916a81693cce83c19b8462bb13368ea48c2"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "7386cb6a05aa4aabb54abb8d720fe42cf1ccd86bea1c182ba58162adcef33d33"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9-macos-aarch64-nightly.zip",
        "size": 47681873,
        "sha256": "eaafe56feeff1494eece8fcd809a16914cd38ce880c7ca2a304d67020ae085b3"
      },
      {
        "name": "texturecraft-0.6.1-nightly.20261128.46182144970.1.gded20a74bdd9-windows-x86_64-nightly.zip",
        "size": 50113182,
        "sha256": "86534c8b1134789e7b7ba421b2224ceac48ded300784cccc1f0251678b1130a9"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0",
    "version": "0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0",
    "publishedAt": "2026-11-28T18:03:14Z",
    "reconciledAt": "2026-11-29T01:44:55.426Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0-linux-x86_64-nightly.tar.gz",
        "size": 46004259,
        "sha256": "995fbfdd7659c071ac0d91c74a0c9ab4a0f84ac7edfdd2889e9115637da65272"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "077741f0d2e4a3c4504d75a021c2cb15b451f928f9b0d2bbc7bb80c1c3ab249e"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0-macos-aarch64-nightly.zip",
        "size": 42273765,
        "sha256": "e7f25dabcc265d706a8d68675a52313b6efaf7d1d6fbb470d8619b5a5daa7cf4"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261128.46170260755.1.ge78378a6e8c0-windows-x86_64-nightly.zip",
        "size": 43629250,
        "sha256": "f53aadc5423b4efa3ca0fd8af8efd7fe681f15222af9cfa31e763f8d2f13e8b0"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2567,
        "sha256": "0c9d624d7a603010cb2edafff0bbab613050d74588543ea2ef9f5be4d27b3b54"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 721,
        "sha256": "4103980e7cc4a4dd7233037e5efe0cd84c29bce2d28ac995f56d31cae5cfa849"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79",
    "version": "0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79",
    "publishedAt": "2026-11-28T18:25:58Z",
    "reconciledAt": "2026-11-29T01:44:56.117Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 2515,
        "sha256": "24202b9c8c153870f06f97d3e02fd6580c258b5e8e576166fbafa0519aba5746"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 709,
        "sha256": "e30caf11b4ddbe685fcabdeeb56f822ef0fc47e8669ab21675f284ef94248275"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79-linux-x86_64-nightly.tar.gz",
        "size": 117006113,
        "sha256": "8af57ede7c691a01c5a5b0c2005cbc6fcd7c0207eb503f99e342a6c3fe6a27aa"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d257257e8330b5e81e3ca689f9db7007e2135e9f7b28f6d94a04ebf86cb71b8c"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79-macos-aarch64-nightly.zip",
        "size": 108019185,
        "sha256": "34758cd91f3e370326bf03b2e3ad2fe20747f1805773946f8d76b3e361fe29c2"
      },
      {
        "name": "wordcraft-0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79-windows-x86_64-nightly.zip",
        "size": 106376076,
        "sha256": "7e405001bfdb92c2d1f1b98623ddc68e5af40764466eaa2fc9a52649ae1cf63e"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.20.1-nightly.20261128.46170257643.1.g865baa99f193",
    "version": "0.20.1-nightly.20261128.46170257643.1.g865baa99f193",
    "publishedAt": "2026-11-28T18:02:39Z",
    "reconciledAt": "2026-11-29T01:44:56.801Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 2529,
        "sha256": "580bbfcabb32fedccc956c3e25c1d50132595fb8dfbcf9952c1da4a5214806d4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 713,
        "sha256": "7f6128b6089910bc707afbba27e69b0b5c8f6c2207aae0d08d07190b207cba75"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261128.46170257643.1.g865baa99f193-linux-x86_64-nightly.tar.gz",
        "size": 26953435,
        "sha256": "c969120b3208904fa88276d37e74ee489dc4a0ca9e6592ca36ad931c5ce95649"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261128.46170257643.1.g865baa99f193-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "89d13652420aeda4edb45b384a27f319eef3ce77f6b2809d3b6a9f98f2318dee"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261128.46170257643.1.g865baa99f193-macos-aarch64-nightly.zip",
        "size": 21657273,
        "sha256": "a7cb12e762284acf2dda4b3b63cb520113102ba52ab8db4a12165775f9bcefc6"
      },
      {
        "name": "soundcraft-0.20.1-nightly.20261128.46170257643.1.g865baa99f193-windows-x86_64-nightly.zip",
        "size": 21689916,
        "sha256": "8ea51c18d75d44954c1cd892736e18e3521823ba3db0734bc0e82b63112ed670"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.19.1-nightly.20261128.46170252267.1.g274ec864ec71",
    "version": "0.19.1-nightly.20261128.46170252267.1.g274ec864ec71",
    "publishedAt": "2026-11-28T18:03:12Z",
    "reconciledAt": "2026-11-29T01:44:57.536Z",
    "assets": [
      {
        "name": "deckcraft-0.19.1-nightly.20261128.46170252267.1.g274ec864ec71-linux-x86_64-nightly.tar.gz",
        "size": 66478217,
        "sha256": "c8c113138893d9cb4a03281284b156769c920e225064e3fa111c9d2ce8568c37"
      },
      {
        "name": "deckcraft-0.19.1-nightly.20261128.46170252267.1.g274ec864ec71-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "07ec0c7f44d74bc759334998b4fa3b99845872b38e49f7a5d201996084a913c7"
      },
      {
        "name": "deckcraft-0.19.1-nightly.20261128.46170252267.1.g274ec864ec71-macos-aarch64-nightly.zip",
        "size": 61198207,
        "sha256": "df13623bfe4b6e56e001fbf130fa70e55bedabc3e9dbb581deffa30faf144d47"
      },
      {
        "name": "deckcraft-0.19.1-nightly.20261128.46170252267.1.g274ec864ec71-windows-x86_64-nightly.zip",
        "size": 61493184,
        "sha256": "5b69e2ce6712ce50f4dc01b4917b7a178c62befdd73d68904845b5a23a54474b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2512,
        "sha256": "75979b4304dcd490e41f6d074c6d52252e9aa727b859ce6f81e6dfff1d8536c7"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 709,
        "sha256": "1683e371ba913a610f2592f98dd2fc40763ae250217d7ff3584614abf5214385"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.20.1-nightly.20261128.46170513920.1.g348ab510b46c",
    "version": "0.20.1-nightly.20261128.46170513920.1.g348ab510b46c",
    "publishedAt": "2026-11-28T18:14:17Z",
    "reconciledAt": "2026-11-29T01:44:58.152Z",
    "assets": [
      {
        "name": "cadcraft-0.20.1-nightly.20261128.46170513920.1.g348ab510b46c-linux-x86_64-nightly.tar.gz",
        "size": 59633705,
        "sha256": "83ae51afba2e59cdb15f912377607fe8e68b7b1716fd5967eb8f07a86631aa36"
      },
      {
        "name": "cadcraft-0.20.1-nightly.20261128.46170513920.1.g348ab510b46c-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fbe53b4a846ac022ac3567b3c38fb2f03c6f8514e79b0d976a5226fd3cf51467"
      },
      {
        "name": "cadcraft-0.20.1-nightly.20261128.46170513920.1.g348ab510b46c-macos-aarch64-nightly.zip",
        "size": 53330649,
        "sha256": "0139219a47d523e048c0851f13824f8bfda7cdcdc4cc08ac0925f3ce118c99d7"
      },
      {
        "name": "cadcraft-0.20.1-nightly.20261128.46170513920.1.g348ab510b46c-windows-x86_64-nightly.zip",
        "size": 53608194,
        "sha256": "6a27247681bb041b18eb15a538d58705f3d668898df03f1fa3fe899b67b96272"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2495,
        "sha256": "d2f56b08e5be26136c73c44c1cea2ebef4395f1c228e75ebac0b9278370e8b62"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 705,
        "sha256": "201b428a88c9b3e0413b02b80adf3493f48cec58fab0a006d550e96e94e22b5c"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d",
    "version": "0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d",
    "publishedAt": "2026-11-28T17:53:15Z",
    "reconciledAt": "2026-11-29T01:44:58.741Z",
    "assets": [
      {
        "name": "gridcraft-0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d-linux-x86_64-nightly.tar.gz",
        "size": 56263176,
        "sha256": "40fb33b9be94109a4f60a400a316230c8b650380e8ae9647409b5d11a740a158"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1fcb7e5a3529977b010b7e85fde53ef06a476f30fd68b2ed3b79dd183e25d8c0"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d-macos-aarch64-nightly.zip",
        "size": 51454803,
        "sha256": "1b6f6134738ff4368f860011457326176b1c37c139de42739f26905b38b10663"
      },
      {
        "name": "gridcraft-0.19.1-nightly.20261128.46170249690.1.gf2934fd0096d-windows-x86_64-nightly.zip",
        "size": 51369923,
        "sha256": "4721bc5f12b68d29bc2da87482419a43024ed2676063935395049ad3c2a0395f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2512,
        "sha256": "d52ba306d1af4f615fb6ae4343beff3cd108e6480ace5509cc738a559cbf4d26"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 709,
        "sha256": "27c22955f944c5be4536b2624a524f4e47dd4d5170042645742391a7a3012339"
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
  photocraft: { tag: "v0.24.0-rc.2", version: "0.24.0-rc.2" },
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.51.2", version: "0.51.2" }, prerelease: { tag: "v0.51.0", version: "0.51.0" }, nightly: { tag: "v0.51.0-nightly.20261127.168.1", version: "0.51.0-nightly.20261127.168.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.15.0", version: "0.15.0" } },
};
