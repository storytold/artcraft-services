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
  "0.21.3",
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
  photocraft: craftRelease("0.25.0"),
  vectorcraft: craftRelease("0.27.0"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.24.0"),
  pdfcraft: craftRelease("0.23.2"),
  effectcraft: craftRelease("0.27.0"),
  // AniCraft publishes no web ZIP build yet.
  anicraft: craftRelease("0.4.0", CRAFT_RELEASE_ASSETS.filter(
    (asset) => !asset.file.startsWith("{slug}-web-"),
  )),
  designcraft: craftRelease("0.23.0"),
  figcraft: craftRelease("0.21.0"),
  texturecraft: craftRelease("0.7.4"),
  materialcraft: craftRelease("0.5.0"),
  wordcraft: craftRelease("0.22.0"),
  soundcraft: craftRelease("0.21.0"),
  deckcraft: craftRelease("0.21.0"),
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
  photocraft: { tag: "v0.24.6-nightly.20261228.52228525315.1.g364af956a07d", version: "0.24.6-nightly.20261228.52228525315.1.g364af956a07d", flatpak: true, appImage: true },
  vectorcraft: { tag: "v0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0", version: "0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce", version: "0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920", version: "0.24.0-nightly.20261228.52248509354.1.g14129a20a920", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130", version: "0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9", version: "0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", version: "0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943", version: "0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa", version: "0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb", version: "0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261231.52920231797.1.g698928a48271", version: "0.22.0-nightly.20261231.52920231797.1.g698928a48271", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", version: "0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30", version: "0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808", version: "0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0", version: "0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e", version: "0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", version: "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52", version: "0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52", flatpak: true, appImage: true },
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
    "tag": "v0.24.6-nightly.20261228.52228525315.1.g364af956a07d",
    "version": "0.24.6-nightly.20261228.52228525315.1.g364af956a07d",
    "publishedAt": "2026-12-28T08:52:11Z",
    "reconciledAt": "2026-12-31T12:16:21.830Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17220,
        "sha256": "1e1b144d5347027b35742732129e6183387f0cd6762fe0757b1bb4c748dab68d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-aarch64.pkg",
        "size": 137367341,
        "sha256": "ae5233576e3dc1ac30de5197d96fd7eff726e79df20ec05d8fd826a950a9017e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e2bcbbfc75d3c16c54390f667395c07e2e3f7b1d36dc4da1c69b763b02ea5d39"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-aarch64.tar.gz",
        "size": 188583149,
        "sha256": "79fbc2c2a458c819a98b14567ed465a443ca9278302b160d20c7734954e8d48d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0bd3738659dcf2d80a60b981d80c730ab0f688fcfada82739704702652b7591d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-x86_64.pkg",
        "size": 142611958,
        "sha256": "5a747e4a6ea9f6fe0384b4d6498e9081489d688eae88ce9316e54c217fc64d6b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "bf989a3c2a0ea77bbb802acf204cf2fc3a4e549800c1673c34f40b1cb29a6f8a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-x86_64.tar.gz",
        "size": 195147954,
        "sha256": "592001c8ce5139c7ea9bf8050ccc554df0837ac0ae877143a797ab00b37b339e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "815337d82be88674277ee4f6fb14a003e83c0609dc5fc45ffe7642de85cecff3"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.AppImage",
        "size": 230566408,
        "sha256": "8ff68d9e07cd75e0b1d45344a2968a67574d603905da3f99701ca724927163cf"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d27e5c5f0088522832c3cff7af973e456b4627f31b685177225e087404be6c34"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.AppImage.zsync",
        "size": 394379,
        "sha256": "df896f26e843ea4e48b3c973d36fdd27c969f014e8ccc02b077c4e7cd946bb4d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "83d76bc1ccd3ba66f064884a49ef9e629f368c367d9462a6cf41a57091fcccb5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.deb",
        "size": 255501350,
        "sha256": "312f12b02ec7237068ddf24fa2ff34d79fb27a1ba2e7996ae37c451955d519ee"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "91bb32d607ae26d863012b540e39ced12dcecad5df045b0e49eca65dbd183c27"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.flatpak",
        "size": 164165512,
        "sha256": "0a7663f5bc4f32e054ee69359314348bef2542e19175372f32f08a17b6d13f3d"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c89be67577a52c3f1612bdab47ec822ee54347118c2603c76cf78629b9acf514"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "61123a6d9aed00c08bb52d2f2ad860d1bead510ca11cea9de7cab34224f0c3cd"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "26a2f8cc36ebb4492a2319cb50913732873e63b06484a8e79c555007c6b595be"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.pkg.tar.zst",
        "size": 184100102,
        "sha256": "de6c20e25aef1939647f3097e48468ba20bdd64f23bb67684a0aedf1b400a3ba"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "a3834ddaeea9cf1fa8a41093301d2b1f063f62446d0441b04e3d11a072349436"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.rpm",
        "size": 253050927,
        "sha256": "2f56ce03531c84961e3589514368347814fff8b443c1e4370c1d352f2ce7fb06"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "315b7331884b716733bc07b3e782c4e7cb8bf0acbdff0395616fd14a1d4041ee"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64-nightly.tar.gz",
        "size": 179669853,
        "sha256": "1da01d7780bbda67cea05f3bdb99f204fe452895e2c4b1a8808c0a4a46c1e729"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c3bca4f3ed73c2f2a70c2cc39b3b2234661065082baf11da4d33f5ef33f4c6a9"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.AppImage",
        "size": 238291448,
        "sha256": "8849b9044cf99fe13ef80539899f0fc9bd303bfa9217bead7ee6768f0b27a13c"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "df7d91e8da70a25516dbbdcfd73404c4a267ea97a98b0325278e26d8ab73d961"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.AppImage.zsync",
        "size": 407579,
        "sha256": "58fb8b1765fefcdf87a8a99876b2dbf1cbe16280773aeea5d5c43317f6904166"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0fdffcd5c28be8ea9a1f7324bec2aafacab27d43c6e00a41c615ef8242131221"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.deb",
        "size": 261381518,
        "sha256": "1d1e0afc7a218795c448d575b2088f0134d59a5ac44eac1d0178cf6e57a592a4"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a9a89e74a3677d64c98690c186e3f0628a360709b68a94d6b08690a8866f9ea3"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.flatpak",
        "size": 175730560,
        "sha256": "3ce2343ca8dca6fc1fc1a511c16d9ec40d9aaa9ac6cdd02690997a9d153c373e"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "1137a4b9e3f9efd9f52236bb50a0f0d8ac7a0b39fd6adef07dd35605d6b6fd82"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d57cd2490b98c54f4dba385044042f40bc96dabc89257ff5bd8d8cf6029d1039"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "df6d08f5bc66c1f23b5ec1cca377d31007584326adb051417fcc5b1fb9255a36"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.pkg.tar.zst",
        "size": 188994022,
        "sha256": "e691d335fa3a8214116557225c9cb92db5f176059ff146b0d794cbe0a8b68faa"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ee05c19a19ae197598151345c062e1c9fcb1d23b84f3cec3cf59f34d7d6fa48b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.rpm",
        "size": 259566567,
        "sha256": "63ab454626f05956c813d8e090a3996e4dd64d5392b6b7e1665ad11f3e91bd9b"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "2dbf26ceb2c7dda4655006fa3c66eb870f9858e0a8a3a03c1af76cbe286c79a5"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-macos-aarch64-nightly.zip",
        "size": 164061416,
        "sha256": "d5c557fca7199f22bf163bcdae6a05bbdd248daa02f7561f21ac19a7b25bad8a"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-macos-x86_64-nightly.zip",
        "size": 176987567,
        "sha256": "70bf4f9c9d39943ed2f200459b01e47e2bb41bc3d4393edb3c5b428d83089c61"
      },
      {
        "name": "photocraft-0.24.6-nightly.20261228.52228525315.1.g364af956a07d-windows-x86_64-nightly.zip",
        "size": 176494271,
        "sha256": "a577f3ae72017568dec866c6b1861a65026e88b0c32f16a1b14510430e4c3ed8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "bebbc4938f12ff636cb56c916983884fbb1aa99fcddd647c2e73065a49b7a4fa"
      }
    ]
  },
  "vectorcraft": {
    "tag": "v0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0",
    "version": "0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0",
    "publishedAt": "2026-12-31T11:08:00Z",
    "reconciledAt": "2026-12-31T12:16:23.218Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17339,
        "sha256": "cbca8fe01386df22a9fbaca7500126043b18869111300a16940c9558b959d9e1"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "c464dc899c37bd8062670f53373005cee23189e793aee8d74d7bdf4699648ef2"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-aarch64.pkg",
        "size": 172359412,
        "sha256": "92c64497e5a79564596da08afc315e500a2221ad79acf0deb10cc0c704c21a06"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ae35f11b7d93999e449ad187948bb920ea1379919805a96156dd6a7cc6724b76"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-aarch64.tar.gz",
        "size": 230036821,
        "sha256": "3daaf7d6d1ba0648e27c2bf16e68c1d139cf750ad188dd952369ed1db7cd14da"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "3cd9107ae5065e4256d84399f7cb73fd5337c9caad8e3a297ce33a0f8e7d3de9"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-x86_64.pkg",
        "size": 181574856,
        "sha256": "3e73babf331616796ffc1339eb38d5c4527cce4dfcdb9bbbe1584fc774ccf5be"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "97791da0703f648386cdcec4e5b305f84d820b29b4c24dfe1f8493be48a09500"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-x86_64.tar.gz",
        "size": 243286371,
        "sha256": "89e4d25054ade46eb3723c19e719e71cb1a9e390c877944fd2c88acba036d7a1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "daabe071d2fb69e60954ce4e864f8f7762342d12220e9d636ee3c03ebb678094"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.AppImage",
        "size": 324286984,
        "sha256": "a7fcc250fb0b83c9ee95fb1de92c713a2fe8a7f2b7edfd5799b83f367192e8ff"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5e330a54ec9bc17e3d4b69f1de65767ec358cf506ce2ffd37e2f1e53126ff6f9"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.AppImage.zsync",
        "size": 554548,
        "sha256": "389faed43ec8d37454463d79b050eaf1fe19251462b0ce005d61078ed333acf1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "31eaa6994d17983a0054132db6e90385434f836d6e314ea25c003a3da99a8d9f"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.deb",
        "size": 360834208,
        "sha256": "ab53d3606458a4a49f6c6ec48c573b0ebc357c86974d3740884bf99d78f4396e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c03c0f942d1ab8e23d1859d254c4dcac32ac2989cc2c097ede320a7cbdd4e711"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.flatpak",
        "size": 240194568,
        "sha256": "b523251cc4961532358284f9df5a9514917a36be704fd38524ee65d7fac759a0"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e25d7eb5de4dba24dace5a2bc064e3f35c8e2e590eb7aef403c2e96a2757ef85"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "3acbd50ad8af680c17a418436e1ae3742f2902bd3992663274e70d9825186d02"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "a7cd7b6d965d2afec0c22a5783efabc110aad0f545753da8307b6381b2fa1412"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.pkg.tar.zst",
        "size": 265685452,
        "sha256": "8f5aa453dda39ab2d8e72f4776056b4c8f1e2566b7e24a04bb42715874f2d7dc"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1d3fdf7cb39f36e641ac8c7c2247ae7933cdf6ff37b480702f08064caadb7174"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.rpm",
        "size": 357676290,
        "sha256": "cb1ec3195abfb5ed437af0beb5ade5860a9ca12a7528092b9e15cff982df36a5"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7bd1396a9d5bb025b1d88a5ab41f39b761b9901754dcf24756f6bf2a576ab813"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64-nightly.tar.gz",
        "size": 221060450,
        "sha256": "d25e7e77918ffd6b2b70bf35fdb13c4ec8a7ea2aaf2e6690716eebc4c0652b11"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "663859c16a75f82ebfac2ba417f5794899bf26bf0ff5b038f4d10894b0ddaa7e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.AppImage",
        "size": 343108088,
        "sha256": "b50bcee4e965ba9c7d98292fc6cdbf4733faacde8a629bbb2d838fefb46b0290"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9322fdb1bbaa9b00856b010bc677a0b56c636202123b5c64cc07d038cb2385d1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.AppImage.zsync",
        "size": 586711,
        "sha256": "ed4775fa7a78c95da5fd4fdfaaea0066c2ec6e68d53d31c83936def7ab058d86"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d6f77b4abd246c15fc42555a89ef308e496753c0d018fa36857a2855c424d1cb"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.deb",
        "size": 375389394,
        "sha256": "b28a3c978d06b57d2f6194956942460d8590f95471d039a74ce836df65a447c5"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "01718d2b89467f3be1440c2dd68225464729bb549887bcc576ccbf7c46cc73f6"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.flatpak",
        "size": 263854928,
        "sha256": "63d2c6e147ded533174029c1a324e3041b5e642ce4e970bd2d888db6113028a1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0167a143466494038e907b36f6aaf67312ce9d84ee7d6115d8c24268cb068104"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "962afc85ba105cfaecfb026cb0c3d288c0e0dd37ed324f35ef31930dfdc7e8cd"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "e28544b29ad032b74ca8e93b8e059c69bfab9fc930fc0febd031a7d7116a7587"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.pkg.tar.zst",
        "size": 279266564,
        "sha256": "d50b6cb5471490c1bcdcfdc8ced46cede04f1545082ff8cf949ca21f4b61a2ea"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "96f3177bf4ccb5cc4a0a42805715281d2f5ddf037d15d1d79afaa3279e48fbc9"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.rpm",
        "size": 373261480,
        "sha256": "1859a3136a3beac64a60c5582f0a25a9b436604cdfeb6dfac6d9be8fa88a5e56"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "71b14e39c815ce01c4a62cb5abde71c55d2697355d1b5af2668ffc94ef83a727"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-macos-aarch64-nightly.zip",
        "size": 226537800,
        "sha256": "08b1a637d0f9cbef53e66f3b72c8d73ea5f5045d73c5e1281702df093321fa9b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-macos-x86_64-nightly.zip",
        "size": 243490166,
        "sha256": "93c771386869fceb00ce2693307eb4ece32a7a2337a2cc51b4b2b472bf200dd3"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261231.52917714754.1.gcdb62f3b4cd0-windows-x86_64-nightly.zip",
        "size": 220924860,
        "sha256": "1a3a39842ab5ea1220a9f983aaef64720903e5846ffd46cba90917b7ac450437"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce",
    "version": "0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce",
    "publishedAt": "2026-12-30T04:35:13Z",
    "reconciledAt": "2026-12-31T12:16:24.650Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-aarch64.pkg",
        "size": 82040092,
        "sha256": "3cbfcbcc0cd76ae155f65479d4fc3ac647f784674fe5387c34643b802346918d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cfbcbe3db87240b81c403e272262ab00ebde6cb4f58757f0732bfe1abbc0fed0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-aarch64.tar.gz",
        "size": 110658124,
        "sha256": "7bc8eb1b6c2d1724cda84678728160669b54b75c6016d30f12fa04d5117b85fc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f853433822adcdecd6c0cc1183075f4480748f3d64b2e257badf36c73f33d550"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-x86_64.pkg",
        "size": 83280030,
        "sha256": "bad6077231200cff68fa5766c17f508cf77773773d451811225c894706818454"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "61b5fcba67260b163954eaf67817d3945b7c19dc7cce57ea7af34b6d69b3da42"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-x86_64.tar.gz",
        "size": 112437039,
        "sha256": "15dc6b8a440b91e0ea088b6dc0c1ea440dff6dfc25c6f838520da94c3454197d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "978d98910b14f985ecf667f06940314146568352d118bc676a8ed53eff487ef8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.AppImage",
        "size": 145447432,
        "sha256": "3b0ab51f7b6e7eadd6bce0b086823c444ceb7e2897ae21a8c1f3d9ac89577b67"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7071d507a76a12991dddee5e0a1f7ddb0e0b3ebec7061cfbe6bfbcf3bb8e83dd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.AppImage.zsync",
        "size": 248910,
        "sha256": "3d74be1de2dfeba5b631e5dd2bf2b48d33adbc69fa4faa1408ca7e10c940e87d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ef1e8a776a7f4ddd9cf5531c173eae951f4f529a608df153e4ccf3ab6fe58a23"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.deb",
        "size": 159969516,
        "sha256": "9e456050a7836834b848f50ee6b5199d55e17af2dffb727b3c0c33ac55d68df4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "42a7d7c3771a0b667d746db7e5c7c54356df4015cc9e31dd6f269df7fa4b8ac6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.flatpak",
        "size": 104998056,
        "sha256": "48ab68fc0971a3d06d2f0fc76031def192fc39f49478a265a308b160c66e914f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "be153bbf60db8de2fbd814d14a103a22dcde4881156c0a847f772c88424ebc0b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "11edc072a147d7489f230712461851ba1b816e902c3ff0ef033a4e401ad0bdc2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "f92fecda7d9e8cd06329cefe219b5b70afff19c88db74aa3a3d895c35cb54eb6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.pkg.tar.zst",
        "size": 118525234,
        "sha256": "f7d3a809f2343db3cf4b4ac99471a9952d263edcc9e372030504c32fac9b1389"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "69883c2eb76a081b4627b2475f442945c8dfa416b15d5ed1d36f2f89668000d7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.rpm",
        "size": 158546686,
        "sha256": "384ba58c9f119f13fb4ef787778e0e83814fef1b81e38d7ab85c1a35c85f8023"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "fbba04ebe557a9d55d2f598ee587dca0c5b34813260e4ea88ad77d3a3c878345"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64-nightly.tar.gz",
        "size": 105949768,
        "sha256": "0e60e03c6115a87ed10cf5767940e48b81bdde1855288ecd8a322b7aeb068ffe"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "97156e830191f13299b2e9ebeecdd129c4f54055bba62922b509c515c563573c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.AppImage",
        "size": 150886904,
        "sha256": "999e16b084c29f1b7951246b904f098534e007d707fe5f703562fab4659f5498"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "eb3dfe4466d3087c97dd20efa515624d08a8a89c327fc571c38496a81fbed67b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.AppImage.zsync",
        "size": 258204,
        "sha256": "b201db3957305f576ad927fc2d2517d31c20adbae9a096b2044fd1b391a9fbc4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3373904eef12a526e06371e8e1c9865da70931992251d9aa8161d3162e780fbc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.deb",
        "size": 164016034,
        "sha256": "1598959d16be29b8e4175bc89ac9f1b667c843f5b2e1a0f6d6c1a1403e090276"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5480b4e74f252e4a2502f4d2b55a8f01d9ec2a69c5a7d27206960db69d724939"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.flatpak",
        "size": 112059496,
        "sha256": "a96bd2c9a902f6491589a799bf182d40c4abb6f5ebc6dd0fc1dffcc2705247fa"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "95d4eb8494e8e13dcbe390649cf072aaa8287fd080743da5df55a1c8de2a6627"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d7048fe13f4c5d94bc73aeb18f89c817fe77a22b112e03110fa862eecb426465"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "2464f64196ed0226b5c28570c28f11dbcec4e7173b7d9285f6d2abbd43ce687a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.pkg.tar.zst",
        "size": 121899630,
        "sha256": "d2c707fab4a7ba2481d80f06495d1aa2dc3b199bd5b108d23862cc6a3bb54353"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "da42c7a3e584abdb02a961931a4835d4f52602b9b383c5f8dec482b978914f4f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.rpm",
        "size": 162927531,
        "sha256": "33f906ad8738cc632c4d3cdcca6c92e73acae76e320c04a16a8d8e519b2fbca2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f8cb99008c6e27ad08d17526e470079edd576a012b8f2f6b5fe608294a570168"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-macos-aarch64-nightly.zip",
        "size": 97933304,
        "sha256": "7439b2c43a25af437aec17ac47437a4a81aaf9a1a4091329d3350f28f5d541bc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-macos-x86_64-nightly.zip",
        "size": 103435810,
        "sha256": "e590302e77b3926769ad165da045093556f4e2a8e9674e54dcdbef58e5684091"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce-windows-x86_64-nightly.zip",
        "size": 100794500,
        "sha256": "9c8cd83eacea1ab30feaafb4c1d3882d672d41076a1a3f2c4b2929e144852f48"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17098,
        "sha256": "5574e6526d0cc810a05aa7b51598652ce72a47d24de8076a02dd656f1e3b5600"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "d2d8b88ee2bea173a4e060d764a4f282af74a82705aa0cbfbd63dd605bf6045d"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "version": "0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "publishedAt": "2026-12-28T09:36:55Z",
    "reconciledAt": "2026-12-31T12:16:25.949Z",
    "assets": [
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-aarch64.pkg",
        "size": 186601722,
        "sha256": "3d9379f54bff49aaa18e4790565804e04e36558ddcaa789cb08d7db51252a901"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "9b14a1e38206880727d4916b067a5574849bfa635590dcf203401746ad4217f9"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-aarch64.tar.gz",
        "size": 261968755,
        "sha256": "b0bfa0c5bb49951a45a98e14c198591ee5364b6b275db0945e1be5e4b3b16f95"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "da281b3b306fcdbd752f99f877b3c7eb133440b30d2d8eaa686fa482849f5830"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-x86_64.pkg",
        "size": 183598032,
        "sha256": "6a667e322312fd87514c153febde2ef22b2e1a38331518a2523f7c862339696d"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "99cf30644451316e6ab752ba99f7cafdb4a26097f93ebc475079f2834b8585a2"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-x86_64.tar.gz",
        "size": 258876307,
        "sha256": "9aea3fcf673216e4aa7facf43464f156d5c04ff19b9acc02e90b2d825970da38"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "db26eb96ba70e669f4b2e1c080777163e956cecc54040f3f3c7a253c6c82b46b"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.AppImage",
        "size": 156736008,
        "sha256": "b92c01ac01597b0732128fc7ee0421c94833bc40af4d2bd6922c64e94a8c0149"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f3fee02d93f16d56c55f42cba1db780d0af2bbf3a0468ed7893b04e49c93adb8"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.AppImage.zsync",
        "size": 268204,
        "sha256": "9b1953d5478ecf75ad66a3746270eb32bd65e745cea9d20fb0ac4c4fed7d5841"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1077b48dbd7e1119853bcb8294584cbce129188e479c3c21b44c2b6ecfb24d95"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.deb",
        "size": 173125858,
        "sha256": "810df311747a5e5226f188db1ade9b92904227f367346f72efbfd4156ca598d1"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "39981290b71cc182dd25ccacde818c6380011a58c149ce6e6f111af7110122fa"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.flatpak",
        "size": 111837976,
        "sha256": "c3eb704b185cf90268646bfbfef7656b4dec19bfce9148d640c4cc03883c492e"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "10484208cf294f9db65ef7397c7467b4195d541ac2337adb93bbba5c5fb56bd5"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6e60ee918749b9cc98ec4a569a6c18ece4d104cd93d04575aa61eb0a56eafd3b"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "8aa8253ce51525a2065baa479134c120a7cfef8c02e94f80f6f7be247e3e4dd7"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.pkg.tar.zst",
        "size": 125679633,
        "sha256": "af3038b7db09765df49dd5a3f6d5f1a44b77048e9ab44d8d1462adeb63b70192"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "406a1ca900ff987f22a2c6ae516620c14b5120284a492968e6ae548deeb5578d"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.rpm",
        "size": 171782470,
        "sha256": "6bd623fa3051c804f4bf802fa78f56d395b7d3929025267a519b6952da60e029"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "75417bdd4a130c5c854da02b3eb1354bafed8cf69afa511a074b24957eb2b84b"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64-nightly.tar.gz",
        "size": 95904850,
        "sha256": "add5a01582d3f5eb3549053374d1abe3deabdbb8bff9b24fb6f2e7ce4f8b8348"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "f88387cd14116ee3ea9853b9d670d37dedad4cd641517098be5ab767d2d0786c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.AppImage",
        "size": 165280248,
        "sha256": "1b6a8b7ec616d6a44d2ef2c194980a5be53f4de3befcb33acbf7ca5445e770e9"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d86cf31a379fa13a7c9e367a438cd5a3bc52b33a27ca8a15c97f97a9e8c74c6c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.AppImage.zsync",
        "size": 282804,
        "sha256": "82d2020f2082c3d700f26bc80b853fab7e2c08adb7a470e12b7f7dbe90efdef7"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b0b12211560460dae8f18bf3d5745e50b739be3a61216399f511a93fba7178a3"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.deb",
        "size": 180378566,
        "sha256": "09afbe230fe0a788ee39f3da5408d494ef8b3c7ffbc02cf510b0b3036a3a80e9"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "76a41b9865ecf578e607645869f7cfa3dc32ed4f46c50e10d6af554be9598729"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.flatpak",
        "size": 121156872,
        "sha256": "b6cf21d41415d5a71b4bafcb7d6583cf09da36836ec97b57b7575a4ffa1f5a56"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a56baae7071e1bb4dbd57d446c5b714517c78b51eeb28a87a0e6e41a1e032ad6"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "195fc14c96a1e2e5e5f296b357e9120f347134bdd2b1dcd73f7252bb27017eb6"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "88ca182ec6c049b35163eb5a66af8c36de83bc2a1c768cfecc847d4dbc31633c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.pkg.tar.zst",
        "size": 131694134,
        "sha256": "d604bb5619f88ae50f063c65001f821688010323c1f7bd3855b26c8fe2a3df4c"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d9ece58ab18504b785ffc0c4501615d52be916b490818d015dce13c0afa0a205"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.rpm",
        "size": 179326488,
        "sha256": "897a8eeb37b4abe1dae0373a956451fcee6a65a473034b491b41473b279f9cc5"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "dbccddaef796dbada9353a3584f50af518c5d642d299267f1772c4c41e11d126"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-macos-aarch64-nightly.zip",
        "size": 90432973,
        "sha256": "d6875c247bf78d15551058aa7f2ecb8a6f758468f547ac40b102d3bfee60dafd"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-macos-x86_64-nightly.zip",
        "size": 94591166,
        "sha256": "f5e54129e8f391904498cf3686c0a207362f6a05ca052e427331ae154d19d298"
      },
      {
        "name": "lightcraft-0.24.0-nightly.20261228.52248509354.1.g14129a20a920-windows-x86_64-nightly.zip",
        "size": 87802328,
        "sha256": "47fe851fd0dc244d21489750477df366c623a83a4da62530e5dc31126cef918e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17216,
        "sha256": "5300b9c5da3e5c8f83bdc125553131d8d828877b22d2a1150e79acddf4291fcc"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "26eb55c7014ec20eeb40f38fc112df50b30d485dd706b72c965f7a623291f64c"
      }
    ]
  },
  "pdfcraft": {
    "tag": "v0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130",
    "version": "0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130",
    "publishedAt": "2026-12-31T09:52:09Z",
    "reconciledAt": "2026-12-31T12:16:27.206Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "f85498961d7512cee032b1736e4d0ad19d332964cf8660e919b4d2ac68c8eb7c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-aarch64.pkg",
        "size": 86932113,
        "sha256": "e9f6673db9ad2fd0033a2827854b9236d31262008dac371299bdc7c2d2ebe4d8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2a1aed40b9aeb9f032e5f092f2eec6a454770c187abbddaa22a37ebfab4c2ae3"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-aarch64.tar.gz",
        "size": 125198012,
        "sha256": "a0915d34468604c22d86b1466cfb482a67836db58b6a590d76eb97b61fb21ee8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "541dd08e36ee4423be6ea07c62b422528d8b691e6a7e06e84ca6c96d8e6fcb4b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-x86_64.pkg",
        "size": 88426006,
        "sha256": "ef24ae8b770009df42eb0bb3f05f3593d3a5c4984f97f0467e975640d2d0ea46"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d4b9d7a504b8902cfcf2581f01d49ab34ec1221fca70b7d0d69a3ab2a8e4a60f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-x86_64.tar.gz",
        "size": 127207397,
        "sha256": "eb2a88f812cff1cb809fe39c698c0624e9c94f4a4f503080e57d4a7b9900772a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "10babddd63e12d72feec8031d936174c91fe6ad2539584b29022e21d6faca0a6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.AppImage",
        "size": 164731400,
        "sha256": "733a20e50c766ac1a599f8731f6ab2e17b3825bc33ffe1b2464c5d3770131afc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "992bd17e3e48d7de759465742f8bdf3d7ede6b6dfb83f0e16c5d318a9a87e093"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.AppImage.zsync",
        "size": 281864,
        "sha256": "5c7bb4817fee77b2736b8c648f18e7cbc97b414f5958405c1610134d363a7dfc"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "986f7001673cf833a13ff1e75c72c142aa21d12c66e94d41cc6afbce16e2b6ba"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.deb",
        "size": 181883708,
        "sha256": "aeb51f8be026702a384d6e3a6b1621f69dfb1168e43db0de0bad83364b6134ce"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fa3c6f3a9fefdd47f4cf7334dc2ac1b52394da3eacdb59f08a2229cc2bec4c94"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.flatpak",
        "size": 117492624,
        "sha256": "b21dd6168ce4600d32989b66d180291430aa2f2b2bcae2f48d0a12e1dd3c540d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f82798c35fcfa875928bb32b4df55b1b1de66fc5f65beba32b47b94b99cb6b4c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b65a4b3038a0041ee0d92394a9a0a7d400d5078be3b6adf94d96cfbc5346fd3c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "91678a4c2dbe39139c0d42bafcee2ae5fcc02833779872bb0e349ba0678b846c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.pkg.tar.zst",
        "size": 129289486,
        "sha256": "214902feb34147d9feda25ab55cc2dd19d571ce830a33ae2e23e0a800dceac14"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "609d3e0bf9385a74f69abb0a0ddfac81ec6ff29af855b6df6b9ca562e7b1d28d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.rpm",
        "size": 180520420,
        "sha256": "8b88263bd0e266bd1fa75f4d9314371d41b9d5480d2a1767178ef8896d2701bb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5030c4ad6deb650f082256d56870b032a223f2e1e56374a523d713549cbe7c04"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64-nightly.tar.gz",
        "size": 122898990,
        "sha256": "5985280e46891ad6f2bed39ed1b74ec413fa91679b93ce063e901736029bd8b4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c657f1ae4e68047b62b5f7eb0585cbdaeb736d87ef1167cf93c5bf382974cf29"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.AppImage",
        "size": 171010552,
        "sha256": "01fab6edf2bae3ff7b4692a8df2dfe491a99686b9df0b7709838445e34149563"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ed0e12ad057ce5bc3fd79de7c2c67eddf784f23c7bf123066891817d037b77a8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.AppImage.zsync",
        "size": 292593,
        "sha256": "dc4d3f43df18f066a98c59e332161825013724ba77642018cca848d3b6af5667"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "62f48999c93b6365b74e27fec50d46846b85e69e1075894de4218529701fa673"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.deb",
        "size": 185994816,
        "sha256": "394ba922029082a3ddd279b093787aa5f9a2c1ab80621390e4604d238f398ac6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "63c2120e21304720093a6bb3aae154c1ee11d5abd654ffd21a622527a1b726fb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.flatpak",
        "size": 125716528,
        "sha256": "2dd9c6689671d2c5ef1751e6abcfcfc0b8f0d6eef351b842c4aa1aae757313c2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "7c8439a520fee283a11273f85e40845f12d790be781588c563a3a7b0e4cde2a6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4dd1f73d2ccecb422a93f62ad05af08ccd201d135db6653e1c4dd8adc1b56f7f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "882f988089988ac6c9cdf7938cb42527df8990fc58a2f0b37e9b2f4e1b2a9cd8"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.pkg.tar.zst",
        "size": 134040175,
        "sha256": "36b9f6f1d7edee5f34ab704296ef9c56a80244715e4fe45c7bd14ec77a9bd031"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "52c6826727f662bac320b1b198baca035cee67396f9957a5de1fd1a06da3bc80"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.rpm",
        "size": 184999378,
        "sha256": "697ea9bfc08cdcb24d2b5841f54f2e2d187121ab07dac636381bc3e0a449e435"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f929a79758893a4db278cec800f835d1daf032f8896182b09638238698e9e81c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-macos-aarch64-nightly.zip",
        "size": 113760490,
        "sha256": "daf9d2dd9ab06ca98db5ec31f067671550f871fb9cb36b93aa6d94fefd18e0d0"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-macos-x86_64-nightly.zip",
        "size": 120125886,
        "sha256": "5e2387332f3879ac3f166f6857ed5ac61af1215ba5712b679f85c6c4d93f1d9e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130-windows-x86_64-nightly.zip",
        "size": 113053864,
        "sha256": "891bb343899cfc4d59d3012ae72e9dae3a8468a710354e3d59669c62db7421d9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "02222e6d77a3038311d434a56557181ec63aba079813d7c1bddecd09935aef71"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9",
    "version": "0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9",
    "publishedAt": "2026-12-31T03:25:58Z",
    "reconciledAt": "2026-12-31T12:16:29.037Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-aarch64.pkg",
        "size": 50282845,
        "sha256": "7fd5c147ca768f51c7bb94ebac6577ac0ce1b8878dea5d76c7c37556a980da07"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "69192120c7642014987a519ba228fa249ba2fc4db555e3c773a425eacef30862"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-aarch64.tar.gz",
        "size": 70409210,
        "sha256": "72dedd0abe7ff0318c8d3b57e136244c0c51c121c750196b95eadd3b039c2ad6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6c69c7b05dd62bda8122313458a99042762e4dddc2518993e4ee9a3142eddc99"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-x86_64.pkg",
        "size": 51303238,
        "sha256": "3b85be02b5ba9a1cadc338aac05ce810697591d02421347a5d43346eef2600f0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "92f56d60cede1bae6a7fbe76ec6f96b20d5c9a7a798f1899fc0839877d72a122"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-x86_64.tar.gz",
        "size": 72045021,
        "sha256": "4e4f24502b8c8924c57f0bb37e120fad81e08999ccf0c5196c5633cc5dfc6533"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e556245479e1ce66b602b8716246de8e4ebe46cb65012b10b572b4146cf16e8e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.AppImage",
        "size": 103983624,
        "sha256": "2250f009d0c4a717f1b1a06f9e6ac92ccc2df70815be86f7b091371023d8b436"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f5c3a7ddebd074d6b17a560cde80480c564bf77a3d01b3c8b9c1d1beabb9732d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.AppImage.zsync",
        "size": 178053,
        "sha256": "7d9275379eab1c53797593c07c1dede0925f271f3ad1ca71e75149d0c528a4e9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "83b4a40bbe727bddaca4f2712d4572f95e0d41e0f863ec1518455b2c484168cf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.deb",
        "size": 118361940,
        "sha256": "0f860a806211cd0ca9aa2b4b5eade98733897420f040ab250fe280d61bc66eb6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bc730f416f017962ce63b394fb44d67b35d792f7bfa5a04127d4b200b0967a96"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.flatpak",
        "size": 68917824,
        "sha256": "9aeed847f33b10bc5a77f39b8046262bbd9f81d30882e534b3401c8c787fe667"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4f46bda98a2c23aa5b3414c2a277225e85f0fde8b405e2564abfc39fa931e2cc"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "d7b1b029eb4a3d1979fc1dc32dfae48136ff47f6408fc2dfda13ee0e2785d7a1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "6c5a80badb227e8a1adb533bc1c08164d228e095bad9217a43251bce103523da"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.pkg.tar.zst",
        "size": 80351556,
        "sha256": "be86da7c692a2f896e323eae0a9727697f7d3d64a8ae4fb5e3e268afae5e5127"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "53a0d3650ee646e650768ddeb3433a0e52d37db7013c5d3f8dff22bcdaefb067"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.rpm",
        "size": 117075454,
        "sha256": "11e67d820938f62d20e6f7540c26ab30b671078143004afa7c086eb78b6ed4e0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "eac2dc88eeeb9df6f8bf73e94d0ff918a2db032a2fd8cd2dc8e61ba40daab4af"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64-nightly.tar.gz",
        "size": 65319520,
        "sha256": "b2363a0be5c557d2f191dc233a7467f61c9ef429686378e1848f9ac7153b6868"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e4747647f3c72782e2dbf87cbdb3d34f7c0109162a136d8f500d7822df3d263a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.AppImage",
        "size": 110230008,
        "sha256": "26d3d053231bacf86094ed1e649f0891ef8e4e48d3cf2c5f9efbf08fa27d2a8a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f04a28a1b8af1138e67413c6aa621a15ec9476f90093f95273fe4aa918c5c773"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.AppImage.zsync",
        "size": 188726,
        "sha256": "709bc92100087f2ef39dc1e72e538340cbcc1e8e0857d5271b6b169033b287cd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "713c2c93e7f4af2962a44f03de61b51d08d539ce308f2816912701ce7d183a2d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.deb",
        "size": 122393216,
        "sha256": "be560fe1bb6c62049347f9222e5b7741954711bdebca70e8307565f50aa226ed"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "7442c77fc746f11bfcfd7d31a364cbd2d07e3600e7e318dd868ede9ce1e48118"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.flatpak",
        "size": 77238256,
        "sha256": "2f7b47417058778095b26fb9a3c409ed33a232d6970c1e525bd0c241a1dc684b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "15ede15f28332141a56a17aeecc664b2b42156d039c632b1808fc46992a97d95"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e6458754fea19dc7bbea73e3940f9ee71894c75120a3441004f22fe32148bfcc"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "8436959de572cc417dd4eda9f9acdb6af1efcfd2d8549636f6b5570be8808e21"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.pkg.tar.zst",
        "size": 84243535,
        "sha256": "3014cae472b8d770477ed9f05cc2835f713149a6691deb14e999a3eed06a73d4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5f1e3cb716dc0a1e0e602c17d6f6b1e19c7349ce49fc0817a42f89e4c2f31d59"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.rpm",
        "size": 121533440,
        "sha256": "79c48d4107d7499148386ca325d09ebb4a6dc842118af1ff250d5aa69d229d08"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "96212b4376e0fb228f6ecab7381ac58688702434aecea45054b0255e6c92a889"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-macos-aarch64-nightly.zip",
        "size": 57645558,
        "sha256": "faa996c9f25a65a8da999795f3c2c58d8318126242717fdbe450651deb5f1f4b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-macos-x86_64-nightly.zip",
        "size": 61722733,
        "sha256": "6975acd85d16971bc55ca710ded0a07017abcc12cf23b7df938fef3fc7a04372"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9-windows-x86_64-nightly.zip",
        "size": 60721401,
        "sha256": "a2972809fb3c590a2505cfe9a2c49aff1978148da4a635cc4d2e66306ca7b509"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "79a5a90efb1ad89dea8656f48f2404ebbff4521dec6a3de56b8fc4045e1cef36"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "c1d770598f468a7dd6c094fcf9506e74c21187d6b693a6c228f2236a7f61102e"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0",
    "version": "0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0",
    "publishedAt": "2026-12-31T01:17:24Z",
    "reconciledAt": "2026-12-31T12:16:29.857Z",
    "assets": [
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-aarch64.pkg",
        "size": 22107863,
        "sha256": "7e28f8c8d4095e0c8e3b24d7911416ac659e07340c8b9b840f23988fa77bce52"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6f3f2ec006a3953c481d21f939272ccea9c7f5df43df79ba68acb0b36a833916"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-aarch64.tar.gz",
        "size": 29742448,
        "sha256": "d1a436e87134380d2730efd31d765883890347f1186f4b276bdce109785fb719"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ddbd16b55422a921ec4c167c54322d3cf9f0c82d9c5cf649a44e344b4e9ca9d4"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-x86_64.pkg",
        "size": 22762378,
        "sha256": "bf3f7f438c0e85df738c951f67192c3741d7f4ebe14c6c7b82c37a5f6c3733ce"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "30e628720ce4eb505b37e563008ea8757fdbf1794b69baeb3e015287bbb36bc0"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-x86_64.tar.gz",
        "size": 30607607,
        "sha256": "fee8f3e174c2103ff67c1320ea93d170deb4884a0148a11d044967870bc389d6"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ef32e34927adc299feaa5f5f6841695e5f853c47de15aff51141b94eff980857"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.AppImage",
        "size": 35977736,
        "sha256": "78afb85dff9f53faa4afcbc69e4cedeb837fb0e9ac5f2189bf3653ab8c92893e"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e84a055801bbadc470f99602e16a3820fa4f9686ed7a0932a78f6fd58556d404"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.AppImage.zsync",
        "size": 123311,
        "sha256": "20a40256824fafbb47eaa747b58df35057722a3173cd8a8ca9fc3d5c934ea9a5"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bc6ff5eb8cf1bcad73e0b4523fc45439ae38721a40a6951a7fa558292fc5872d"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.deb",
        "size": 39745802,
        "sha256": "7d0cd10a2c5e1e685f4a598b71e0dd212f06a379f98f630cd12b0e9b605af2ad"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f98bf44e8b77c27b303faf9fdb1d3e9c547db6868fbeb4bcc918441ec70dc2dd"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.flatpak",
        "size": 25743304,
        "sha256": "03b0612fa353d775662b8d81346329d99c4931d0a27d8b2845c36e4483bdf40b"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9ab8cca576d8306eb5ad96d054241d71c9d8a825e7a8fd471480638c882b1b46"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a40da5d058ee4f50eafa3d6190d4959ea347c91fc19376b1b50017dca85155fd"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "197622cf63a1b039d603c13c02fabeb39edf9dd17147a8792c52f593e904e723"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.pkg.tar.zst",
        "size": 28475751,
        "sha256": "3d6cddd5427de2e16f190e8766dd4a8c1c4cd3b47b8f8f0e82163a63af508a88"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "842d96774c8e0d5937e1a5fa4d450278de4c60933d313a038ba77470b8669511"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.rpm",
        "size": 39327739,
        "sha256": "062b221c71731c07dd6025292c3f24256655ba103de0435eb4c09cf4387f0c02"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f3db201462cf3409ece2d20f9e824a5f405944194dd4ba5e1a2ec468293d01ec"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64-nightly.tar.gz",
        "size": 26585362,
        "sha256": "2ee185b3c8a3adf601d0ac78fcaaeef9ff8cabda8536d35dae12191df97d9c41"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fedc377ccb1b569c44e49e99accde4f0a5cf3e039aa7578ef7d35ef0c787f4f7"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.AppImage",
        "size": 38504952,
        "sha256": "cd07691d373375570350a92b62342e00e756c12ab3af165a4ab42ae42d05ee55"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "df2e65a1b59cbb9a2e3c6cc2c6a36bbea8f6e995a0711736b408caf53ad6aa2e"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.AppImage.zsync",
        "size": 131947,
        "sha256": "95b49c8d3f3055c164ec83dadd3b0c54b161ad7eeab010f7ed690ee1be117a25"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d86645c29e7a822f9c721922d3d999117d927d68be6190c1aa5d3843831bdd82"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.deb",
        "size": 41656686,
        "sha256": "1cb9a5ab19636c9972884a3a8c7d2a603ed191d0fcc660881d712fd3ef8d80b0"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "900b5ffb801f77c4aafffcfb9c5a84261c41758feb4403d128ad8bdc9148170f"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.flatpak",
        "size": 28992888,
        "sha256": "12fccb6b8011c663023532d0d2614d1866623a9fe4d66b0ed968461183825fec"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c7d9055b3c47e0b594fdea28a52ac5ffe13ac9529a8065d6b320a99725e6ff31"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "40c3c7dcccda2e86e75f8d2ed2bcc9dd1dd523bbf89b3fc6de7fb874fee48086"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "6fb9318a0d3ff3940c4d1bd6704300a97484a23eeb670e5681ebbc72e1c70af7"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.pkg.tar.zst",
        "size": 30839716,
        "sha256": "cfce8ee9fa01dce92f0a995e291710cacc8942bcd51bc10383021ffc675f0e65"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4671ed7c5a432ba48be39655433c66b5062e591ae69cc2638a155a6ab9148f19"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.rpm",
        "size": 41378093,
        "sha256": "aa16c3f24ddb1e2eda0db10dabe1cc33d65ce97d0883ccc9cbfbfea12371799b"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fa90455499a9ba9b755707ec3daca010754b7f2b520ce2fd890988e72a57ea14"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-macos-aarch64-nightly.zip",
        "size": 24172192,
        "sha256": "80eefd47a07f9cf699f1ecee8675865e3224e4784dd7fa7853e9ce478df3aa33"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-macos-x86_64-nightly.zip",
        "size": 26147866,
        "sha256": "393ce12d315da42cf32b450563c8286bb8fa863608bada0f8f15838ec778d7f0"
      },
      {
        "name": "anicraft-0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0-windows-x86_64-nightly.zip",
        "size": 25755138,
        "sha256": "2db3813706a9c1bade21004aa7794b5258a4f7f877fb60cc579706acc9bbf1d5"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "be3cd3b2ef70da0b98cf3f4d027cc793b70c8e727cc8f7cfcdd1b30f2da625de"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6253,
        "sha256": "79423e81d8ec731f2b8ffedf487dcb381e9da472ec61f141e56286377949abc6"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "version": "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "publishedAt": "2026-12-27T03:35:29Z",
    "reconciledAt": "2026-12-31T12:16:31.741Z",
    "assets": [
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.pkg",
        "size": 86148194,
        "sha256": "5e06526dbb1e0d3129f398db2c370749f0c499ac20e8f50e7980aa9c3894d1d1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b2f7cb89c3df1c9115252eaf27b36b113b5ed67952e5ccddfd13117113454a86"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.tar.gz",
        "size": 124056921,
        "sha256": "093a006a4c3f1b52c38ab46af9534c2bdd87c7df3a701ae11d37cc4bf036251e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "37447703957d14098466851f8ec6c8686097bc70ffb56ef497816763c7a9d2c2"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.pkg",
        "size": 87575444,
        "sha256": "950acaacbc401c944a9f716c6b4388c2c5830387240eeae34d2733a235ed021f"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cc1364af85f54806a6926c995f84c9ac2b25790299bf5f299dcf59f74654a502"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.tar.gz",
        "size": 124154016,
        "sha256": "55e11e0eddcd31b9df20f0982ae886e2607401c19a329c59529a49ce879464cc"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bb3470dd877f557cdb3570a3736ad7cf3ec4c36280d1f5b3f7c83eb9641604a0"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage",
        "size": 176806408,
        "sha256": "4f06f33e82afe15e657522d9745e83a6797f49e380c39ec8d3e0613a31e7d035"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b152f898832b62e44040579dd75b4bb6a2b72b90705fa7cc494819d5317ec097"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.zsync",
        "size": 302506,
        "sha256": "d43eb47bf22e3a28fd0f86492d4d9271f44f294c24f2d0696c75e8bf85670ea7"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b6390ed7619f476b368c6463ffbcc2bb3e65f666fb8daca911982a37d7fc1d1b"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.deb",
        "size": 195254510,
        "sha256": "817e76c230e043fcc962478b578c1f2c6ecb37421076ef9c91b2a52d310bca1d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "3832270c84c356cb0091f2e205cd248fd78d6e98b1bf44ea03ff16fbcbc08918"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.flatpak",
        "size": 115181544,
        "sha256": "d095465b48a853135388ac45365f537d4e686883b1a4d53fd26e0857dd65943e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "92c8f8f96f993f8f6dfcc1c43fae2d88656ad880dc21ea9980f40765acf4ad7e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "6977e1f1478d39aaab25945794b267fce663c1737a7d29c632ea363bf73aad3d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "da6fec331b60e63628845c6a63493a7a89a346eacd2dce57505b113486035767"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.pkg.tar.zst",
        "size": 128735306,
        "sha256": "90cb0d58392a0ff965f90ea796a42f13f3fd1adb3e19bd346d7bc88c8517565a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "94f4007bb874064d1add33f18b96507f8befe1f92dc96695eb236fca36229f87"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.rpm",
        "size": 193665348,
        "sha256": "9eb69772a62f61a09b880a25d791c45115f1d721a6c7b03119fee28fad738150"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "eb6212b4b7ed787be672f5563f7aa0ad244a74fc64482ca0a0891542c816e43e"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64-nightly.tar.gz",
        "size": 123980235,
        "sha256": "e5600cea6693c283adedb6e52f07f92070920ac26ac77130045557e1836e55a6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "d00d397055e270e956765c264328bfe7abb2cda3708bcaa9368d6723bb9d64ca"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage",
        "size": 179747320,
        "sha256": "5db08627c52138ed11627700033933a139e97fcfb2040cfa23e739522e528ce8"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "650125ce9d4b50a156438d6b7f998072093c561c0f259347cd517b4b1dc3dce1"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.zsync",
        "size": 307530,
        "sha256": "5aeefedabf5297f98be482cc0c86553cee30628c48da82d656893437f7a01b1d"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9a1f05c60563098d6ef1a30a232bd5ceb08cd613e2f8fa6a426252d4ca7ad94a"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.deb",
        "size": 196063090,
        "sha256": "ff901dfca63e222b8d37eaecfb668a39d775bfb6d7effa67c9e7c605a41283a4"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "78c1a2e52f2a7aaf38025950a2bb5bb72d6689f31ffc9a8d99db526ce40fe7c5"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.flatpak",
        "size": 123016616,
        "sha256": "eb7538354dde8f0c800026608bb76ef8b511bc9def91ffc453a3ad7fb5f72f47"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "effc803e8b0e7339829b7b291ddd6d92c184c0c0512baa8c02cd8e46338a9a95"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "e2c3487d2e7da0b5c7259808ba1fdccce5dc9bd95fc9e64cedc3916830138226"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "2ab68da982902f324124e8ca6e7d5e8534bc1a69345edffdde43d4fa0748b8e6"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.pkg.tar.zst",
        "size": 132953265,
        "sha256": "9e3b28d6b58aa4f446a5379f30132246f1645cc91fa5b751588b633c3fecdc65"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cabea8844209d55e90f273c3db11485348fe5231c17ba9bca7eee108d6207029"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.rpm",
        "size": 194807393,
        "sha256": "dc55cd0af79ce874c711a0f41367351b9b86841d97c87df5fea91579630d6435"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "05a88ab9f987f9717eb655baf1e01b262d2c87062da6799da3ec469f33faab1c"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-macos-aarch64-nightly.zip",
        "size": 118140650,
        "sha256": "8305b32890a2dd3dfaefeffb55259fe6e0c7dd2f0b52ff6ae9c32506751abd10"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-macos-x86_64-nightly.zip",
        "size": 121533618,
        "sha256": "9dfb99b8e2c0a00437da0b7b149c265aa94e58d6f958ce84bc2a9fa5195b7903"
      },
      {
        "name": "designcraft-0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2-windows-x86_64-nightly.zip",
        "size": 113511351,
        "sha256": "ff6a7afe06e6e2e5dc42764cb597564dcde941ad79a921a7d75b63f6e3116b40"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17337,
        "sha256": "690c589e705ba7084651baf45ccd5ea96c9ef0e712be06d7750926f8a8b98984"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "21f7029084bc319b0a95be5046c4fc302334423a2afc30171478319fae9e2921"
      }
    ]
  },
  "figcraft": {
    "tag": "v0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943",
    "version": "0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943",
    "publishedAt": "2026-12-30T03:49:38Z",
    "reconciledAt": "2026-12-31T12:16:33.051Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-aarch64.pkg",
        "size": 68611177,
        "sha256": "7f2838405a6b7a74a6871aea38e9d77e0a52eb4f431b0adfdd503a80a82dd19d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cc0fcbe253b28ba6424be3252f3f65f04e66eabca22dcd12b0a43920a0cae4ae"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-aarch64.tar.gz",
        "size": 91950607,
        "sha256": "2f242aa89d1939109513acc75c627f71b3572cf45cb815445606a1a2ee6344e8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2255cb032765417add69d5e445c140c9a4806f8f237454863f565e1694249ad8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-x86_64.pkg",
        "size": 70477164,
        "sha256": "de6b234735459d8f1264181e7fab3e9f7f69c0e2d4daa2f78001387fab0bbcf2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "44d3ac60967c2a82090235c1a110335cf89c956be552840d989db5df689795eb"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-x86_64.tar.gz",
        "size": 94514368,
        "sha256": "98404602f8e492f787194f3dcd3bc4ee5e50085b773ee4a3cf397bd5cbbb066f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5446d01b0d0f35b35346089f687f7ac966d242bb7e9b7279fdde5ff8d17e4967"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.AppImage",
        "size": 133970440,
        "sha256": "47df01790e84ded06071da966bb063fc7e2acd15d51199bd262242e14d6f1649"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "505f1c81f8100fe424c3eed1cd38223eb8abdd0d0127c8d3b9ee6c4a2fa82def"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.AppImage.zsync",
        "size": 229294,
        "sha256": "7c0ef080a2d7fde753572cfef259e1bcaeb424c9fc932fc269fc3f0911e90687"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b4951847425b8d1fcf774ab778cb8daa670800885e3a3fb3b6ed63a376f81c08"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.deb",
        "size": 148136032,
        "sha256": "412c4b5fa43f062e9f6530fd93c566a1fe23198396c1494281fc3cbda5bb16a2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "5ba65b0a4a2144e85bed6227bf7181bfa9e9dae0d1d58aa5b6c3ad2fbec29e73"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.flatpak",
        "size": 55867584,
        "sha256": "14a51b393308bd82751004eb0d9c4174322043247f59c327e23c750fbdf5c36a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f7e02aac10db46eb7d5096712ff60e4a3fa13407c034852cd53da321299c461d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "8b34c3de8df4928a59afaf8027bd55f435bf6e7a9fd4986e47ed80501bebf8ac"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "6c40c5fa30f16575a8e137e1593804593a27cd2922faf851bb9795fe537c0e25"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.pkg.tar.zst",
        "size": 107834660,
        "sha256": "84694e394a2db44c466160f13580d449b6450f0cddc630cf523994464fd9ed39"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e164060f53f40568861547a153f4a864e4da757971bc0ece74d861b74d36cea5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.rpm",
        "size": 146993625,
        "sha256": "92800a8efc651ae991b27a20a1882965cc39c2559a8fdbc9f14d76e677d8d3db"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f3236c971430312f1a89a8c4007a01618416b5e777f60a8394771170d00d0801"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64-nightly.tar.gz",
        "size": 92960990,
        "sha256": "2f3c6346c55f7c98a55f489d856d1addf5cfe96ec427792f84e4c8fd1fc5904a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ecdfb4188057f47045cb7bc499c51600a7106496739275333058bcf11081a6d2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.AppImage",
        "size": 140859896,
        "sha256": "baaa657742013844ca99b7af6b09846cd2dc7b63e5e3ffc62c825e8daa836ee7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "02c42371931badfd2397651fc2728df910b23b80c06cdfae3fa44fa5fe809320"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.AppImage.zsync",
        "size": 241066,
        "sha256": "70ae8f6346413300dcb1e52be36bf90b6192bcfa3ab6c610a878f5df52697363"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e75492ce79a869941ebe0c21d03e8e1681a09e206b7ee3603788b5ed0fce8478"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.deb",
        "size": 153656940,
        "sha256": "4241a09faa3a221fbcad3f6adb7cc73b61f28139ef8077bf4aa8ea155c4ee947"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "71815408d42e285346c695b6afe58d6aa48a644b7248b814a8441d3571e87601"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.flatpak",
        "size": 60834216,
        "sha256": "a0520317d37c5d7b2c2b38cd4a680b722960ce20c89b5bad5264b9fe99c2bd80"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "c5c91e3b5c6c1cf7d60809e85dc0703b4acae1ff8c14359483e05045e84757ad"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "0231daeb036f5cb4f90eb98a1c894aca63981db2b44b10bdab64f6810cc90683"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "4ede34e1e212c0e8ba8d68129bb964322738f6b4e513a762e6466772655cd1e5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.pkg.tar.zst",
        "size": 112837830,
        "sha256": "e77ec53c1a099d1c57cfd688df17a8b4770e084f102b5e8656c5547915c6a9a6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "75fca26b87a91bde1de339c5afef4e7c77803d85bbf93f07852f9c6ba39da04d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.rpm",
        "size": 152801432,
        "sha256": "cc805828168bd8348f090a285ade3350aa2f82760533750e8923c8f8bb9607a1"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "49d3ea9704c8bcd3896618e6dfe7525062ca91d7028bb7b580152647802be240"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-macos-aarch64-nightly.zip",
        "size": 85411043,
        "sha256": "acbe3c8f56bd368da8e1cb59c93c8888a365265ef19586a090ac1763f7e46573"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-macos-x86_64-nightly.zip",
        "size": 90061040,
        "sha256": "b3406d3386e3dcd99d0a1c7242b355dd4b35b2de36b57ef79cb1589f13807396"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943-windows-x86_64-nightly.zip",
        "size": 86514723,
        "sha256": "ccc0de1f1d474225ceee79940c0ca91e9ade7eff74ecd872391751811740722b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "fdc6a5fd8705247d942b1f1ecd047131ae6a27dc420368ad8133e47299811200"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "5ed30972d0b7da871ac655db0dc5979ec3bd3b89bcab0dcbda3bc5f6468cd040"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa",
    "version": "0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa",
    "publishedAt": "2026-12-31T07:33:29Z",
    "reconciledAt": "2026-12-31T12:16:33.893Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "b730108e4d8b97b07f9eee7f0b09803fe9dc097ba4740cd88d42bf3b06c959bc"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "76e92d2ebe062565e7291cbf0ad2067198bc786a992da2272fa64ba01171e845"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-aarch64.pkg",
        "size": 48696007,
        "sha256": "ebb48024c1965a09b989f4e830fe27eb060ec6c23c54faa0dc0b2473bfec2874"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "134a5ad23ba32094c954e44b6718717a3589788d75ff0c46315490105e8ab482"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-aarch64.tar.gz",
        "size": 68136717,
        "sha256": "623b328aa7b61bb34f2791c05e977ca5d1ce97e6d9e0382dc0cd5502498f2b37"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bc50acbce733f00c6974511a7c66241cbfee195cf32955a17b80fb6fc17493eb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-x86_64.pkg",
        "size": 49641444,
        "sha256": "d060513e291a2b4c91a3b581b3107793c445548eeb704c17d302239f6636ae02"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "aaf8ae134c407f4925e58ba63e4e3d4e22c0d402e9473030e53c6984fed38f7e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-x86_64.tar.gz",
        "size": 69867316,
        "sha256": "683f7b4faec9c8a27d234f9f2a42609e4d48cb33ec06c5280c2b0796fa182cf6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "979a6af666ef3bd46af8a1eaecf7e345b77c83712699592829e23ae031b040c5"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.AppImage",
        "size": 52857352,
        "sha256": "253df70b02854fc4ab1e3ccde4471be5ce72ec47f3299304348bce09b89c9eb2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "c2e4f05e5640b2663d1e1299fed49428be480b70afe677060a34a3e792a89d87"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.AppImage.zsync",
        "size": 181013,
        "sha256": "dfbf95262aa6c10d32f2bb4125ab078557086daa4f0c65b650c7ff3cacc46bbb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "83c51e45c8baa5fb9a1c5a52ca22f8627ec0188c3dc3988b21e1d3956938658e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.deb",
        "size": 59448040,
        "sha256": "f1adbe30f7a0e295862c4392f3e3cd80ea82adaafd3470bd799b7bbda910d783"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bd42fac18bfb1e88dc6d14bd94361813ce974724b61467dd42b6c83f353f5feb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.flatpak",
        "size": 34903384,
        "sha256": "d43128227cfdada7fff9432dca93014a6e9127fffa7fa1b12ddbbc1d1fe84449"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "16d26c458a5cb438a94635964ad71c80e96281a33834c3057f8d489fb20fc408"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "8eefeebc85cce6e0346de469809bfe09165f2a28b520c53b78a1fe3132b2bc6e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "83240bed18734475bb4f4c6e1183d3e3d7335c46a0fdd41f07248d8472a2b100"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.pkg.tar.zst",
        "size": 40529296,
        "sha256": "63d6bad9437aaec5abbb8781dbe1bebfd1b40ffb7f7dafb643dd010b3512fc64"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e852cecf49c4113687842fc2d8c79218b60e273a9f6080e202ccd8979e0d962f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.rpm",
        "size": 58855923,
        "sha256": "f00b9c5a995b2b8b31cb689e3fd91c20af752fa3416a2da3c23702dcc3a90e81"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "4bd842bfb9c664929a5db1c094737c473a9352649e0af96c4c9e55d9d2a553ed"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64-nightly.tar.gz",
        "size": 64017318,
        "sha256": "90379c943a55ac4cd4155bb3fffee2a31919029aeadc4c74f7de3972ee5dd318"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "985a2f96267eae864865f626709c7672f904c0b19b9775976e147739e34af43e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.AppImage",
        "size": 55622136,
        "sha256": "cc4ca6aa54e6a6c57f317b29f345e1270f2d507a695ce5d8a9ab76852e193e24"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "799858943f1a1104411e04a770afd1a473fd8190f0ea7c82d0e0cb5de83f436d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.AppImage.zsync",
        "size": 190461,
        "sha256": "3bd025b4ca046800dac0e21f825d35957522772d327351184e1df240c8c57d91"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ee23bec64b1d6b102a1da572cafad8dee59a78dbc26e037cb38da8444298b110"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.deb",
        "size": 61606280,
        "sha256": "1bc2d57429961134b5db7f1e75390b93cdba8d7772a765a6cb51e7ea77f0cf86"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "c4acf440eac1064d58d48eeb8a02efe1ada7bb59edfb1e0ae76855405ddd809a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.flatpak",
        "size": 38744536,
        "sha256": "7ecd9c380e1c73ab8348912d2dfd7837c49e1d5724a185e19fc421ce5b665474"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e3dcf7955ce393b00b59e439b9e9796ae0fb762dbf6654eff414672b4b6c4615"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b075a5c03a7edb7a49aa394eee792fcd8aefda715ccee2683ad46cf0c313dd57"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "12a4b29003f6bc6e6d50c2138a001d72e4300871be2542161988e06ce704f643"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.pkg.tar.zst",
        "size": 42294357,
        "sha256": "714eafe60f17633f1661c9aa619bf613019d5d48c07bfbc656796d04fe105b3e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3d27fad1a5d957a702c9064c8dab775dd75054cdcf561d2e83f43c8fee896183"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.rpm",
        "size": 61221291,
        "sha256": "aa0aa55d9e70e98ae438099d52361a5c7729f15cf09af63d094fb6330bd7787f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b5aed9b510f2e3c87a5ead86814ee7fa7a439b8b39a5adf85851be13e06b8490"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-macos-aarch64-nightly.zip",
        "size": 57837213,
        "sha256": "860a9acffdd5d44ffabe5480fbc791e01e8e684dddfa6cf7ed0833b582c7dc44"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-macos-x86_64-nightly.zip",
        "size": 62396954,
        "sha256": "eac706c1713e620baa50248b1c46434f13ad6a71556600841589ff592129bd87"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa-windows-x86_64-nightly.zip",
        "size": 61412426,
        "sha256": "f71dcc71e0b9c81994b220170bc24ce4d6a60db1aedd4f9b8144b3872b055351"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb",
    "version": "0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb",
    "publishedAt": "2026-12-31T05:32:58Z",
    "reconciledAt": "2026-12-31T12:16:34.703Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-aarch64.pkg",
        "size": 73963031,
        "sha256": "c834e451ff089b657d8ff71f53c7ef0def03e7e34b6de1ace9ed95c241da8d14"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "016c0cb567fe3b681dce76497bddd9bcfaf442e4277a8554ad498e46e8cf8ddf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-aarch64.tar.gz",
        "size": 89769567,
        "sha256": "bc3f166b5c2917e36a3029c2815183bf96bade7f63f751e439e5b2cb3cd31c3a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1dc46df8b7b6b1b01022ccbd5d1bf712f9cd2c687cbe4402884a5cb671dc1160"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-x86_64.pkg",
        "size": 74695345,
        "sha256": "58d52e51518a4af3e5fdba07892685cdc639a24a0869cac6883a6ec656012ca9"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "376eff0c01d70f1d6e8a260e83ab4a6b475708d95b0c495d6e990aff50c5597c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-x86_64.tar.gz",
        "size": 90927449,
        "sha256": "d448f433b871d67ced526fdbd6a223f5d21398c117543ee58a6aea14afef6c89"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "0d2c2059edb809f925b6d282168edfb42e3c7cf6afe802b8ac48b3ff38c42ff6"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.AppImage",
        "size": 124729864,
        "sha256": "fa88e075e158784f6af20ac15ce73ba28fd6224b2b00affd2a5dd8e5a0f280f2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "93ddbd2df689a6582afec8916fac8bb0dd6e9a9db8e0d9f14dda2a58235ae415"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.AppImage.zsync",
        "size": 213510,
        "sha256": "e12df59cb928001279e4c3229d261ffea7bcfadbfb88d93c362ff709fcdf406b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "88490fa799623ad8d84d6e7bd5a77dd2a0e3701467520735a8aa15306737c3cb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.deb",
        "size": 131734638,
        "sha256": "9443a9e63a0c4009bc645da5da15575d0ea5c79cf1b0be12686fb4c5701b0d63"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "288598339c2072bd9d4718b19c6720297cf34a0ab8b4dfd39af437ecec63b953"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.flatpak",
        "size": 105992768,
        "sha256": "3134ea743c186c4c2320d703c119a71dc6c389e2b4630339bb3ec0ae306e801f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c4f543f624bfd73299d1a25105abc40867b205860528411874763b0f4d19676d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "1474e6b14c3321630a6e60e287ee9a612e3eb2006744fcfc0cf895bb9b791e36"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "a2b4f674050755430581c01313fbe27337df98c19c8d0fdce6901be8a31c4233"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.pkg.tar.zst",
        "size": 112493429,
        "sha256": "daac3af22223eca22b5889ff9d7b601d4633261a9a670c6aa2fb1b4ba52037bb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d3eda7fb7c77e6a183490160a6a9eac22fb370bae5e43c01a11b830c3936cfe8"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.rpm",
        "size": 131053587,
        "sha256": "ad4225ebb887e598880e0ee50bb31534fa3948d4e2c75b7b05c76fa77366b0fa"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "41fdf95f49237eec469b3b567478cf141b008d74c605f1ea79dd26bf5ca3c785"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64-nightly.tar.gz",
        "size": 85537116,
        "sha256": "b851065b8b933fea4512651e4d1bc6230ab80d24dddc3ae10f9cc1aeb6f777ff"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e08ce3d57254d6ea357cab6a36e35b0ef976a2094e3de6fbde9e500974bdd764"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.AppImage",
        "size": 128342520,
        "sha256": "a0b67e246356a20d9959296a6765efa1b1688f6b2d715581d11e9e24bfe9c53c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "461eed4db71beb6d0a49bc32c2411431cae4d8cf1f2c16db49c9fe99535be445"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.AppImage.zsync",
        "size": 219682,
        "sha256": "e6c3f12c905738a508c4f937f0b5da196bfc2db4ff4121ae3040b63dbe4e8a7f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "30646f4b294d02d72c9c5644c96944304acc6f02087278b9160363c5c096e0f6"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.deb",
        "size": 134535100,
        "sha256": "c82f505125447b7d6bbf7cf24dc7abb85bcf5b36738e31a68ae9feb6863b6b7c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "29331dce54909e67370dc31f92cd886c43b4bc991b652be5c4a5d269331d4cf4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.flatpak",
        "size": 110811968,
        "sha256": "1f9ef1b23026e245101403b8ce789b52cdb0992154d4c2e3c192b3e085581875"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "83a38a4bd084cd4a4eb00ace872d3090961d90675bd170f524d6808803389901"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "066306293e330154a7efa89b6641a3bc7faec1105b8f6343419637ac27a0c1fd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "ba3753cbb5c2197eb9897a7012dc3f66c4053e2541f6afa2b6037c8050518b57"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.pkg.tar.zst",
        "size": 114928437,
        "sha256": "f9b102658964bd9dc2b148f9ade8b313ba15f2a07ee9cde5fc9e38348cf4885f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "678765fcc98c311bb9c5763b0f06a5e4b22447fcde651b8109078793c36cfbec"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.rpm",
        "size": 134073520,
        "sha256": "5257ef5b5e9751e714b9a876b2bcd6d45246da8b58a0ddb0fcead2a1ee5ae354"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ac6b94e0a56f7a0f56066d34f8a9a290cd98c53c2bbf2168d4c686c29847ab40"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-macos-aarch64-nightly.zip",
        "size": 80564694,
        "sha256": "c859562ae0f533ebee6739535e5625afd3b881b2210e1818addcf461fa44431e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-macos-x86_64-nightly.zip",
        "size": 84279365,
        "sha256": "026d3901d94c4f00336293050bb87e02d02933195587708535b12d36804c30aa"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb-windows-x86_64-nightly.zip",
        "size": 82425572,
        "sha256": "968e4c7de72431c87775ab62ded051182fb10acdf8c914dbf5482caa1afb0b86"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "5524be1ec00153cb744e2486a4fab57b33b88c9d9adfbc7621dabd66a5327903"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6458,
        "sha256": "8d0bc74d06a4dabc106bc1c32c7032510662f534310466cfd4b358d3702de698"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261231.52920231797.1.g698928a48271",
    "version": "0.22.0-nightly.20261231.52920231797.1.g698928a48271",
    "publishedAt": "2026-12-31T08:49:58Z",
    "reconciledAt": "2026-12-31T12:16:36.544Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "22ba28e6d53f93d5c926e4524d523c99618746fc46978607c823a602b8588c41"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "4640c056ab1bd4866d18b33a5bb244348591dfdc2bbb8f5b32793faf4a68bacb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-aarch64.pkg",
        "size": 91475271,
        "sha256": "e7b3832e602dc66703e4f02b6698f49f9e9d2b1c2a77eebd8117f61ac4101878"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7892117565cf26741d8b1609d2e037a5cbf9fa45842f2f4e57b420307a870ae7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-aarch64.tar.gz",
        "size": 130277719,
        "sha256": "7a5ad8f97d26cfd452cce6a1970876a210d9863d1713b12ce9d3028fbc1c8bd8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ee26028ca8f6013f63d288298a78e3e89520fbcf685f61a60516dd7afed089be"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-x86_64.pkg",
        "size": 92493936,
        "sha256": "b710fc848c666fd9fb05365e39ae4b1fdb6c8b06a2bd79ccd3307b3b467d3521"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "93120c6a494dc42673326fd816d49821f8387506f48ad18db058833222824ee8"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-x86_64.tar.gz",
        "size": 131744555,
        "sha256": "8c4070519a166428ce35f20b4755d55d4737e1e4168bf6029a0ad498b2b63719"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3d2f89325095171b73fbe8814ca9930caacad7a65666613d071f876f223bdd0b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.AppImage",
        "size": 167270920,
        "sha256": "f6bf870b939c57cdb5323a2622bc0169ecd63a4d6b5130c64405aab9d9bf4f21"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "845f643cb355c7bf3bf7a491ee7c9a9962ca10eae2e4208d2e31be5f1d09121d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.AppImage.zsync",
        "size": 286206,
        "sha256": "eefc6ee575353d2cd130f2eefaafab430a8cc95b828690f0c866f33a09d98993"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "dc93955c6f2aa8f4f4b417cbe6006bd58f65f051ce9874f091614c5a15da5e12"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.deb",
        "size": 185395162,
        "sha256": "e79de6747795657cc7e9119f409040e85544e7df185c28a3f6c133cdb127e3e4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "93f481f233adade0da5b032bd89f8400e3fe854a37f32022fc6636f41a7b506e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.flatpak",
        "size": 110919880,
        "sha256": "05fe58ea5aa9a164751e79d72c34f3f2a782748e4c70f3c92158e9089baf812d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a5c0677f6fe5f0894a372140dd0eee1ea97af9433e46acfc48f10277597b8605"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "e9913b0a263587946a300815ead1a8711db5022353b366b93c9df0da7b86775d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "50da72c14371e6ce4dd6b0a3097fda134dbf445ab7ff6c07e3ed1ce4a26e4ab0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.pkg.tar.zst",
        "size": 123847192,
        "sha256": "7ff18d9a4521d44f7574bf4f414f53d398da7a7085207bd3c9588e5a38c86109"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9f5b51e8c63f883c4c362057272f5dcaa90371a66725d97cc62748b4dd9e29ac"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.rpm",
        "size": 183986041,
        "sha256": "109074b9702b7f16e9f1e26cd45d692846b3815772c7c221807ac078dde3e5c9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c3b16faaf79df309139111218c24d71f88f864ab863aaa0058b495721d7a4e89"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64-nightly.tar.gz",
        "size": 131917876,
        "sha256": "399e4a72bf058cc2cbc228b29593a61d3409727e5ca613fd62840390d1bca2e0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "83feca536aab3d4bdcf2248d8618b7b3a3d688981dd9bd7cda114ff3afec88ff"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.AppImage",
        "size": 173140472,
        "sha256": "c32203e0725209cd4dd4b5aca65f07a7ddbd504f33655beae8657a8c6bfcbe88"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "75bbd05a02220acde080ae887b08cf4bb8a4cb41ebbf6e2c103231df5354170d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.AppImage.zsync",
        "size": 296235,
        "sha256": "c6db298d2860e42f59b220f0e1f48ac45723daee2fedb7cbe68532af9316fcf9"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e92aa699fae50941ed56a205038c5922e6aeb1b8d03e2078e70ca87a3f4e1fb4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.deb",
        "size": 189671342,
        "sha256": "6418db614fcf35b2b3d3f0978d261189e366fe648275062836e6030145a86749"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9ce5cf4f1e3b593afc197a66b7c6a42167e0bcffb036768ac2d53bd49ff8be0f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.flatpak",
        "size": 118499184,
        "sha256": "53374dcf452b42e09b96dcfd6e7217584c1e3f7a8057fb739b018570910fe495"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "095ebfb986eb9eef75bdff8fc4e6ac66a95cb2fdffe7027b9851a5824667d867"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "26a48defa2dcca89884b74c853dccdb6e384d64ca90d45bad86222a286db643a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "4a7ad2649d7c0cd3a1df83917240a0acf2bb32fc29e245244cc0a49e2494eb67"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.pkg.tar.zst",
        "size": 127698720,
        "sha256": "eae5d7bbc0d4d543b84c1cd6b74153bca36bc64648763e92a40ae44d221d7713"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "71e9d6978f2cfdf42cf59784455470bdba8f1f05c5eae13d6ce648305208fc24"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.rpm",
        "size": 188587585,
        "sha256": "6fb1b5ba2816737c6685fc13ebc3b561a913a30b682792b06638d60e4783c185"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bffe946da4601037768ebc1df17d5036604e69c79dbb7a6874bbdb46c3ef7f0e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-macos-aarch64-nightly.zip",
        "size": 121985535,
        "sha256": "d2623eb2ca858c0b5ebeb08b92a1fe66717a0b989ab71f539954d7c31b364bfb"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-macos-x86_64-nightly.zip",
        "size": 127436564,
        "sha256": "79bc1dcad4083ae6a121d68ce93dbe1fb47425fb3c2546a0e62d31f1a710b68b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261231.52920231797.1.g698928a48271-windows-x86_64-nightly.zip",
        "size": 119764557,
        "sha256": "f42aee427966b2f2cab9f1d13beff25ebb924f95c99361466bfa98e55c59f37e"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "version": "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "publishedAt": "2026-12-28T06:57:26Z",
    "reconciledAt": "2026-12-31T12:16:37.813Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17202,
        "sha256": "6ecd24b7d840c6f3d9729aea7c241ebfefbb453ba2591931a2787734a303435f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6418,
        "sha256": "3b4238b027564de94a5e5d916e055a6cb770c15e953fd00dbcfcb4803c01fe45"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.pkg",
        "size": 30926195,
        "sha256": "8748d8a4c7b8bbea5b8ff76ab0f4f927f0c3708bb41af49ab840c6aaad4b19ac"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "326de129b72aaa571f08f0a44ae5e09a5888ead212692dad870c04011bc4b31a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.tar.gz",
        "size": 43554712,
        "sha256": "d003affd4607941fae7675a95f11adc7620103401b0ef0dbf128fc313f8c9b01"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "1ef49daa2d4b557d01bcfbd8169536c46376c24d310b8f846390fcc99f5312bc"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.pkg",
        "size": 31534007,
        "sha256": "ab35c64fdc40ae4a56989797be0192de3e94568edf7089def0a49489bd82013c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "19b4153defaa0961ece1a54a255546a6dc29eed84b37953d56fcdf4bde7449fe"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.tar.gz",
        "size": 44394692,
        "sha256": "8091a326d91192d710778c8b4b852f1201dcf4d456088c536e369a0fe33c2b8b"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "bb08656b1be7650b259e26f484cd1c2c27ca1a7868875aaf9feec6d9e3ef19b9"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage",
        "size": 43575816,
        "sha256": "79ac6a4d8c19b63c79b06b932fda40d76cb42ccdfacad54ece77c63ca9885e18"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "aeaacbf8321108e21f542de141594ea3a1477c4bad3d86a092e2e647c236d6f7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.zsync",
        "size": 149287,
        "sha256": "6c7dfd3fcca876df8060fb95ea041f347f849b49fa9db4d3d5f07cef203eb7ef"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3a466dcb045edaa15b5e9e3798d42c90fd27d01a296ffd001323c6fa2b6d88d5"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.deb",
        "size": 49356092,
        "sha256": "62db7e1881093550dd91c4da343423afa3d02a9fd57add1529dc5d99cd32fbd3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4e407b742958a3520f53863cff21793a1caf1f0416d7160addc244217fba3b1e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.flatpak",
        "size": 28112464,
        "sha256": "f7e361a883e799f15a97bb8daf04a9f2b07f24bca50cd165b72f6997665c594e"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dd7bd6e561c8d18b365750b5854e8e42ac836613342067a415f6588f07fab2ad"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "48b899815cb348af88c988a2cdde9719cc6db9972d8cfcb4b907fb5a18c4bb52"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "1897ccf58da970646018a5be5e3e48f714349fa0f0d9b0e2eab39f1ed7835762"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.pkg.tar.zst",
        "size": 32190095,
        "sha256": "95b91a78eb85d5f186b0154a5eb60a00a742f883ac9d453aaea2efa47b6b37c4"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4942ef7a925bed5ba6d56378ea9f5fdd3dc4094eeb3a2d3d6e229efbfea335e7"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.rpm",
        "size": 48807706,
        "sha256": "c59c8a8d4f59bba3efa56041c0d4d3ccff24f9317743a9de9462339fc6ada02d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "64f04bcfdf50bc873bbf15b6db0d8970d5656790ba1a3bf0907d0c840c3267fb"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64-nightly.tar.gz",
        "size": 44860675,
        "sha256": "9b64d6c70175c952908a07e96ff4770977aeadea9b317b2e91bf25500a3c3f7c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "a1348f45f2ee6bda0e47dd9b5790a0da33c338d4afec1b662bd234d5fca2b5a3"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage",
        "size": 46475768,
        "sha256": "b13d2d1e84763af1d6fc7c3ff7f29e6a0b754eceb23fa8ef472d691419ed495d"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b595cb864e22d76f3939c6047e1aa1df02435d36c819f025de2935d0a426bd20"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.zsync",
        "size": 159197,
        "sha256": "dbda5647775ecf98d6d97813f1b979140e1e63b9e29146b6ec6ad782ebe0c51c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "fe8ce69987a358a01fd6b21417a1cf914038be8fd7dd973fc2dcc04c29d26197"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.deb",
        "size": 51441294,
        "sha256": "a8059fb25e4a557ba6f47a0d7031f4891cad09eb0ff5f0e5830aab183242d148"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e97dc49fbbd7483981032896b6bf2fe2599cbf69696af2a498ce82f12ff18b39"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.flatpak",
        "size": 32016024,
        "sha256": "00d9ffea0ec7d0a952a7583aac1fa936306a8a374afb2c004a9885e55d4d4c7a"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5700acc194988be528e32a274c46075c6e24b4709587e18eed51fb4aaf3dcf57"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "f6115a5807b5268303affb44215296e46871d825f0b9bedd7f8d35baa112b766"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "badc8e91f770302b82c6cf0b4e30fec3b44d80d0c4b39daa7f84a20d0030cf64"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.pkg.tar.zst",
        "size": 33091323,
        "sha256": "ebf0a57c912a925acad4d9f59a1ecef530af6546791a5710d645981608a63206"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d2bd7bbab040d8e9b1b1462c1165b3019f3de1a8b4e1462c6373c449af0b00a1"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.rpm",
        "size": 51053764,
        "sha256": "349944217127e4728da0716acbb2c887c8593b07cf78429ebdaa0296f0b14bc6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "4880ce5feab77486b5e310a3888c0560309a3b626ec935e247375c9328e5106c"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-macos-aarch64-nightly.zip",
        "size": 38514470,
        "sha256": "1366c7db738cdc9abd32f04d3b7d9c869edbeda507b931fdd7939d3bd9c8c117"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-macos-x86_64-nightly.zip",
        "size": 41281159,
        "sha256": "1609f729ac128f738a6ae557569749e057e978945d07f3546fa25004fc6d8ef6"
      },
      {
        "name": "soundcraft-0.21.0-nightly.20261228.52232409745.1.g9a2368189d16-windows-x86_64-nightly.zip",
        "size": 37611524,
        "sha256": "171f4ce71c36a73eb6e8444d4e7d5d3587c6b301c9328aa005e1dfdeb730466a"
      }
    ]
  },
  "deckcraft": {
    "tag": "v0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327",
    "version": "0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327",
    "publishedAt": "2026-12-30T02:28:32Z",
    "reconciledAt": "2026-12-31T12:16:39.298Z",
    "assets": [
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-aarch64.pkg",
        "size": 66235948,
        "sha256": "fe10652ef9479beddd92f3191baa70b0c9de41b89a089e90deb9885f42a25de8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "fe43379fdd06626a223b8129aa3ef1588985453badf754c391f834aaea76d417"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-aarch64.tar.gz",
        "size": 93107087,
        "sha256": "6b79e76db2387ebe54a81c13aa129606ff6b4b1eac1c2390bf2a2990d7583454"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "eb4a5db5f9d022642b1479e9172f27ad76fa3ca5ea9d2c7cc65cd339904aeea0"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-x86_64.pkg",
        "size": 67083590,
        "sha256": "bcb5bd88381c64fec4091a2d9fced418a2091cae014e2bf4b673aada8fa337fe"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "99e4f12ef1101a2ae4f8c03dd229519c43799a1bc549464052a29556d1f42bbb"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-x86_64.tar.gz",
        "size": 95558620,
        "sha256": "2d7db1fe38856648e8f56ae13fc5ae9bd8c50fce3d8bec422e876073acf0c576"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9a0a68efefdb26be38db0930ca9cbd9a979fa202a41232e24fdccdeeeb03df8d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.AppImage",
        "size": 123398664,
        "sha256": "b0f4ad30b96fd4447262c470ef8c838df3501616b7c85fab79bb537378dad04e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "6773ad434abb30d1c3237ab6d313310ce61df15fde0f347b1073dd9fc54b2489"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.AppImage.zsync",
        "size": 211229,
        "sha256": "275ee0b5029826820f7011d7d47de63471b65ca0c2d520545d105d68658dad54"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d49376ebcebef233d074da53ff007bbc3a1b15c103b60b1771d19d4f079d0fd"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.deb",
        "size": 135671694,
        "sha256": "d4bc53c013ba67630b8f3a92f5686a4e6a0efeafe8dddf0a2dc5d20632b384c0"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "61ee398cc5b7e2c36f549b38968aca81a28af8a8e530dab41db0ee9ddda56b82"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.flatpak",
        "size": 85198128,
        "sha256": "6cefcf6613d9aae84f116415cb4f3400d90ebe98120a5263b32776d4e30ad84d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ca3644b351d28947f8eda20a0ebc2f7cd5898f966c51b8d4d557477b1752771f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c4e4619f7953581b6b1cf7820b3f298432acd60287e6665a4e215e1c87ffd2a4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "12be6911601be52c2024a9a6ba7943ee9107e9f2f9337d4083c6bfcf72ef6c2f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.pkg.tar.zst",
        "size": 94301124,
        "sha256": "9cbb851eefa5e78db9ed66dfc6ae898387738c39765a9c93d27105d068efd422"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "36f7f7c75310205fc9db743ce9459a46b72ba13f5ea1c4b7635013382c0be8c5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.rpm",
        "size": 134887470,
        "sha256": "6f7c33d70ec12ecf25fb221bf757ec00ff070d36868452a65c721c59e5fcbf13"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a5add335e3d9d578f362772fc27077ec340826827fb990d715451f8d041d44dc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64-nightly.tar.gz",
        "size": 95142146,
        "sha256": "973b892db490335ebe5e4ae7340807bf5e41628e5261a71bc033b6bf3beebd6b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "421e0e2c39dedb638070d5e96357c84345240ca2c7d7f3383887b1f389ebcf3c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.AppImage",
        "size": 127650296,
        "sha256": "cfdcef3d07b46812a59e1f03d0a8b22f2d31bc545fe8867f427be919fa4ccc7c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "86bb1c635c2d3499a1000f23ab3af20618f28d910cda8666a6c582ab4aeba71a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.AppImage.zsync",
        "size": 218493,
        "sha256": "7586849bde250f38e4a9337edaca55f545fcf8145fa4d7d8d88ac8a06ed4f3ef"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ca4032d1a347b80b27d24f3a8faf2ebcb0abf456cfb06115cfbacc4fd0c8b395"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.deb",
        "size": 139764440,
        "sha256": "f392bdf0dc45303aeece3a4583e07c469f9337508ad76b88ea55b612956b907d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d36b2513372084e528e5c00a0a0b7da60164c79767db9699b06f23c784a85078"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.flatpak",
        "size": 90437184,
        "sha256": "8695a4371afc578e0e065024c51ff99fd788b1fc1f9700e69447e3b9fcacb996"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "27da743c492a27a5ca1018374ccc36884f248dc42680b8597839a6ac9d87feea"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ed3f2f7cf2cba931d4b2e1ccbb7cd72556adf538cbeeffbe88386892427a100c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "fbb368d23b060b688d4ad1fc96c39d114214959d30152d7ea378210889d59f5d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.pkg.tar.zst",
        "size": 97434151,
        "sha256": "ca218a387663eb26f9d44de2e82091de79a6d6650ccf6c37e4a017472107090c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e40fd23f2c60f6e92240abb1dfa49e5b6e2dbd4ccdf0c331aa9e4019c23b0b43"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.rpm",
        "size": 139161876,
        "sha256": "25e36a0e4dcd3b75de824911faceac51778122705c65c8605a2d788804e3fb1f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "d535951db567b7d6fd37d6bdd2960f9d4b1da8b432d0ea67602b20a494086ef2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-macos-aarch64-nightly.zip",
        "size": 86602440,
        "sha256": "7371253ff433166973e6692af11cefd9d320a3f8ce24b0acdf381a24f7093926"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-macos-x86_64-nightly.zip",
        "size": 91704593,
        "sha256": "6e83da9dd0047e01c4998e1f6c01881a3a45db7d3b0f05f1e8d2e5f744eba255"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327-windows-x86_64-nightly.zip",
        "size": 85970318,
        "sha256": "fddc5720ab2b5031414800f23cdc2ae270609dc4bdc78bb7710255827542622b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "b7a0fc846d992535c518805897e76311f12db5ea9b7958281937f71d857a7773"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "83130cdc59234c9d0701b6e6b29c1079106a58ab7dff22508e5eb99c9429b629"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30",
    "version": "0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30",
    "publishedAt": "2026-12-31T01:51:56Z",
    "reconciledAt": "2026-12-31T12:16:40.881Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-aarch64.pkg",
        "size": 48011480,
        "sha256": "31d42150cb432f7afec031a2761bab4737ee384fc49e2ffdd3d97d09ffce26a1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d15e10b3272934396ea25196901298dcbdbabe921643aade6baa907eac491ca1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-aarch64.tar.gz",
        "size": 65580719,
        "sha256": "c84b079d0120f7bd774418b0e4bbad303eee54c3644d6e9c1795fa00dc94a536"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "814cbb42948e34e6bfcd01fbcde004bb67f1e6fcd38792d9f6e6e8d5b14ec6fc"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-x86_64.pkg",
        "size": 52617999,
        "sha256": "475beee7c5daa0f8a944011638eda8acbddfecc3a04c5c30539aae7760daac0b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "fad9c423c78744e253c50f9d9f52d5891502656cdd235c565d13c52cf8406bbb"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-x86_64.tar.gz",
        "size": 72009492,
        "sha256": "6cc08fecea2997038199f09be32bca3b9c987facfbeca4658b4c93d3ecdb4fb2"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4d6a9de9face72c8aef33cca6f697ddaea899ba87461acd312bf0c896d2fb72f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.AppImage",
        "size": 98535944,
        "sha256": "be65dc221970e236d945b5ba0d70786d43e0def68355f622233383e128df0b0f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "3b45a290c4dff57f094bf5e6458f0607412e74f1dbabaf18f2e3f5031003ebc6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.AppImage.zsync",
        "size": 337135,
        "sha256": "2bc5bddcd431403414de211d777e5535ca6f5ed82d04016257ee25ff366578b3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7e70b9e4c8a6017c388d96fd1dda4628c85f83becbdc724c857a3b604fe91222"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.deb",
        "size": 108821988,
        "sha256": "97b00c186f015771a4eb25da8295efb3f2723059521a8cf80234094c381adeef"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "fe62f6516fff89dc06947fc620d08e1ab8f0a73fd7523563bb7ed31786e25f12"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.flatpak",
        "size": 68937112,
        "sha256": "3831fdcad805b48285130e219c573faa465cbbd86286cf8851cd023a05377965"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "25961e1511a225bc7cbb5d576b23417619034788d6a494f12d9d391fb9f13f4d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "278baac088a2af5d143fdb64439eae9e9837cac6a5a08391f2c92714980a1336"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "0164e1b80d83f642eab8f893d1a274ed2416f3b1e099550a8e890b0df102ac8a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.pkg.tar.zst",
        "size": 77083092,
        "sha256": "5557ac5c7ebb1cfc5e6ca430cb09604a7c2f84e66951e5bb7717bda302ff6035"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "595285b99cc7ec6c9f39e5d46e4ae940fba5748f431d4a894aeb9c18b424b9b5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.rpm",
        "size": 107880246,
        "sha256": "e1c89e48088b1498350279ecc60ebd8fb522892eb2f149bbb377ae1a10e28108"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "504a02863351e639d42930490ba9efa06715ae74f239186e11bc4486ffded5eb"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64-nightly.tar.gz",
        "size": 71859954,
        "sha256": "c831c8016eddae3f982e11ce8d6ac791707b10fe141614f0010509248594a6c5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "103511012066bae8382f3a34a842e540a8c9c4f211f148b9e9dbce2914f97c67"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.AppImage",
        "size": 103320056,
        "sha256": "a2aba0fb362eea9229545f08682d6fa0c5d2f1826994a13c06607887e4f65784"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f979189ecf347c177b197743dacdb420bcef90fda9ff41a8b5397f637fb977f3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.AppImage.zsync",
        "size": 176911,
        "sha256": "81dfc7224127b4a4039886a70ba43c71cea218535d3c981d5a64dac16491e193"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2d13edeb64ab1e131cf5bb83bf77d9263d90e805d7560049b783f78618f4da60"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.deb",
        "size": 112513156,
        "sha256": "7afef41f0c1d12db7ab33161000fcfba52f009dc8a2e5b5e51827161828b07aa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5a305cb93a0621537972bb98ebdeccb6f8d0500d887d533e7f5137161c26a1a8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.flatpak",
        "size": 74834072,
        "sha256": "efd38ddd32e125a12c571b7cd20855ec85829066428a0872dec2dfbfeb4c2e00"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cb35a7f827a2629c63d4469ca84326de8a912809a12b5e3b2fe5df46af8dcadb"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "604a36f2765f022592cc604f5e4fe4ab47cea1a3ba3d0778ecf88fef5a8fd995"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "7273817f45c03f5dcacf16b05564ca74eb2016a32d11b90f590af3e09c9a96c8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.pkg.tar.zst",
        "size": 80463575,
        "sha256": "1a739ac4d640487260ea0c4c4d19f2bda0d547d9e937d745807bf7beb3eed615"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "3e0f2acd4131946fa8dbd6253ba36cdcba988161850099e64611022c3adff3a4"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.rpm",
        "size": 111769343,
        "sha256": "46e4377a87b7fd1e0759506922c9d3b726cc7e2e96b14e06efff70d7d611c1c6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "920a9bae2196a0c824bdede66ac0f0ed33205ea3f9c9e7a329e844109d47b8d7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-macos-aarch64-nightly.zip",
        "size": 65009322,
        "sha256": "721ded0e9bb2ac7990b6f15d99ffc49daad4efa4948804016b1e7999b0d4c2e0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-macos-x86_64-nightly.zip",
        "size": 68654096,
        "sha256": "8ef8416dc0e2fe73bb0e1112dc9207f34eaff79d48ff3fe32abe8eb4dfe68d27"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30-windows-x86_64-nightly.zip",
        "size": 65380632,
        "sha256": "c0a31a7256d37f3252dccce66860f08e22274c7b09a7531dedcc1003adae6d1c"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16969,
        "sha256": "28bef711895ff91f3407fe9ceb1eb441b05d48f5558fd56dc38966761213dfeb"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "e65d4b9a75cbb14565f219db7b574b8e771af71e948ac2168e7f3036b955476a"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808",
    "version": "0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808",
    "publishedAt": "2026-12-30T04:31:08Z",
    "reconciledAt": "2026-12-31T12:16:42.226Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-aarch64.pkg",
        "size": 44934034,
        "sha256": "0322164b640135b20783aac0905ce4078fc23a621ba2eacc4a26763a84db77e8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "f3f2c4f49d539278d0138d3430629f1402aa0941fb97c71db3ab58fc56252f95"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-aarch64.tar.gz",
        "size": 60498267,
        "sha256": "fffbb27a4b4b9e1ca972f7aef2934d374d09d90cc16949c61f9694a8038e1987"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "ca6f43db21c3b91f84e0ca2eda97b52d8a408bc5df56d8bbb88ec5fdbb496331"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-x86_64.pkg",
        "size": 45573088,
        "sha256": "52074396309142b21f4a9861710f26b6e9249b3b6a8000902ed90dea9759bd49"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "464fe675ec7f49f15682d6fd54a548e9c65cb2c901c9fd2d97ec71fa2d0c7498"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-x86_64.tar.gz",
        "size": 61123916,
        "sha256": "141075e900a765f5f424cac63af032820c0a231c17cdfa6a4e52f14e2d80cd5c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5be2557a6dea217ebc2b2923f33699d9caf06da98f637b4aa852a299e4191956"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.AppImage",
        "size": 63101448,
        "sha256": "1039927c81b9be682ed3a0d539549722b12bc7514a2a9131d952e31bbe431b45"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "585bab62db484091361126852328269067912168e6ae567170ad4905fa08e755"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.AppImage.zsync",
        "size": 216023,
        "sha256": "2dbc379d04d26857d3cb51d770e633d4875caa978a08a4bd6d773b2d11d175b1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "55eb6e992382dfef9a5c6d913816effd3b4660918d6599644bdaff32786d221b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.deb",
        "size": 69169186,
        "sha256": "1f2cc0fee64c844c94cfc551c94076c4b37385e6778ee03558e9e2d15868c91c"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e0f53bb077f126d7b9934a6f9b88ac4ba32b7e8b9568dc04d60a955090ade6e3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.flatpak",
        "size": 45162760,
        "sha256": "940d91edb483fe15465afe73714dd1e0ee14b90fd0ba527db6566d2fc1f77bf4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "65559ff75c7196c39d8318c270127e5993e6fe8b9e97781024f9d8e0235f523e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "c66d336d24bba2ab2079d1f83081465d26a01bd3a119fc3fcebca33e343356c6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "2e97a78d2f29384d947cdaf564f0f9904e6e4d8dd21df94d930e00ff25af59a9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.pkg.tar.zst",
        "size": 48304616,
        "sha256": "6c3206d56768f1a5c9086d4f50e5e9ab1163a92c715f31765110d92a150d3868"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "61ecba822f26b7606e423bcfa0b076b02324360d5a636d81c9c4ddf76fffe93f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.rpm",
        "size": 68622152,
        "sha256": "1d7ba7db5feb6f5799e1b41e8c87e8aedae3f12139f4b2c4f087250963f24be7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "18fdffcb66fa036e3558f3ac03fcfcad4123e405c59aa8d5aea2b2b175587433"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64-nightly.tar.gz",
        "size": 61195488,
        "sha256": "61b8513ba9e9e7d0f707845bf01b45938166bc31381d0d33f2d5426411d9a20a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "4123912f87762fab1f71a1727858d25e5444e9f795ef4a6f024d24a46072834f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.AppImage",
        "size": 65686008,
        "sha256": "3729f314e2e47699c39a30c3e3f5a6bffeec5a1bf316b79dd862372cba274828"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6699cfdf255210aeadfb7cc3b0ebea6c470420ce4997469afe2cf539827e461e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.AppImage.zsync",
        "size": 224855,
        "sha256": "bc4045d631f2f43d5c68f8abb6eaab425ab111e0c68c1734254c70f1187e847d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "85c4727c66d5481924f4a2fe9af3f9c59637f7a2c5caab3c6197c15c20bf32d6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.deb",
        "size": 71010264,
        "sha256": "911aa5f42835dfee98b859ebe86f2c28c7009f5572b0011cc848d4bafd18c6b6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "32a9bb00b218be63c0fc85fb7241da9f3c46c054fa425124f140322ebc2ea985"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.flatpak",
        "size": 48527304,
        "sha256": "e4d6a9bf30e2a4ff2859d9659b25b4ca012101b6c317181871d0494ef1ab161b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4909eb4fc3d0ce730cd707e56a3ef7e4c9f00fde94497bda4811a3e835c9ca75"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "3b67c161727c37d364c23cc3da03d2253e20ad5a4c19b07d4af5f5db42fe8d87"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "dcf4c53d1b423af30af56291e5e5eaf23170db288dff489bbe9dfdc5ffeccc97"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.pkg.tar.zst",
        "size": 50303035,
        "sha256": "3f870d023c2c6b9469c1de53ec6186736796bf8f7946c02a346e0bde1fb24d11"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fcbc575d106ec7c59004ab21cc806f8756b73242e3c8fc846fd1a201d2d28e52"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.rpm",
        "size": 70604192,
        "sha256": "d3657342e5a1a2f7e337301afd40aacf68172879fbc852a75b8a5a4febaebfbf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f0f977046c1ba1428ff0ed8567cb4a61b0de847ce7033bd88dcb8e0277831236"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-macos-aarch64-nightly.zip",
        "size": 56458046,
        "sha256": "ea3a6aa8a582a3b3b26d1d1951f2fdd15479083b469e9192859f0166de3c2d1e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-macos-x86_64-nightly.zip",
        "size": 58497511,
        "sha256": "e32d8540bacf50baf44a05dce9874b37588403f55a2166e613a524dab731a964"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808-windows-x86_64-nightly.zip",
        "size": 56583991,
        "sha256": "87985f72922d99777e14a29e86b27d17a2c751fb6fc422ed355487eb026b58df"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "d7c4e769ddfa75c637811ade751ec1476f5a52607282982628ea67fbeb2c4e65"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "4467a0abac8bc1ef8619dbea0bf88a7191b754043b7b45902105eb14540da00d"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0",
    "version": "0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0",
    "publishedAt": "2026-12-31T08:33:42Z",
    "reconciledAt": "2026-12-31T12:16:43.779Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-aarch64.pkg",
        "size": 48527026,
        "sha256": "8e9511ae33e4737935828913056fd6218a9cea7666b5494560d43ea0293e64fc"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "80bff034fb46ee683b6067e4a79927774966fb7621a869a627e7ff30aa6c87c8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-aarch64.tar.gz",
        "size": 61063795,
        "sha256": "38beb8969af00c1566870bb6c011e4cdcd163d34401c6343461f45013980a729"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b4f3ed64313d85c2c43886bf4a939efd151e636cabb1608e392bed84586dbf12"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-x86_64.pkg",
        "size": 49238433,
        "sha256": "a48121efc74d97eb103bacac251318975f31d5b5fde7f2c94b69d07e757a38ac"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f9c8b0c6ca76ebca90534b5808f1fbac3172184033ef7c5fe09824417695be84"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-x86_64.tar.gz",
        "size": 62184558,
        "sha256": "b4cc82192f63804b4566149292c5765cfa8e5ae6796c915014d71941f2563bf7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "f1a36e7970409d524994cfe69aad6fb19ac97ca5b639888d873ce281deb9cac3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.AppImage",
        "size": 69466632,
        "sha256": "536f0ea2b28b3116ea07916cd592d058d36a4d898ebfa53ef4387c83452c00e6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "bcfd66c9b63c82bdb9bde13fd347a6862edaf97057a32da3b35deadf891d8305"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.AppImage.zsync",
        "size": 237787,
        "sha256": "de22095e86b552e11733aabbb6de0d75eb99a07a214c9f82a659a4c8ca43b49c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "027da71f8768b67c6e5e161caee3b0a3dad30399d312fca349288bc30dc4acec"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.deb",
        "size": 75501112,
        "sha256": "a988c682a17b542b1f7cdeefbaf418d269c60b9796316a619f9d4e02fb4d19e7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "da76d579f6fb87ccdbb8efc897df70c9c306a7ab31a661ddbc1d03f8fadee2eb"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.flatpak",
        "size": 51968944,
        "sha256": "3ba8a82c8c0f986651c1e7793857b57d6e3e0911bcbb41b5081034ffc9795bd7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0fdcd1aa79ec857cc70594dbb8e5de92ed5aa26d8960120a1c4086d47091a5fd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "d0c4de6d31c48950e35dd4397df0c9fc10432924aff44462ec61b24c629e9cf2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.oci.sig",
        "size": 391,
        "sha256": "92cb6ffec9c8b7f6ddb75c7e2f74abb4e62e63c03cc18e3c249c77d89b5ad123"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.pkg.tar.zst",
        "size": 58273492,
        "sha256": "8145caf77004b693af538e045c49a2ea99476388b17f4aecfb2e7e70a71d470d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "63f909d464bc620218675240374f92eb28fbd73a220cc360e05b2eff30199273"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.rpm",
        "size": 74778847,
        "sha256": "db261644b05998f66fd170a9defbc061e39a10a464d794ae581f69ee221aa54b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "f64aa328f34b076c7436e21b4e5b6ca49ec73ca8c055811f071645046c909200"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64-nightly.tar.gz",
        "size": 61072456,
        "sha256": "6ceccfb4c46ab12210b0097538bae17577fcde1574681a127cc3a42e8f05c740"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "6b889d1cb30acdcc7c2eac81cbee6405f1e48872dc51c01a90a148cf26c16fb7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.AppImage",
        "size": 72870392,
        "sha256": "6c727acf17e7d11c0a412f55f2024f0955a00b8fea7a95e1d1464339f3494841"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "e10ed0935be3dc3b66e2ba033ffe9eec15289010f7e18256a39728b9a90a0c5d"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.AppImage.zsync",
        "size": 249419,
        "sha256": "623da9a3e7871501d959563315299cd811a681a339a132881c602e8f0a9064e2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "36e865537f49dd5b12d2b6c866bb2131135c022c5f7a2c825951f4d2db3ac924"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.deb",
        "size": 78274638,
        "sha256": "b7e0f1fcb3abdb38060191fe734f2cf407e6f81ae8c23c174212eb6ac9a2fb0f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "62fa420aff593830a0ca17a9b31b62391d89ac394e09dc353270698a3eeb50c2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.flatpak",
        "size": 56005144,
        "sha256": "89ec19b01bf786b386c5a37e1c5e15960c03c5d09446bf2741ee4c5d18f07476"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "57d4785f8c3b0e239f058743cb6698c4a336ba4aa6eabcb7fa37024ea5105a5e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6a4f3270d16502a50f75e982e3f155bb05caf95a6366ad6f5212231d7b32c424"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.oci.sig",
        "size": 393,
        "sha256": "84be8ab72d63ba30449531f4c249a1a70c219188d525fe49924717e43d5d7678"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.pkg.tar.zst",
        "size": 60243960,
        "sha256": "1c48fd5d49920bf500ce91f5c7c3f3104a95d5ed088b017cae2aa40b3f80e892"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4b73a3efb2187cb13267e1e5b254f0779497137a5ee716859262bb7f86b3b273"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.rpm",
        "size": 77771893,
        "sha256": "bce9720e9cab9b7e08b88cec882958f215f22fac5cc7192bd6f3467d33f83f0f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a4cefdd1465b2cda52cd8dc37b566faa5de48149b8536a8da1b267ba68590c36"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-macos-aarch64-nightly.zip",
        "size": 56215136,
        "sha256": "aa7edc0b103499e33e0788981ab425f5c71a209519b29204029c9d83848f6dd5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-macos-x86_64-nightly.zip",
        "size": 58497237,
        "sha256": "5a7ef40a41a94ca6bbd34d72a565ced96e45f9d4299e877436b8f57c84789bed"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261231.52924300924.1.g2311716fb2e0-windows-x86_64-nightly.zip",
        "size": 57707299,
        "sha256": "370cba7b01cc1553679f6554d90b600c1887b5a82946d04e81f71181b8eed2dd"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "189ab887ecee6c6a62c13473fdcebf657f9960104878ff1e6c4358a05da38073"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6499,
        "sha256": "3522088456e22ffacb9a0486cb45c4872dc0fa7b7ab0b42a596d0925579e4b13"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e",
    "version": "0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e",
    "publishedAt": "2026-12-31T10:12:47Z",
    "reconciledAt": "2026-12-31T12:16:44.653Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17354,
        "sha256": "e2de710a46d284be87cae937a2eab77d1dba37b10befd47dc5b3978a8e55edaf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "2acde8f5efed3f3d068e102688a1b97a642c9a06f934c879b450097798938fd0"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-aarch64.pkg",
        "size": 77369599,
        "sha256": "db6e25e7f477a44d466db572cf96eb95cfe0f51bde5b52a8edf084e7484b633e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1d14683348a5199ae02a785d5170aff704ecaf43a174147fb7e5777b454fb757"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-aarch64.tar.gz",
        "size": 105749957,
        "sha256": "5a4a250f62adcf301be9c85e0465a39780ee65438e62342e4262c757459e44a4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b6770b31e67baea921feb9878ceb0148919a6bb56215fed09893330eef1bc3a7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-x86_64.pkg",
        "size": 79154211,
        "sha256": "4467171ebcbd9e68d0d9f52d90b8f26577ff0a69499be5acec23a5c6c52d734c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "fd075d8fdc0bb4010aa81579f8302fc64e6b8d646882e7644f8d3ddbead964f5"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-x86_64.tar.gz",
        "size": 108156966,
        "sha256": "9c74c57db9d16295c6dedcf6db7af577d3b4406126f04b84f15ab7d0ff69f310"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6753e86712918e955f6ded76c083ecf8ec1912189ccac2c7da5aef81abc02986"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.AppImage",
        "size": 147147272,
        "sha256": "c31321ce516c414e3686bfc80795ff78ed80ee603d1d952caaf2598b961e5729"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "5ff74f5afc119f85a3a852f5f6e40a39cde2db583e284294d58c8b0d3fc237e2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.AppImage.zsync",
        "size": 251819,
        "sha256": "595e4d05b9f74172cbeca29cc206d0d84cdc2a8ccd488ff69284d3bff23088d6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "afb24c1e5895a27905e9fa38847379d029f66d7b49f6fe01226edb738d1538d1"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.deb",
        "size": 162547988,
        "sha256": "7f55682001627555a618a10ee0e29f4ff77997a1fc68523e6c660a9226063de9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "894a0a8c274a095118f0daed22fc134429e68e116b3b1afea598a5275f8ffddd"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.flatpak",
        "size": 103860880,
        "sha256": "8a553b43ca99ee98bb94b5cb8723598820299863e3e1626441562a4458b35434"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "df1d1005f13c5aae7dc889800246e6de31a1eb53a6ffd14834499fc2c615eeeb"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "3b91661a9514ac3760cc78f9e03018ebd2bf5b92dcefb0920176cd8f0593bf5d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "0cf411600ccf137d7252eb0261a2b9e77776456defd756425e03d2c6e7f112ae"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.pkg.tar.zst",
        "size": 116957719,
        "sha256": "ce2b0cd5fabd6cd3d97cf1017b187aa5ec44c52bb02911f267639092fc6a4ed7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b29288cafcb8c9a1f4457d4f1b9e7048b054b228ed4d6fd072bfa5b6c39e334c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.rpm",
        "size": 161160431,
        "sha256": "76faba85642c12e1f615d8c33d81cf0c27e305593b47861fdd737fcfbe3548b9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "81f6975183282704c4da7ecb65027c2b945cbdde6baca1f28288146cf5247c60"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64-nightly.tar.gz",
        "size": 105641563,
        "sha256": "649aac962d2a5509a7f780bb7a4ddd2f8ac4fff1416b90d93a6fbbcf5b667119"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "57c61461bb909b033e1bb0eee2d235f22014d07061a48fa15465b6009ba4e6bd"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.AppImage",
        "size": 154188280,
        "sha256": "58fd35d94b2d0a09927b5596da8e97f00f5cd3006ef7cccc257cc8bbd084849d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "f444fd99aefd40f6965ef8d956d94e88b547aed8b383c42fc845eafde9ee3627"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.AppImage.zsync",
        "size": 263850,
        "sha256": "153b9e1210d63aa207f626ccfd0d24ac820ec5af80f765b4d3c2faf98e44821b"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "e97e00ef1e5e345b7e24f05c5333473aa6f31c05e37cf303a78353d5a0307b70"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.deb",
        "size": 167954442,
        "sha256": "6a5f04e6e9d887e5e19656fc702492176b352d002c5c23eb507fcf55a03ae991"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "0584978f409a9e11693fadbb1ee50790daeab039099ca17797f9a86b235e76f9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.flatpak",
        "size": 112646320,
        "sha256": "1b188d3f8f65ad6ec70298b038d6b1e3348a1e8eee1dd78ebccb6d3f6f18fb3e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "dc04f000ad84173b3aa227b3063bb255249d80a5dfd3cff38aeed2912005403b"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d6817c33d0e7e3fd7623b9deb68567bf3e9c5f2bd2cc67ba804aa3bff17ed4c1"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "9705774555fc3f94014d8d38941c5c6090e3a69267a1d21c7a08f75842287426"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.pkg.tar.zst",
        "size": 122289212,
        "sha256": "0ba7fddd8b2c7ef453d3884ca53990da616b48b8d97060abeb66b19985c23aba"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5906fc7cd66e760f0021441bbf374a1eba41e478279430586c8fb244367d37c3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.rpm",
        "size": 166904251,
        "sha256": "8d2467e1ff030bfd6ec29c5e3af62cdfd8a4a1b20f38b096831645ce2d4bb281"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0e8c390decab9981624414695e73c8d65a36227d42bae3328386ef554ce04da2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-macos-aarch64-nightly.zip",
        "size": 96174062,
        "sha256": "907a26c77db0ac721cdc22997b2999ae0f28fe1980e197c4bdf63355779b69b7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-macos-x86_64-nightly.zip",
        "size": 101602958,
        "sha256": "5d020f3bd880662c14259cbde215c6de8f84099aeabfe5a6dc0d207a581ae6d5"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e-windows-x86_64-nightly.zip",
        "size": 97398336,
        "sha256": "bfffa1fb5c09d155ab947b03c2a2d3163afa33fd3f2f53f759ef04da0263da2b"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "version": "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "publishedAt": "2026-12-29T09:13:27Z",
    "reconciledAt": "2026-12-31T12:16:45.205Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-aarch64.pkg",
        "size": 47410804,
        "sha256": "c0892b8e5d7b483d3736b9e7a31ef41322bd9a23383b94ad2d93ae7d5cdf9985"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b0ef43cdf328f228843073893e5cf1e9846a7bbf0d4dd8a05e4ab1e89f684617"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-aarch64.tar.gz",
        "size": 63479734,
        "sha256": "ac937912e5d1a87ebb23d5cef592eca2398bc9e0acca854ac5c23e459d1ef58f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "20b1e18192f0f97a8478437923d71648bd6d565d2375c5a1b324fb729ab38d7f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-x86_64.pkg",
        "size": 47776122,
        "sha256": "f8eb3923fea328ce10ffe4afdeafa9b6ed629eb3fe2e200bc79b61a490e002ad"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1fa5f863b34e0a9219278b52e8325d78ba22272f48cda6892914bd34c7448fa7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-x86_64.tar.gz",
        "size": 64137862,
        "sha256": "7f16a3a5aca4945f8c8521c94ab52b8259120d8e4981b2d18cc574f67807c12c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "2904d3d5da9c350fba18402bb74995fbaba5527a54bf5c4a8604ef9d38cafd7d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.AppImage",
        "size": 56670728,
        "sha256": "4367ed9849bb99171437da9c1694397a17cf3d1d5a230a51b0a3d0c15b20e68c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "8ff9dc41c6ab4e3ce4c13e1885502ff4e63146d5a1a2a9967292e73706cb4cf0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.AppImage.zsync",
        "size": 194041,
        "sha256": "0540f9fad89fef76e2cffa1c0abd744db9bc3aff6e3a2273ab2da63094ebea5e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "da0689944bd72b425708764b458020e2d6c99b19dfbe20f689b5df5784362cf1"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.deb",
        "size": 62165582,
        "sha256": "c0f7d66949d6e2beea4ffe6f1bfa54891b0d5598e66c7865360120989a6e6f01"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4c5bffe37e20a04d1aa9243fecec73c011c43c7658f3bd578cff48b422ac07ba"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.flatpak",
        "size": 39364912,
        "sha256": "76d3c3740dca939ed77f20623140ae77f99f8f7e6c063975f21bdecd6adcb750"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "57ae2c96b7319738d33d8f5c07ee5cbfd916a1f939106c79ab5f9938470c8205"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "556dcd2e081245a9339ecb8a60795c8948a63bdc35de288f2dfa29f8cd54a22b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "b526872ed7a556772927c75a76c8bf603b664dbb966cdd3ef816a03283e112f4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.pkg.tar.zst",
        "size": 44753728,
        "sha256": "edd326144912cb5679d3de2cb8255bca3d04a890636e96fc5fc25894a1aa3932"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2ac13f07cee4b6063d629d6efeb97f5b33c1f8c3fb202d11fae1bfba8abecf2f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.rpm",
        "size": 61559654,
        "sha256": "de81061e4e4c397392ebaf141d265514ed540cc7ef824070698cb77bbc8f72fa"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9c2766a752cf4d3a0e86cf3e884bef73b8e9128cb6ed30ebd131e52464975122"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64-nightly.tar.gz",
        "size": 59351210,
        "sha256": "4ec47c7e361560e6818874a6df8a2491f94e7fced7f7e2f9f2b34288288c93dd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c5a9f1f56af84d5c1de603bb8b275e5b0816057a7d58dab8f1c80949a42d90b5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.AppImage",
        "size": 58599928,
        "sha256": "790275eb2d2da3cd103d1a286bd8cd176333dc30ed2bb1a7612a2fa618b89582"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "521a6e3f6129b396409c2ca117a0fea58f14ad8c26bb48593d3bd33a2104fbc0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.AppImage.zsync",
        "size": 200633,
        "sha256": "499296248e4f2f71aeb43a1bd1d9ee03beebeb974534cd35421fa36aed1b1a16"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "60bb289a2f80b8bb4fa380c8fd32a33aacbae99332348e0e25d6cf70ba4fbd8d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.deb",
        "size": 63529618,
        "sha256": "2331bfaf06d887a495373e958ff2452edae14eb86ba72ef49ae33a25e99dc12c"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5952a7d355a923c76b2780585a837c82264b8e8cd76507494d6a6f333e15cdf2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.flatpak",
        "size": 42263680,
        "sha256": "5a79014ec178c5f02fbdb01df4a0533475b74bd9fa629e51dbb765d99cc0b22e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2c4b426398ff4cfa58ed7786e64aab3a093e72873e634fc141f1adeec6ff1b28"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ea4b1e4aff05c35a191a96978e9b10b0efd576cfab968cff70ccc260c3455b0f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "dab9de102748e9cda5ea25791c7d72b8224f287a63018764f80479726e7ddd01"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.pkg.tar.zst",
        "size": 45576861,
        "sha256": "147b8fef214cbf93efc0e421493f44305db556c70dbfaf8a794d40e3434e5934"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ae433b6ad0fc2faf6b13166df1e89a45543588d54200c749102f22aa6735866a"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.rpm",
        "size": 63096182,
        "sha256": "418926ae7ad632344e45c2358edec5488d5a98d7b25283a7db08c86395ff24a4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "09254c17584b787d9df8ec7f273a56bd783e96313fed854d31349f5c2eef275b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-macos-aarch64-nightly.zip",
        "size": 54481042,
        "sha256": "23f8d1533166be9f7fc4c62fea442dcb6479b9a6d2a8b50088df63f3e6f08d97"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-macos-x86_64-nightly.zip",
        "size": 57328458,
        "sha256": "511e23f890b7aabb43411e03c3106a0dd8e9b450a4a553f444ec09422a3de266"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261229.52464321107.1.g091f12543ccf-windows-x86_64-nightly.zip",
        "size": 55530344,
        "sha256": "436ad1e766ae2cb04dc41d5db5f0df64ccb4aec846fb211cab9cd0d67642ac48"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "90ddd9d3e2b542ad41533466d9c23f8c6d2a2424df0ed60e52cb77447ff4a4d5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "9b4301537ce714e861b7e58edf8e2d164a71e94b2adce48067ce6f1aed6229a8"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52",
    "version": "0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52",
    "publishedAt": "2026-12-31T09:51:23Z",
    "reconciledAt": "2026-12-31T12:16:45.573Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-aarch64.pkg",
        "size": 19415086,
        "sha256": "6c977d0fb1ec057cb3cc21e4d1b8baf8753d270595a5801b39a8ed41f7115d19"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5690c4d9581b4733da047049341cb55ee74ab5e7f7e23eddb65af98d033d2818"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-aarch64.tar.gz",
        "size": 27113396,
        "sha256": "8f2c1242d48da5f7d86d857fd197ebc9dda1427500f508d341eb2be6f046d778"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "21cf4874eed4679214acb6a5ba2d1cc09d8380b51ca9bd4ae00d8ac5df1b1be0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-x86_64.pkg",
        "size": 19684174,
        "sha256": "97019bc28f0dd9b7422e5e2d8b732481b12c6d4597d9f3f9af69cb265c77d75a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4f71993328fa925fe53947f78769422b5f06f1ce1b393c5959da76f8949759c3"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-x86_64.tar.gz",
        "size": 27528929,
        "sha256": "42b03057dbf1ae62d87c3ee171f46eca7d189740c52724500116f0a202fa2610"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5d6ad71e32146813713050590d27a5c2ae75ccba1053f43c1d65047756c68cc1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.AppImage",
        "size": 81340936,
        "sha256": "b2fb45ce5ed3ad53032ea46f00acd66500eaf3b497d95714cc43da0a32b4d1ca"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "805388d5a4f6f2fecfaf68779667e65987682ff24e8772df0bd40c1264f356c3"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.AppImage.zsync",
        "size": 278361,
        "sha256": "0f8e167d287ed4ab999c58ac477896d887948ecadc2a0562490ca89551bf307f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "21aaf9d49bc7fea7d9184dcbfc87c6fe7a57a8d78f1920a102394f80df976a06"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.deb",
        "size": 85348966,
        "sha256": "ad8fcc062828682c2a818a801321d5dbc0389f49570bfa8f235fc29466fedb8a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "90cb7969687173253f908d759cf48b15096458dcc90e3baf8d310ae5810eca94"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.flatpak",
        "size": 68136216,
        "sha256": "69acadc83c5845e288d1da388be2881ad1c0a10234a9d6e7b5bc050a4b87b3c8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "723b0e22f8313dfd52ec58e255e176f2aa7a2610714a02b65ef0196ef5e85a87"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "0bb1d3e14642e3e3ee77f8b2b7b27cf4e41e0a28963a508447341bf3990b2008"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "89df74fb0487244d4d29c3862731020172daf1e93895a60b6b8b72d2693f2754"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.rpm",
        "size": 85095866,
        "sha256": "7ee2b9aa4f3cb3b58bb1e547e6147a2df5f871ec8fe4f2e8979d30f0ae2c7640"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "86ea014a47444f62280d408e8e538d0951cef0d28b544f7e6edf8a05e98b4716"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64-nightly.tar.gz",
        "size": 84439304,
        "sha256": "207dc055c4bcc2f4bdde6281a568f10099edecc70f833862061727219f39c9a9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "ddec089189756f9f8e8d2e1996a9b42e6aec923d44200f460c393ceeb81e9fac"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.AppImage",
        "size": 86063608,
        "sha256": "edbfa12dd51182895d3d35aa8e3e4adcdd7c9b45dc30a3797bc6c3838e267ae4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d4cfa3ef773ddbf0a523515b68e8903a3696a3a26be9c60334f53007326d622a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.AppImage.zsync",
        "size": 294501,
        "sha256": "dca622f954ee6b0f8f7a05def9de2563c770a064249af4fecb95017fc9edc691"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "df60042a60f09a7be7a911cf2c7646c0e686a848f41427c97282cef585d8d7a6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.deb",
        "size": 90018478,
        "sha256": "1feac909bb9d1ea71af37fb07ad428944d5726ca8875f8396ad54a0d41d2e452"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6ce21fc6edec4a7a3fcfcf8b27f6028c5cc64d77245e7c404a93e3ac0b791dc2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.flatpak",
        "size": 72464768,
        "sha256": "0ad4ae0199298d83a563436b22f1cea2c6fde402dc3c0987b422f43822529500"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e720cafa0c288c186bf5a8e8cd44b6c2886ad4a89f1160ad9d987acc69d113ba"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "dba17126181338fc49a78c968d4b9d51ba3a2a4bdc7a264b4b09dfea955b88f6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "eb614553a6d829743a3e7971872aa79ec42b32e446817a6913a27d770d0ff5d9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.rpm",
        "size": 89831329,
        "sha256": "2ff94e982388cd56085b65fdbe978df1a3d6776f18b3d3411f8928fe76e25824"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b2728812a15e86e2aeaafb1960ac6b7e2343b7510095487e21cac62c10017ac9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-macos-aarch64-nightly.zip",
        "size": 81770789,
        "sha256": "19e50382c9d2383b80864072c798b5993e9df45cf671346efe81a14867a25d1f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-macos-x86_64-nightly.zip",
        "size": 82143596,
        "sha256": "13bc2b0e425650202f50def19b029c8966b2a937e7252f724c385e91cc074327"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261231.52936824700.1.g36c9e3705f52-windows-x86_64-nightly.zip",
        "size": 22933677,
        "sha256": "625523648bb8cfde1a97ff8dc97cf3f8986d06d7b37a3ae4ee08b199e6b81a5b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "2d1e8887d9b4114b6c65e84e172bf01cdf262412e7decda0befcf4799a0339f0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5639,
        "sha256": "ddeb730f24b920dd4bd70e826a2e27494b9dd2705b482e71980cbaa552282a6e"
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
  "artcraft-launcher": { tag: "v0.21.4-exp.1", version: "0.21.4-exp.1" },
  photocraft: { tag: "v0.1.1-rc.5", version: "0.1.1-rc.5" },
  "craft-anything": { tag: "v0.8.0", version: "0.8.0" },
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.78.0", version: "0.78.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.78.0-nightly.20261231.257.1", version: "0.78.0-nightly.20261231.257.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
