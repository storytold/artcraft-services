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
  vectorcraft: { tag: "v0.27.0-nightly.20261226.51996635963.1.g3b552152b099", version: "0.27.0-nightly.20261226.51996635963.1.g3b552152b099", flatpak: true, appImage: true },
  filmcraft: { tag: "v0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce", version: "0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920", version: "0.24.0-nightly.20261228.52248509354.1.g14129a20a920", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99", version: "0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9", version: "0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9", flatpak: true, appImage: true },
  anicraft: { tag: "v0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", version: "0.4.0-nightly.20261231.52869001918.1.gf61d51f8d7e0", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943", version: "0.21.0-nightly.20261230.52664077498.1.g5b6d121fe943", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa", version: "0.7.4-nightly.20261231.52913252445.1.gb9d93a47dbfa", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb", version: "0.5.0-nightly.20261231.52902035775.1.ge9a7328753eb", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", version: "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", version: "0.21.0-nightly.20261230.52651157103.1.g3ca720e0d327", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30", version: "0.22.1-nightly.20261231.52872495078.1.g7db6e1cccb30", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808", version: "0.20.0-nightly.20261230.52671788598.1.ga1cb89cd1808", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261229.52473718903.1.g58eb759543b0", version: "0.7.0-nightly.20261229.52473718903.1.g58eb759543b0", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137", version: "0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", version: "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe", version: "0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-31T08:13:44.821Z",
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
    "tag": "v0.27.0-nightly.20261226.51996635963.1.g3b552152b099",
    "version": "0.27.0-nightly.20261226.51996635963.1.g3b552152b099",
    "publishedAt": "2026-12-26T23:19:13Z",
    "reconciledAt": "2026-12-31T08:13:46.099Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17339,
        "sha256": "702a298c56d8fba10bed63856fc927d958206ca1b06c85e9cd4ffb5d7018151e"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "ce72f5945176a023b6ef9e638cbf6c8f70ddc24a309c328c487b33990bbcb808"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.pkg",
        "size": 139295263,
        "sha256": "f304f2dfd49bc51751a645bbefa523a408d41a4611b5012243726e949f63d748"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e730701fc4ef81145302591d96762b871a0f2cf00aed6bbf9fe3eec5b8e01d4d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.tar.gz",
        "size": 195924448,
        "sha256": "2eb6a6cd6e7b4c02bf216e64d07b131bad213bf11084a89d2658d4a65ecf4189"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "99347298aa8d64c90d56febabeae4a53fbeeb02227e1f81a58fe076dd0c5494c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.pkg",
        "size": 146959455,
        "sha256": "eb0f204de498c75e6f02040c5f9144423c11c3ad77cd37b266d498f28c22ba07"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "9fbcf3209bad3b999237556edd8c8b69e49df3d6f32f20097c88fe0277791d71"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.tar.gz",
        "size": 207064829,
        "sha256": "93f3521e50f046d724abf85f80520040d04196ae22b02bec55b6e097f0de2238"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "7aa6a3cf4badd64e3272ec76a8879e8a23cf336da8baf831eef5483bace7e52f"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage",
        "size": 305740296,
        "sha256": "45854a4ce4547077524b7661d17473a4d13c9940dfea37a3de0706b68986d360"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d80cf85fc5889cc1ac3a3f45f077b7ddfb9b9e292c7daab25e27b80df628dd29"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.zsync",
        "size": 522852,
        "sha256": "2c7699f46ef790a006f9f7602c27692e78c0a766419ddb2a8b07f3a794fd6f23"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "71ac9ce2067eee82d65effd1d9c35a235483357139768af474556604a2573589"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.deb",
        "size": 344138320,
        "sha256": "5fd14564dda88380dbcc950cb2845082534aa55dce50b60b8f27d4df65b67091"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "79e61a3d345ab90bea21c4e51fea0e13d82b6dd34faecfc9000c545ab3a23c28"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.flatpak",
        "size": 208315400,
        "sha256": "d71126a1266945d5ae132e21dcf5b0235aa875a90adeaab3d950a5bda16326b8"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2c84d1d6ed5c906a1668159a98ccd043df7abe5ea62603eb0e3e8aa7f31f4c38"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "93c9a025bff72cd52d09169003a9fb5ef067602f34629299d1511c975d8f4d82"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "6cec9fce9f7060fbee39e46dd139d1d59fc6a59fb95d612450a5595f31af0ad7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.pkg.tar.zst",
        "size": 235612373,
        "sha256": "fbe313ff169e2988761f7f640b855a3cc265a5bd22ec1d8f84bcd815c99e6317"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "21a0ad87f8c6747e4bf6ccca413f9f986232d50b0e212529ec21f9b544c5d5ed"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.rpm",
        "size": 340818027,
        "sha256": "e796d68d6a49198314c2dfd39952bb205fc778cbeb9394486e00721bf66f916b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "af977af6b65902b4c841fc6fe69b190703b12cbc564cfab3e4dcae7f84a73875"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64-nightly.tar.gz",
        "size": 221741844,
        "sha256": "01cc7cf53d7c7703fa9993090afecac35e35cd7977092ae805c2530d838dab8b"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c72c4b0bc3aabe03c1f601c9737be9a8958f862f25f825beb6cbc81340b26658"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage",
        "size": 322308600,
        "sha256": "f14d4d38c589caad1fee96333731685cf06160593a54a64056a0771fe24bff9c"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "97deb91dc3dfcbb3d18a18b4ae71bc95ab2cf28d65fde6610d10a1ec0e77784e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.zsync",
        "size": 551165,
        "sha256": "c97a968ed9d3c9b035ca7382852d37b188f37d53f62525a9b3df89207ff0dcc1"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ea10a14ae915874b465c38d29d81f871125e0d21de6dcfafbab9e14692a39a0e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.deb",
        "size": 356670216,
        "sha256": "9ad54dfbdcaeea9e8e3de1180269331dc631b85c3db87394ceb3e784ed52f191"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "3ee197718962038ae4e7830396f271d26f3410da8437dc8d8485b3f266b88d2e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.flatpak",
        "size": 229161400,
        "sha256": "7bb579e55693e5a60fcf400887411b1e8f08c4ea5897fd697a4a33e2f6f32e01"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ff5c8c81f1d8e6b5a1633a3e3d1add5c40643b2582994ec0dfee3a509efb6d21"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d361f7f368b7b23aeb9a4ec17808c815aae7f8fdb4d74247769c564c7c41c60d"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "3a98a26cad7ea8f84559e1da2f79f14d45c19a68cdda88b80cdb65e89ffeefe7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.pkg.tar.zst",
        "size": 247396488,
        "sha256": "0974c9e5fcbb37c67c27677bd7759d36b951dfbab64d8f9a5cd5f329d7548d24"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "74159ec1681e13466b1ebe25fa750a5187b047db2765882eb3169df8dead4552"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.rpm",
        "size": 354298045,
        "sha256": "73a993675a92387c225c8f49be54917cb878ef346a2f130e87b0954691e68253"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "0b92677d130dabeff398e7ff115d180f388055f7c6aee8c4c2ba5de2810b39d7"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-macos-aarch64-nightly.zip",
        "size": 220408809,
        "sha256": "4c3035ef9c96a0804157cb30b77f7b92c00585584a0c36cd93443cb2e19ab09e"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-macos-x86_64-nightly.zip",
        "size": 238184088,
        "sha256": "99864017a7937b03d9711d54479b9a7dd3c9b639be191ad12c4b70452815b6e5"
      },
      {
        "name": "vectorcraft-0.27.0-nightly.20261226.51996635963.1.g3b552152b099-windows-x86_64-nightly.zip",
        "size": 222426057,
        "sha256": "96cc9505a14a3cc1aae8856ae0fd8e4dc75733ffb8266beb9a76fedac9987ccf"
      }
    ]
  },
  "filmcraft": {
    "tag": "v0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce",
    "version": "0.21.1-nightly.20261230.52668089048.1.gdf6f86f4bbce",
    "publishedAt": "2026-12-30T04:35:13Z",
    "reconciledAt": "2026-12-31T08:13:47.592Z",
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
    "reconciledAt": "2026-12-31T08:13:48.746Z",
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
    "tag": "v0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99",
    "version": "0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99",
    "publishedAt": "2026-12-29T12:18:31Z",
    "reconciledAt": "2026-12-31T08:13:50.174Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "4661c88ef55f16fc06bbd6c1b74ce34cb8b9606fea77d18512e1e3cc410bbe1e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-aarch64.pkg",
        "size": 86901174,
        "sha256": "9be0a26d2f316d1ce843e041aa32e12988450a1093635fbca6e429b1f4b41408"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "b803d2aa9792d95473a531caef4f385346556cc95cacaf31c99b57feb80a1b0e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-aarch64.tar.gz",
        "size": 125240465,
        "sha256": "bcfc6398e82e2c69b48d498ab4a17caab37ba660d4ae84f9f7b0de1b7bb14579"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "77423e9d5c0fba9fbf80315f9890dfeef5ab8bacef4a71e2a304905297081695"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-x86_64.pkg",
        "size": 88455574,
        "sha256": "eaa04dc46b962196a252697bcd8d47d1b369679dde8e7ba370a82237d7d3e6fd"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "a847e96f0da3fc4c5c144fc8152ea042e62c407922c7e20519a81b778c1d4af6"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-x86_64.tar.gz",
        "size": 127231666,
        "sha256": "9f26484f50557db58f584321c3d37f285c8712df7c4b88d5c4defaa4f7427bab"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "3be0955aeefd2b9ff808e345fb13a80508e9cd0a1b73d51b0b7325522d882880"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.AppImage",
        "size": 164014600,
        "sha256": "d04ba709ed76987666c1a92820d00ff4628e984af0c8b78745f5088f8a495c8d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "683ea36751ea4df172ac9adedddf8fc4c8de02a6a1434c2d691081bce7294e20"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.AppImage.zsync",
        "size": 280639,
        "sha256": "e3e0ee18abdc3b141215c967f3c91a99a5e4e9c123344eb563244ea0f8b5704e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c5934ce5d2eec3a0b763a0124efbecdd82ea82e029b0a1df23da6eacd832657b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.deb",
        "size": 181081998,
        "sha256": "d44908cd289db4526cd9e092cd9cbfb87a0cc1491dd55221e0be3fe5b90df79d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bb54eed6a8736a990469cb926391086e8e9b7041a380c5a2be8455cac4e03185"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.flatpak",
        "size": 116920944,
        "sha256": "f8259d32691a956e8abd78ecbe5f8e39cbe102785fa3b653650b3ff60bf52eae"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d379371c9e156526e2f7dd9c1e348c67079ac5c85eb7a66a40f04d331a99f134"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a55751bb83f311984b49b6c2e3c5d4024202f8705ccf700a355b30bf4c6d9717"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "2182414060212e67bb3494fcb3756cce103ef11aa27979aedd602ccc95087bd2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.pkg.tar.zst",
        "size": 129016710,
        "sha256": "f7b593f7b8b96b4132312b9c39921eead74f827bbd91323ab8a5ba448827bf6d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d37cba3d5df7e0fc1eb0f3ccecd9066c73497ad674cdda56307229880fd81b3b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.rpm",
        "size": 179707514,
        "sha256": "adf84984acf232a8eeba8fdbf092dd46c87243b89f9a432c01733e459a8c1b2a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8049d5ae527e12f6864b15cb878c85270a099f5dde266933066cfe3a8755c5fd"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64-nightly.tar.gz",
        "size": 122732642,
        "sha256": "1c800abdea4b57688388a3ec066557f2f30dae8ed1a56e081b05b77f3fb0fe34"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "903e07898fe36f8dbde36d0c47300c9bd68af512b9384ca782f03c675a61b791"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.AppImage",
        "size": 170637816,
        "sha256": "5e17ee5972fe521a94e2a5bba6515d1ee7fdd90a465237b1d2d9333144f175c4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a10975cebcbcec3b4ac25c601a7444337108a9f44d550c81f8fb8549b92c0b8e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.AppImage.zsync",
        "size": 291956,
        "sha256": "77082b9749dce441440387f78413906c61cc50df4077073ab19fc0804f1b33e4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44106b6280922a40583b5d2ff7c06fbec1aa6a1bf44b5eb83647177308e40c7b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.deb",
        "size": 185546216,
        "sha256": "18774db2d10e6ce6cfe12d3473c98d4818f9158618c56706088e73902e851d83"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5a3299116bdce183d42a0da9cec8e67e9ccc02f16fc1c4b6a8f7b3694ea49756"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.flatpak",
        "size": 125543808,
        "sha256": "16e600cdddc62877f86a598b67f86e19a2704aac31ecc133a28b89165179d64d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "59244454025fc90c06ccda283b250dc0cfb630b789458b4c96c02a6075a19e91"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "491d8b22b1bfc17e5de7ac612aff5da818bc91c860017db09385bc8551dcd5cb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "3abed321943ec810a4f52b970a3ef299b916bf56086405fb0eb7006449a24640"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.pkg.tar.zst",
        "size": 133487678,
        "sha256": "30af33a6c6bcd8a61efe7a32aa5cc9dfd836cb9cac052b05e7f8f66c0b63b799"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6bde8e8a8e684b472dbaf0163250e979bd382d2996093610758045013249f444"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.rpm",
        "size": 184556001,
        "sha256": "6f3b9f2c8eb5db647dbf8f566783bcc755a3b25ec9ac63e760cddf840cf745c7"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "acf71a7f19719e2c9f5f8dab7094339aa25856f30ca2da32e297ddb3ebc00819"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-macos-aarch64-nightly.zip",
        "size": 113465777,
        "sha256": "07b100915d9e2a0f1d760a3795389f77f126351a04090ea9b15e497b3f8114d1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-macos-x86_64-nightly.zip",
        "size": 119736901,
        "sha256": "b2cec203b54be25c073601fca68a864e53ae26e261efc8e66fecc48d1514e978"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99-windows-x86_64-nightly.zip",
        "size": 112944505,
        "sha256": "2831b04dbe816669f777931f9dea038cd00c50c9ba2e6ffd0c65dfc3b05b1318"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6294,
        "sha256": "137eb15cbcbe93f871c4d084c8868714b1dcef57af7ebdc1cdee41cd1a9c6ecb"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9",
    "version": "0.27.0-nightly.20261231.52883071336.1.gc2edff5987e9",
    "publishedAt": "2026-12-31T03:25:58Z",
    "reconciledAt": "2026-12-31T08:13:51.829Z",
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
    "reconciledAt": "2026-12-31T08:13:52.857Z",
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
    "reconciledAt": "2026-12-31T08:13:54.241Z",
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
    "reconciledAt": "2026-12-31T08:13:55.470Z",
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
    "reconciledAt": "2026-12-31T08:13:56.364Z",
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
    "reconciledAt": "2026-12-31T08:13:57.011Z",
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
    "tag": "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "version": "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "publishedAt": "2026-12-28T10:55:08Z",
    "reconciledAt": "2026-12-31T08:13:58.814Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17099,
        "sha256": "1686d1073b1d4669fc0b6e5ff306d0a8976e8d80790791b945ea45383044f0bd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "5008b088dab49f298b93e744cfa4e24e756410f4d109a51198b33488fc5b067f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-aarch64.pkg",
        "size": 90929922,
        "sha256": "0015b1ff5638c6b4d672ef2557ebce34d7ad0e8cf119619a3f2b71c167e4678d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6a828715b3476e56b5f3d48f474e9fdf33bffda23d443b7f5bf9e782d878b56d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-aarch64.tar.gz",
        "size": 129415651,
        "sha256": "96447ad359e3a064ca3709570fe43b01ba35d17a889cb19de5393d73b189e8f6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "78210f05ca9a1acb385e4aff3c420b1c4859251e3dacc85b6efc996f548d18cf"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-x86_64.pkg",
        "size": 92200201,
        "sha256": "4c43775c302caf4150c087cb6392f32ead1f0d47a09d4eed6ab8ae6daeeedea0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4350be4d014d3e1006d8e070be7212b009e6e0ce12613d657957de2cb56bcde0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-x86_64.tar.gz",
        "size": 130960074,
        "sha256": "1ecf4d36df1373c56454612e1c2153e3e4e62b01dad4e4e4ad88e8e135751ada"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e1c0f6da76f8a6d51f932c5976f0f6e0f18f69135681a9b8ec23dd856a95959c"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.AppImage",
        "size": 166488584,
        "sha256": "6bcc028e473ea739a749bc6a068e10ddc3f258dabbcc3139bb10f16d5e0e0107"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "de2bb7e601e4a20507a3564ae6734fde796ac37c574feaf5c5775f276a07b516"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.AppImage.zsync",
        "size": 284869,
        "sha256": "4d2368cb8ad3c277234a33a2bfa88a9719a33b02dafa94acfc3aa1d7537c2daf"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "bdb90ef276314fd0fed9f2e4c71cf95706e1b1546924d8a51cbecca70332e3f0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.deb",
        "size": 184509342,
        "sha256": "3de137d0abd2b02d0192233f0a6152f1f672793f7bf1a56e0ff5ce35cb7452f3"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "0413b71bb3d8576254d71a6506c4328d442829ceeb8434b579c41b06f358f117"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.flatpak",
        "size": 110789544,
        "sha256": "abf5be48758964bc9b33535f735e403574b3c2d2f71542431d119a52e534385e"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a33d7d6ae1076e114de6ff87ab02d678872d69d1c98b0859c966299343d7fb46"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "fb47d28d8eb548bbeb680a1c9de2338bf9cb38859064623e9df74e376c623346"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "246545240a308b06cf02322ed022ece632036c2466780ce79dcf3ea71572a9e1"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.pkg.tar.zst",
        "size": 123321575,
        "sha256": "d4b17e05998ed8c1653a77f4cb612fba0f5ccf1084f1c1cb58b0769f92de4121"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "949805f732ad7543087fe5cc9181d8e7d3d8aa58124e0d405b61a008221d8029"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.rpm",
        "size": 183100487,
        "sha256": "5a82e2de5d109c4315345248b7f973b85a58b764c111cb93380dc6722f57d7be"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e6f32258feadfb40384a4078c5f1da559a0c59b82035fbc72151368f05a2d78f"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64-nightly.tar.gz",
        "size": 131177843,
        "sha256": "e4744e31f31f1886fecf9eb0057ba2c4079f9597ae5c08cd9b3f14c440c28579"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "870ff3312a185e98ee7289c4f70d63575caf66cb06c75a33803f3f35fbb7226d"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.AppImage",
        "size": 172337656,
        "sha256": "0e12f3a09c80b849892b1b73f3d068ef567ae85b286ae098914bb23a16074733"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d37646e2ead68d3a4419f111d6f4359a80900f004222b8a2fdb5da0ce60481b7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.AppImage.zsync",
        "size": 294863,
        "sha256": "6afdf7b934c93b4281e63d3c8b62f2c4bf0c8618d96ee904917d100e9b9ddac0"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8cff2515ff65fd2b210d484a5f38c3b7db5789824bd488d1f754e4253fafb88b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.deb",
        "size": 188815792,
        "sha256": "5f73e951069d85dba6114471c104abc06d012de40dc0df1d9451367a32476bf6"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "87921b73d749eda8163158b12fb257c4fca34dbfa0aabcc03b0ab14d98e4f063"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.flatpak",
        "size": 117984952,
        "sha256": "f4b74045261cc7e48f4885d35252a1c4a35847b20feb76100ab0b6fd80a9ba31"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "313416591acbe686278fb03bf499480665530a2b7b202be3525b8c8790775d6b"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "dda6b324224e11cd1f40a1d25551f32cb8d0f8576fddce09d6f47da4e3b8bdc7"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "fd66f391f0732bf52024127561ed886064b71f7c346926f8712227396269f27a"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.pkg.tar.zst",
        "size": 127175351,
        "sha256": "153c4ee9b001ff78bbe15fa066c9fe35a4c2c89a05f5e91d7b453b9bfb682e07"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "0033a68835f22720a6f5773c5155c662082af4d3917034651ae92ed80e6f4a91"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.rpm",
        "size": 187710625,
        "sha256": "81342f7863c0a0d50e7069a60016d110f7977115b2f75e560103a360952774e3"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9f72f98923dc5b24a86b8d223ef14a3c19b067e1a176612834fd634962099461"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-macos-aarch64-nightly.zip",
        "size": 121152386,
        "sha256": "87dd0d1a148238aefd762ab35ebcd0d4e9e631efffa38c705c05327d04bd7100"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-macos-x86_64-nightly.zip",
        "size": 126551815,
        "sha256": "9f15815f5bd4338863a8fb8ed4cec1c2804ca67687c797cb3c68db54a4976c76"
      },
      {
        "name": "wordcraft-0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e-windows-x86_64-nightly.zip",
        "size": 118852772,
        "sha256": "0fdcdd706eb061f89365ca4bee47c1c54c31a3138c7720613ce469be5051a0d7"
      }
    ]
  },
  "soundcraft": {
    "tag": "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "version": "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16",
    "publishedAt": "2026-12-28T06:57:26Z",
    "reconciledAt": "2026-12-31T08:14:00.169Z",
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
    "reconciledAt": "2026-12-31T08:14:01.850Z",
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
    "reconciledAt": "2026-12-31T08:14:03.344Z",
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
    "reconciledAt": "2026-12-31T08:14:04.946Z",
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
    "tag": "v0.7.0-nightly.20261229.52473718903.1.g58eb759543b0",
    "version": "0.7.0-nightly.20261229.52473718903.1.g58eb759543b0",
    "publishedAt": "2026-12-29T10:15:03Z",
    "reconciledAt": "2026-12-31T08:14:06.283Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-aarch64.pkg",
        "size": 48414214,
        "sha256": "74d32cdee358891b62faee28935d6ba18073dfe4a167112f015396af13a7ec18"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "97a77ac04e6eeead830d301131052ce9cb661606a129a78bbd1e06c60120a7b3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-aarch64.tar.gz",
        "size": 60920368,
        "sha256": "2130ab959bba5974165da125f7aa86988efda8042f4c066fae95d2feadab4288"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "104fa1fb9caed12aa2c18688cb107fb5fdda1f56ef04b70a63f8cd7f66ef9390"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-x86_64.pkg",
        "size": 49129447,
        "sha256": "fefa7381be57deabd8bfb7723cd1e7c3946a8928ce0188429fdc4008e7cc6922"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0ec16e9d550211d956246429631996b2522aad632c382e6d91cb07b6eeb5117c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-x86_64.tar.gz",
        "size": 62011930,
        "sha256": "3f2aef1be9e35201d69421234a5279ab85efc6d9db5f3a9e6aaa201a94c47961"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "58390537fe11163301e69007ed76095fdd159761eb4c8c8aaeb79530e32fd231"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.AppImage",
        "size": 69196296,
        "sha256": "220a5c13314a5b1fe7775087f4a3cb167fee3e5aa48549547e519562ba3b9365"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0b48a82d515fbf54bf0815882f22559c0e05a1b9fb3625ed12b66aa2892b4511"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.AppImage.zsync",
        "size": 236863,
        "sha256": "ed15bfa5f525a3c9206ddb822d25e4eb7746e29889210cd96411df5ee3837ab1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a639edcdcadf6a61ca42acd567278cc8d9b9b8c36a9790e609764984cb392aef"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.deb",
        "size": 75189254,
        "sha256": "1edeac7ea7f0f4c26e6c318d06367185aef42c208ea18d988a1ae49181a4d405"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "f541e788c8c320832c22c579eacaa91261f25edfaed1ab5bd0bbfa262f323e86"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.flatpak",
        "size": 51773456,
        "sha256": "6d52365a959e4a2c5e6b3c47c2402feb80f6a7057755664e534ed9436e6f6876"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f59c951d97bc040464eac58d93fcdbc992a4b65c2d9dab0b4395c13a859a2a4f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "6b4adcde7e3bfa0bd6e91c870bd1690358e0838ca4073d50dd5a4b3a16059f99"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "60e0b80a5ae1b20955a56d893252f80dcdcf717e87ae85dd1ed457b478809630"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.pkg.tar.zst",
        "size": 58042022,
        "sha256": "f5032367e475d94f17b9cde6bcd36160c59586597ea47b93eb5d3eaf34b9d525"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "56e649e9ce8aa4f6a168d22843020d62d626880075db69cf3e86b863b891a9c6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.rpm",
        "size": 74470917,
        "sha256": "b99b213ff847871c65041b0ce60c144459df7df0b090398d45fbc132fef56904"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "cf9ae4eb1968ba300a0a1d68e40224bfdd5fc08175d6c6fa04ca9179b8127270"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64-nightly.tar.gz",
        "size": 60911951,
        "sha256": "f0c35d48bc47d108c6282339539d8ed4fb866fee3f39040b7e87f708529c205b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b756ce7bae38bee919f5e85e9df30494636cf0b6603637623e8b2d201e317554"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.AppImage",
        "size": 72579576,
        "sha256": "9001b2d86c925646a8847215adbbaeb5bddb357a852439eff34e13ac65dcae4b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "8b55e239d9917363c3af52798da4243a0796bdf8b1b2c4d26955d5a8ed99add5"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.AppImage.zsync",
        "size": 248425,
        "sha256": "f78ae3dc0a700ac0a264849a7b10826fd9de028449ec551a3a82c140b3e5bd95"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ccf9264a61f4066fe60ee8f23770a0f602c64f84df643f782ec1bc0cf99d5649"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.deb",
        "size": 77929836,
        "sha256": "f2808e57d5598cb45c7deccfb9fe31af2b7a4efff5d3a772395a1db173b085ab"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "5fc504586194893dfe35d713d869a1c88657b5b6ae4d96e8f16211c2aefc3945"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.flatpak",
        "size": 55774080,
        "sha256": "7ec48f64eb404a9f9ea0c721547863eb35e2a8568c91e964411ae236a293a451"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "93044c660a7baaa2ef03f124010859cce559ceef1c6f91598081be10b0aa14f6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "2ccd6df07b20eeeeef9fe13bbc87db56e27951165efd84e4178ca12d1e6330c2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.oci.sig",
        "size": 391,
        "sha256": "99f61f29a2f96c6bd79f7df00dc85bb3f658e44f77a04228a2ad5b9d400dea5b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.pkg.tar.zst",
        "size": 59994405,
        "sha256": "758abd9791b949bf53eb53dac2cc59d95fc5cc8f3e66eac8f470e7bf9ba72ad6"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "711d0eaf6aaac36c053a6c58f150a2eedc78685f1ab5fd6062f825f5dca6150f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.rpm",
        "size": 77443205,
        "sha256": "20f00e61edbdb70efc98e248a3fff4aa8ddd66464ea985ae5c87f74753905766"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "958dd96fcf4562f8b0185e5dec2b33a97e9d85693d599ce2cf727ca8acbe02bd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-macos-aarch64-nightly.zip",
        "size": 56071921,
        "sha256": "0e06d274e08f8d17f1c1230988cd8d8c6c6d56c4b8bc2a3e8fc26c26b168012f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-macos-x86_64-nightly.zip",
        "size": 58337752,
        "sha256": "c78f1fdd03010221b0b7c42bba3c736d5ff8e9d5e34a9c0cfed8633f38083d0c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261229.52473718903.1.g58eb759543b0-windows-x86_64-nightly.zip",
        "size": 57552251,
        "sha256": "5b467fe541efdfcdfbb904f5f7f9a6676e8aa3c84c36bd1a01f5368a76ee5138"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "8af46e7955ed937668d43d942156ae6a2cfa589b62fddcf56429d1a05902f985"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6499,
        "sha256": "810d8938d83d150279d4acdc230f373e983b537e3470f13e836e99b4a0605f03"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137",
    "version": "0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137",
    "publishedAt": "2026-12-30T10:18:20Z",
    "reconciledAt": "2026-12-31T08:14:07.049Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17354,
        "sha256": "13a5b1860bd81fee9b94cf928ca31ba834670fd68a92a17e68acd1a569b60c62"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "8d70e4b0d06b060af89d92a689b5732ecf7405d9b50d3404dd0885917e51eda4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-aarch64.pkg",
        "size": 77364182,
        "sha256": "70f0a12757552ae33b1d321694a06d61ad3d73a6edea1efa1ff9d5356a335599"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "52116218b1206743cb18f7334a3aaf1eb28e3e4a72c160438bc1c920b3c12fa6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-aarch64.tar.gz",
        "size": 105764971,
        "sha256": "0afa1b1b151041b6297cc7866c10ad53dc32a90b6a0267e5c9089fdfb8eab6a2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6bbf6e2435292999db6255d118a8211aaa15ae646c5a13c28173932b9b4b3881"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-x86_64.pkg",
        "size": 79153441,
        "sha256": "e363bd71d116e42b3eff246d7f2f2e3258538dc1c24e29e5d33fa28c7004da2d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "4669544b494458ac3cb51bc0bcd163c35ac1cc2d7f2aa861b39bd4af3bbdf4e3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-x86_64.tar.gz",
        "size": 108171763,
        "sha256": "eef3547a0ccfed50221ee408ec5424c731240a7b762a959ef938f9789610d89c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e05844a50e27f5c816aac0e72e25376e6632f06cbde7e994bb820a65279fcd4c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.AppImage",
        "size": 147126792,
        "sha256": "8f072a19dd3965cb74f66f37b666afd7e9dc3e2ffba4a46638bc878f23adeb90"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "4a69e45645e646dfb52789467a2dfe3a3165fc4b62d37a9cee940eed6c68a24f"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.AppImage.zsync",
        "size": 251784,
        "sha256": "a73a5d888ad393312e4d8085655d37f4f2f6409149dab9b37759f3a6fce7430e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "33666eb5bea487bdeb44f2d23f01279abbf132ea29e43e18db1706323b34bd07"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.deb",
        "size": 162546444,
        "sha256": "09663c4d9c4070d147dc38d386dce4bee0f30d034243d224068af88969cce0f3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "df23df895e1be47c5dcaf38739af05b00d68ab2e6c26a4f5be5ab393e0f0f42a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.flatpak",
        "size": 103848440,
        "sha256": "7fe0dd6821d261a69833bbade04d7c93981180eb663e955640d822d01a72429b"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d2b5c8116bb68584488f73867803de8210cd7a8763b5a690c060191ce5913a5d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "c5b1b56ffeea52ea6b40b7c6fe480ed61d8ade2d73dfb91d3a772624ccffb4af"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "736cc9cacb1641f2497601b70b508ba7e87bb7989bc98e6e91259edb112a2a58"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.pkg.tar.zst",
        "size": 116920081,
        "sha256": "d8822d6d7dc01d434989559f979712300965d7668c881498f8b248318042c97a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2deae2acec76f49e4655a6a897e0e5556f5d08b9f39c826fe293a0330bb888ff"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.rpm",
        "size": 161151735,
        "sha256": "7d1a42ad7fc6729d7b991e877a704609f2d54bb1381a2fc8982aa51e29110719"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bb1c9b2b4703d3ac5e1a3add26b7cc44bb3e7da8b6f98ea4a67e21102ded95c4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64-nightly.tar.gz",
        "size": 105646895,
        "sha256": "487b7c3a9bce6ff64ff10e35ca09663500fe4b9c113d48656021b134ea90ae45"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "2b727d388cbae3e38783d862f1a20decce88d1b02f21012d36d08709a10d9b13"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.AppImage",
        "size": 154180088,
        "sha256": "46aab11aa4829459a35aa0cd063f961e944bea16390a6a4fe7c4c40a6b4736a2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c891282bf610230cd4416f1b0e6a0b6bedb88d9cc1c941557cc1c34e6ad34336"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.AppImage.zsync",
        "size": 263836,
        "sha256": "bf0ef243e29cb249cc7da640ed20af3e4dc38f92c96951070414d4d430f26e1c"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4f1f4db977411bfdcd471243a57e57f7513ee1ecc3d9eb5d980e0d1202ee7769"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.deb",
        "size": 167953990,
        "sha256": "cc242bedb912e7dc14e2f252fe3a4154057bba32988c3ba3020d0d3496d52118"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "ced925e541e6d876e75b5a9190c1423d1cd7dbf18cf8dab90d332e2b1fb8342a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.flatpak",
        "size": 112634712,
        "sha256": "67f64dff7e299d7940e21f5749265f96935b43384b9e686886c669a3e9a2f844"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "8a50848fad99a990834e06b79ceb71fe5e199675fbb9b6338b9b3c8ecde34e31"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "fa057ce8c5a8534fe3dcc304262b74cebeb7b2e560144746700cf49eb76fb09e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "fe7d8efa7f35eb3ab4e332e5f21e95c32de21c2fa332829884484af591c36ff9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.pkg.tar.zst",
        "size": 122295973,
        "sha256": "94a92424006cce340b555375ac3748b4ad7c281a24d42553b4f96e4a5bdf0257"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8980d95e9eb4a608788e5d647d4db8c770ed3ce09c50f931a4160e4b0b04abd2"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.rpm",
        "size": 166908850,
        "sha256": "5b09b368fd87dab6ef4a697d96d729cdb5fca6a94899260e4e480418fbdb1dff"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8d9e07e4ce431ad076f7a28645e7b9cfbdea111d163b9164ba64496b5a1fa826"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-macos-aarch64-nightly.zip",
        "size": 96175002,
        "sha256": "650495a15f679fccae52073c86ef9f71373960567e6474c9e31aae58e4477f75"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-macos-x86_64-nightly.zip",
        "size": 101617431,
        "sha256": "6d88506ac9b95f20a4a5035ed12c73472c9b3dd5f1817fb2dcd7bdf774c15532"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261230.52713172052.1.g58bd68a4c137-windows-x86_64-nightly.zip",
        "size": 97396585,
        "sha256": "267ce98396100cd19cec6f2357682dade4726af32cf0caefc2b2c9d91598fc1f"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "version": "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "publishedAt": "2026-12-29T09:13:27Z",
    "reconciledAt": "2026-12-31T08:14:07.644Z",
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
    "tag": "v0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe",
    "version": "0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe",
    "publishedAt": "2026-12-30T10:00:31Z",
    "reconciledAt": "2026-12-31T08:14:07.964Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-aarch64.pkg",
        "size": 19414857,
        "sha256": "525da48c0180be162f652fd2eaed0e6ba5e9cb0fe2bc00774b8295dec17d6f57"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6f8d358c746ec07d57c672237b551f5648e80e11ab60faa9806c1e383e628486"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-aarch64.tar.gz",
        "size": 27114397,
        "sha256": "1b92423cf9f3af31c672f6b4169f2d0975d611560d56a5fea0963695a7909bb6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "2366f82c2e4d3f5c925789b8255b49a26122e09b8584d1a259ecb553500a1fbd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-x86_64.pkg",
        "size": 19684006,
        "sha256": "2805e5851bbe16270475d356e8e1c989a531a98359bc9a822b11d851666ee213"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "1023c2789dbb38c2ad39090089f2f0f45c872295b4d4f07e7718542e2cb6e508"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-x86_64.tar.gz",
        "size": 27529137,
        "sha256": "2d2d18601097f360c000c057511b3d8d7b1aa290cc20fa6f614c77a20034efdf"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "092615c33ba2f67bd9ad561268c0d3c413d894a4597789ffde2ff7100080bf2e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.AppImage",
        "size": 81340936,
        "sha256": "c4df7068971e07e1f1dbce6e31e7ff22cf2823f8dde95dd3710c960ab340d7c2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7c714d7f6cdac859751faccb309dbf19ee498a1ec453e3c3ea8a76b0fccb9c1e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.AppImage.zsync",
        "size": 278361,
        "sha256": "0648a9176108b23f23b5ade31d131c88b95d8e374613f7668a8de1e09e9d6367"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "093b8dc1114c12409f04e6fd1442fdebce17cab3d7037c3449716af3fb87f44b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.deb",
        "size": 85348198,
        "sha256": "e72114e9faffbdb082605ccede3f40849d19c1504064e476b5733157948eeae1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "8456b3f96adfb885039fb7cb1a5dad45d3285673ebf218834fe4b60d3b19609e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.flatpak",
        "size": 68053328,
        "sha256": "715e270aa2bd113de5441131639d298dc1942dc561c9f11391eee16ed13f873a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "193613aeb3888e0e6ab9c4ee3e67e5579d7ad739e4dbf68002f93edf6310148d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "232901994ba8c8fb84e10cc25d0d2f032f2c65c69a339f780ab98cab45304cf2"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "1117641210af4f61c48e81a6def421545417198b81a0e0f902ac10ea8120dd10"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.rpm",
        "size": 85093296,
        "sha256": "b7589848a3082ffab981975715742f72833ec360656d714c2255cda75f07d8a7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "e0779f096a94ed269be7ea2afa7188060e52adb7610e5f640041830f36b264a6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64-nightly.tar.gz",
        "size": 84439280,
        "sha256": "3e7481e86a3bdcec5eabe1d65d52b5cd3a224478b246243d8912d271e0bbc8a1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e58af6c8dfda6867dfd759106276c2fa4aaf78086e932fd5d59cabcaf6e2e077"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.AppImage",
        "size": 86063608,
        "sha256": "0a5b2632fef423794c75de3e8d2ed459a2246f14046248ce65f658473e5fec1a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c1380b4857b7e790b037f65132fc1482a7d27eafad4954b90aa2e6900fb219f0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.AppImage.zsync",
        "size": 294501,
        "sha256": "38e413f691cf5e7811cfcb9a6efe2ed7936a65d3683890c95f55e06885a36105"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b981cb6923eaea97481dfedc66446d1aced86f68c69f859fc81d9af14e45b6b0"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.deb",
        "size": 90017718,
        "sha256": "a07efac8bfb5989b1416ffda156319f17aed842a51ea23a5a9ddde0990291cfe"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "a2fd21cb00b9a01b765a5a06f9a9b7b27d317bdaad4efc9e9176c40d99181486"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.flatpak",
        "size": 71587256,
        "sha256": "346c1464006d82989aa4502e0f9af41b488c7e9998b16ab0e488d79cdf79e985"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3d979426e6c537b66222de0354874033761022fad64821fd08efa40e4895c826"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "741c942b9426d8d6c4f76a300174ebc641d083130ce6f5152c81553746eed6ce"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "c5da486fc5fcd7fc32417a04af62acda4d134592b57dbf0177b2432d44b48080"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.rpm",
        "size": 89828763,
        "sha256": "6ae636bf0ed1cc55961367ded4d72062d7fa028b40f696706f3cdf57c58201fa"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ad75ff2581bf8fc727b5bc4a3a78d95e2af739ab5d6beda6b54c87c2b08f1368"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-macos-aarch64-nightly.zip",
        "size": 81770753,
        "sha256": "100161af4b4363be1a9132e6acd9eec6ae142d088ef8ec3e44d00bd8ac0971ca"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-macos-x86_64-nightly.zip",
        "size": 82143612,
        "sha256": "c2cc727763573bdbf637c480ffd5c6e73158b5dc4ac5233c86150ac7400705f6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261230.52718006250.1.g2820eb9ecbbe-windows-x86_64-nightly.zip",
        "size": 22933677,
        "sha256": "e9100762b555e26a7d05445378d6aaadbd9a768f2536ad40faf034768d3b5b3d"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "bebfb44f851bf10bfe75c00ff0258ee17912f4900f5c885d29dd0994c7a024f5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5639,
        "sha256": "9a1c44b25b859d497fad0e521496fc374acce82486516a8218b01954ed0fb70a"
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
