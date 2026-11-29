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
> = {
  anicraft: { tag: "v0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24", version: "0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.6.1-nightly.20261129.46218807490.1.g846553d13d90", version: "0.6.1-nightly.20261129.46218807490.1.g846553d13d90", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", version: "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd", flatpak: true, appImage: true },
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
    "tag": "v0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a",
    "version": "0.23.1-nightly.20261128.46202953213.1.g81fe7ba5962a",
    "publishedAt": "2026-11-29T01:43:08Z",
    "reconciledAt": "2026-11-29T04:07:05.913Z",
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
    "reconciledAt": "2026-11-29T04:07:07.491Z",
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
    "reconciledAt": "2026-11-29T04:07:09.924Z",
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
    "tag": "v0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24",
    "version": "0.3.0-nightly.20261129.46218804641.1.ge75761a5bb24",
    "publishedAt": "2026-11-29T04:04:39Z",
    "reconciledAt": "2026-11-29T04:07:10.264Z",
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
    "tag": "v0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799",
    "version": "0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799",
    "publishedAt": "2026-11-29T03:01:58Z",
    "reconciledAt": "2026-11-29T04:07:11.167Z",
    "assets": [
      {
        "name": "designcraft-0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799-linux-x86_64-nightly.tar.gz",
        "size": 80723040,
        "sha256": "79336d3367d3e63cb30e6880567cc0a125b8d1f3d25f3a4eec437b7d06cdb052"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e24ef1c4cb23dcd7cf370afce6df81461b53e84792cfa30a3988fa327ca71026"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799-macos-aarch64-nightly.zip",
        "size": 75841238,
        "sha256": "34ebbff2a664a739b02e7b8a9940783ccc853680b4baa3a0139c8862434d5baf"
      },
      {
        "name": "designcraft-0.22.0-nightly.20261129.46215231561.1.ga3c3f6856799-windows-x86_64-nightly.zip",
        "size": 75683612,
        "sha256": "269a1fc5121ba6f28b7967e34d028e15009e2db0e8ea07af723c391fc1677d42"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2546,
        "sha256": "006117d0fa012d5e0446bae53ca6cd91cd90d1520d37db71369643e5b5b0794b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 717,
        "sha256": "403b6ac4eff6c659a176998350bedbb008b27382e405a4e322a43dd0401992e8"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.18.1-nightly.20261129.46217225370.1.g88c702e296fe",
    "version": "0.18.1-nightly.20261129.46217225370.1.g88c702e296fe",
    "publishedAt": "2026-11-29T03:21:43Z",
    "reconciledAt": "2026-11-29T04:07:11.886Z",
    "assets": [
      {
        "name": "figcraft-0.18.1-nightly.20261129.46217225370.1.g88c702e296fe-linux-x86_64-nightly.tar.gz",
        "size": 69994747,
        "sha256": "77b031c02e591f42c5ffc837a65c6e0040bfec733e842c46048646cedaaec940"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46217225370.1.g88c702e296fe-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ad48fccbcf11ffa0b55d3c5ea489bbf7da7f9863ad5b3511930cd0c9c4ed9708"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46217225370.1.g88c702e296fe-macos-aarch64-nightly.zip",
        "size": 64234864,
        "sha256": "efc185c12807ea28f2d449dfb558767dbeb1cad20f53c69f0f648fc825f3e8a3"
      },
      {
        "name": "figcraft-0.18.1-nightly.20261129.46217225370.1.g88c702e296fe-windows-x86_64-nightly.zip",
        "size": 65158329,
        "sha256": "1b8f7c1a65a3e43b89609f9fa3cc1793e415e20bce5cbac7d1c3ba5cf1653ae3"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2495,
        "sha256": "2b08ce00e8f6d4a673792d378f694fd3b4b9b2167118419061f3edd4ee9ecbaa"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 705,
        "sha256": "c0e9773bb83f51907e8c6f6a6140a152cda6264ffe327a0ea74de92dce9be515"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.6.1-nightly.20261129.46218807490.1.g846553d13d90",
    "version": "0.6.1-nightly.20261129.46218807490.1.g846553d13d90",
    "publishedAt": "2026-11-29T04:07:06Z",
    "reconciledAt": "2026-11-29T04:07:12.376Z",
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
    "tag": "v0.4.1-nightly.20261129.46215243913.1.g26c984121307",
    "version": "0.4.1-nightly.20261129.46215243913.1.g26c984121307",
    "publishedAt": "2026-11-29T02:53:51Z",
    "reconciledAt": "2026-11-29T04:07:12.847Z",
    "assets": [
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46215243913.1.g26c984121307-linux-x86_64-nightly.tar.gz",
        "size": 46004246,
        "sha256": "3c2edc26c4b9098f5ee4eeea1fb24dc2b77a8cc551c6f6861f79da907659230f"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46215243913.1.g26c984121307-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ad0831543ddd29ae34c987464d58850fd255846b5b5da935d68a7df0e37f8157"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46215243913.1.g26c984121307-macos-aarch64-nightly.zip",
        "size": 42273765,
        "sha256": "849f814d39cd5548a195905a2e9768fcd61deae170c6772551f65d169c57f35d"
      },
      {
        "name": "materialcraft-0.4.1-nightly.20261129.46215243913.1.g26c984121307-windows-x86_64-nightly.zip",
        "size": 43629264,
        "sha256": "55fb8fefd16c230fb6305eb9e63568fbd96dc363863401569e6e659885cbeed6"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2567,
        "sha256": "16cf236ff056cc52bc092ac8174bb3642ab054e375a45f043d0fce075b6991a1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 721,
        "sha256": "a0447eef28432583ef3af889042c9153f329ac4cff01b0463b66d73b9f0473b5"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79",
    "version": "0.19.1-nightly.20261128.46170503962.1.geeeb31d85f79",
    "publishedAt": "2026-11-28T18:25:58Z",
    "reconciledAt": "2026-11-29T04:07:13.515Z",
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
    "reconciledAt": "2026-11-29T04:07:14.101Z",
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
    "reconciledAt": "2026-11-29T04:07:14.784Z",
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
    "tag": "v0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e",
    "version": "0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e",
    "publishedAt": "2026-11-29T02:57:44Z",
    "reconciledAt": "2026-11-29T04:07:15.372Z",
    "assets": [
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e-linux-x86_64-nightly.tar.gz",
        "size": 59664510,
        "sha256": "30382b7f85fe7343ee77277cdc4498a662629510d7c8e69639700bb69f8282b7"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e92c3903427f2e996b800a452aa70e31f9095470b51e1bb623230a5966c2b48c"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e-macos-aarch64-nightly.zip",
        "size": 53362553,
        "sha256": "6c5e0c1506d7d2104810521cfdbec17260661f54662c35e70fadc841967ccd81"
      },
      {
        "name": "cadcraft-0.21.0-nightly.20261129.46215226342.1.g4118ce9a8f7e-windows-x86_64-nightly.zip",
        "size": 53635854,
        "sha256": "7d3e7d2060520caf54645715a303a5e45a4d9f03d88d269f9ece096bc6e4cbed"
      },
      {
        "name": "NIGHTLY.json",
        "size": 2495,
        "sha256": "a83fe2bc90175a03f00441638991cf3b8b88082f48dbe7f086dbba742f123293"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 705,
        "sha256": "195f3f8853aa985410cfed6ff8ab828231084eec2ac100f3f6803dc356bcaddb"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "version": "0.19.1-nightly.20261129.46218461022.1.g01c94182f5dd",
    "publishedAt": "2026-11-29T04:07:09Z",
    "reconciledAt": "2026-11-29T04:07:15.982Z",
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.51.2", version: "0.51.2" }, prerelease: { tag: "v0.52.0", version: "0.52.0" }, nightly: { tag: "v0.51.0-nightly.20261127.168.1", version: "0.51.0-nightly.20261127.168.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.15.0", version: "0.15.0" } },
};
