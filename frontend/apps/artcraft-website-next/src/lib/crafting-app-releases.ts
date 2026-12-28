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
  photocraft: craftRelease("0.24.6"),
  vectorcraft: craftRelease("0.27.0"),
  filmcraft: craftRelease("0.21.1"),
  lightcraft: craftRelease("0.24.0"),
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
  filmcraft: { tag: "v0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd", version: "0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920", version: "0.24.0-nightly.20261228.52248509354.1.g14129a20a920", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", version: "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261228.52219119362.1.gb2af70654a77", version: "0.27.0-nightly.20261228.52219119362.1.gb2af70654a77", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f", version: "0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", version: "0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", version: "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb", version: "0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", version: "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261228.52199333586.1.g4a677dae1687", version: "0.21.0-nightly.20261228.52199333586.1.g4a677dae1687", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", version: "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261228.52217949342.1.ge406936802d1", version: "0.20.0-nightly.20261228.52217949342.1.ge406936802d1", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485", version: "0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47", version: "0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60", version: "0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261227.52085732063.1.g3821c193d22e", version: "0.1.0-nightly.20261227.52085732063.1.g3821c193d22e", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-28T19:12:53.039Z",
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
    "reconciledAt": "2026-12-28T19:12:54.856Z",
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
    "tag": "v0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd",
    "version": "0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd",
    "publishedAt": "2026-12-28T05:18:18Z",
    "reconciledAt": "2026-12-28T19:12:56.334Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.pkg",
        "size": 81971073,
        "sha256": "80920a363701d9d963bdcfb74e196ed503472e97f22fd7a44e2cc50fe7e42ab2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cd1ea0f1df79160140c6ee92aeeeead6b4334957f415717d6792ab4f888a9204"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.tar.gz",
        "size": 110612346,
        "sha256": "bf9444ccad0763e6acc60284280515dce52b4588febb53fb745e0069c806f6c0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e7d9046fc950ad51cac607eaffb460a6c8cd8e4173c4c3669ae04994d69a038e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.pkg",
        "size": 83187698,
        "sha256": "39aa3c5c60b705d0992c632a6c050166b548b3920fd3d89327e0bc908e51ed77"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "36f95be56076fc2bb538eb6c15ac7f706cf7d237188802dec238e1707a417df0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.tar.gz",
        "size": 112404434,
        "sha256": "044903da8d5a135d37d1507ac6f0378c2d4ba16c4b13ecfca3ee39c2d566aac3"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4ffc619da96b75cfd0ad952291e1615fe3cce15e4bc92cb762928eee24c8f3c8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage",
        "size": 145439240,
        "sha256": "af90f033a131830ad8d1a828c6239cdd78d73405e3e87e22679e97971da44e3a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9b711ed4318fe9b6e3fddacf06c39ce9455a1216c9968f4fc81528099d4da942"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.zsync",
        "size": 248896,
        "sha256": "c336c18d158524cd5dab5209b61582484c9d56342901522f5ee0fc4eab71d1d5"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7cd9ef9b268827615cecd93848021d6e172522c7a2a7f3b90b38da4c797ce9d9"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.deb",
        "size": 159909524,
        "sha256": "afe7dd0a9ff45d581fd1a4e57a24d5857dfbc44f3f6b832bcb9968587946a0d8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "9304fe3b294da559f57ba1e87d81b074471f14f082746d22a0a03d4c673ffc9a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.flatpak",
        "size": 104963240,
        "sha256": "fe4bdad3a1fa3bc0851a54c9efcf99519f55e3935d6f32ce8fd60a1c4729e42c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9f89c2f8be4d40fe5d7a2b75673e851502ba0bf83cae31d31e2201e5a9e78651"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "b360bdf0baafe5a6bfa13862b464420f91db5dc924e8570b65260c151bbd85f4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "7a8dbefe3cc5effb9b2f258ade5e1cdb309cfac8891b272212f1a8118796f2d0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.pkg.tar.zst",
        "size": 118490273,
        "sha256": "ad43eb89de673e37d66977152371a9e1cfa106b287fb5b1dd52fdfd7a46afaff"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "afd335c52245e7bdeed37d5e1b5a9587e036b371dc28a94c7303c7317f53134d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.rpm",
        "size": 158474987,
        "sha256": "f4e124bb4bb7c2b7c8e022df852bf5358e4a133faf169aa83c3d9ad7e5f57a3e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ce6d23d27c4bf599b88df6fe62559e81ae304a52d5afab5b6ef0a36ced851be0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64-nightly.tar.gz",
        "size": 105914964,
        "sha256": "b726be86d670d7f30acb42b02aff8163483f87d3c3158b8e2a064063822dcd70"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "8a2f3b0a168cb0d2589cb352e965822a888d08d91adcdb2e82f7fd0dc94628ec"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage",
        "size": 150903288,
        "sha256": "8561bf3b6b4067cfc574a7e65eedfe66d06bdbe6a1f79de0738ba85eb344d447"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "03c7a43a55fe31765681d29414cacc450536e28c86366b81842444d66054b8d1"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.zsync",
        "size": 258232,
        "sha256": "24bbb0584ad9e2f14af6a0ade457bf1227a63ef63d0f66ea758cc750b518ed4f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "31dc7d2e1bf9fb089551996ab269e8487c8ff75a4bb8bb90d3d8177b86a9352e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.deb",
        "size": 163956656,
        "sha256": "ec6d6064bc7693073c6a2200d989374d0bb7ba523f0d0ce50a3257d42dc99579"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "687869ff38e13669b22d40400b5d110c4a431cb69c8c4018b8b12d701c06785c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.flatpak",
        "size": 112054736,
        "sha256": "bf19f88678d44001f98a317ef928e40571904bed55780130feb0e19b2c0e18b8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "39eb6c3a8294d664934e814819c5d796c798634be7224c78679dbbce5c046f30"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "bf2e11c4e3d7537ed8e8117d45a18a5ed9413f146b6eff2406f827f0e0020885"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "dca21be40ea74207698ae3f33286e56ee68d573dc85c071707a30915f07cb3fc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.pkg.tar.zst",
        "size": 121849164,
        "sha256": "953b030f9a8a9b48907944cab223e10b929caeded06434d257631c2970f76d9b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "24491f10aec25467c6c9492d8bdffd344f36d64ba8c355c56d847a9e07e3af48"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.rpm",
        "size": 162851754,
        "sha256": "d7753e74d5954f6146bab432a28d1aeaf735ff793f375e15ae34aa6fcdadaea4"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f06a7c4c95136805a2acf6c794238f557e98a319a774e0bfed8087addbe06520"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-macos-aarch64-nightly.zip",
        "size": 97892462,
        "sha256": "692da88327e6b349597a9e1885816e84a1ee88cdb3f07b7507d782852a94fcdc"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-macos-x86_64-nightly.zip",
        "size": 103412895,
        "sha256": "00eb8b2d65b2f132ce29e84a1f9046be478f74c98ec44d6a6aaa79c23f636478"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261228.52214306584.1.gaaa70ec8a1fd-windows-x86_64-nightly.zip",
        "size": 100767319,
        "sha256": "6a0bad75e56bb3f15a9df2fba72d7d0dc86bb43ac89ae440003bf078e5e5e916"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17098,
        "sha256": "26e3326ef982bf2c55edb6fac31a6d3fd2043f08596dc70e697e4eb91eccccbb"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "3f01c6c251e91cd7b39af0d8898454f88889a93d7865a8a3461251808fae0d02"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "version": "0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "publishedAt": "2026-12-28T09:36:55Z",
    "reconciledAt": "2026-12-28T19:12:57.820Z",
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
    "tag": "v0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "version": "0.23.2-nightly.20261225.51752527494.1.g5843caa8a976",
    "publishedAt": "2026-12-25T10:06:03Z",
    "reconciledAt": "2026-12-28T19:12:59.222Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 16980,
        "sha256": "6e668fb3fa677eed241c33efec5d49831783928a97176efe852e40689841f2d5"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.pkg",
        "size": 81417919,
        "sha256": "318e92227b2670e025165a9f25efd69beb6f0dd3fb9dd4931d514e25d8545d5b"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "7cca61187abe63ce6669a6ee23a345f70d3884c5e39af29e07d8eb3639c02015"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.tar.gz",
        "size": 117469569,
        "sha256": "7e15590e9df8331f6f2811014be8df820833e54643a25739f7a751ab9b32d837"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "f33f1d0692ad356bdfa1ea352402afc2cb7b98abeb92a6ed991c36d148179738"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.pkg",
        "size": 83022916,
        "sha256": "73be0cf3eb076790685e02b0993c635f8ab6c46fb4c16d1cc1d7ba89aa4cdf8a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "83ac5842fdc99cfdf941fdcf59c918d6e56eb9a76ff619def0e2d2325844023d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.tar.gz",
        "size": 119219535,
        "sha256": "62c3b81a36cd806df6e7a9a7ce50b10bf9c615535d429c34d5ecb4778d3d0652"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "eb6c0deb9269d0d82602f34903e8deffb12cecdea899e1c81b1d0ac90ecf9de1"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage",
        "size": 156400136,
        "sha256": "4e75a541af08c92e1095610d5f83838bc38118530f88f886a41d27e775b275bf"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d055efa777aee97c7c17d376232b39ecdc3451d5c4bf09c4edf2dbd7989a34db"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.zsync",
        "size": 267626,
        "sha256": "344b25aad9ea918e154f9f5bbfc4598cfc1ce3ae8b0faa3e1820ad3abc4c2a2a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8e84cebf20bbb5441f6892db0f8706ee68631a69cb38def685142c2d72cefd83"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.deb",
        "size": 172234774,
        "sha256": "fb45cbc3dec645c4fc631216ecc747d6efaaeb64ddaef598d53feeecb88e8a56"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ca5e78b7f9293f50f6bda4795a906a432f5859e8a9dc9b37311aa241e40ae771"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.flatpak",
        "size": 112847704,
        "sha256": "7d17ee5b785902941aa70913de00df70bdf8a71518232077ad969472aa0059cb"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "00d79a7036b56a00d1781e0621fe389b9b1a655a9caeb5a8cb76153503c1c9ec"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "651efd8dc51b4bbd653d4af87e041ee99decc01d2451c7695bf6ac81423db728"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "0a4c3d26b364f3c2d799bed7cd1354322ff68469947962e0efeed1236b6a8944"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.pkg.tar.zst",
        "size": 123841436,
        "sha256": "bc47e2a8b405d10238d40d8c5a23875d2834c2cb210e0e792dcb5d6cfc76a31d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c9d6f9f7aa151702c77a55443651efdbafbfe0d1fa2267b9fa4c55f6559c9499"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.rpm",
        "size": 170987051,
        "sha256": "058198a9d214c8fbd81c56656c59d7da71ea5c6bafcd7b24dadd46276a5edb0d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "5ac88f388929df9ca84df8e4c99276c7fe64533eb0fa0b1a726c319d71df9198"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64-nightly.tar.gz",
        "size": 114238745,
        "sha256": "b544183da15f4881d34fdcdefb9f377f4f8684bfc1afcde86634208a6786c080"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "c62e6741915f0cc8c7ff75253246f996bc6b15288faf3b86d01b2af5cbfe6112"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage",
        "size": 162355704,
        "sha256": "d937a8ef8a3bbd1a07325d3c3306781d3752d9ba33c644e9b877ebd2af5b45bd"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "d6217b06741f1c286283d9a21092ad80b74be142346f0459190e9ccaa5f6df9f"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.zsync",
        "size": 277802,
        "sha256": "81bd824f14a24b4925bca913659e4158de45e170714984a7b799f8abbe437985"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c48479068d7a65e3a7341e3a60b2a27114657257ff5f04957ae67daedefa7284"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.deb",
        "size": 176430632,
        "sha256": "ad90d66fd9f44bd38c7edfcbceb9074e64efe56e576e68e2ae8bbbbe6b069d7a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "4b893c27c86eb1e381157dd3122af30e8463595dfbf2f5fe7d7bb6435564ba0e"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.flatpak",
        "size": 120974712,
        "sha256": "05659469cc721fc30b4f74197a3d82dab6e51c6f79f97383efe82f597ba4cf17"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "fe18a47ddf0d16d41c65b82c4427ce0f942ee05803525be18b67b140452427b4"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "4bbf8855bd58265880a2583d627b7abb3282f73fa08094f46349f60281e09935"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "5a559de4a4149781829a09bf0e6480f919f7003eda83d8614a53090720ffd15d"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.pkg.tar.zst",
        "size": 128088779,
        "sha256": "64f6542f0314c3872404f9fefdb14b070edc8a674da8c0ef1655caa3b7f89b67"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.pkg.tar.zst.sig",
        "size": 118,
        "sha256": "6947bafcb1d8dfeedc9672df66dd1e84e73590ef8f89b79320bfe0a7630790be"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.rpm",
        "size": 175485661,
        "sha256": "a9d7d8d783ff09d879e7b2f3f7aae58b83f28b6ed4c9e8615a27a331bafa0a9a"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a156b48d170d25e7adc53d9459ff4cda3f4e0bcab3eccb05c062224074f7957c"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-macos-aarch64-nightly.zip",
        "size": 106469689,
        "sha256": "315282fa853628b4720980be4e8a2f8da592c9da147bb29a5d9e18747a0725c2"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-macos-x86_64-nightly.zip",
        "size": 112093819,
        "sha256": "ea6dbd77c72edd7825806d712ff06e18a1e39c0b30ebb98f92b76de66b924463"
      },
      {
        "name": "pdfcraft-0.23.2-nightly.20261225.51752527494.1.g5843caa8a976-windows-x86_64-nightly.zip",
        "size": 105233738,
        "sha256": "f066acb08016a0e631af5d98b255d29e7d94b3e61ace9ee7c57e9fbbf1c53fed"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "03ded096f704a4428bef1f62717202d01544ef2806d14fe1e24f631fff8d815a"
      }
    ]
  },
  "effectcraft": {
    "tag": "v0.27.0-nightly.20261228.52219119362.1.gb2af70654a77",
    "version": "0.27.0-nightly.20261228.52219119362.1.gb2af70654a77",
    "publishedAt": "2026-12-28T05:30:44Z",
    "reconciledAt": "2026-12-28T19:13:00.936Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.pkg",
        "size": 50251852,
        "sha256": "c91d037abef1cc2af349cc19ad54bbca8bf2155fa9e5071f22aa35f49f7e0edf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cef7adea3c3ad4165ffc38d6f9bff754eaf029ddd4387a43cdfda6930a795cec"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.tar.gz",
        "size": 70383649,
        "sha256": "e1003a5dab1520808900d750df1e4aeaff31c202dd52cf9aecfeb1aa4fd9a202"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "0e93a30e84eae31167ea122f603d1f237122d869357d3f92aca9f19512438eee"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.pkg",
        "size": 51276621,
        "sha256": "3d1dff4d81742c310e66d36fd7e3c94cf598c0df905574059659dd3c9fa64e5f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0ab92f85a9015c79960922a05b28c6fbc9a3b25ed62b44350f3434b6fc2da03e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.tar.gz",
        "size": 72010790,
        "sha256": "f9c46044485bd97b3eb00c3c45e0894740409b76ef40ff8701dafe6a3de38b1a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "5ee08ff4a9fdc2e3fb26feae461aaf288468e3e0bb61d48d4b61ba1353195092"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage",
        "size": 103983624,
        "sha256": "32832fdbb5d019411e2c226ab6d4aa59e345113dcf6c46040f9935d2373789c8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "68efe463c7e89cdde974fc7a858c835501d22ac32e0a706d909033d71334729a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.zsync",
        "size": 178053,
        "sha256": "e0d7964c5fea0866d7f75d2e319b22c05e35af7a32615a679b13338a00331f4f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "8d1d5726a4ea70b62c088d8f69b8828cd85bc080bf12d0cade856312e7e337e2"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.deb",
        "size": 118352924,
        "sha256": "bcfabd4944745de6a703bc9f5141261bdf41fd10e42276523329442c8e716716"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "2a4f7c1ec1c486c07cd5c774b112582d6540d5845e8f9659153d4d74715e5279"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.flatpak",
        "size": 68918104,
        "sha256": "643b42fb394847e311f239bc9e9a19b72bb8063ea4869a3bf53511be8a2dbaab"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e6a0831efe94de5e65729a3bd49404f1bab3f70a70139b085123ade018b4b8dd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "79d5a1360634146462612450a090e9f87e15ed22f7229049c9e39653eac8c6d6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.oci.sig",
        "size": 381,
        "sha256": "ba66eff325ee3b299595dc5790a2c2a4610aaee0d8efe01c9472bc2dd8ff6f3d"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.pkg.tar.zst",
        "size": 80356980,
        "sha256": "e061fa453bf1f57572a15dc3a6b6b69b1b3aa0f17299fcc5be448305b091a641"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "cb07027e7497d69974ab847251d484fe5c9750c0938013df46b90835de916474"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.rpm",
        "size": 117055857,
        "sha256": "79d32eac2801c0dc0853bffa5076a5b02f91572bce6c9198d3248081b72652f4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "bd1e58c59dd1a7cae03deb052db8bd8e083f91551fc0cdf2279e87909f1dc032"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64-nightly.tar.gz",
        "size": 65318638,
        "sha256": "037185f65e93c9d239f3e08c271a1150403f759ee86df69f299004b96f493d41"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "36dd8321b9b4d8b1b9967381ac82703c6609ba42c3985241def60c772462050a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage",
        "size": 110225912,
        "sha256": "c82f295bbcbfb221937dbd69e4c75834dd60f10f3dc54982a97496ed8369b9ea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "17f661b6a26a5cf5ca0f439e5184a4485b42a8f4e6741aff1ce755c95b4ceda0"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.zsync",
        "size": 188719,
        "sha256": "7c94e20ff702f8e0c832c5513aca4802c302864340271211253b1693311e3abd"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "0f62484d1d147ac6445d6004e120f149c79cdc7b66eaa106cda93856bed46edf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.deb",
        "size": 122378860,
        "sha256": "f510470eac4c7b6e3a4925198d4130dba0abefdfffa99a552f1d84b91c180b07"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f16e197e75d195c2d853449bfba190dea4666da2ea74638106c3db10441e7619"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.flatpak",
        "size": 77207768,
        "sha256": "f4386fbff479322e572f309c0ac48c79074ce9d1b673b136c5c2c06e75812295"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "cf842a29f047838dbb986e2d7f5f043170c69f12b17157e7949d7df3d0fab7ba"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "f16ebbd3f2714c30067f87cc7160ddd17dee0290a607c0c27353a6e05ea072ac"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "547204d61b61fd239a2efe8ac8a7e8aa5d12b1eec277a276bf4aeea18c63082e"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.pkg.tar.zst",
        "size": 84238001,
        "sha256": "cdd50e4a0d0e3ca7fd1377f068a5681e4a1c9eefd4d66ad3b62f84a225b792a8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "21b81a925461d9cefa2be9e658630a3d8dba1e1fe7afb70ac28dc4d29dc32688"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.rpm",
        "size": 121507548,
        "sha256": "ce0dd6d7c8873f13d930c60a7d9dae97fb980335da076cbb2edc5e12ded6a0e8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ed89734216ed97b40df335a6f8914b8e237f826007800d8dbb4199a56c9597f5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-macos-aarch64-nightly.zip",
        "size": 57643788,
        "sha256": "6dd070d89a37b31013a06ac57f82625abb894e3afe2bed763f186494c80bb52f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-macos-x86_64-nightly.zip",
        "size": 61696921,
        "sha256": "3baba3f894ce599786a666b75362d66baa3012a551a62f4ea343629d2a3abfea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261228.52219119362.1.gb2af70654a77-windows-x86_64-nightly.zip",
        "size": 60714768,
        "sha256": "172fae790b4ca7700b625f4c70858ae4c619c9a5c1c498f02d892f9cc53a2c67"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "84c5c72a02ed541525de7412ee147d0fcab8fed7aaa46dc1a4a5eb1e01341702"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "7fc4124b387dcfa4d8b66366f19fe0b36216c5a3b9a05929e3502333a65d1e16"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f",
    "version": "0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f",
    "publishedAt": "2026-12-28T01:28:45Z",
    "reconciledAt": "2026-12-28T19:13:01.844Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.pkg",
        "size": 21626539,
        "sha256": "f035f6ad1d879d35eb2ad05750556ccde24541d6441215a56c6c8bde57d25c77"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "28bd5f37d3ee37270874395c090ac9d62b525054232941a921b10dfb198dd00c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.tar.gz",
        "size": 29116463,
        "sha256": "fdd87d2b723c247bcd3c249e98a53f7919d50674ccb0b795d8689da4e7263908"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "6f424f6bd31622bb6ea7abbd21ce3b784654aee7cfbd71a107642e95cfda3aac"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.pkg",
        "size": 22262403,
        "sha256": "bb5fa8d758bc11ce6021ca6fcfbff7f9e7c319d34db2e5a41afaaa2012ce1734"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "cf08c5f150bae35b9cb5d462b0598a2b386395b92ba523d7762869eebba54d04"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.tar.gz",
        "size": 29967817,
        "sha256": "e551a6e7bc2cb21d7cae11d5a48ac6b42830102f25a64436905b4ff7336868e9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "237043750b945c0f8d91973deb0f726f03973fab12927489459b85c06a9d902f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage",
        "size": 35039752,
        "sha256": "3a20d6614cb516f2bf840a365c978f8f46498a6fc438dbc305bb05288cdfd217"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ec85640ccb1a7572359dac3df3b89ffe5cc81e95ac79b1d5d1beae3d841c83d8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.zsync",
        "size": 120105,
        "sha256": "6c58b425ebfe0ef44521507ffcdfd5d1452298c8306b5ef5831abc2f41086db2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "f5518f88c44bf8b476635adc4eec930ca0b84f0b2a60766e0d9531791640c035"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.deb",
        "size": 38700216,
        "sha256": "69ae069ea52f287fdc53454d60d67192b00e2d231f4cf86077b5e501753286e0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "72fa932f2e850d7ded63f3d4ca684cb4103bd55234aabea78bdbc746cb1166f0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.flatpak",
        "size": 25091104,
        "sha256": "a53e3384d29da0539a85d88618279d4cab6b4fc10d1ae545c7862397754fccdc"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "1e4d1bc104c63526bfe8c0fb5aafd794ba560533a762dd4ef960ec1637669c62"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "497acf2c90369967f0fc1293a432938e603c441d60970ea064eb48aa841cd3f8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "1dc005b865ea7e0332d183c272033aaf9ca333fe5047f95df570b5e46d27c951"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.pkg.tar.zst",
        "size": 26053380,
        "sha256": "7a35ac34ec8fc11236f99197ec5c7a4981ca2582c04bfee56444f01944ec2d2a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "493d372226ad3dea6f2278091420b94dac2146b4a795697345bfccb465055e24"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.rpm",
        "size": 38278304,
        "sha256": "ee25a8030d02aa24b3e4b2c8cc40ebeaf87688d5e7bca56c570f36231b2560cf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "49409e8c44b238bde1ec123b867ab8b6d70abc9d1a97a6c0ef9e82f037176ea1"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64-nightly.tar.gz",
        "size": 26052161,
        "sha256": "706984aa437bcc9efb9b7569026fa37bf103c1116a6460d47a15eed1a47a1d53"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "83baf24f9f01d2f47bbcd3d2555c826d98d9120fe3408f6c1b0863bfc045008b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage",
        "size": 37558776,
        "sha256": "8f0114d832c13740aed7e1190914201c33bd25779caf231d7a82430a1e64613d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "6e4145b2904d6f3d201c649608267d1b966bc4fd26333f98195998ad366c071e"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.zsync",
        "size": 128713,
        "sha256": "e015a351105e7b3cc185ff584c89982eb615191bbf03d1a97872fa0621360f41"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d9498a178c716de45a790c0e42508c161249dbe0f1015459d39e20dd7f530a29"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.deb",
        "size": 40554560,
        "sha256": "3d7cf718e50cc28af6da18dd76065f72635a326506c4365f02841de3fe8eabe7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "6191e974905609d6691ead74a3d09be95b14f8da67071a51b1d61d0507a64814"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.flatpak",
        "size": 28263360,
        "sha256": "d422b266c50152fc4ef2f98f9569cbbdf6878e49fc057d02a170c84ed9d18453"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "3e80dc31c239f82251b9c67670034a1e28d8684dd2fbe4187cf0573b35a9435d"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e83e0909facf7f45c68bc26ace711919693c2e0ac717908e2f16b6e2d73d684a"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.oci.sig",
        "size": 380,
        "sha256": "75d377fcbd36a4a6225c1776975cd516e1ca552a3185fc88ae384900a4271967"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.pkg.tar.zst",
        "size": 30044602,
        "sha256": "ef8d8f0640683c6932bfcd99ac29755be4ebef1ec06e623c31a5ca7766c32362"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "16fa42faf2bcb8c85010bab5aaec9a4abee039e2c39ad5b49195d57b72f1fea4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.rpm",
        "size": 40272846,
        "sha256": "b36368d5f6a270dd87779cbbf2e55e75451819cbd196f03097e6024816dafad2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "065956309d94ac87ef77af5f11dda5e788cff4605052fd9db1afe1a6d3e9afa5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-macos-aarch64-nightly.zip",
        "size": 23637661,
        "sha256": "9a0af1d63ca04143ebca7db5eda29c4b6002d08e1c28434c64d1fd86a13cdd05"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-macos-x86_64-nightly.zip",
        "size": 25568678,
        "sha256": "d22c122f97a187035ce07dc4e0cc1b686622a1f524414e2bf1a0d3f238f7a438"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261228.52193905765.1.g0de1c3cb970f-windows-x86_64-nightly.zip",
        "size": 25176806,
        "sha256": "42765f33f9c3d5b53d483362095a617f8ed3ad74c963677e6b5f5e17845ce601"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "536c574399b9c881bde8bc83a681ec126e71392d297ef5ac629303752b3fa714"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "761546e2c4ab617dc306ecf54479fd4df7c3962e478765e2d2fc1f95694f2542"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "version": "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "publishedAt": "2026-12-27T03:35:29Z",
    "reconciledAt": "2026-12-28T19:13:03.481Z",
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
    "tag": "v0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287",
    "version": "0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287",
    "publishedAt": "2026-12-28T07:08:09Z",
    "reconciledAt": "2026-12-28T19:13:04.704Z",
    "assets": [
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.pkg",
        "size": 67891635,
        "sha256": "d2c74b38f3115ed225777bd64e9ae0a36bbdaa73ae54c82f1187404ec415a914"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8de52baf79f9a9b8fb3de3ff71aac8936731c9fddbcabdd5edfe978ac98402cd"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.tar.gz",
        "size": 91031422,
        "sha256": "80f10eabbf0088574afcccd1d5d2d8255c2b0ff32c072e176fabef233ef3a1c6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "5eb07e5c1c34eb286db45328a0eae1b7b1ee3ad8d89a67121f5abd9bee933d3a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.pkg",
        "size": 69626828,
        "sha256": "84febe0d7baf2222d876f03c31d3a6a52e824148eca143ac3e89d6c8268965c7"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "81a0c58981bf11da6b7f436c71eb2422027abeda121081ec6474a8649bf16375"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.tar.gz",
        "size": 93481103,
        "sha256": "be77b4dfe624cda3ecd02ed57457936d58d1f735b84bce81f26fb35525665724"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "65432c869bb639ec13dade84402f54860a07e2996c08fc53c742e939df3bcb2a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage",
        "size": 133212680,
        "sha256": "00a2c648e46249a68a1f1003c3ea1746373ab9cfeb5edd98b34df3ecbf2ef3bc"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "edd08e9863be6be49001bf166bcb0ccfcb06b2fd46ff719f8e4a5d07360028dd"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.zsync",
        "size": 227999,
        "sha256": "c82333b939d879c927504266f0b90bc504e30ce19fc3aeb47f30247c957f364c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ef096899d3ecedb297aab8185ccc482f1420fe5a086652013dec6087af879d03"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.deb",
        "size": 147268656,
        "sha256": "60ec796d6d241d0ce5585e5ce9da2895fa825c2ac4b8ab496a70f673be85c724"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "63735be3696c711b229b43a139f92037df678cab1657f8a1656bd321297bf091"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.flatpak",
        "size": 55493888,
        "sha256": "d58e6e7cb0401adf5f28e2ae8f8b49bbb0bf7261a81c594a6dacc7bb7f04093a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "08c245af73c495396d94aed67e78604f2a59a84d229a80b52541a6fb3ba23be6"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "04a02b59eee987141f4c9f520d037d7e1e39e0c24dbf58c61fb472bf4c03e647"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.oci.sig",
        "size": 386,
        "sha256": "8debc2bfece0a6c68bf4b9125ea95afe5a1ae79d7ae3be218742326f50f3abf2"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.pkg.tar.zst",
        "size": 107260141,
        "sha256": "8e6031c91ec7d2154c3fab8d287134239ec5f12bb312afc7ff29353b3f3a0459"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "f8fcd4508379aaa749ac8ec0cc5287e1fa50d2de9a37421e5ea7da8665424448"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.rpm",
        "size": 146128877,
        "sha256": "db1466eab68d386e3720f040194770c2a23407ad271d313f71f77bb4db87394d"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ea6a972b949ac606e8ea23dc777efaadf2831ebc5bc3d3899d5ff72d2930fe0c"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64-nightly.tar.gz",
        "size": 92024758,
        "sha256": "40418b9d60fdf8d9368cd00dbe61ce362815eac2ab8c9b8394d44d5d631b01eb"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3513be45382dd890be43dd7e3ec4431cfe56e6a3e3cd484b667ac12a94b10302"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage",
        "size": 139880952,
        "sha256": "6991241f4c63c181ddb72e6672e04e4201f12a8f7670073c2460324d8811bdd9"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "ece3047c4fb7a1db7d8ebeb69525d0818f3ddc0a4e24b6fe16cf462a01b1ebd8"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.zsync",
        "size": 239393,
        "sha256": "8e76dbd920d231705d20d2280a2edae79248304e18eaea47617934b3c1914e02"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4ab7b1e6ba85df3da6f74a4b0cac007671b65eb7c5aecb99d3fa31dba4cf1095"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.deb",
        "size": 152519522,
        "sha256": "b07423e9657d6393339294b00663df6fdc9affa0e0dc5a8cbac7b514f236642f"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "db21d334a15a583d4c683f2969450e318eead717f3886b3c56601a797f13a413"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.flatpak",
        "size": 60303912,
        "sha256": "d017fd376cebbf4fdb7e404d1f1a132333c18b84ebf9c1f1f76dca148d0c4463"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "dc9db3b0adac4cb69d8abffda5799a942d8a7b6344838fbdb4dbea80d19e9643"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "44723106c1dc7f0d70627aa7fd63a0f3749d4dbc3af3046fbc668ad757255fa4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "b10963af945a6ee58e07eca6913feba2cc5a274d986903e87141ae0fb374943a"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.pkg.tar.zst",
        "size": 112062788,
        "sha256": "796071195016aeadcdab871dcf5b793c74dbc149578e1ea8e24c415f37f52a86"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "73227abc61f75794ded250756ad0f95d202cb878e1c1684d75600f4c5adee786"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.rpm",
        "size": 151665554,
        "sha256": "7ca6693068f58fe01422aa1cff2de07587378a41c00e7930f6a7cde4b5c53d82"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cd9de0b95666728803362e2ab8d721de08e2c7a4bec2e6d022deba7960e35dec"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-macos-aarch64-nightly.zip",
        "size": 84769590,
        "sha256": "a81564170a0ea036959fb0d2e51788164ff783b338ed52c4bb07897a9b85ffc4"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-macos-x86_64-nightly.zip",
        "size": 89249424,
        "sha256": "cda290994850cd3119970c61af6b1623b97dd24f1b2667abd4a0f6d37e334a0b"
      },
      {
        "name": "figcraft-0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287-windows-x86_64-nightly.zip",
        "size": 85837059,
        "sha256": "7510e2b59855f950dd962ef1dd8ea7b954e0db104176590491a1787fec538172"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16972,
        "sha256": "8c207818681ed20c73f3655a9b016892427d8066fb94371894e58aadf1d3fa61"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "b83a7b171b2476a6322aca08d12d1bd5c7580fb5afd6f731a4b9388ca37464f8"
      }
    ]
  },
  "texturecraft": {
    "tag": "v0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "version": "0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766",
    "publishedAt": "2026-12-25T08:12:00Z",
    "reconciledAt": "2026-12-28T19:13:05.488Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "a2e30de7eb7e3a90366f540a3b14efe26cb7971ea7818fe0d8185bc5e59334a0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "26bc802d3114bed676349cf50ca68a694c8ebc382ac8d096085a07079cbacaa2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.pkg",
        "size": 49107850,
        "sha256": "c554ab8bb001a874ff2ec7a94a7e43968dd57737428df5856ada4fac07d40518"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "5108b9c9950c13866e9ec7b10ca39acf8b660569d70df23afc693de6ef08a7b2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.tar.gz",
        "size": 70074683,
        "sha256": "7a5ce83e662a84e2541794ee164c1f056c418e2bb7675854eceb09b41309f57f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "764a94bc3706af9aa3c95da2f8d53de432f0f163c2b17a90a6b6ff55daf199c8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.pkg",
        "size": 49841533,
        "sha256": "20d488c4be78565e2ece2c28415efbc8dfd34863d2151533e448e9f1b6bed0fc"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "39f8195c65e43c5bb4fb35ac8060345de2086609316b94005f46079a509db95e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.tar.gz",
        "size": 71343298,
        "sha256": "3f8e6a7979f398cf71305576d05dd79c4839e03341712163b7ae0aca530116eb"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "0b7294680d6a7c1fe06893e0659bca592e6bd6fa4a73b210ca7439825abe66b6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage",
        "size": 54565384,
        "sha256": "fa81d1fe674f4849ed03b18e2c453ce4fecd7bfd9ed648f2439dc4c889df1d50"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "7db131b9de2b84a48a9af00f7d14a2eb708c09b83ea440721dd961d5366f9421"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.zsync",
        "size": 186851,
        "sha256": "767f352317d709fd34e3ee16346422d430ca3fab2cf2dc67e72d5cadba28c723"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "44526bdf7a24baccff0360ec4a1844f8727c635c30eac744e6db539fe26461bc"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.deb",
        "size": 61439676,
        "sha256": "7370e3b2036d73b2ad206d70ff46b95478b8fd2994a7abdaa787b4344214c1d3"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b8ecd554ad57c0d4bbb5d4b4aa3c3de06781e8b77bb8d24a92c9c5497070713e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.flatpak",
        "size": 34864840,
        "sha256": "94323e9183f3ae64866372d02524a837b739f54b5cb80b0da912ec182b86ca19"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "dc7ef2f67acd0f4123071e9c0cfabb00ca2ff96b52e08c1e15a07190c8a8a68d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "872dc1507c527793476cd69100e5e93a56665a6eaa20a3f1d3def34901a09a38"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.oci.sig",
        "size": 383,
        "sha256": "f344440b1c7859f8dfe8b4213f6211a7d2e0d88febd42c636f6891845a1b3026"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.pkg.tar.zst",
        "size": 40512212,
        "sha256": "3998e74056db14ed0a0752eb7fb114df62ddc2422e152a5dfedc73c17093a85c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c092a5ae1301df0f53498d27127f133575855490b74becbb577074b10bff5fe4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.rpm",
        "size": 60822885,
        "sha256": "02107ba0bd75626140961017191f2695384ba7e20e89e2f1d922555c7319dcfa"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2d54dee2782772520676d7abddbf883952ed30fd17f698f64f4ff5a0956ca0a2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64-nightly.tar.gz",
        "size": 65635864,
        "sha256": "af1f93fa1f32f4c0e2e638ca664f1776abbf4c0bed8f29eb33118e3ea3ee8987"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "53e36c7dabfee8a162d6096d155db2fb722306547fe0fdf6f4538bfbb5d1085e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage",
        "size": 57059832,
        "sha256": "84540d7f88e6a63de8b9013ab9892b2bdd08e3e47b285e68082e5f8fa543526c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7e7c2bc997d5f5cce7dacb535ff6f2c0fe62cb8c2284dd2091f7f59aded6eb14"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.zsync",
        "size": 195375,
        "sha256": "c60eb0f05d48015329c9555f0068cd599aadde16b5a99b8f2d897b8955206af8"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b4e4b024fb70fbb2117fcfef351c612fcdc27917df4f389b12233b0ed675c1c0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.deb",
        "size": 63374186,
        "sha256": "1c23c7a51500b5da076bf8740fcdec9b3d0b664e24692b49b5b6a2c808c2a899"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "39aa1fec551aff8e91362ea79e0c05ba3883e1b7d3a41933923add09a372fbf6"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.flatpak",
        "size": 38608088,
        "sha256": "d4d6af993663de8b322cfa58116260cbd5eb2a72175151ea3619f2d89d7d1001"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "91f924c56d66381bfccd65bb522dbc636840a00e3224c6415a995d557cd4c15e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "01b0237e24df904a634cdc0e85930af954c5796d776ee2e5645590e1effb7cea"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.oci.sig",
        "size": 389,
        "sha256": "da79438e90d593f7e765f32edb2bb59c01dbfdcc6f66b2ab63ffc071f7bd3fb9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.pkg.tar.zst",
        "size": 42198743,
        "sha256": "24e757a3a751f3b2045b3ce84b4cc2d422489c9b66ddcf7e179ffddd30111555"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "955068adb9b94ad0212dfb0a681341e02461dfa5381ee9abb8ad0ec78c93b22a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.rpm",
        "size": 62953725,
        "sha256": "72c9bdb45c9d0d36f83006396bc13b0f36d0ba2cac66ea214ca995e830b89604"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "fb81ada11092436aecd8d93cd162326aa23bab746257af0c62fe2990755edd12"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-macos-aarch64-nightly.zip",
        "size": 58567624,
        "sha256": "0286ec483e55e6cadd4f797c307ecdc4c710ddd90ccb8c2052060ea8a7601c83"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-macos-x86_64-nightly.zip",
        "size": 63429267,
        "sha256": "008afdab22d4386010149751e56bfee5edbc7cda4c6b4795dfa823b8cf3b2053"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261225.51736802140.1.gb7ce09a04766-windows-x86_64-nightly.zip",
        "size": 63167329,
        "sha256": "c15b37f04a20b7d0dd37a17c5f31b86069d6f5650a1dc51bfa1cdfd894d9c197"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb",
    "version": "0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb",
    "publishedAt": "2026-12-28T06:07:22Z",
    "reconciledAt": "2026-12-28T19:13:06.382Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.pkg",
        "size": 73950499,
        "sha256": "b67d948da3b0e703a417fb80489ca9ed75f4fb29b17a9265c9700c5b635e1306"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "dd42f965eb2364bc5496db988d9b10df85af1740bf765e90e7c0da53d5f9fb57"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.tar.gz",
        "size": 90036678,
        "sha256": "62965323686fb14c71629e7f7dcd87703d06cd4d51074aed26786252c45ca2d2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "425ca1649401f328bd0643b5bc8e01303a11fa392a2c88d68dec33b5f2346f37"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.pkg",
        "size": 74879338,
        "sha256": "92026b3c509b5ad42ace743683394833b430235cf13bfc4acd45f03ccd6fe4ea"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "b82a7fac7d28016af343c02e8dd1acbbde6e984943609efb7b1aa8a9f32e2456"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.tar.gz",
        "size": 91539876,
        "sha256": "bde73e92e635ab300537545417b99a0ca1a9f37df0c358c848fd37054bc1c090"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ebc35420a85c1bc4b47a17511540860b95e07027ca8304e3d5334e7d7c4bb594"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage",
        "size": 124312072,
        "sha256": "92ed758f49aff11bd8afcae43c567ada47bc481453e1557b99f48b081fa0c46d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "774b6253b6d57362103238cf5704fc17a9f01dc750b4216786955308484c082d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.zsync",
        "size": 212796,
        "sha256": "749dc0ebe3faddb23c772ecb1df23d58d81344e67c3f34f2c33797d9b6fe0c46"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c10775b9224802a32fec8cfe5fef7d5637cb8bbe5544a9b21f34be52f83b6326"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.deb",
        "size": 131247402,
        "sha256": "f329fa06e7129fa2fbf33b2385faf5bb9e403ffa234f490829c7593d10cbba74"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "22241c9f4eb0f5f8f8cd456136f0941e8dbefdea1129aba96a7ea021b368f4ea"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.flatpak",
        "size": 105236472,
        "sha256": "a58a6f3191a419f65ebfd55c83ceb827f18e2fae4d7f39844c69189f22520e73"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "2655b238aa48c8ea2b22ab3a5f5f1cfabb5634263ad835a0eef6cc6f4aa181e2"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "00dfb156609680cc116e9b4b826bb5ecf424eca6651bb54e84e2f2913c4a7681"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "025c51edd56e4bada53e46a01992e6ae2054e64b2975f4f3d316e9b4385172cd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.pkg.tar.zst",
        "size": 111676571,
        "sha256": "c91b028d73ee9505a901c60811db1b79d4acdb4240740a366a108e88af3f43f3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "1bc8e481556784d7af15bd6cb947f2e8c329b440e28983ba5d2cffb395b7f7e5"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.rpm",
        "size": 130556818,
        "sha256": "72d9c031e48f5bd59cff884d78a59de9d4c2c23008f22c9d5002a7bf65bcb09e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "659cf9d2afda37ece839a31ff985a7a602903e40da2a9404404263fdb3dc8f81"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64-nightly.tar.gz",
        "size": 85797117,
        "sha256": "a2047a69d7d7034f7678238e6f47defa683763a984d3f669ea5043a35c79fb6c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "97a19f4b2e916de0df37f49cb697444fcc83fec4d17b58bc5d1a3616bedae71e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage",
        "size": 128031224,
        "sha256": "8dbfcbe2695ae0f949b804b43a32ad57a9a595a063ea542e21da61525d30d0bd"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "06dbc0e4b5c8a674bcf8fee910c4dba729a7b081c25acc6fb23ee26445b28baf"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.zsync",
        "size": 219150,
        "sha256": "ea3dfd5a76dc68ace87c5b329bad794b8f072697a2dcb5d6082b269b7ed721b0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b23ca1d508b6d7a6e41bfec2a4c6b2ed5e459caa91dd79c31e6929eaf8b34b74"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.deb",
        "size": 134217832,
        "sha256": "2c09672f3135935467128e80820e424691db9b8130106298c17dc0992e42814c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "93fae221aff5682588513b00b3d7097786f382bc8a201576d35299ed5432aef1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.flatpak",
        "size": 110135312,
        "sha256": "33abf0dd6031b67f1f6d52e4eafe3595450017c91e7d97cd1f908afeec7e068b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "69f494ee11c513e27eb138a3c5fa1e6c7bab602186395edbffeb855040ab4917"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3c1b4e6921b4fc0000a2a72fe4381b3bbe97268aa59b1a62e9d7d92d23bdedbc"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "79994a6cc135a2bd8e5ff667a991e2f96d5a16b6e42238d05059240ca12239da"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.pkg.tar.zst",
        "size": 114216082,
        "sha256": "525ea2c4cca188fe52f51086b22d24327ad94d4520beba21d98326d4355701db"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ef66f97df1116309ae5ffc23f83be10ad87ca27080a18f89aa56187c4476a0a1"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.rpm",
        "size": 133740691,
        "sha256": "d442baeca822559fb8c789ee8221c4ce44f4c486eae469401a2620138c38e90b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "b623d98f4644897ed27275d800e7cda861eda371d1426e803180c31d62bf4f2a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-macos-aarch64-nightly.zip",
        "size": 80976330,
        "sha256": "8ce2eefa6e2bebbb8770fb426c7ef90151753529806635c439a7918d79940f03"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-macos-x86_64-nightly.zip",
        "size": 84562725,
        "sha256": "e08cf2c3da239600377185407817c521a161a6a236493fed8e90b24887438346"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261228.52225331183.1.g9b95218a4efb-windows-x86_64-nightly.zip",
        "size": 82889167,
        "sha256": "0279665c597b95c2595ed71257c7eb224449a9a0472087fda7f5b82e15f316ef"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "4d7189ab940434e3fb01d9a993a59b34a59438524d5a87b535236dbb00fadec5"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6500,
        "sha256": "b6857d570b4f99704bfc90a5c1994cb820dff4097b1b07788003a00565851c2c"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "version": "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "publishedAt": "2026-12-28T10:55:08Z",
    "reconciledAt": "2026-12-28T19:13:08.504Z",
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
    "reconciledAt": "2026-12-28T19:13:10.057Z",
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
    "tag": "v0.21.0-nightly.20261228.52199333586.1.g4a677dae1687",
    "version": "0.21.0-nightly.20261228.52199333586.1.g4a677dae1687",
    "publishedAt": "2026-12-28T03:01:40Z",
    "reconciledAt": "2026-12-28T19:13:11.902Z",
    "assets": [
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.pkg",
        "size": 66213101,
        "sha256": "cb07847c9eeb667af1985f44b19e6371a75954a145b2f070662d3178482d2e4b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a109e600215765c05a28ba5ba82619dc8c5933e34e2df89fb465ce02c0550c50"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.tar.gz",
        "size": 93092495,
        "sha256": "33ebe397a5bc29ae12b708b11fab17cfd9b6f49d2818a1d4724e693cff1acb38"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "091a85d1e06f467a37e2d385b29ccbbd3fadc0b3f9e1a86b285bafb02c1a1f0a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.pkg",
        "size": 67050836,
        "sha256": "53c54561c103b765450ad1f87d8dbe288bc93121d9c3e14cf67487799308e77c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "0bc80013f23e9876a25c788f3bb10f7e510c01fb2b9a338167d1e02e3d057f8b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.tar.gz",
        "size": 95527652,
        "sha256": "644a0d3904983dd731950c055383fe2f53907a2df6e03b01f4992519f513e559"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "827ece7ee62da31fd3ceacbfd9935b1ac724236520fbcc66e205e6d27839e064"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage",
        "size": 123443720,
        "sha256": "2ae365d3ee89bb1ebee85cda6614f3d9a988aabdc5d654d4e859cc35fc8b092e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9fa8d3a2c69e7a803f2300a862424eefe286f5a51f59c17d6ba92fc55405c6cc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.zsync",
        "size": 211306,
        "sha256": "39e5b954684bfe9e36a92d194b4bc055743dd164192e10f65c3631a1bd6e8ea4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "82d5361f7f0bef36cc3ff20dbd10880a5902dcc6a50402dfaa4f1cb5c592bce2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.deb",
        "size": 135645358,
        "sha256": "b7abe822b6bdebdb065e33927522983f275466b88af52330fd620427b6131642"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "12b60dc5178e06f2b814b77e86506bc512d5943f2570fbbcdc31150c895ec5d7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.flatpak",
        "size": 85152544,
        "sha256": "18f88dc719ffb2d02c761cf3d6640985d88c9b98bf39ca1df7f82930c98339e7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a99d498df7f1354b7b34019c4051634464c7950c5e2163ea00fef2b7daddd31b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "a6ff9ca3e616cbd985d7b357055236add773099c3fe03791cd71846426f7632b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "1198d06aba425dec1b9f3316ddf56310de9762e54706bc61bfc4c92e1662c336"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.pkg.tar.zst",
        "size": 94260135,
        "sha256": "13f513f855a2a8fc8435ba0f2c426e8bc3ed3fddc7775c9dbe80dea414da7c31"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "49edcb8a305055fda5e6b0c060e7c79b2c9a4d2d0d6f98297d27bd373d9bdd51"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.rpm",
        "size": 134854179,
        "sha256": "a032bbde2a5a70fee9abcd00f68175802dd7381f78e16e32a663cbf840bd3981"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "b5a52bc89b67487086944378d4ca35ce16dd7b1ef1af514e63d84fe3ba1da6b9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64-nightly.tar.gz",
        "size": 95124503,
        "sha256": "a1d39830e0b5cac9cc637468898b553873e0ec7bbbd6c6b61bc1e73c6f23d4f7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e46e092a517580849f30b6e6af95c69ac6a5212a7a2b703112aa8be78613a3e2"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage",
        "size": 127621624,
        "sha256": "1f18368d03d42298d0ca82d4d6486c9d161f56124bc104c43b643d6589936f6d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "13e09804cb325a7658958047b755221c9ddd2c308f0a455e95ae6aeffa44c6e6"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.zsync",
        "size": 218444,
        "sha256": "fb6c7caef947d12330a20f262e7971606788e6d2455283856f090fdf79aa5003"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6fd3c3f8c295d2bbba54bc825c6530c5e19bda604ef8dce31b37495d0b2ebf47"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.deb",
        "size": 139739036,
        "sha256": "98c29b7c6d898a7d17ea272374835c8e07ad2fc1816684c81d46af7f550342dc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e833861d2ae7a3bc1100f82600395bd739c0be0840869dd995916738a06ccb69"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.flatpak",
        "size": 90398216,
        "sha256": "133983adcd13589c49dabdc12349e5da2555c75de5a51f23b3466c89da10869e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a6dbc4613fda308024c2cce5619b9ff9055231677eb06ad307c2740ee30154d8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "ee862468a782a1b0376d7f245524bfd0eabe16587a86d6af15dc6a5c8d26d536"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "966937a4cdc1c9f128473e816edccff53f76281a49b892d10fc3779a71d9ed6f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.pkg.tar.zst",
        "size": 97384530,
        "sha256": "a2011c66c1ca2cf404282e4bb977b297f5f15a96daccf5bc9f64d4ac9ed582d4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "49642e5f000424c745e3aca785827f978f33da88fdf97990cb7512e237641e58"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.rpm",
        "size": 139123293,
        "sha256": "2a9e3483f6fcb33bfe86b3f4adb7c77aecffcc08cbe5235c6d3db19eee08463c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "703d1be326df66ef2bf5eae330bcf227fdce0a9958cd18d9d1f8b95406450df5"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-macos-aarch64-nightly.zip",
        "size": 86526035,
        "sha256": "d8c5f25bf9dcf916d5d77214284588b898b779665275dfa4caaf84a5a113e911"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-macos-x86_64-nightly.zip",
        "size": 91625353,
        "sha256": "1e1a9e887cc282c2cae4e19d4b113cfd9d0602b4ca9f6258f7622cc6a4f3ceaa"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261228.52199333586.1.g4a677dae1687-windows-x86_64-nightly.zip",
        "size": 85844717,
        "sha256": "95a2ec8c5c63b314b74c86ef3e665961628f007cbdee7fa02c61b256e729667e"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "aa8f71864adc3a6bff5d0166d89c94b1f71179d3d6cb36faa34865f71a58c63c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "4de9bdfedad808ba8a11cc65206c1069fbfbd5f1391653a721b7cc8e81020535"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "version": "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "publishedAt": "2026-12-27T02:05:10Z",
    "reconciledAt": "2026-12-28T19:13:13.646Z",
    "assets": [
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.pkg",
        "size": 47089501,
        "sha256": "641b94a1b7869a4e3eaec4a1a250afa65e43c49ba3ca040cc367c80789ef62d3"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "e977959c5f62279300aaf9501b28aeab6e5f8a41c9eae122c1f4e1381e223a46"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.tar.gz",
        "size": 64265613,
        "sha256": "5d977758c16ba5489c0518f25588624add741268d811f20c30115191254266aa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "58c9deec7d3df31769f7d7f72f74f3247ba63ecc6562faf706617dc1804b29c2"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.pkg",
        "size": 51692918,
        "sha256": "b243d9cb1f0408059d5ad0e1b4aaf5c91e4fe22f953ad97c304c19718eb66850"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "68858612447d0ee9e1cdc6a627a9fff6cacff91cc587b4fef84a026c3b18e42c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.tar.gz",
        "size": 70614869,
        "sha256": "910a0115763d6f08013c4029f822746236c694b9d594f2bd8594f728036c992f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "152f7c6a7f58a2e30feb40b18bacf917f42ad770a2ee9b873fb635c06448af67"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage",
        "size": 96860680,
        "sha256": "6ca4b15eaf582da77b23f21eb86e7a9882e34440153042e3f916253940c57a91"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "a8d2cc64a490b4b07ccb0d1fc699bc2cb715199a965d1814e083e62308fd259f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.zsync",
        "size": 331409,
        "sha256": "d010ea969db15d0dcb9274298752bd40b8a62f056a4f9df9c8347134015e954c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6868a770f9190f09b468bfd00eb0c330334ed7d211741d29b328ef003b4729bf"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.deb",
        "size": 106840286,
        "sha256": "eaf150b5267ee8e9736bdd90934134cff3b0fbfe09cf92b07870a41a3266424d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "56f2ddd6fcf154845dbae0fc9530139a6c86276a399007711dd9fb05350c50f1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.flatpak",
        "size": 67771752,
        "sha256": "d543b1fa8bd1456a0846e7712a563c2b82999b7af7daf8e8b9eb64571cd98446"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "5511d2a4f96e731ffaa84dcefde77c95c60ffe0e8e4eca4fe3937e8bc93030d7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9ce76c787b0ca1b4ffdf0706b5bfe12f2c355f20c6cfd375c5c659f561e56f57"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.oci.sig",
        "size": 387,
        "sha256": "3c0aa117de5485e172673f2b1522e48428370579113a590912b15d64624abdd8"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.pkg.tar.zst",
        "size": 75704249,
        "sha256": "845947ff57237b87af3dd404bdc41894882201eebceea4b0dff2b8acd11cfb70"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "290387cb74feffb0dfe8f5c9adf88b0666947b22089080b132909746ed079d04"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.rpm",
        "size": 105915030,
        "sha256": "a0f6292ad5a046ead9629c005d9d3de68ccfc572cfb7cfe009026ad6f43c210d"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "c798ee6b33127755a697d1bb8694fd8cad761e9ccc20038b3d0f111954db7b39"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64-nightly.tar.gz",
        "size": 70467029,
        "sha256": "2025f539adc91bf836c661bca226ec0bb30598deb179ab1c2d6f72b1e5c9a04f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "3cd3ba5d1adc7caeeaae84fb19c40b2b218725fc5ffde63df867cc3f5c85b4c5"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage",
        "size": 101349880,
        "sha256": "b0f24352648c0a64b4a7dd89c350e3bd463618faec977700051c5aa0d3a13a74"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "98f9b4ca9382238036dea5c8dc597cbab508f6536c56e214ab36d783852f8b4c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.zsync",
        "size": 173544,
        "sha256": "f20afba444e3cc1140a72954fee98d36a5447a0f1836c23f2cc5444401b0bb24"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "02bc961436fab051d87103b5959ab6ad0d1c4b7636660a7db5587b30c6b24b4a"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.deb",
        "size": 110316574,
        "sha256": "896b88425cdf4854f150fde51080cab097f60387ddf4aa79623b1d042f22d14c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8879aa9b09229fc628bd590115063b1b4d55b9ec008a70d1409014208ecfa8e7"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.flatpak",
        "size": 73494144,
        "sha256": "59f52baf41946bfd4b47ebd2109b31663e62b18f33a6e9475e6927cceee912aa"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "a608ddebda978d7fdcaf929b4e155ad47523274ef5404ca11aa73af8ca88870f"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "753eae221c398584ad08806789b63a8819a3ac2227927d35a532910b6209ff69"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.oci.sig",
        "size": 386,
        "sha256": "c6f8c9b7ba63656c26aa63991e7015f62fc01f4ad5a4b0ba4b7ad01bd16222a6"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.pkg.tar.zst",
        "size": 79011666,
        "sha256": "a07878471fac135fb949ea0da867f2573ae2ecc28e8bfdb79e92916378b82ecd"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "047bdef60183385059faf6837eaad309391879da92e6c7dde2267b7057425bd1"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.rpm",
        "size": 109583479,
        "sha256": "6b0905e44d55ea0223ad861fe5545265c75fe67520b32653245492fef3f902db"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "38ba4b81eac05c06d1ea934400ba5374c4bf6c24611b453ce2a40240ca10c466"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-macos-aarch64-nightly.zip",
        "size": 63901304,
        "sha256": "0b156e8da34199bc0cf53c5b92c2c51f4f86ccf0bf2f8a4613db95ebac8861a0"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-macos-x86_64-nightly.zip",
        "size": 67220121,
        "sha256": "6afa8cf674eb023160b9080479a8a17f9c2d32550dc93b6a191cfdf119da7b5c"
      },
      {
        "name": "cadcraft-0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2-windows-x86_64-nightly.zip",
        "size": 64105074,
        "sha256": "c1b363c63b566e6330dc3a4ca5dc99900eb980030c9a5d8b1e42685cc52120cf"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16969,
        "sha256": "2fd68a7a53a1c86b0331170f586d26a0e362cd38f89a760323611dc9f88a7fe6"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "93a63bbaf1a1b378480874fb2bf2476a02d33da124ac4363c89742265240fd28"
      }
    ]
  },
  "gridcraft": {
    "tag": "v0.20.0-nightly.20261228.52217949342.1.ge406936802d1",
    "version": "0.20.0-nightly.20261228.52217949342.1.ge406936802d1",
    "publishedAt": "2026-12-28T04:41:25Z",
    "reconciledAt": "2026-12-28T19:13:15.297Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.pkg",
        "size": 44895270,
        "sha256": "d530196b7ff1d1a365093e40379453f30c10fe84c3e7b6a2c25ef6e9ea04a3a1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "cc36e0716124acf5fe6222ba65214659a0ce6cd43f75dc1b89dc18e42f012676"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.tar.gz",
        "size": 60458183,
        "sha256": "83eb7caece77c53cd3a05c542d301dd7b3246fcd6a73bebcf695ee0f21b9154d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "32e72aee3b288e7bd65bf536711661b5a7e9770f2e0305bd8c60723565a8b113"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.pkg",
        "size": 45550071,
        "sha256": "4812dce3fb15fa1bc64cd0791cc016c3e5f6a2bf546d4675bee577a3a83a013b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "01122ec55dea5ce562313395cac0a9998d55fb5be3e8509df2f73b0983ea6269"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.tar.gz",
        "size": 61081015,
        "sha256": "5b2f9bc1b462f04b7dc3920945dec9cac39060bc7734f20c4cfae4f6396b999a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "88e99c4bb7a185b1c889b8afad657d07ec452d91eab11adc5cdd204c4e045bec"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage",
        "size": 63093256,
        "sha256": "e13d94b832bb8b3d61878c55cf05079e81ba979b2f72776eb5b3218e09aa924a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "1666286343fe1f5a23811285688f758e65019ee79a342c7eb4af3fa46c0466e0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.zsync",
        "size": 215995,
        "sha256": "159e9403631b166dda8b61787c6b39be83442a431ab57d04ee9345cbe535b817"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "c400475e35744275ce3bfefd2a982e7057a6c227abf87fd3ec6791f788c095bf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.deb",
        "size": 69143372,
        "sha256": "dd612c8e2e3e9272ea551cdc2824cfe377515746b2ae3f5cd418d6d045553602"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "b09dfd7ba75cf1b67098b95fe83590342e56455f9d346a12ffb07340a91de7af"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.flatpak",
        "size": 44805192,
        "sha256": "8c83acdae57aeeb9b385e8cdeb3c510902db047c859ac961158727d2baaf61be"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "9fc91adf0a8aa87e7056cf38cd56816c6a4b3047c1a50ee5e1af9a1b5089f986"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "e84d7199740453a7e21c9c6dbafb044457455082d5478454ff908ad1f5a0c5ff"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.oci.sig",
        "size": 382,
        "sha256": "eb880b82b47f297c8550340a3d78e610bb9a37ab2f54f00901b9792a992c6217"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.pkg.tar.zst",
        "size": 48269487,
        "sha256": "ad5befdfa34f00832eee7abf1ba43bab68862379ce658b40e0f97b5f81d25de5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5062d1877e20cf317d59815a502da33ad0fc479f8d85e87df1daca0daf4344eb"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.rpm",
        "size": 68576532,
        "sha256": "9fd6a46bbe41251e9cce77b65fde108d865b86ec6d631f2fa9aa90ba27e0b981"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "a913f87edad69117df4751779226d4b1dcb79897a2d9514a0bb02d4e830ba7c1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64-nightly.tar.gz",
        "size": 61168897,
        "sha256": "a4eeaacfd2347119160f99ca29f6b386c7e75ded706544cef279969fa56caea6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "1969dd33c9286fcc79bb22311a43621b7f9a9a8e87244c25f013526156dc97fa"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage",
        "size": 65649144,
        "sha256": "f767957c5021cb81c82d87daba6736207ea51ec1288d2f78c92e424c976e8579"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b151f38e49f12219f686c55d0bbdf73ff7370126e6ee467c95f58aaf50a2ed1b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.zsync",
        "size": 224729,
        "sha256": "8c394d61ba68a7daf1fff957c74d60885174c5ed1416e7608a5a5681aedf1e80"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ae140592aa704ab6b093cbae33d382a464066564fb03bf76d67db5181f6bc355"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.deb",
        "size": 70954120,
        "sha256": "df9793e2045dc708d5fbaf9a411bc60e6ba7a99325d5e11711a22634debed09e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "fefa6e943572cdfa4a0182ae33eb3e95d48a2d76450f5396bcab423ae4f7a48b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.flatpak",
        "size": 48506376,
        "sha256": "015ef29dd3ab37ea0e6e11dd06c2d25da5ef2c1195661481e098546cdf25d147"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "9da167f0e5167b197cc82b0279b4d0b7450eae69f062b22d445838f2b38f29e5"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "703dcace7f8b732709cb044383dececf655f2bcde0b0573ed11a9fd44d85caaf"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.oci.sig",
        "size": 384,
        "sha256": "41e22747c64b70715b380c5ec7a7a6186037f1b220484993f307ecac09b1d622"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.pkg.tar.zst",
        "size": 50294560,
        "sha256": "aba7a5f6c2ed2539d0309878ac6687c594a2b890d39ddfa5b92fe96ec4b8a154"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "df7fbe818e66423fb6292e154f70f89d1df50b57a4d252a24d6f12572e867432"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.rpm",
        "size": 70541126,
        "sha256": "23381fa04aa194f554262d365d2ea981000fa10410955d8ff903d3686bbc732e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "278d00a0d9ce05408f470b60b0a720c2ad3ab85925f3b775b6a9daca9b309bdc"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-macos-aarch64-nightly.zip",
        "size": 56439638,
        "sha256": "030e1ecbda835fe04f77cb8d73bb5e97ffdcd58138edc26dffa5be0257b4d459"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-macos-x86_64-nightly.zip",
        "size": 58479158,
        "sha256": "cb7236ac2c8840a09e1572921da06c4bfec5d9bbf839ee2b6ec79926dd7ca1b8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261228.52217949342.1.ge406936802d1-windows-x86_64-nightly.zip",
        "size": 56558757,
        "sha256": "8307bc1c7d307ac144e12028c695d4d1c1eb39cf5bf356ba988802f29f8f968f"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "4011b432c36cc698d022d567c1ad637f830aea986eda7206672678b4683133c8"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "4988c164d8f370447f9f46d3e1cbada80b09c1725affb43748df684f732cec6e"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485",
    "version": "0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485",
    "publishedAt": "2026-12-28T08:44:44Z",
    "reconciledAt": "2026-12-28T19:13:16.754Z",
    "assets": [
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-aarch64.pkg",
        "size": 48371915,
        "sha256": "aa4d7a9f609a15f4933b2d571049e5f61bd81a70132215b30ffac7e995a8c2d1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "6fb1095b6ab23bc48cb71299de48148c483eadd2ebf25677230ef5b6c514e017"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-aarch64.tar.gz",
        "size": 60871847,
        "sha256": "cb290eee9bc5a1266cedde790bec46c11a52c0d894c931a48f110eebbbd340ca"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "9a9560d4f7d19c1e0cc308fe516ce4bf4962ce10b66d083ef1492892c1dfbfb8"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-x86_64.pkg",
        "size": 49095565,
        "sha256": "295129534b1c68f801a1e3a1451ee6e4079847b64959411f0670cedab08e0958"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d4a4cbee06d70f6198c64a3ddef386d77e1c230c998ca4adc26445c78c931fc1"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-x86_64.tar.gz",
        "size": 61972256,
        "sha256": "74a0599a55d961ab0023cfc2b421dc76c98a7deabc25406a453a818a8b028d1c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "6fbe181a305b4fd2c7fd9b80f98c2b3728c6eaf2008cec89a25cda27683928c4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.AppImage",
        "size": 69216776,
        "sha256": "911ecf6afd00c008b156e7a96da7fab873aaeefdbe8bbdf47ec9a52942217f4b"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "e7636731199ba4ac7078653ea98c0ab4ffa28aece7c748b356c0a3ca70dd3ae3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.AppImage.zsync",
        "size": 236933,
        "sha256": "258e2ac1dcdea180bf80fe62f9dadae8bbe150ffc5570da6ba0d4361d6f6bfd3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "060d414c34f9bf57e97a40e490668d89d35714cdb661353b3612a6b069bcd8e2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.deb",
        "size": 75176250,
        "sha256": "e047fc71a5288954f9b6bae9f87653d10d053f85ea6f3ec5f83d594d46325810"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "ede1d8108645abfd9e6d5787f9e994f43fa94e0ec400401219362f90053343b4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.flatpak",
        "size": 51766432,
        "sha256": "f04193e6062c8fb5bcf0155ec40f933f2ad36d5f05aea47a18fcd8be7059462f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "918486e3d253becc147964b36f92cf65f98ac6962ccd58e9b71ad3edb1e8b8f7"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "da4f9454c26d9ab820063ab1ba3708b2f1235a068f3be33384e799c029337047"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.oci.sig",
        "size": 392,
        "sha256": "c4c74ace2bb395f28d136b4107543f1ac4b820bc84d376290729bf576074b516"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.pkg.tar.zst",
        "size": 58042898,
        "sha256": "6bc2f0ae6bae55ca6ac6552afe3b1a031b96ad28426da899611f3f083c561922"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "b70121acd2233728b15b1bee4ea4b980b1edb0300d3ac4319f83bd5d53e1c47e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.rpm",
        "size": 74440583,
        "sha256": "d32f815534aa6e567cb12f2ff0d96a0f4387374c9ba2d4b306f6c87d70016c2e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7d94be491b4e53b5bdfe792adc0ed06f31a074b4bd1c3a87ab783008e3110adf"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64-nightly.tar.gz",
        "size": 60907095,
        "sha256": "a8b62e9dcb88d2dea3f188a80353ae52e7f0ce7269372e5d1a3447d9ab3db4d0"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "47c49beace93e275820059068305a99ef3e37fee4253fa8a5313645162684c99"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.AppImage",
        "size": 72571384,
        "sha256": "8e6070a955045f6c0878b0b92e44f6c89188b5abd7734c0fd0ce6fcba9076c8a"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "927157ae1f747af9712f4acd9a9471f0173f07fc3d7fe05d5a24853e38d4e79e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.AppImage.zsync",
        "size": 248397,
        "sha256": "418b200b6de98d5712d0470462f7546692ba330ea11a4b75cf16db1aeaf81f5e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "6531066aab07d78bf02034e10ac39f63146aa3d57526e829ef34e9a092390079"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.deb",
        "size": 77918678,
        "sha256": "c67ca6d6908b7930f21ca87fe2f49d068f854a82de6e1e6d897dbc2e5631e3ec"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d214c7e17418554b85f7a1eee06aaaeec87d8359576bc96baae9d00f71ea149c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.flatpak",
        "size": 55767288,
        "sha256": "b0ec9b8818cb2892a555a5d55f612b9573493e01bba7dc039c77747ae86d1cb2"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "e9bc93a12228d8c417e4da4a5655203a4cfbdcf8dd7d7dc3c1096830ab2254df"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "e5dd61ddf26f2d9d806940831427c223349804b0b7b27fb68960a88334e51af3"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "cb7f23e08854a442edc1f7f5ddc9ed971d40b9e633c89dea5bd0ad5e1552b113"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.pkg.tar.zst",
        "size": 59984406,
        "sha256": "00a7464f06b58c6e1513018e3e35708783a7b2caf38cdcdaee5f3e8741af41ef"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "c8d9d5516458cc478f825d337723ddfd183a742ab6774c0256f0e7683d7cc3cd"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.rpm",
        "size": 77413080,
        "sha256": "79e448c6db59f59f2928cc59d40a1539a64af032b09c6949c8c70eaea817ac4f"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "9a99520e36be3ae6f46ee23d5fab34e08998de47d12d5274db9826385db38cd4"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-macos-aarch64-nightly.zip",
        "size": 56061384,
        "sha256": "b08ae13c9e88e5f340fc94c5fe5837b49f34500abad9a44abb4f5a998178797c"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-macos-x86_64-nightly.zip",
        "size": 58331910,
        "sha256": "cc2d898401c5e2d524cd891d24c56d356b54cccccf79b554c3f44842636f6f5e"
      },
      {
        "name": "craft-anything-0.7.0-nightly.20261228.52248794489.1.gcd7cd1389485-windows-x86_64-nightly.zip",
        "size": 57544471,
        "sha256": "17db62c8f82e1c4e492bbd0d1b68f96a19569bac793d397dd51375c8f2669495"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17578,
        "sha256": "0a2043f9c49999e3927acbd76905f29391c86d0c1792623064f80c275cbe3103"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6541,
        "sha256": "73da0a2107b83c81360748a2214c1abcd455c0faaca4c95e63af1aa019d6da38"
      }
    ]
  },
  "stencilcraft": {
    "tag": "v0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47",
    "version": "0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47",
    "publishedAt": "2026-12-28T10:54:37Z",
    "reconciledAt": "2026-12-28T19:13:17.544Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17354,
        "sha256": "5c4b09ab2fc2ee4c2feaa9ce50445b420c818b17ba05c0efe37be0f7f317e02f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "11122be52fd839c8fbce69f12901c5f9f62691279879e8ad364aabe51d0c1d81"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-aarch64.pkg",
        "size": 77298362,
        "sha256": "d9d969a53823cd80c23caab8eb5ae9220f51af5189a95ded8aa665a87a4b36b4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d43f156bded1a55a0c9600cace69a8b9083221966a53eabc7ff2c1a87e99c992"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-aarch64.tar.gz",
        "size": 105693829,
        "sha256": "c66931427b9c415d79879690078b8f8d9f0c4a3d962526b1c0ca79535e7bba68"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "bbe0c5b2ffbf6f87964683f95b1d7547dca798ceedf52cb211e5d86e59bdb512"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-x86_64.pkg",
        "size": 79067366,
        "sha256": "eb4dae900aa0acec6426bb847b180f9293a4cda0e697a0694e9d812d0f176578"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "5c07f7a5c256fbd734c52044ed8c5969a80ab9fc5cef6b4d66346db4ee268385"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-x86_64.tar.gz",
        "size": 108194866,
        "sha256": "19421c1fb2deddab4c24048aaafd9868e17d7e6c2749c8ae9b03d8894ea69b82"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c1466ddf6cda9236f0db8167346855baddee2419ba1d1f924e81a0267a8ce727"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.AppImage",
        "size": 147110408,
        "sha256": "bf3659af6f0fd97085a8340c27f8f9a4f9e8f464610aaf6325881ceadd7ae77d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "ae89f54ea2921fdb2dc0029d5ab200c9c24f70c949a5606ce4e3e30dea7e0932"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.AppImage.zsync",
        "size": 251756,
        "sha256": "04c1919f188754c1f68a4da957c8ca4987869c4c716191389f201397e2df2f88"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "4d1efeb537e3dbc3176a066af5be315b14681701faa6983e9adfe61e7ead8250"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.deb",
        "size": 162530618,
        "sha256": "8dea63e41e34ca215204e1e3ac16e7cf0f31cc217f7b1fe2e19a42fb49d68cd3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4f46f63ce1da8385b5b5e5b185703871ee49cfd6fdaa77a6061c986ffa4b5dc6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.flatpak",
        "size": 103899752,
        "sha256": "22d40d2e2aab6df1dbf0820d3a1ac335827e6a4badf66c817d00303596883278"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "448a334bf973d3a140a5e0deef0dc8914381e3a9a55ec14702613817a9957103"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "9d1c48d8fd9bffb7aedc8630da6e265a8c83c8f1158fe27bf8636ead417dc81a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.oci.sig",
        "size": 379,
        "sha256": "b765a1c54b7fb9fac796c9493bfba9df8f971ec5145c143ec58264d73fead5c8"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.pkg.tar.zst",
        "size": 116979080,
        "sha256": "d2e4177b9f2ed1ad76b0899b734a550322cb97ca9d16cde6a85ac1d7da37a53d"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e432e8af67b46972f21e6b632ef55cc7df5965314f2b29ce71c59706ee8cf8b7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.rpm",
        "size": 161139744,
        "sha256": "ba29f95509f6df8bd2a0d7550b62afeae3b4e834805da3b686d7c58b45fcb1d9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3ab3274b843837a464cdcf30c5c559b71abb7b36bc4a6be88f48b7ad3f16f61e"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64-nightly.tar.gz",
        "size": 105744536,
        "sha256": "fc8f01ac6049efc118516e4d61409fd066bad07d93f0872c44bff1fa546455cb"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "514aa93333db5111cebfa4fb9748236cd6e0cec278c52466ad861eab90ed98c3"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.AppImage",
        "size": 154135032,
        "sha256": "9d4c27fdae00849101debf9cf65743dedd0d85df78bb79f18a50f62d774566d6"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "094acf6f60591a2e2036e3c0f3e9217bb1046fff1448ddd7dbc63bbcdd486596"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.AppImage.zsync",
        "size": 263759,
        "sha256": "622de38ef4cbb21e8efa0f81a47d0a26766a3455b0f09cb639ba08b98f9c3dcc"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "47ed6536b9e6c3d7b8d9269fb784c621d3b88cb8c75931af3b02ae9bd575a9c9"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.deb",
        "size": 167996220,
        "sha256": "87280dd98387a37ab67b4952477b7613ca0d0e5ec40467284fb5842842b6f307"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "e5d79cb790b7069c1391e2858890b9f115565c9b64776368d03d0e34db58c170"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.flatpak",
        "size": 112674792,
        "sha256": "fa7d9788ec27d3044b5e60ed0ed2e9403c9922725804883682d1a0e08802e9c4"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "b10cfa9148cedbbaa8c6bd333d917d3254f71aa2804b68c53e960a9cb849481a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "3b4e4bf7362b54be63427365242a54dae8acdd571469c3ee8edddd8919045291"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.oci.sig",
        "size": 379,
        "sha256": "bb99af04a3512e310e633ab4f3979dd47092c0e71f1eec6409997f17cd85c7bb"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.pkg.tar.zst",
        "size": 122312965,
        "sha256": "62b369ab486c72a18a70723e69b37a730723bf692f91b54bd95f57b7df3d5e90"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "edef1353bee74209a0539b6ab52af76e44bd3c85c10cb22e4f7618debf98072a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.rpm",
        "size": 166951145,
        "sha256": "2535d89cfd53d57ac0b28d12b7ccfcff00413a7358868f5be9b2f23328a4bb46"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cee555656107f8e3aec6ae1671760657cfcc1c8a23fab5c719b6a10456a4f613"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-macos-aarch64-nightly.zip",
        "size": 96222725,
        "sha256": "0759fae61661cfa63c48d2f933b0ab9e92ccde28f785d7bef9f29fd62ae0455a"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-macos-x86_64-nightly.zip",
        "size": 101624358,
        "sha256": "db93a0021ba218930072b06f46aee362b63ee714b05184d9969c2304d748eee7"
      },
      {
        "name": "stencilcraft-0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47-windows-x86_64-nightly.zip",
        "size": 97362032,
        "sha256": "dd926af7069c36936cd2c7c642dd8fdbe3add2d944cfb7a736e1ac263d0cdfbe"
      }
    ]
  },
  "loopcraft": {
    "tag": "v0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60",
    "version": "0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60",
    "publishedAt": "2026-12-28T10:03:36Z",
    "reconciledAt": "2026-12-28T19:13:18.124Z",
    "assets": [
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-aarch64.pkg",
        "size": 47226638,
        "sha256": "d83cef518bd0356684784b52abd9c3f1d9d7817c2080ee453f46ea1cf1e17672"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "9f192756562c04131e10408b2b9658ea523b1e210509264a986d24996f79a5e9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-aarch64.tar.gz",
        "size": 63238317,
        "sha256": "6c0b6bf86bac468809b6ecbb46e7ae488a9c6e2fd4b9929ccb6e17c73e0578fb"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "870b05f1d57a3791ff0be61a658f0c7d88f629a6e225855efeaa20f04848d1b2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-x86_64.pkg",
        "size": 47580889,
        "sha256": "91ab96f0282b410794f041e4fe1ba9d036eee97f7609bf2d60c4701e5d9bd7f9"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "7e8dd6c4c0d0585d2f14f95cf6a910028ee58bd786e7f5c98b046966e7c2e8cd"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-x86_64.tar.gz",
        "size": 63862340,
        "sha256": "d0da669d629a21ce71a533e2abad36556f9e3fe983e93f5e6515d034f155ee61"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "c6ed44638aa3ba752ceb4975d51cfe82f590f56aeca8b99647f8aa001472bab2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.AppImage",
        "size": 56478216,
        "sha256": "708f1ee34ce4c9c57bb4f4ef35f4a98773cabaad04dfad30c482a3231f970f0b"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b8251e589b2f7963bed05f85499375d407c87ab7c18d4485baad76e59258c1d6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.AppImage.zsync",
        "size": 193383,
        "sha256": "33ca816e7c9bf35c7ae1631eabc3d28c2bf9feb1cb438b66140892ab5a0a55c6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "24cb63d8be6bb3d6e169130746ad24c747df1a3008d9e4e458a9cbaba21f060f"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.deb",
        "size": 61934930,
        "sha256": "c876098b6bc5422595f232ea88a5695168dcdfe8ea2b6040cd77182c76ba7071"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "cb7299977cf9d37532dcd928a4c5bee5fa80cd3053395285c393f359e933e596"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.flatpak",
        "size": 39210840,
        "sha256": "14ddf5255540572cb4f0b78520c5ba77c3d34be37726a4cb75716494d27d1b11"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "4b15d1aee0a3f08719a5b5e8a4836e215ff9c8afe776fd044cf4c6383d2360ae"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "5cdf874537f3102d31b4610cb3e837b27c4b2c8e0e1f621aba24e0cf43664fe6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.oci.sig",
        "size": 384,
        "sha256": "8a6bdaa112b70dc5a4d3eb56bf50e7e0427c25cccf51d9a735e001ca2da63f8d"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.pkg.tar.zst",
        "size": 44626304,
        "sha256": "87fa55484c8b487223b980630a7889372081bb00c28dbe6de86706ca0c5a3572"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "90b6c577194ea22bcf9e7e7bf8bf4fa156a44ffcac666314a00afd9f89382952"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.rpm",
        "size": 61335980,
        "sha256": "b6dee63218bf8b4a72da7d5fc9c8e61794b95da629bf44950329cfacc5c14113"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "7477dddf8b190e8b92306b3cdafd720ef5af6932fb876b65e46b77e190fb06ec"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64-nightly.tar.gz",
        "size": 59219017,
        "sha256": "34d49fc06f268360c7c38757a58d8506f10423f24ed584e92b11debc67e187fe"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "07815358d5b77d77bcd069a7377b7fe8ca824b606dc906f0a552cff54c954cd4"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.AppImage",
        "size": 58391032,
        "sha256": "fb4877d7341324714273bdeb5504bff5181fa3743826fcec532d4590b8983005"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "7d149257cca118b70a47d261e757223f7d9cebebf0d59ac74f502fdeb319d1d5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.AppImage.zsync",
        "size": 199919,
        "sha256": "26fc734469cc0bbc7d0fd85e4c11bd95e6bc51c2839fff58d5c81549cea7666e"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "03aaba034b3f7dcd5917325cfcda0e46b2b1aba182518600b57e1f2efd92dcf2"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.deb",
        "size": 63295150,
        "sha256": "23178ecf5ef9617dbdf15460360bdd6de66a12de21d2e9e9de16d6eaa95b4105"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b186fa8d8f9957ef8889b27df1e027aaaa336f5aa8a4284e16a7035820e12d23"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.flatpak",
        "size": 42099944,
        "sha256": "9912d65307eaf20a74a62933c8317622b56278b891c82259f65e90618a39e277"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "4df94e8578f2902e432faeff6e8ca14a44fa80a1b1ea94c3520085e4870a89fc"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "ea785091ade08570d65e67fdc7ea6838d32e2c6adbe946e52e730a486b8f5cf5"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "98f45a458a1db7ca2126f48170d222f881f03f37a9f57b94fcc0f0fd32435bc7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.pkg.tar.zst",
        "size": 45394314,
        "sha256": "3893b1d9a11a96e70b2309f1de1a53757026a16d793e2bd92626167aaeeeeff6"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "6315f84f11076b515ecfc5cc10923e02a7dde77f29fd389611ea579d68763cb7"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.rpm",
        "size": 62867604,
        "sha256": "d5a7bf06b250df79e5f04708c2045cc6dc92017dfe6f96de1dd33fd2bb3f8cfe"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c8100a1ec8ce46cea400b7a3e9e26cd5ed767d19fffb9af33f8581b1a52bacc0"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-macos-aarch64-nightly.zip",
        "size": 54357572,
        "sha256": "f86a6f88b8a6eb8742e1cd39f1af3a9e8b3399ae0a88d3c6675d689decdc0597"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-macos-x86_64-nightly.zip",
        "size": 57194441,
        "sha256": "fe5f6207f4edeabaf0d9c69b4dc6f7e9a46816bbac70cac4c092311973663089"
      },
      {
        "name": "loopcraft-0.1.1-nightly.20261228.52258744083.1.g935e5c0e2d60-windows-x86_64-nightly.zip",
        "size": 55394831,
        "sha256": "8f3d293445c48ecdb6656d00d926ae8833a8acf4664c7c870d4dd4b260ea4611"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16983,
        "sha256": "46606a8a1a6002cc2aa5bd87bc72098befd3c87a6d7807305c4351b73995d49f"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6336,
        "sha256": "a5017d10d35f21fe2ed183a0b938e7a7c5aa48b322f31ee963bbe71e33dc3129"
      }
    ]
  },
  "boxcraft": {
    "tag": "v0.1.0-nightly.20261227.52085732063.1.g3821c193d22e",
    "version": "0.1.0-nightly.20261227.52085732063.1.g3821c193d22e",
    "publishedAt": "2026-12-27T10:07:15Z",
    "reconciledAt": "2026-12-28T19:13:18.537Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.pkg",
        "size": 19251361,
        "sha256": "147c229ec743b1c9c5c4a42144112185d0292a1c1032e407a6a950dd536c25a4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "d2c947f37387bf55a45b84208ae7908d38ec83bfa9bcabfe103bb1d0177fa087"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.tar.gz",
        "size": 26935393,
        "sha256": "fb58032562a393bac82b6aefefa41db4be1a803aaacdd80a11e7289c57cfa968"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e47ee94c67e9940b593df5bf492a5acb5d3ca065f13debcedc632a0c2464e5cf"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.pkg",
        "size": 19486320,
        "sha256": "6f48e112f4ae61999612dc458616e59f632a760e474f1e18a4a92aba4c2d2c88"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "f3819c27aba5f84c389854276bc592656a82221603df8cc483bdcaba16dccf2a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.tar.gz",
        "size": 27353945,
        "sha256": "2f40a5baa4d3eb574230b848fc2a47c5813ce96bcb071f9642aa6806c7d71016"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "571b6152f8ca55b0bc4ce9fdbae6362cda4ceefe3e07b5ae2ca519eb41b11eb9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage",
        "size": 81336840,
        "sha256": "9d9562a0a0ea19b4c66a832fba6b785e695034c8bcb5829a7f48cd47a096ddf1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0337330fa1addb379433c9bc339a8495a1502dc549f993ddd9c49658e4a93036"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.zsync",
        "size": 278347,
        "sha256": "5cf9bbaa4cc1716d7ff01bd79f3cdb960d24e9793da0e5e3aad7611559d14afd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "606641f02a07f9e35ce0b60a6984aabf9bc98ad98a4241eeca84e62197cf6312"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.deb",
        "size": 85338584,
        "sha256": "e0125941c49f6862b04322699f561e982fc3dc243fee82f60baab890ba57eb6d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "c61ac4c8a045a8384856345e323f16b4310a01ed4df526d37752a4aa34d05f09"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.flatpak",
        "size": 67687312,
        "sha256": "2a56d2124ebfdfd9545b261c75900a5749f9505e180943be5bcb9f3bcc8e58c6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "ddd53d6e31b268aee8441f97ac984e601cfde4cfda55a6bc7dfee945c16004a7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1c71007721351c79f666acdf368c177ccf70cf78cb0b789b16376f096652c17c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "0a689dc18871afd3274f5f1115ee4327cbfd0898aa19808a72a72889527e43cf"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.rpm",
        "size": 85092375,
        "sha256": "c05218842e523f56ec300db43c34a75222e431e7594c28f418f07c20bc20fe5d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ea1f4ea602d3f8751dbf0b416c8d4b2f8f1349a5fb755d7178a2cf1bdad522d1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64-nightly.tar.gz",
        "size": 84394605,
        "sha256": "bc9f48bdf1fd341c75279db23c59056b54de70819bd579b5cb0a50d474a610f8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "eb28c29189c179ccb50f0c98ca297b745b2bc0b2189437e5525179447ced527d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage",
        "size": 86030840,
        "sha256": "0d4df84aae75f470bf73de3ad2189fa292d795cd369265d522f3d73ccf1330cb"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "532ee6a54222a571c947afb522c5945e830fcfaecfaee92fb27498930694b450"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.zsync",
        "size": 294389,
        "sha256": "45db8689516b89e0b08021f2b3a8abb77c03fe6f6ea74713906e3d72a64a6bf8"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "aa1d20b347502385eb7f2cf9ec65dea772c9aa3f43f881fe8ba7d8b44fea878f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.deb",
        "size": 89994040,
        "sha256": "8b8d07bc3725d97fc5868d6ad88381b3169301a1f5c617d8895090c7d152d942"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "722f87a7bd420034049f21ae972f60ab2cf3ac2bfeea7c54621fd60e5934913b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.flatpak",
        "size": 72557568,
        "sha256": "c4d6af9795f01f816fa4003cf45c4fef54ac46d6b4414dc6ac0b6150951ef25a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "24eb4370410c1f01894b18ff733a5bac84e93bb567f03a3d719a5ed4288aec64"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "76d310a009994bd9e7c97c044df3d790070471b046ca5046040141ee9fe135f5"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "13fbababa36f4302abdf2f75477de989d0935f100ef8edc91d5c43037ed20022"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.rpm",
        "size": 89791377,
        "sha256": "31707ad117491ed45da7653d916274f1f13b472f37ae95e8b723f05798058d9a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cd6155f6db95ae25f15ab2764fa7830500955b8808468ed417b3411c3743d0f1"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-macos-aarch64-nightly.zip",
        "size": 81760042,
        "sha256": "ee0d5d5aeedfd2e9a1889a9ff9f4c1b040785a43982476317c1a6a236438a0a7"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-macos-x86_64-nightly.zip",
        "size": 82125957,
        "sha256": "0eeaaed4a02366755177fec81317453da14c530166f6418543dd19407149353e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261227.52085732063.1.g3821c193d22e-windows-x86_64-nightly.zip",
        "size": 22915159,
        "sha256": "397aecbe5c3b5eb89d2b780303b7c76bd117f23712b6f8cdca94c2ddd7c378a9"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "de430b4e23a286282b791dabd407ce48174b9b912de1c20a11b7b1071d068682"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5677,
        "sha256": "e3f074aff4566065ac79abb11a06935aab588e95e560dfdd51706aa722b924b1"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.76.0", version: "0.76.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.75.0-nightly.20261228.250.1", version: "0.75.0-nightly.20261228.250.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
