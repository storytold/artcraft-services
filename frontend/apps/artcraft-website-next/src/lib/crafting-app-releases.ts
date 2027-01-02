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
  "craft-anything": craftRelease("0.8.0"),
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
  filmcraft: { tag: "v0.21.1-nightly.20270102.53239645094.1.g35d922e248a8", version: "0.21.1-nightly.20270102.53239645094.1.g35d922e248a8", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920", version: "0.24.0-nightly.20261228.52248509354.1.g14129a20a920", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130", version: "0.23.2-nightly.20261231.52928607274.1.g04ca55ba5130", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20270101.53072945180.1.gf04a5c405404", version: "0.27.0-nightly.20270101.53072945180.1.gf04a5c405404", flatpak: true, appImage: true },
  anicraft: { tag: "v0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", version: "0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715", version: "0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20270101.53098396308.1.gf686eb022037", version: "0.7.4-nightly.20270101.53098396308.1.gf686eb022037", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20270102.53248685247.1.g4902628c9841", version: "0.5.0-nightly.20270102.53248685247.1.g4902628c9841", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1", version: "0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", version: "0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20270102.53224473901.1.g33bd2079729a", version: "0.22.1-nightly.20270102.53224473901.1.g33bd2079729a", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f", version: "0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.8.0-nightly.20270101.53107475032.1.g496d42c751dc", version: "0.8.0-nightly.20270101.53107475032.1.g496d42c751dc", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e", version: "0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", version: "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20270101.53117240936.1.g2142c58239f7", version: "0.1.0-nightly.20270101.53117240936.1.g2142c58239f7", flatpak: true, appImage: true },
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
    "reconciledAt": "2027-01-02T17:30:21.029Z",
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
    "reconciledAt": "2027-01-02T17:30:22.389Z",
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
    "tag": "v0.21.1-nightly.20270102.53239645094.1.g35d922e248a8",
    "version": "0.21.1-nightly.20270102.53239645094.1.g35d922e248a8",
    "publishedAt": "2027-01-02T04:43:57Z",
    "reconciledAt": "2027-01-02T17:30:23.962Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-aarch64.pkg",
        "size": 82131705,
        "sha256": "bf535d2255997aa311f60ae8e4bd67d72cb01325b7ddc66d296b50abe78e3777"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "1c821a109e991e5cb99f17e6adf37cae9aef89536cdebe1665e7a39cd6f74f85"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-aarch64.tar.gz",
        "size": 110729440,
        "sha256": "118a00db21a9586c52b766a1a1c1da7a1f8160d0ae22d785673870ae96eff045"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "4af5a7bb09037afffacab23fe45cb35d8ffe173db693acdf8805088c22ec1b69"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-x86_64.pkg",
        "size": 83199730,
        "sha256": "673ba699b5cabb87b2173c6019d0d52384d148dda499b7cf4d76dc90b535025e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1289dc349f42d38a98d36e3bd88e516fbef603157831c125c050bbabb3ea7e09"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-x86_64.tar.gz",
        "size": 112431961,
        "sha256": "30db26004402bf435c485ee156201d67857ac3a6652b24bdc84099ec512e1a1f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "93d8cefecd1dd487a37d358ca250d4b6dbed8c6b82cfa29d891d3b144a850c04"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.AppImage",
        "size": 145644040,
        "sha256": "2f61de415874d2ecd3819d5e974c9266fe4c13425509b42c8f59e695d3c07797"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9a1748755535b9785eaaebd76d2af6386ce54f86f885ff2a46ee10f242fd9d34"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.AppImage.zsync",
        "size": 249246,
        "sha256": "3d7ba282605531f759cc072edb7b7169ef71164c7a4e8527eb9e27eef5b78f2a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8045b17abd2f78b158d43cfe31e41ed0fa8f9cb41b40c52e9f9d168589e66e66"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.deb",
        "size": 160113082,
        "sha256": "875bb2907ad5344fbb406a0b64f8211a3f0fd8d62f11442965bedbca60b2380f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "622f51422fcf0ecda21f025f8828d6033845b5fe201a707f78f8fa9ab3246555"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.flatpak",
        "size": 105091576,
        "sha256": "140592ba8e30ff9c15bea1a801d098ef82b3b7093f224c1bc32908b18ebf799b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d33cf99f88da8a53cdbd9303ef3a829226d8c1a8ca514d94c099f06958d62c10"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b20d87d317a52beab73df892d3e27a86a719b9f2f4d46da700ec9a303cb917c4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "de93a3cbc816d1bc322bc176e653eb2787c95135e867e082e44f33561994863a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.pkg.tar.zst",
        "size": 118614503,
        "sha256": "bbcee78cb961edb2e7233f2912578c7117169beb09ff8ebe2d7a6b9714a52b0a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "124091fb771e72efce7009ca2c31b9690829cd92e9d5938836d73a156daa7540"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.rpm",
        "size": 158686924,
        "sha256": "46771845e89effef32e798a6da7f546d3db6160b02b033c0f1a38c03759c263b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5596a47e3d5d8f3d655bcb2ad88443b6a559a1efe0f1b3ef66c90cbee45f18d8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64-nightly.tar.gz",
        "size": 106052151,
        "sha256": "5848ab0402f9a36c57b313699d94b32ceb515596040e85225d4bd1666f6d0248"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "228ebfe6e4ff4db8d86a99377dd595f0245d64b136dcc7050811224be718f9cc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.AppImage",
        "size": 151095800,
        "sha256": "c4d9c6744157090571a9ec4776fbb25d6c78c0eeca32984b99474d7b8b0f3fe5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b9d34c50ac01f0f0e8058c748e494642dc9647f5b294dcce9ade30ac2dc6dd6b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.AppImage.zsync",
        "size": 258561,
        "sha256": "389170494cf5fcefa400a2825cfba25c98c2058d79a0613acbe37c5af8997ff6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "db947b2789c2d9466b7b698ded6df3d81c3f4aa75547d0e7b879eeceb7e5bd19"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.deb",
        "size": 164167684,
        "sha256": "3ea4be75d99b9a868e36d52ff8faa67d7c5149c29bf23e5a52e956aeb9857b15"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "2188bdca325b503faa55c3139b24ebcf7043ef2d52ddc65e78e1a330c084eb3c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.flatpak",
        "size": 112212680,
        "sha256": "d65be2b1f9dfa43a8a938dfeacff4e05c7038801820ceb86b03afc22f2159e97"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "21e5376847a12e9264a8c007f30885f4b2b826396136a24367ea0f2a8c9e2813"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3547728673edcf76b3816d43998ea388c595f4355383afecc830c43abbd9afd5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "ec9b51015f273a8973ed83c224a3f1eca775bb07c56d529990f381f535bde12a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.pkg.tar.zst",
        "size": 121999538,
        "sha256": "e184e2a6bc9984707122dbb2c8a1327473e61548799c87c6a41b6127079b11f9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2dd18519682c68ab8b863fdc77f34ed4052a1ae2cc485a15d96615380fcb4932"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.rpm",
        "size": 163078875,
        "sha256": "7ab110a26ee1f6f9d84f40acc62eab9f30ffec1ed82e4ff38012500e62ef7f89"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "866fb3dd3cc8c7e9ecce11e006d6b865fd798b766630a3769f5af802171a3511"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-macos-aarch64-nightly.zip",
        "size": 98018590,
        "sha256": "c9aac8757b9e3b3e771e91045e4c80f50609a5b0ca729e0f1a7f7471a8a1b244"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-macos-x86_64-nightly.zip",
        "size": 103535719,
        "sha256": "06e547e332b451d9e7565aec757315eccfca63f7ed146105edeff9c6e5cc3535"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20270102.53239645094.1.g35d922e248a8-windows-x86_64-nightly.zip",
        "size": 100897937,
        "sha256": "7ac1eb9fda721c548e97d806fdc4e0cec583e5d39e35e43fa6a44c303eafe90f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17098,
        "sha256": "c7e592a4e11f702b3be490fcb1509ced67c6d62d307b5cf4f8c8b6d09b701589"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "572b8c083a1c6124189ed45b6073f3ac46ebcc92a0d78f8d264d14013c8e3822"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "version": "0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "publishedAt": "2026-12-28T09:36:55Z",
    "reconciledAt": "2027-01-02T17:30:25.445Z",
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
    "reconciledAt": "2027-01-02T17:30:27.143Z",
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
    "tag": "v0.27.0-nightly.20270101.53072945180.1.gf04a5c405404",
    "version": "0.27.0-nightly.20270101.53072945180.1.gf04a5c405404",
    "publishedAt": "2027-01-01T03:27:40Z",
    "reconciledAt": "2027-01-02T17:30:28.982Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-aarch64.pkg",
        "size": 50485089,
        "sha256": "affd0c25470dfb309a579be50e21ecb84319bdba717635e81b408eb164ef0f0c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a1565bb9f27db0cf9340f369b9b4bd2174627147d8995a1c3aa78f334ae87622"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-aarch64.tar.gz",
        "size": 70763978,
        "sha256": "fddd859aadfdfdd9ca3b52805f18dc0c5b78096d8e6a325e7f7df0f7ebedc89c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "00de19e2e5655987c784830bf8c3b3b810fcead18f73f73a04df1a39860356f4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-x86_64.pkg",
        "size": 51655598,
        "sha256": "9e37f8f33b118023dae6f9d1d59af2412646512b5d197c16d92d34be11152c1c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "715d9d01c4f89566219853be18a3b6f5fa71ee141792040fef2ccfd943499ac5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-x86_64.tar.gz",
        "size": 72503710,
        "sha256": "d18edda8faf1cf1c3bccbe75a2c2d8010d59d936f5c2237db8fbb8522ac746fb"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "984666d4d25b1415ace7f37da23e70ed6f8874272bcd206a86563ffac845d98e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.AppImage",
        "size": 104331784,
        "sha256": "3d8cb6155d83ebe40b54520203c2e8fbecadf18ac6dce9f3628f4da342b90ab5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "421ff3fe29a82b2b31b0ed17d82c92c408931c17b66fc5146bd2bb4065406ee9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.AppImage.zsync",
        "size": 178648,
        "sha256": "0349a51788f41eada03157599504daf43c1a9ea6e1cae6835bddacc1fee21134"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ca1cd4da83210037aef7ef538f55c352c2d14716e5cd0930c38b46060e668be6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.deb",
        "size": 118754660,
        "sha256": "de7b6aa67b472404866bda74dc8dd67e9d42f062a43db63b741d70b561d250f7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "65095a446d2051e226fe83125243d2b48c8c7e8f48ff9a489b921b51e0e29b1a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.flatpak",
        "size": 69158936,
        "sha256": "bc24f0bbcb5cc0e2f05ac391f9ab9f6a368752e94b273e155b68e428960a3cbe"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1d2be1ea7573ab9ea4bb22c52d40ce6ac9c528ab8f38567039724ce7302cce5d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7375ffe93882f4b3b54cdeffdcab51834be22e474e5c6d46aefd11f6ff628874"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "cdced9ed889e0842b3ed65ac756425a33175fb7e2b24f4725cb4c916ac20e8a4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.pkg.tar.zst",
        "size": 80652151,
        "sha256": "a947ee6d57db9fbbb603da242fbeea531dbae6f7be818cd32abec56da2d18d9f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e5dc2b241b0a1a354244a36238dfee5686df44b21edbdca9d7f4df378b7409c7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.rpm",
        "size": 117478453,
        "sha256": "be49583015894316264197f3e146cc686b216ede18de340103abfeecdec00cdd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8b7f4f0272e13e2a318546f135b91ecd7ac306e14ecb423161e37aff42b965bf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64-nightly.tar.gz",
        "size": 65643363,
        "sha256": "7fbf93038d2ec2010573fd778648b718c7a1dc3b53a9987e927f7fc5163345b7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c1dfcaf60416b3d732f2232781071cde0964831015ef972b7688459110fbb1c0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.AppImage",
        "size": 110602744,
        "sha256": "504950cdeda4a793c7853d196944cdf4bf6ded5e37568ed04093527ab5d66cf0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "71b58689ecea39c7057a7da3b9548ff395c3b25741d15ffd6f7e229ea89375c9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.AppImage.zsync",
        "size": 189363,
        "sha256": "626c2da50379d9ebe18e15ed587b5caf68f6c8c2aaa155981098cc69e50dee7c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c352dbb7c368453418e0c16332cd1cc02e718e7fc0260d13a63ace3405139c65"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.deb",
        "size": 122953536,
        "sha256": "bb5dcc900607063e6e6045ffd197176e5a51b8b1f77a6c549d8b93d50cbfc0a1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "132fabdae3c50131e0d8bc6ce1ea313dfe4a631ef2e27cfa113374ce4782cbe2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.flatpak",
        "size": 77533136,
        "sha256": "1e026a9a92d8e13f01f13a593533b90e04959bbf1c8af935bbb71c5a206c2d88"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "151816b70672795b4e5e7d6c00143a5b8077d3e0c19fa3ffa924de185b53952a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "74df498a387396c93b8b7356bfcd5e86daad9af44db7e38c30a51fd0e6b78921"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "bb1ad2618533b8f2f48d4cc53835ebba70be025b91c797e66bd0d4664738ed43"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.pkg.tar.zst",
        "size": 84591273,
        "sha256": "44ebd6ce3a9ad56d7588c783c2917bff9364099884b713472154c87402845771"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "788317362c6c026d461ce50668932cead96afca51a2c5254e61eccd3ba25ff2a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.rpm",
        "size": 122087026,
        "sha256": "960b9ae206b59d3ff5c42d4e5de5cba124a21ff81f379ca89c8b07812100dee8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "62b4badab3ae15790ab7d58a3f5c2873b7e38c5bcdfc0bd90890eb59055ac7a9"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-macos-aarch64-nightly.zip",
        "size": 57864438,
        "sha256": "5e0f2b7b56611ba54b279ca59f82734b1d0dc2728b6612190a19ac2b7bd2e49a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-macos-x86_64-nightly.zip",
        "size": 62060993,
        "sha256": "ecbe893c46bef52c24b76901c0c5023f4dfb18ca314ac83ac66151dd122e19ec"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20270101.53072945180.1.gf04a5c405404-windows-x86_64-nightly.zip",
        "size": 60862940,
        "sha256": "6a237efd069368a72d121f30b713a0cd47c2b2b6d94965b7d14faf7bef0bffb1"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "23471aeb193d5f85106ed33613a7fdce5552be4df2a2677dea628f0a4ce77acf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "d22d7ffa6b686cf7c95bb8ac8ad45d7633529dfe8964a9bbbd4f1f08b8c78ff0"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0",
    "version": "0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0",
    "publishedAt": "2026-12-31T01:17:24Z",
    "reconciledAt": "2027-01-02T17:30:29.949Z",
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
    "reconciledAt": "2027-01-02T17:30:31.614Z",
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
    "tag": "v0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715",
    "version": "0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715",
    "publishedAt": "2027-01-01T04:01:33Z",
    "reconciledAt": "2027-01-02T17:30:33.022Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-aarch64.pkg",
        "size": 70147728,
        "sha256": "7d3d017ebb90595752d67b41d033a2275694421ac8fcb5e89159ec28a0ec2104"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5a5688d5757975b4b705a4eb735d8268a50717924ec7ea03c1fb922622904402"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-aarch64.tar.gz",
        "size": 94151515,
        "sha256": "747e50b5516e5008e761abc95c0490f22a572528586453b6b0c5359ff401da0b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2814e538a0590eef2563252e507a7e7224825802c96068534c783ac94d43c93d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-x86_64.pkg",
        "size": 71932724,
        "sha256": "1fc4c1e97bbbb62e4f1ce5903d3d4eef4ef9a25d600d8fa1efe40e07507e456e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "db9553157155eaffb757b9dc08417da9320b2ccc25aabb36f442b9e67c42c510"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-x86_64.tar.gz",
        "size": 96740301,
        "sha256": "ee2d5803303a1ac1492e93f46ebf955883820798aae1780eebee86e765b78aa5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "afd62e655cbe57323e8673ecc5d632c840b6c7ae0206206526576e02c2dd4258"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.AppImage",
        "size": 135547400,
        "sha256": "a3901a2ca3978ea2d05eb3d2594082ac56f5b44b1644e925dd12b1ac50f7cf7b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "586b6c0fe7329878c62f050f2bfffb653199252d118ba64fba42c841fae6a50e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.AppImage.zsync",
        "size": 231989,
        "sha256": "c2a36158b4c996c227ef4a7fc8ee258dad507198ecaed7f0cace6ae3cd03ef54"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f65998e09461c2221429f5555f802c5f85b7264d5285537f73307a59724ac10c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.deb",
        "size": 149816634,
        "sha256": "42bc31e8d97b5017eafbe92c33abd8a7b9976695e67c08c276303c1afada67c0"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b57bc99829962299d3bfb8358dd7815314387d406382c86999d41d6d8e483d9b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.flatpak",
        "size": 56861928,
        "sha256": "a86ab6845f3e7968a07af94049f8057671a564c3dcf76cdfb3c628266a71693c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c5260dd290a8316b66d13ed442e6e25dea1399b63fe4faf109335d0cd2195168"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "82921826b27d7e0a5ceee190ecef981d374ead735a6826758d4cd294c137cecc"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "e32de028030dff78cd9b1cd8144ef212f0e15d375ca03f947daa441b1f4d1ca2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.pkg.tar.zst",
        "size": 109049090,
        "sha256": "7941c9e6277a16b286ae734ba6b7e9d3ab8c2a691e8383e5fd06a93fcba3f787"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b5f96db5f540b53cb1da9d19174d1c03ab6219319c1c5ecf6be376579a22dafa"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.rpm",
        "size": 148668814,
        "sha256": "bdc39b049f93116ed3dd4fa707c134955e7a61d5f50eaf09ec391195f6f3b08f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bc57a56fed3a2c13a70160bab1b60f1517a5d779ac1c962438a7b8d5e6a41e1e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64-nightly.tar.gz",
        "size": 94805091,
        "sha256": "5e4bb403e20539beabbc7cd427dd1c550ce4cff6f16ba5f45b1dd9b5f43ae3f7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3ad162de6fa5037109f46f22cf929e4d6f9438f3f8ced0d787efd676e1314498"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.AppImage",
        "size": 142580216,
        "sha256": "f1de1348f009e6ef642335d86ef23c100f9c8e255c8b4dd292bed150affe41f0"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fb8da9a6de264dcb43cdfe1cfbf17d0c96f44df64192ce8ab549b118ffb167be"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.AppImage.zsync",
        "size": 244006,
        "sha256": "1fc5323adc19b6aad36cefe94a84554fb74bcb33f9d62f7daa24943a08428817"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8946e9521e02230af46aa39b825a7524d2c51aebe6a3ea93b41c4db39256da1e"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.deb",
        "size": 155530992,
        "sha256": "f02952d8e6c88fde6bba831ea7f31b6923f815b409c07347c10dd2bb15caf9e7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "bd9d3ae1411e5b203b65e7b1aa383fd74d6b77b75d7e0060bd08da5808fd19c5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.flatpak",
        "size": 61917184,
        "sha256": "c147cd1fd3739c1d4f0747c8d8d4797e0bd90e4431ed09ad7ac11774180b319b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "344253449a65c57058e8b36a6369e88ae1e8c3e6be4c29e6feca9799311dd36c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "df7d0c524d8563fdc0a4c0584b99ee79ddf3b718b422b294a0c31892a0b3fba5"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "553ee7838bf1b36775a9fa0b9e1f1bda1a2e0e7f6bd21b72eb60022a6b770638"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.pkg.tar.zst",
        "size": 114084196,
        "sha256": "91e1fb57c2011ee26602c05e5d4e0de7967a1c663a3653ef1545a09e1d988930"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9df89d777f2705dfaa991cb9593fdffd9768d7d5ab0c87eaebbec17393eb7841"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.rpm",
        "size": 154661756,
        "sha256": "71e046db80beb87cff6a1ca058e567b4733b609c43d1bcc11486bcbc82d799f9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "820b4654a72ae32455b11dad2908ba5ab2689d22b70067a60c3e793e5574797d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-macos-aarch64-nightly.zip",
        "size": 87269135,
        "sha256": "9ecba19ec7103d65d51543eadeceb3ba60e4544c54901116762243fe122fbf27"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-macos-x86_64-nightly.zip",
        "size": 92072574,
        "sha256": "cbddadeb1afe6ebfb51c8c926140203c0cb42b27b193f53a88376dfd4cfd5447"
      },
      {
        "name": "figcraft-0.21.0-nightly.20270101.53076743110.1.gef4bc8ec0715-windows-x86_64-nightly.zip",
        "size": 88255696,
        "sha256": "d7047b9845423e365a2ee22b481753e858c0f9cc17d9552c2ba1d5c2f45c39a7"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "0500c4fa888b79dad387587cf130d7e4cc2e8c454045a9205212ca1b5e8c4c5f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "8ac9262ec82101c28e4981054dbccc849bf408d46001baa7f22968afb919eeba"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20270101.53098396308.1.gf686eb022037",
    "version": "0.7.4-nightly.20270101.53098396308.1.gf686eb022037",
    "publishedAt": "2027-01-01T07:30:50Z",
    "reconciledAt": "2027-01-02T17:30:34.055Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "db14d72edfabaa6c8718fd334e302c5f7d4e39dced17637167653dc15cb1aa3b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "05daa079a6b6cbb531e5bbf7810f8a6c87512091218612a678eb0a539a47fcc9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-aarch64.pkg",
        "size": 48695292,
        "sha256": "7ee6503bc3ac4d461b2c5a0bae3d5788ab3d7b6b75dad643dbd1f575c0dce879"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6d1cbcfc552d1b006600397fa982bed10f80eca98da171b6c55ea4d05c02e687"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-aarch64.tar.gz",
        "size": 68137273,
        "sha256": "d0ee7770581d48267f97403f10040c24c30bcfe1fb7b24930b07100b2cb6f4d2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "993a357633920f4984508d97a9bc7fefe0ce45671ff0385af13ed04598fad24d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-x86_64.pkg",
        "size": 49643729,
        "sha256": "5981314681d844ced7871afb62c5a77b82ecd55089254ea48a3d0471c7f05081"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "76dc29a658e712c61e5ba15d2d282c8a262cfc7b29090486c58a4d73395b562f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-x86_64.tar.gz",
        "size": 69867613,
        "sha256": "606871d1faf8a0e8efe4ac9c0bbafb12822022bf5b49ca636734000d9d0b056e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "41060dd4d9b650fbe964ff60e7d29a0ff8df96307bd7adffe02c226e01d10c5d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.AppImage",
        "size": 52857352,
        "sha256": "e5111093a957be959876fc6e869f3b8c153ca5476fa96a3ecb94d01445add27d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7a42987b180c29db1c13ca0e8bb988b1e8205422529ccdcc429a53b017bc55d0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.AppImage.zsync",
        "size": 181013,
        "sha256": "cfc5e2edde7b872e50b7e423e7801d641625da787ca4614d8520bcceb95661ec"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4709592ebaa8abe726776165cf71634f59e119f2e565db7efa4c722f768a9a64"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.deb",
        "size": 59448398,
        "sha256": "f4d7e4930bec00f9240ec472ee2bee95a32f561678bcaf39c2b20e111436deed"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c5ce24058bd3e7233c37d580f9ea033e86d5d0543f6a3ea1b17bc75eec58de63"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.flatpak",
        "size": 34911920,
        "sha256": "24ad8c0b5493b2babb234afdda6c65d98451011723ea2c15047825fb582ca089"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4295139b595456dfc6f26ab0c56afad74215ec6dd8dcb296b09292b45310b33e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5729e1f81536ae2999733ecdfad6a6c9f580b3622f868ed02563bef46cb4aeea"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "c4a737e7f2d60b23ecdf082ee0701133f21c1f8fadab679f5329c4f7f493bb83"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.pkg.tar.zst",
        "size": 40530299,
        "sha256": "0a01c67a40dde0e02094f31a0732e366bdebad64b13aa8ba77c546bdb7eed59f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e151236d99136ba23f3c189ba5192b4002c66356b594d54af18b2e83ffb8532f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.rpm",
        "size": 58856374,
        "sha256": "7a099cbf81029df9b821fc449086ca45417f78b1d957032e00b0c30e134f2a95"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e12517dd5df03eecae2791bcec2faaf58b7cc379e15daff665f043ff8f32cae4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64-nightly.tar.gz",
        "size": 64017429,
        "sha256": "8f222f58ce7fef498875dcbf1fdfaab1dd2890c019a1ec820087699cb8160055"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "aa929c23d06795ff831c4c0bc9fbfae20c776363e0ab798d7e326dd613353362"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.AppImage",
        "size": 55622136,
        "sha256": "592db923e36d3be33768c0ef482ef85ca06edab6adb1460e89568f838a89f2e9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8ca257184b6a7ce702469b05bbbada4b68be3b1dadb6ea50af540a799b4a85b8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.AppImage.zsync",
        "size": 190461,
        "sha256": "4782da6188a0292a11ad1855b794c65634a0beed6abd34366fc3732051507e0e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "75a561925df15f067d81df5b44b9ab1ab399598d0077e209dd6070db1e1b1e2a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.deb",
        "size": 61606444,
        "sha256": "c4aa56ee4821f20c6e5da6275c22f53de7d25ce56c486ac2713cd7e58e30c5cd"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ad5714a07732f1395913f4faf76076e61d2c9389905503f570b482b321509a2a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.flatpak",
        "size": 38729392,
        "sha256": "393a6e3dd6bdb1663c033ef248d3dccf4d4c80c2c8ea7e15df0a5d25fc791df5"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "55802134fd30138e192dab42ae0ee1d707c6ac09c42b4ed4c1667517d094159f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d29b8f3abaeb88dc0d0be32da0473a63877bc1bf625cae0d58a10675e20a21a4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "03ae9567976ca03d391d34079bbc9ea9658f048c22857b2945bcc1ed03e7900b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.pkg.tar.zst",
        "size": 42294886,
        "sha256": "5c14c51fe78fc28e6554599ba20dfab701e578cc4396de4fb32f40d435af2248"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c571916653375adfb3dac992423e6afef073d88774ae3cf3f8be03f2359cb3a7"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.rpm",
        "size": 61221401,
        "sha256": "0519909d173e0cee74724d92a8de703d8170e806b9e8ab9ac7d0535a4e1cf548"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "3b53aed3d83d26f1fba36901b87abfc60e08a8adebe328d6722a67a30233fc31"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-macos-aarch64-nightly.zip",
        "size": 57837346,
        "sha256": "857789510af1921d436ee2307846b436cab6f3b12a4f2d178cd479ba56dfa851"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-macos-x86_64-nightly.zip",
        "size": 62397428,
        "sha256": "05ccf3eef271fbd07ed1d4ccfd7528fa6aff2b151fdfb0cc16d5f45fe77446ac"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20270101.53098396308.1.gf686eb022037-windows-x86_64-nightly.zip",
        "size": 61412523,
        "sha256": "4b8de796bfe8fc8a22d8f28bfc8839a99e123f07ea11603a667f2948b89c4859"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20270102.53248685247.1.g4902628c9841",
    "version": "0.5.0-nightly.20270102.53248685247.1.g4902628c9841",
    "publishedAt": "2027-01-02T05:49:11Z",
    "reconciledAt": "2027-01-02T17:30:34.943Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-aarch64.pkg",
        "size": 78663504,
        "sha256": "94b72036dddd053c731c18d2e7383fe6abd0d7b5b5f672322c522618522a30bb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "9e0d0693b52f261891aa7a95be8d69ec19dbe28bfbf95ea4fed8daaee4deb414"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-aarch64.tar.gz",
        "size": 95478619,
        "sha256": "4a4b58ca2da927824b6f1dba8e1367c401bb9176ac037f3ce311ae2addf748c7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5eefc1de401347b96c2469924b0d38d9e0fe5e85bd531f5fb32c363c2ff73224"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-x86_64.pkg",
        "size": 79456826,
        "sha256": "0e2d94d05b7d1107d5a19586b01aa673a9b3f1a5f296d17b3950d966874e351b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "26ae29f39626d3a865a3bc61b96db50801b7a48926e2c70dd73f1e9c2d3acecf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-x86_64.tar.gz",
        "size": 96747979,
        "sha256": "a72f057f28abec15d8fe1a6a168460702381dba349c5901cf1c0d688e1991f58"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "43a10dffe6c8a4dff9f44f78cbab10c3239b098074aaa7c0637bc2a5b941633a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.AppImage",
        "size": 132155912,
        "sha256": "baf0f20ab3a4630a5d36962e050cfce4822abc20dcbcc5d671a32cd6ba25921d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e10e812258c83a6ad5b6ef01aff879ce8c9e9a3ef3f81f5c087a337f00842816"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.AppImage.zsync",
        "size": 226201,
        "sha256": "f76cb7d15ac613c6bcf1896f00dff93bb8b18b014728593d3681b944a4130052"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "cdca4ccf84b782c9daa737bbf65095c023ec0c42eca121f4e9ee4f58aa73bac8"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.deb",
        "size": 139616610,
        "sha256": "72e9d23b709f4610d8454790229cb4c0728d6a8223922d406237bd934ebe8f84"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "62eadbe026a3331694f2e485acafe75793caa6c32cdb4535998479c5135981a1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.flatpak",
        "size": 112297048,
        "sha256": "f22c787c80d1dc2a725e319855cf69ce4345629577d19e5e7f0336bb595816e6"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6a765fa0ee6cd9bffa4940a6436d596abc102a00cb59ecc3e86d5dab4ff3624a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a80ebca153de57421550b0f407b1b3a2329f0f53705d53ff296ca55398738a1d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "71999440a0176dbf80c2a931ae4136a3d5fcc8deaa5c5a4bd3a1f054e4b7f2ce"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.pkg.tar.zst",
        "size": 119033019,
        "sha256": "9a40adeaeff4663279503f93033439d0c3f15370e6bbed6dcea902da46d93378"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "437cc9ac23b7423ebcbf6ecbafb08abced2be6907bd84e06cea1c594fbde2c80"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.rpm",
        "size": 138911035,
        "sha256": "60d161802a16ff714ad36c7b6c3e8b32e0238d4e773efd2e4de5675798100751"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c47200e285ada33e91165fa673d9f710ba83aeb13951be4f3bc5ff951a077772"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64-nightly.tar.gz",
        "size": 91019651,
        "sha256": "9ccf0dfb46421717aff64b7ac63fcd99407a272251076476f7471a1542f2b111"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1e6c95ce61784e48782763c157fec0d7c409fcba46b6b431eb3a6112e977fa41"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.AppImage",
        "size": 135760376,
        "sha256": "dea3c132f42e3ea4b3cc6c88941e32660d698b872befa5d81325e4b680204341"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "798b444a88b59e2bf1752e62e00e3c64696d08eefeb3cbaa9129030514667c48"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.AppImage.zsync",
        "size": 232359,
        "sha256": "42eef710e7f315713dc81e2b37c0c99e1408a71f370e8d3882d5b8a1bf2b6649"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "9cc82cdff78187aa53c12b644ab36c4c10cfde4ac9a0209adc12c173307fb736"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.deb",
        "size": 142346506,
        "sha256": "4eb3c1ce586c5e19cecb2f57f639448dd3a3205dc4332ef794ac7e261fbb8613"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b1e41115221cc332823c86ac1981ca986f0059941f7f6420873bef684a4170dc"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.flatpak",
        "size": 117103488,
        "sha256": "869056caa97f5b13370494a618a87bc0c2734df97c8b7ee7eff3fd96834d0a81"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "205ebf19b252173e0c88def4c17b4323f9c7379625283a8b357d2638cc99f0fe"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "90c5bf55147d186dfd590e12c99be26a6a7151be8d60dd20dd610951e4c4177f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "d2482edde66d3da8316c90d0fe1996caff76547dd4e55431bef6e81c2b5aa2cb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.pkg.tar.zst",
        "size": 121366648,
        "sha256": "d2ef5f70c0ae90bed5d765dcad04f38de654bdb21b3b7f407310a8075e0c9ebe"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ece156425236719a6a210d8366ff463f704fac04d1e793a36f5784e85a50f735"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.rpm",
        "size": 141860534,
        "sha256": "e1dfffcac6ba4cd5ad2e9e737261ccbcb2bc6eeb037864c33fbf2f9a5e9d8688"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "284d0d60121d8871e66adce884f2854166a7c81cc96ac3ff6dc58602019dc3f7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-macos-aarch64-nightly.zip",
        "size": 85480142,
        "sha256": "c600567c15249f56710a7075bb45862c5a4238196c3e245d3e80cd4488d3af22"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-macos-x86_64-nightly.zip",
        "size": 89360668,
        "sha256": "a8c8fbedc15d60a389d38ee67d2e98cf3cd41ddc4437462120297279954b990a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20270102.53248685247.1.g4902628c9841-windows-x86_64-nightly.zip",
        "size": 87330880,
        "sha256": "93340c5eb494c4516b3ee862f87bccc652f17d9a2a82c63570f8e2875c39bc72"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "59f01d21f8ed650bde119d669ddfc98dd6de9a9b100c323ad1c4566dd61282cf"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6458,
        "sha256": "d466bf42edfd86f468b7e7bbfc941d02bbb50be96fbd0110a7de1f74faf64a86"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1",
    "version": "0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1",
    "publishedAt": "2027-01-01T08:47:16Z",
    "reconciledAt": "2027-01-02T17:30:36.827Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "eeff0131458371c8ed8e71dae4810391b61b23df62341fc6c102e045c6690da9"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "7b64ad2b973ad1dce0ef501e2fb1a14890a731e32cb6dfda863490915697324a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-aarch64.pkg",
        "size": 91513105,
        "sha256": "ef4d2941cf25cc95e487d1db1dd56e3fd314fb4ce2484ba6aa8d0f179774c402"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "08179dda939175bbc3695d76b3d45278e5ef5dee0fc620a51ca4397199c044f0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-aarch64.tar.gz",
        "size": 130289315,
        "sha256": "172e2a5dab3791fe720ca2ffc58d1242fd0abc7cfe1e11539ad03f8646caa51d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "09df2074e02d72c9e31740f4b6587648f21a2a2d9f9eaac7264580c2cf8beada"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-x86_64.pkg",
        "size": 92428709,
        "sha256": "5670a1b1c514cc993b26c90f93282beb6fcf4af00a56a6bcb3cf16b986d83004"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "948ea8252e57b211af26730ada285c1c1f8f44a3a7e36a1dd97336c43da1f1ff"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-x86_64.tar.gz",
        "size": 131739723,
        "sha256": "91a29063718ac40a5734ee97528f5a6ea03f268a0030a6daf270998d02c5103f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5613f306d43fe186c079690b8806de37af6611402789721eadd6560b18b21bc4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.AppImage",
        "size": 167283208,
        "sha256": "d78f274e45dbc8b0fb3991b465e83e5ca794af440f2c32d231fbf9d71011dd9d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "cb1f5128c1a2b2a3cfcbacf53333eea7f6f4e75f5c5983397d326278d71534f0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.AppImage.zsync",
        "size": 286227,
        "sha256": "728c17f7f31c9b559f21685a3c85ec5d92849ab79df94a4044f9575133595958"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bc2c169065c26d90bcb1e6a15b8b048bc776b82764af2a0cc4d3bfbbfaf8aa1f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.deb",
        "size": 185402514,
        "sha256": "3f79a35bdfc4c5e29f3cb462b42c29831ff99c832e89fde8fed975edc2a14a9b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b8fd046e16c47a828b8e32d2dae59924d8d4458802cf97b33ebe82730ea9f905"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.flatpak",
        "size": 110903320,
        "sha256": "e40df9009b5d1b4967c61c4ebec261ad7307a1effcbd43bd124c105bd8ec0133"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2d2119e02429495070ee1ea742cb646b5219b0ecf240bec026d04274075e7e93"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "7e701092fc72ab43e88d93605295a7a5b04bc625ec2e8b2c70787dc490070fe7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "769a2e9b675766c7d6631a6b48e3defdf3ee5b1e9a73a965dd80db8f144d934d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.pkg.tar.zst",
        "size": 123800651,
        "sha256": "7bc2739d72985b13de07dcb45ab29039143caf733b0b22b0b175d924d122477b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "199ccbb76e84fe333a938e162c794edfee02dc78accbd1a99d4eec892c1fcca4"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.rpm",
        "size": 183988588,
        "sha256": "d7c0c74120c274fe0a84ddd573df61ef8166810bb0afbc4553b185af64a4d427"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "0587af15959e43e30c7a4931fdced5b06e3eb6b84196bd1bc71e11cfbc06b139"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64-nightly.tar.gz",
        "size": 131914189,
        "sha256": "f1a8f3f5b7c47c4750e692d9afa735e58eeb348633c0835a24d5b1711e3357ae"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "348c58e34a96522befcad9150a781051f1f66a086be84e5095d90d2fdffd194c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.AppImage",
        "size": 173144568,
        "sha256": "24e18c21b035b2dc63b6b481f63bc0ebcec683af2c7f68457e857cc101482e4f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "601bbb4e84b07e017a77878d97cd84b120a98dda14b5a45fe76e0fafa3b8a7f3"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.AppImage.zsync",
        "size": 296242,
        "sha256": "249ad915cd5bb3afeb661a53fea7070a0a58a5d6c70e2d35e8115a0e6a8b4cb7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bc5ebf28f6d08536200b00dc5d13651354c5887f7c86a8392b3f91385ca6da06"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.deb",
        "size": 189693430,
        "sha256": "d6c2ab060e05d0cfec66b602836059affac01ab06a82acb8bc012366f62b595c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "37cdd2c07c7735fd047b0c889f94cef63695b69e92c0d6bcc1a4f94b44d65dde"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.flatpak",
        "size": 118507696,
        "sha256": "1357d7d0f62f8e3c047538fcb931a1659595517c8fc250eeb98f497cdf366da0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "6f668e429b244f61d2820d74b38dc648b209000439dc775cd3570c9e04d35552"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "a3905d834316e3563e694f20b2dee862a4a1ea68966fd6497e0cc1a9e526e5e5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "f50739f176030d5d48227174e5e41a417de9c2a969540e2aee8ca879b08fd8c5"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.pkg.tar.zst",
        "size": 127720287,
        "sha256": "593351760618fe972a1f830159183cd944b9cafb88022c4ee4bc024bb8487bd6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5c3eb845dec5ff7d4f48f549d8d1b33dea8fb793a42079eb5cf8ed87a934ce6a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.rpm",
        "size": 188599567,
        "sha256": "5cecb93e78c617ca62ad659a3c3cc8727d2c9058c067406cec76c754b59d4d1d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "7fd1b1fc91ccb8a6eec7386e4d1dd31bece6d167ccf66da7100d31b1b2d0841d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-macos-aarch64-nightly.zip",
        "size": 121983174,
        "sha256": "c525a035a0b742fa656ee1a6d1ce7d59dc161a4252ab5b73a72861ef9d60d433"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-macos-x86_64-nightly.zip",
        "size": 127443673,
        "sha256": "fc3f1dcd0f419df608cffa6ef39cf449b411731cded544702727a803d619861b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20270101.53104191538.1.gfe0abc2444c1-windows-x86_64-nightly.zip",
        "size": 119763705,
        "sha256": "ccc1793c20adf9ff38af01e20c0c9c239de9ba2e50fc074d43c26a1a520cc903"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "version": "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "publishedAt": "2026-12-28T06:57:26Z",
    "reconciledAt": "2027-01-02T17:30:38.342Z",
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
    "reconciledAt": "2027-01-02T17:30:39.844Z",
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
    "tag": "v0.22.1-nightly.20270102.53224473901.1.g33bd2079729a",
    "version": "0.22.1-nightly.20270102.53224473901.1.g33bd2079729a",
    "publishedAt": "2027-01-02T01:55:18Z",
    "reconciledAt": "2027-01-02T17:30:41.582Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-aarch64.pkg",
        "size": 50987410,
        "sha256": "b2ba4344f0db2cca9b303181a726879f963d4dd0ccbfce8e2e247a41dd1ee1c5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "ea584fe0df69df3762863f423c0a6c295bcdcd3794d723f4903247f411786245"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-aarch64.tar.gz",
        "size": 70407352,
        "sha256": "d73d75cac655be44051deb23883351fc03a5da5cfa21b0835751a4f976e997a3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9f502047cfb6d56646b94823fd8fa047d010712d822af582b1d0596956ea22cf"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-x86_64.pkg",
        "size": 55485982,
        "sha256": "10da96d6edd1819ac8f5e6ccc2124c5c297446a0d36e46b245aea6c18c5e5dea"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a49000f612967703688fe7ded78ea7e3df7f7be7b4664ddff99727d80d9ad4ac"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-x86_64.tar.gz",
        "size": 76813439,
        "sha256": "f0d19886cdf5bbc86a033dee798a8ce0feae73613d2c1f04df3229b32afcd930"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "9043f7cc02583a50fed8a6c7c384366ade1af5d16d857fd5bd3cc51a22b18728"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.AppImage",
        "size": 102439432,
        "sha256": "f7a2e282d8565541e41fd83a1ecb5edc576862ba70cf00f43c793846fae5d500"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "298342e2c92844998e8bec45febbbfbed0e40f414d7fac7efdf04132c0f6e71a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.AppImage.zsync",
        "size": 175408,
        "sha256": "948892b2aac3fa069719d900a2692ed63c7d647dba1d11bc1526ccb67b7d9854"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "15bea9f3e23ccf0b7108222935d3ae81d139944b924f049bc01e63471d8919f3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.deb",
        "size": 113403472,
        "sha256": "374cc67fbd25ac41c5723d371bcaae6b92054e8c8b5951f433357a319bf2748e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "e68e1da5497677323ed5cec113b5f08e93f29247d63be7552fc820cc8958fed0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.flatpak",
        "size": 71070656,
        "sha256": "5283f424e70d50a8627deab0390e0bf00fc7113407a8fd2bb16227a9ce7d6939"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4ce89daf429b2564f667955c7bb6a9262f6e021eb6a994c0e18582c5d305412c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "0c101199d86a870000f404667c37226488949f3caf100e734942ae04fefe0d5d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "82657e8c801c801dbcde7f64a33ab4a13df09f0e389df7ae7be22bbb261be75f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.pkg.tar.zst",
        "size": 79600299,
        "sha256": "bad10e82d1254f35f4bcc4797ceda06e2bc306ca256a2c9b95c744e18ef5bf5b"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "4df53ff40e6e197d3a06309f321371db3235e869e69d7562d7c740dea9c4dd58"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.rpm",
        "size": 112425908,
        "sha256": "62ac88cc63c19928fd7554776fd0afcdbc9b6c54a49b52b246e43fc6f986e584"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "682cc0d825164f0a99d8fece82b4ae407603bc55d27c17355bc7384afdcc955a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64-nightly.tar.gz",
        "size": 76616935,
        "sha256": "cccdf5c41266704f3ba2da8ceca0991d608e63cb37b9443750ee2f72f8065f81"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "38a8ef69b3c3092e6369d4d2259831ead8ad3ecfe9cf97944160ea3148236921"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.AppImage",
        "size": 107350520,
        "sha256": "1f91e88834c60e4ac7dd575b60d2089dc62d3a9990e990b4ec6134029d580c84"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "691ef7aa5b32ecbff46fe9a68cc229e6a609c7f7dbc78ec76ee516f33aa539d0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.AppImage.zsync",
        "size": 183799,
        "sha256": "6d994783a95d01ef3a3cc8b49c015c00b17dab2278795345072de4cec977e358"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bdc870f3388f7e0f4c4e9df41ee01dd5d81153e4b9f91ba6f8a4151524b03182"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.deb",
        "size": 117183414,
        "sha256": "e0a5af7bc64dd5a21947a84c3e7a4e0ed37f1616c628a047d7a347bad81bcad1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ed0be3bacc0d6cc11acd3fc42d3466c1fe8f5b5ef5087d5aa9419195cb4361a5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.flatpak",
        "size": 77130272,
        "sha256": "0a25ba63d5db8fbace7d8aa220af1a11ebdfb2801462e9dd9127c787c22a0bb5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "06e7c584fd63f024e758d7e45940fd5ec427fd14b150e84bbfe070fbbe31ec55"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "487a3083959cf550a078601ed83063704c7505a9d019bcea4081ecb74dd1c068"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "45fada071ddb0f0ef8cb24fec756d0d1a2f21c72873f9e69276457398cde3d77"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.pkg.tar.zst",
        "size": 83001102,
        "sha256": "7d31d5865452fa9a41b83d88686cbd7fa12fbd97974911914d6801ca4488061e"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f84f2de1b83e1dde948325c720321328caf019590cb0047eb31bab9fef3200fe"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.rpm",
        "size": 116434275,
        "sha256": "229a949762dc49f67bc073ad31571dfff91820b4735876676455034604f7a87c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "bd68162510585725b089ea4579a0780d125db25ccccfd93c4ee84edca5193dba"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-macos-aarch64-nightly.zip",
        "size": 69493268,
        "sha256": "c6c0e31a43db8224f2025025fed70c7510dfe2efb5a93bf9125ab4606f85d675"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-macos-x86_64-nightly.zip",
        "size": 73365800,
        "sha256": "52fcdd7ed57e096fcef7ea466612eb199f6e53705b9c9707b0549fd1b4aff0f0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20270102.53224473901.1.g33bd2079729a-windows-x86_64-nightly.zip",
        "size": 69353951,
        "sha256": "86e6a35df606250512941bfe8f84d60d1e081ae740625a65118d62d394da5e11"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16970,
        "sha256": "eaa5c018c69bf79a0c9c2d1877c67b7ae94637983837b1f0bca479e1c334fd32"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "609e24135daf6fcb81beadede3557f15a905685a28b33b58891920cd1eeefd3a"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f",
    "version": "0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f",
    "publishedAt": "2027-01-01T04:27:43Z",
    "reconciledAt": "2027-01-02T17:30:43.739Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-aarch64.pkg",
        "size": 46076128,
        "sha256": "0b1ea3633e5c884f4f99f5fa6d76c0ba049d42c2251c26516b4f65d039b58210"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "43337a2a7912ad5d8b52e4230c2e77f26605928587f799154e7fb5f5112ff7fd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-aarch64.tar.gz",
        "size": 62050105,
        "sha256": "05ee3dbb5938ebb4d152e0e48ba8a587bd64e0ede390bad199f0ea37bc8a0857"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9c9dad0cd5b85f177edd8b92420270e0aeca3d70b894927d29c60cbd58055b44"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-x86_64.pkg",
        "size": 46678242,
        "sha256": "48cde77910a36f252007501dbf0cf50e1c5638d1b064161893f2fdaab63098f1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "9dc77bcae48580c222c0be79a5896e89a73a9cc483ee0b1804c8333cde99407a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-x86_64.tar.gz",
        "size": 62608962,
        "sha256": "0bb23c5732dca9f77bebd174a9f8a1be7b0e758b5e53b45e352e1b00e906ad1f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e1f294bb8058d2063fef851241738c1d4501338e44ebdda70d7708ba5499e835"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.AppImage",
        "size": 64289288,
        "sha256": "99ccaf8dae1b630e8d85ccb3ca6b9446344591c6d04fd5d89bf5a3f0edd09209"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "f32e14c5610517320cd40890c4770c5a9defc5e9098ad5f65667fb9cd81bc6b6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.AppImage.zsync",
        "size": 220083,
        "sha256": "3945f91f95bc2815523e8e7860edd4f229f3e293b74083ba46c2df261e825bac"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "29e07f2d2a626e3eb6c30e215b48bda0103ed0f798545d2a6cbeb8085d5a22af"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.deb",
        "size": 70530104,
        "sha256": "842aace58cd1fa95dd314fbce4933084bfc11b976cf5659a6b52ab74fb7577d4"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "afe048863555af56805a93460b6bc31c179747adf7eb8e3468dbf90fc38f7b66"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.flatpak",
        "size": 45415368,
        "sha256": "cd8517dd3c3250034fd58d052de8e82ea5ead94dbbcdacd7ac8d6ccc5b861b79"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a3648fd31cd54056efc662f218abc936b48ad7ba52bb7a6bdd1eaec921c65d4f"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "966fd1899c44619352b3c66e59fcc5c0004f49dfc56c91b6eb516597135cb04b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "62cc0ec54638d68f58cb6fc384bb6e775ea59cae312d95dd1403b72cb1c32388"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.pkg.tar.zst",
        "size": 49255604,
        "sha256": "aa1586f984efffd9ad7801156db93d112aa46da66e95dd26791a4f460d5c23f0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c933465b9a671582a4b66162e6f6526079a25c4ab8e4b7bf7c6197f6c4883d85"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.rpm",
        "size": 69993818,
        "sha256": "f60e49076ad1f0a68f88de5739e5607ead7e116b85c9e33e3c077d4e1337136b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "53bb1a0986d9dbc259da2f33d060ad2df11a669e8e38c0411fa5a8c6bebcdc65"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64-nightly.tar.gz",
        "size": 62706632,
        "sha256": "d48f76fe983e67f674734372ad1a244ce0618b98b1fa45068a2911cdb1293d4e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "449999e69b0533833b31603df3e3cac9cea8e91f89afb604f588767603a91557"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.AppImage",
        "size": 66763256,
        "sha256": "d96ce50532794f5c8d760375c4053ba8f40e0cf5a925258fb7c7d4128d7c617a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3ccc066443bd5ca679256390fc71593f39fbdcb0c0ca07c59cca31d5f21209b0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.AppImage.zsync",
        "size": 228537,
        "sha256": "093fe746dcc5566a007b4cb119ca6204eaa7418ad7677f294fdbdd295871f0cd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "3e3cc67047d2a39fb44f5ef297ecf6ad54b26e74173e83f0c85a5cdb577e839d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.deb",
        "size": 72319524,
        "sha256": "152e95a4fbf02bf59b450f70524a1d295d44ea60e00e9751f8f031d01ece9433"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9021afdd9d8e3ca8ea5e9ad81f548a90fdba0e4c4581e5199be8160ce3729569"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.flatpak",
        "size": 49172224,
        "sha256": "0c0df2f08d00e2b4d43edec1a55d9d4ade674e57f318459b52efd3f8daeba160"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fcdb97055477beb4f4971532af80d0b1cdff8a0a721494c233fd32c13e0a0750"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "d0adc74779f11ac10eced15ed33d8234fdf600c310dea58ee43cab33bdb8ab33"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.oci.sig",
        "size": 377,
        "sha256": "563675c8b44a505d36044f1e17be2d5cb2cb6664fe9b5dbec3d86ac0d045825e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.pkg.tar.zst",
        "size": 51034389,
        "sha256": "6c93d50fa36a5359d70409177c6ebf5e94c1863d7e1246e5957e0311ecd710f6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "9a9da7e9b67fe86990e7f87aad17aba9ea52410c499044774c0d276bb36f61e6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.rpm",
        "size": 71919402,
        "sha256": "cc208dedb95912ecd19daeb1c3219541ca6ed6d146f7eaaf1dc0d1db910979e6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "6dd1dcfbc5e86b1083198c0bd20d51238d0dfc5072dae363d14c9fd567d74fe9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-macos-aarch64-nightly.zip",
        "size": 57891403,
        "sha256": "7bebe328f2c75df30bf27da92af462aec2bcc97a60b6eca6b26ce74e53d66a83"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-macos-x86_64-nightly.zip",
        "size": 59991682,
        "sha256": "24c981740b819ea73ad1c46ef6b58ebab006287d3783084989b818edd4594699"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20270101.53082898657.1.gd57f5d50406f-windows-x86_64-nightly.zip",
        "size": 57861579,
        "sha256": "67fdf0982ce95ddce73ee964ca34031204de64bbaf728fd15f870c8584a03abf"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "cbb241a8cbfa3ccd1d4a0870e28c39c96232f9f2c3135d06547ea3cb712cda81"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "4927932632d451106e12a47a0d11526a333bc46024312c3588a88109b4383a61"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.8.0-nightly.20270101.53107475032.1.g496d42c751dc",
    "version": "0.8.0-nightly.20270101.53107475032.1.g496d42c751dc",
    "publishedAt": "2027-01-01T08:30:05Z",
    "reconciledAt": "2027-01-02T17:30:45.280Z",
    "assets": [
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-aarch64.pkg",
        "size": 48569368,
        "sha256": "b24972b14d8dd0cc8c93410097c09065402819bc5f981fde80e90343cc5e8743"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7b8a486a6981e463f5585dec57b977e2a8105de84b7d8aa09dda769e2d152821"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-aarch64.tar.gz",
        "size": 61085226,
        "sha256": "4dc3c4732bf876f41086753ab051916e374fd46eb9461d21bfbc3ce549b646d6"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "a484254ddfbb97b7acc2f3885c8099e03c5d5e874d8c687369c42f86f530a5fe"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-x86_64.pkg",
        "size": 49268513,
        "sha256": "e582e39baa4543d40316b6d9bc379a99f0855e27de7528ac2a6120539987a48f"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "263cb904877d63c6b6ad85d987aa38598ca17d78be7896819a5f3a36e168cda0"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-x86_64.tar.gz",
        "size": 62200330,
        "sha256": "a60e57a6d2627e8616c6ee9c3d299d02984f0bceaefb85b6cbff2c66294b59cc"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "8f7f522da8ef752f3213a21c627319ab7e80718f9fb3df8a92c97759c8211629"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.AppImage",
        "size": 69515784,
        "sha256": "17a49cd6712a40a0c9d324d5291d39bbd0e5782a9a6dc195a7f6d074fe00f18c"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9795ffe1c088dab8656b56d1191651619df4e2b771ab948875d0400831b6778c"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.AppImage.zsync",
        "size": 237955,
        "sha256": "9bc649266770c07a768ee688ff5ff321c7869a4102577c7fff9a340a51d2118e"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "041e025487eddec81c87aee9ad43fb51d69415afab2be75443b453178c928b04"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.deb",
        "size": 75520112,
        "sha256": "7919c164a917f7974c2198260be534f6bfd05e7ee0accb7c0969fdf5d8548f44"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "08a98185e73d403ee69c7a6fa6615b2ce6fd476ed128251f3e3ef3c5a5729e90"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.flatpak",
        "size": 51972784,
        "sha256": "d38f7f998af29648ac36d6a54087c66d7694d0d8af505d69a6550ec2db64dabc"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "af5e550516d1644e49707726ce8550237f3277490da5bf35a9f447d4251aad05"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "ff8c0c4472e7bac48a870a30bdbdd88323d174a5d6e457c58cef419d2e8f2ae1"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.oci.sig",
        "size": 393,
        "sha256": "e1d6270d7ba9acd452f06ed9f787d9490b7d3e0ea7128b2dc68383a214ef40f6"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.pkg.tar.zst",
        "size": 58282881,
        "sha256": "50a9546fa5f5e6bd0a39b22fc464f59c469f32816cfa083e85a8a4203b2ff0bb"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f52ebc3ec5c320b1743d44c8d6bbfc97abf4ca345f87147c8dafcf35d1d3c56b"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.rpm",
        "size": 74794755,
        "sha256": "a1a80aa332a9563bf6be32ea9181846b61ee4a70dc43d1646d0abf8f5915653e"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "682012730e173fd508d32dd649878d6795a5b5af0c3f481cc0a9108953bf43e1"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64-nightly.tar.gz",
        "size": 61081740,
        "sha256": "bbe1326a87652f59d3d3dd5915410d100ae3f192838cf8bc2c6696cdcafa323b"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "47834e8bc1d45170244d929ea4900f5dd484eca73fe87a75cf846ed7aba0f94d"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.AppImage",
        "size": 72894968,
        "sha256": "beffd94a4d40e7cbdcdd58529ce7a032663ca1b639c4dbbef7c1df2fee95e7a5"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "88aeadf2a1d6ad8a50c88e4d73305d6d34ccb68326e45337cc0f6fa7917f48e6"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.AppImage.zsync",
        "size": 249503,
        "sha256": "3f3b195064f6582add1b5de00388ab4b9923d5a83d36d83da9d2d60581c951c4"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "2dc1c85b1e913880f758da10e7b91bc22543ea14acda1b64c0962e9fd2a02e9c"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.deb",
        "size": 78291962,
        "sha256": "d44d40fecfdeb718b96b21bc0206494707d286863f557fda5a72656b7108c48a"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "692936668b028c8a68b3a1953f218557cdb8a7e98f6f3debc7d0f2e4e6bd48f1"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.flatpak",
        "size": 56003568,
        "sha256": "e66e2c7e3ce92a962e81bc48b2040f94851398b0128a1dba653f1d46848c1e45"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "98de636cf5b1138d330337a412fd426fe5481dcef7125a6caa2de04d6e8abaee"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "b6c07802790c5fbff4dba77f0d83eda9e0c05af951eef1f5019d8617b6ca933e"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "9074fcf18d9e37f75c3c6b97602d20be5fa0b37a21837d9a963be1eeb22cd4c6"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.pkg.tar.zst",
        "size": 60256338,
        "sha256": "8cc7d80ebba06df7693647816a942366494d4ea9522a884932145a77bf469963"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d81d6011074358ac3c677a17525a6f98244cc4b5cac97f3b981e52b63615df71"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.rpm",
        "size": 77792059,
        "sha256": "f504d31c513e5b29f5ebe3068340cfc2994ca9b49ec9c4e5d11ccd7d3ba9dbd8"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "84e65e66cffa0ef3370963951dedc6bede7d781ba016ec3937627c4fed3f5d37"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-macos-aarch64-nightly.zip",
        "size": 56223727,
        "sha256": "7dc917e3fa4699ebec23d1635ccb86c88a6d445a4ddd41b046625db1727f1db7"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-macos-x86_64-nightly.zip",
        "size": 58503918,
        "sha256": "f42c2480734cd0a015ca8cda0c517456df72725b5d246b208a6b33fe08047bf9"
      },
      {
        "name": "craft-anything-0.8.0-nightly.20270101.53107475032.1.g496d42c751dc-windows-x86_64-nightly.zip",
        "size": 57721909,
        "sha256": "fb48d70bbec77ceed5eac5e56d56ae3fae3e34f17b534d38263d869c5a6feb91"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "7e35bba91602c414c55b385681c0800817d88dbd32854c4b499f7c1b9a0db8ff"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6499,
        "sha256": "877a6566ac253587ffdb3054209009db3ac626b6128ffaac2b9aeae279204c19"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e",
    "version": "0.1.1-nightly.20261231.52932495546.1.gcc1835330e6e",
    "publishedAt": "2026-12-31T10:12:47Z",
    "reconciledAt": "2027-01-02T17:30:46.090Z",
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
    "reconciledAt": "2027-01-02T17:30:46.711Z",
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
    "tag": "v0.1.0-nightly.20270101.53117240936.1.g2142c58239f7",
    "version": "0.1.0-nightly.20270101.53117240936.1.g2142c58239f7",
    "publishedAt": "2027-01-01T09:53:07Z",
    "reconciledAt": "2027-01-02T17:30:47.174Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-aarch64.pkg",
        "size": 19414105,
        "sha256": "a819aebfc35cfac11c474e6a86125e6d43e453b7935e684690fc53072d539e73"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0e5a458d3f2e110246a023668b88c8e2fbf23421a9e80fec733dc5c735fd58d2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-aarch64.tar.gz",
        "size": 27106310,
        "sha256": "dc9960686d83808990aed66520c28a45476b310f2795f3c005f3fad8f3d8c9ad"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "16f5474fdb7482546545ca56a7be68fb7d7a1dbabe08d24af97701f8bd6fa2c4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-x86_64.pkg",
        "size": 19652079,
        "sha256": "dbf98873a3ce991a319d6bbed9eba6dff19d9d73583af78f9fe67e2419adba2b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "98f960b75d6dc6d43a96fb42cb24849ba97c7a475f688ddb89be32d810584893"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-x86_64.tar.gz",
        "size": 27512790,
        "sha256": "833fa60b1391f6a566fe55b1889ece300d29e546b6193904919033ca1b7975f3"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "aae6238f5139b5534b84b1900aa677bca8052c48f69528b78863c3b1e4ed044e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.AppImage",
        "size": 81324552,
        "sha256": "f73ac3452a7a966f403e5322d732dd45fb0ba35d7f5ccde4596a2d88c094c243"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a5adcc4363a76a66b520935bd1c38e489b576d5dfccfb83be18f7f0d8371d90f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.AppImage.zsync",
        "size": 278305,
        "sha256": "3d81470e384dccdbdb5718f52b08658ec5819b21b65a32a722e25e26d1476d75"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b851334aa0c0251c6800339f963e4899b446fb4ec007dc8cce0e73819d481c72"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.deb",
        "size": 85342986,
        "sha256": "d5a79534389a5cc107f7892bfabdd9acf121e8a79cc4cc2e30046c421b988105"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "dc4be81a5e48acba208bf79ee36e2eee9110de0a96ffa10a2297c388fb9aacd2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.flatpak",
        "size": 68150832,
        "sha256": "ca6d97381df1cf41685f85ff34d073067ab613ff8ac034c567c3b326257faca7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "0b1e8c9b42940fa53bb7b50e715e34419b147d4f8dd998e4d62fb195f919f049"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "a606b2f1c6d78e9f341bf68e4c11632a32ea0c8a54228de175c68012c2c77b4f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "2221deffc8a0960c6ea2c0a2651c1830d56f71ec64fa3ca13f8792610631b319"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.rpm",
        "size": 85101514,
        "sha256": "f8c2180ed19f15879f116b54aa497e588f0afa335eed3d3acd4e0b41c73983b7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bb50ae23932ed37a716365ad9f1b4243a1ce0a224d06cc2192d7f29e7738c35e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64-nightly.tar.gz",
        "size": 84446262,
        "sha256": "d4ed29fbfad2726eea9b77d54f54f902db719d7272d6a26cd94d19e0ac322dbc"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "777b675ef84e24c029fabbcbd1caf7ddf8b1657d8254752537990d124937e722"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.AppImage",
        "size": 86059512,
        "sha256": "727d2a41eb7e48576c5ad7f89b509dec17b00d509450581159c20f8dc8d9e021"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9fea66c6273cada9fafc8a257e13f423ad5318ea33584af6e935a9d15683ba9a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.AppImage.zsync",
        "size": 294487,
        "sha256": "2202125a3f4b235fca9098d1078b8e03bfb1e12895f7ebd4894adb56d74a5494"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "688f7795d1b58bf6592fb5c28e2a277c5a0ba39e667991e9ab91f0ff8e1448b4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.deb",
        "size": 90025586,
        "sha256": "fe04aa1682410833649830c01de9189bcda7b19b39e7ed82e2b5c35561287c3c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "03c9daf58490b1fa0749e33a205b854dab0dc85e4156273c610518f33a0d839d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.flatpak",
        "size": 72402608,
        "sha256": "8113161c8628e9c5aa16fd9245eb47dc448d32d6d3fbe777f494035a8955fb21"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8faa971d66894f7fa0a8cd919af194a4b6d9ba9e844b1bf3a87000a6d2b042fd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "6e22211e3188aac5c03e9bc8b0c0a5caa716ad92de6866ebad90906c21457c79"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "c992f56183e4ca8fcba9163f530210e67354287dad5e898f4a1b643ccd0e00c8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.rpm",
        "size": 89832488,
        "sha256": "504474530a38184775ef1e934b2f40420a60f682aea749f897f49a2afdc2bffb"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "661e46f496fc36e55247ee9860340c809e3ade3f3f1275d98bec9715545447e1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-macos-aarch64-nightly.zip",
        "size": 81771026,
        "sha256": "a3991e054913647bc75fc620638569ef29bcfef4b98accbba47f73683e69fee9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-macos-x86_64-nightly.zip",
        "size": 82151095,
        "sha256": "6d0c627b04ba0c4205dd058b17150cca99747eb76e49f12122f7796c738ae82b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20270101.53117240936.1.g2142c58239f7-windows-x86_64-nightly.zip",
        "size": 22922085,
        "sha256": "9931427b6f7f69fe1d99be0f2a144cd0f4fa6b9d2e21d7989b8f2d05ae2295a2"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "206f35eb04317c4e7564dc5813710060566fc4f2ae349435247f1089aeb81a30"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5639,
        "sha256": "19389dea2fe822fae1a711a421c662cd5713edfd885d8dd1a5337df85be95bb5"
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
  materialcraft: { tag: "v0.6.0", version: "0.6.0" },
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.81.0", version: "0.81.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.79.0-nightly.20270101.259.1", version: "0.79.0-nightly.20270101.259.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.20.0", version: "0.20.0" } },
};
