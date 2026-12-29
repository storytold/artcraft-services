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
  filmcraft: { tag: "v0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477", version: "0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477", flatpak: true, appImage: true },
  lightcraft: { tag: "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920", version: "0.24.0-nightly.20261228.52248509354.1.g14129a20a920", flatpak: true, appImage: true },
  pdfcraft: { tag: "v0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99", version: "0.23.2-nightly.20261229.52478674793.1.g82d2a9414b99", flatpak: true, appImage: true },
  effectcraft: { tag: "v0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999", version: "0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999", flatpak: true, appImage: true },
  anicraft: { tag: "v0.3.0-nightly.20261229.52416149404.1.ge3902597b29b", version: "0.3.0-nightly.20261229.52416149404.1.ge3902597b29b", flatpak: true, appImage: true },
  designcraft: { tag: "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", version: "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2", flatpak: true, appImage: true },
  figcraft: { tag: "v0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", version: "0.21.0-nightly.20261228.52226430303.1.g2e7a502f1287", flatpak: true, appImage: true },
  texturecraft: { tag: "v0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4", version: "0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4", flatpak: true, appImage: true },
  materialcraft: { tag: "v0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a", version: "0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a", flatpak: true, appImage: true },
  wordcraft: { tag: "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", version: "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e", flatpak: true, appImage: true },
  soundcraft: { tag: "v0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", version: "0.21.0-nightly.20261228.52232409745.1.g9a2368189d16", flatpak: true, appImage: true },
  deckcraft: { tag: "v0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd", version: "0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd", flatpak: true, appImage: true },
  cadcraft: { tag: "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", version: "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2", flatpak: true, appImage: true },
  gridcraft: { tag: "v0.20.0-nightly.20261229.52442841470.1.g0b81913c105f", version: "0.20.0-nightly.20261229.52442841470.1.g0b81913c105f", flatpak: true, appImage: true },
  "craft-anything": { tag: "v0.7.0-nightly.20261229.52473718903.1.g58eb759543b0", version: "0.7.0-nightly.20261229.52473718903.1.g58eb759543b0", flatpak: true, appImage: true },
  stencilcraft: { tag: "v0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47", version: "0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47", flatpak: true, appImage: true },
  loopcraft: { tag: "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", version: "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf", flatpak: true, appImage: true },
  boxcraft: { tag: "v0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d", version: "0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d", flatpak: true, appImage: true },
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
    "reconciledAt": "2026-12-29T17:18:19.899Z",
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
    "reconciledAt": "2026-12-29T17:18:21.507Z",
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
    "tag": "v0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477",
    "version": "0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477",
    "publishedAt": "2026-12-29T05:15:20Z",
    "reconciledAt": "2026-12-29T17:18:23.317Z",
    "assets": [
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-aarch64.pkg",
        "size": 82007806,
        "sha256": "687ae08551a41260c00b0f4aa2df32ce099a242b987b2308a496a96c31c5ecc2"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "3c994bd863a0ca1c96604bb4a9b8f074b2442d2bd58a274880b6d1abfb56ca47"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-aarch64.tar.gz",
        "size": 110623586,
        "sha256": "bd7e29d814eae577e336de34778c634c8f7f7fa843d896831ae731343e375198"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e2fe3116241c51eb88ae7e87001112d73bb29ded2e7b4c8142a4a3106b9df8b0"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-x86_64.pkg",
        "size": 83219025,
        "sha256": "93c289a2cf1ce57537ef2edbd704affd09b3fe53345f34866da65787df5a5530"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ddc5cd7828ea2d6c92b1f83f0cc9cb088d362617352b934be4aa460ce1fd0b22"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-x86_64.tar.gz",
        "size": 112403375,
        "sha256": "e4ad8969f15fd07b7a100de5ad5c303b7eaa282cf84c5e8df35a6506332bf98a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "2fe780fe3d4daaaa5bb02049cab10cf131dea6dc3da40d3edf34b065cc8b1eca"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.AppImage",
        "size": 145447432,
        "sha256": "a07ca3633707c1ce75e5aaef5f380fe7130018851419f96518dd4e683a4a17ed"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "caca4b772a6f275ccc6157b3b4d256730e32ea3b57813709ce0c54a81532c4ba"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.AppImage.zsync",
        "size": 248910,
        "sha256": "a9196c989fb94af55c4b8a1ddc4013c12c0d02bc1b921aa47bffe4f9a181dbfe"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "025cd4ff92efbbe45b717e1db8dea72535546cdbb14cf23bc1b7eb5f660f4f69"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.deb",
        "size": 159964812,
        "sha256": "40b07722a916ddfe4d1159df555c1084877e20bfdc632029bf74b04f42aea37a"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "53af35c4bc7d30373be334721be3c55e5ea8bc8de2851b8df3454d255315855b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.flatpak",
        "size": 105006792,
        "sha256": "c7bd2760b0a6e5627b4530dac9e343bfb9f145dcfd7784d3d5d63b5db36687c7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "d0c563073895388199ba63fe76cfb2059f44a1234abbf13dd6b3655a1ef8dfe8"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "947f3b40f73190a3ad7dd4c94797bddad03c4ea39469f6755c8d44445ba56484"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "fecb7771eed578a00e99803df6995b1d0b232fbe211d70e08ea4f090a2781656"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.pkg.tar.zst",
        "size": 118525681,
        "sha256": "8419aec711f7143fc94783b2d2cd7454012444f1d16fe356b8d9dfb6b1e339b6"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e0651c7d28bfae8e406de10fcb7e9a044b73d7d6ca0432341f4eaca23975520d"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.rpm",
        "size": 158526300,
        "sha256": "26d06b79d9b52740ea8ed761ed9a5ded797c5547ba698c3016ec83437bbae1f7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "9ca05a9722b64f5450f2fbaeb8f2e120e53b3a703da2c1c6388a4d3067cb8a92"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64-nightly.tar.gz",
        "size": 105949779,
        "sha256": "067ebfcde6e843571ee34d81f70bf7a74f762d21860c06f59821366e852fdedd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "77e53a31db2f04e341bd381dade590ab1e993e8a15a737a26685243e6adb3a25"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.AppImage",
        "size": 150886904,
        "sha256": "b1fd1e590a2cb945270d3ad25d06e99c14792d57be36a887b244bc0a42a5da0e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9292e876bcb88b3cbd0ff97855a2b1f57eb291400f19c15112c15ffec76d9408"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.AppImage.zsync",
        "size": 258204,
        "sha256": "289a25d1f1ffa2f22d2651644f5fbac46efc589809fa8a24edde87a1fd453f6e"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d3cc09836eba897b72494b19f5fa21501f3a12299543765c26923e39c46e490f"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.deb",
        "size": 164011334,
        "sha256": "0b3f35ee48ae3afaf7e59c0dc836f5ab72ffb75a8613158e5476787c2bf3e2ed"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "d523ef3e3d12a8f091f1b96997334474ace94435c9e4f27d5b33948a51580266"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.flatpak",
        "size": 112074824,
        "sha256": "4b059d390bbbefc66b19271aae652ab7dec7d3e4201c062e4ee2b9336cc60e5c"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "52c9bf27eb633a0e23696d1932e9cdff71c0639597f9f586889a32e80025f022"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "cb87f2cae81de44584e41988839445985cbba2b604319bdfe1460403d10d5277"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.oci.sig",
        "size": 382,
        "sha256": "e1581410e3d861203eecdf302161f3a094423ac70fda0ff1399f3a852f05127b"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.pkg.tar.zst",
        "size": 121899305,
        "sha256": "e531d7abfec7e5a9c9f20deab347271f919ccdf84a0fa5663072e0212ef623f7"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "d6e5a34ef07ef0715494d3b83c14e0188b80e4eee172f86460ddb8a13310ed64"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.rpm",
        "size": 162907147,
        "sha256": "1482eb313eaadb03f1d19c6958f08f63155f97f69fef162c2c5149dd1b2828ca"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "cc36dbbcc34b17902b88d17cea1b689af278ab2e1ab364ce2958aeb4ac9131bd"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-macos-aarch64-nightly.zip",
        "size": 97933303,
        "sha256": "c5c01f54a04a2a31c7929d921d9abc3ad9d3d6863c9f45141d18e8db3f33a492"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-macos-x86_64-nightly.zip",
        "size": 103455893,
        "sha256": "9a70e8b437c7c17b7c1dbee36b9b91fce2fea7316b420c6c18f5823a6959f283"
      },
      {
        "name": "filmcraft-0.21.1-nightly.20261229.52438385487.1.gc0ef006f6477-windows-x86_64-nightly.zip",
        "size": 100794506,
        "sha256": "52f0dd0f14bc14f90312d4930b682365453d6ea09d2506aa5e1e4015b363aa30"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17098,
        "sha256": "19346e06c82f4db2a4dc813fbcdc039bfb0512f261d1d619057b17e5c7a5b7b0"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "7bbbb692978e7c1fd789cc1f8a812abb9c43d588c2656aa542ee6f4e6367f6bd"
      }
    ]
  },
  "lightcraft": {
    "tag": "v0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "version": "0.24.0-nightly.20261228.52248509354.1.g14129a20a920",
    "publishedAt": "2026-12-28T09:36:55Z",
    "reconciledAt": "2026-12-29T17:18:24.808Z",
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
    "reconciledAt": "2026-12-29T17:18:26.428Z",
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
    "tag": "v0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999",
    "version": "0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999",
    "publishedAt": "2026-12-29T03:53:14Z",
    "reconciledAt": "2026-12-29T17:18:28.290Z",
    "assets": [
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-aarch64.pkg",
        "size": 50204647,
        "sha256": "0d7424ea96eada54b153fc1d776f3d721c410276eb7b67bc3cbfadd9397c6d12"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "8f5ff175bdbab4329a3fe3064b24e43efc3ca91fe0352193b1d282c417418f22"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-aarch64.tar.gz",
        "size": 70383511,
        "sha256": "3ba714687286622263360208bf842b337729ef9a4a91fbdb8b0fff6fa454b9b4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "acf8ae3816a2dda4947d3ad9aab05659fa6bdd8cf46e41f641d8c6ee108447ea"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-x86_64.pkg",
        "size": 51282940,
        "sha256": "93b650d6d17b9fba1c678b6faa5132a114b6e76df8e1cef270b810dc0e8bd9ed"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "017e4114679a2fc07122d0b1cdc062ab3501ff6eed66989b5eeb87968f6a455c"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-x86_64.tar.gz",
        "size": 71998028,
        "sha256": "9d1ce8802e1dc68b58b7156fb70d65cd8a22ebd763fbd2ec9158021825fbe449"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "b3eaeeb6e461ce9d370eee2722e2c8562df09202f1de2c8b017021b004195c31"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.AppImage",
        "size": 103971336,
        "sha256": "d9c0db69b906515fb767c5078fbb721b067c678cdb86bfd336cef56c1a10873a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "b40465ab895cebbb992148b278f7cadc8ee7bce3debe14e7f739a241917d4179"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.AppImage.zsync",
        "size": 178032,
        "sha256": "b82a4cea87a79e0e37ac94a75fb6481849231a3f82ef224b18489cd0434c4c28"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "488e4bb999af07cd0611b4670126cba7afbf61fc392f80e9daaa5da87b6349d7"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.deb",
        "size": 118354050,
        "sha256": "18709ff2bb853edbbbcaa4f8ef50ecba125726920117b5323d5a630af977d228"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "4c73cd09e564c8f779acec3fa3b73b836cdcea98ad972d2d11fdadf111eaeb5f"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.flatpak",
        "size": 68913368,
        "sha256": "5ef187752fd8f13819eb10ffd12d25d6941ecb9c1c892adce9b5e7ccc4533498"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a870fc70d0fa587dde67b12a361ca6452701e36ee62a957fae382d8aeee54692"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "eb49a927c436fa7b7d42df94fee45c5b6561e7f98bf5c99dfbfb90766d75e2f3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.oci.sig",
        "size": 379,
        "sha256": "40074d095eb455634c38116eece5bd59f442ed22643a59bd4d4c46db38043141"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.pkg.tar.zst",
        "size": 80366395,
        "sha256": "798aaffe0bba393a06aa7e3b2cc01ab964ac9a88c9bc3b80329ea3c442783ac1"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e70cea8de1c0b41b3f8e988a918ae6519b56436b571af58187cabbee14c242b3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.rpm",
        "size": 117052191,
        "sha256": "741d76afeafbc1fd3ecb97aaccacc546b36370e461033d8d6601b8175e52bd30"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "3d166b230c5e0ece7c81c162cb24fa55cae13c6a0f08e331e5ce53025d37ebdf"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64-nightly.tar.gz",
        "size": 65318731,
        "sha256": "b66a530639116539f7ea6c73347feb4b0e691c38e79e04161090517afd575418"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "e8762dd74c0690a30a521803f54bff8234daca73506366af4f12d1d3c1bbf6c3"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.AppImage",
        "size": 110234104,
        "sha256": "52fd230d8cfccae4aa9813e959b9b40feb1892ed157c9ae78409af78f4eb0972"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "3ecfa5c43474dc1b71442a3b796d1dac23ff00208d64015d02b0f83de045c920"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.AppImage.zsync",
        "size": 188733,
        "sha256": "bd3c4259c78b325fe78f3c0714d6b3aa286c3e9e035b9043358dea5082a9cd4a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "1e4d3ed1a432090bcf35f54910dffdb93bd21b65ebe099cd74bbeaf662fb19b5"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.deb",
        "size": 122380204,
        "sha256": "d29d1836fe8733232c8ce12b4ce465d98c5e0d76ecb472b63880fd08f077a5a6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b49809352c27bb1ee264375257b52066b0abe56e4218c5ac27a415451d33f6c6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.flatpak",
        "size": 77262920,
        "sha256": "f31e287a414bc90d01fecfb867536b17e757c05ffc69c40dc49dbc58a3f1ab5b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "bf0e31059e78abcfa78479d5c2b23e2721636fd49aceb95a7be8139f715c11ec"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "d9175e1c351baf4b91ece134784d6fb8864e90bf9fa0488db91714641f084258"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.oci.sig",
        "size": 383,
        "sha256": "6201454494c9adc3cc991d05a856cc2862a6cfaf0b937e869d161e4a7c4e901a"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.pkg.tar.zst",
        "size": 84234649,
        "sha256": "be8562d58f7cf9c612f51d0f8e4e95753c418e8273c9179f87108dca5dba33d6"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "fca3fd602111e369a279a69bebe2f076a1b65e92eb971d8a5bb488d0700395c4"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.rpm",
        "size": 121508228,
        "sha256": "15f8cb17b527cd46169a8eaa757238d6663f700bc0ca759b391fee03d55fe658"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "e06dbee2f4be35e994cc8f61156f35fddd9828a6c265bb1e3c29c91ebdcd392b"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-macos-aarch64-nightly.zip",
        "size": 57644308,
        "sha256": "e5d37067c72f24271fb6c6c87d8c3b55bd4e650453bc6f4a45f7bf1ed63d8dd8"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-macos-x86_64-nightly.zip",
        "size": 61697859,
        "sha256": "2f9f24a3aa4edbf2c07c11c5f84752fc8d070ceecb4197786b07150e73ed09bc"
      },
      {
        "name": "effectcraft-0.27.0-nightly.20261229.52429848556.1.g1fd4d057f999-windows-x86_64-nightly.zip",
        "size": 60717697,
        "sha256": "bbb50de6a7eaef99586c32b5b8ad7295d8e50a4e09abacd5f3c8360667411324"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17327,
        "sha256": "2c1faa60f1119d4cd5411e055ecaf90509b1e09d3f7db3571012a7950e54c87b"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6459,
        "sha256": "b375a5e67ac0e0b45332fb113abfa5cbcf7b46a98ea2abce16bbfce05eebe6c2"
      }
    ]
  },
  "anicraft": {
    "tag": "v0.3.0-nightly.20261229.52416149404.1.ge3902597b29b",
    "version": "0.3.0-nightly.20261229.52416149404.1.ge3902597b29b",
    "publishedAt": "2026-12-29T01:37:49Z",
    "reconciledAt": "2026-12-29T17:18:29.099Z",
    "assets": [
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-aarch64.pkg",
        "size": 22119603,
        "sha256": "fd2199dba22d0430d203fa3aea14fc10c50041fdb56127b33355d6f7b1415505"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "0575450dd730bc2014812dd5d7b6e1066b42abaab6d48e13bec53c3cd41717c8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-aarch64.tar.gz",
        "size": 29760719,
        "sha256": "ed882176a5288996a70e4da1934a957bd62494d023d7cf252f15d3b03f238d33"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "08f6f0e4e76a22f3d4e0967ad5076b27516721a402dc0ba311342602aa893223"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-x86_64.pkg",
        "size": 22838890,
        "sha256": "2a6e7aa459113ff62994649bec5ab074472d667001d2af04b016b48ba7fb2248"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "81b7814b6515efdd188442c5a441c25e852119b26efb6750ea78a482953f6cd0"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-x86_64.tar.gz",
        "size": 30686811,
        "sha256": "dbed6f87f67eb7f7c858c77c2e1964109e5526dd2e54a26baf43bc5d4549aff5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "e3e4694be9a3837ac39823b43bab7e7ebbe0fead90f8421cf8aee0e3d9ff6c1f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.AppImage",
        "size": 35809800,
        "sha256": "fcf631bbff598ece73a9661ab940bf8cca11f59c055c4d289a782de4d9396f62"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "d634440dcf11ad6f70108b129726ce929e6787d258d964eb2b1c94f33b1d1ef5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.AppImage.zsync",
        "size": 122737,
        "sha256": "e27fb5efe87db449cd9b0ad620cbf230ae27c8c96d1345c1aa097024b3d1b0b2"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d2549f558df2d7ea80f8894f976005afe33d6c613abdf24a91c21a3ee6589a00"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.deb",
        "size": 39575438,
        "sha256": "6cc7a8bc37b1506c0d53aa3f6261fb4b8bcff0ac5443913bf3e61020d8b0d604"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "aad7c866104e18dd5a7fde5e9968d0159e5516d8e3957b428b021db1457854ca"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.flatpak",
        "size": 25644888,
        "sha256": "59cf040928cf112ee81a122c84cf5ca5eb7e1b05c20e4ff70070ab262dc289c7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "e73106371c315a13e57536242877127db36610bdfdafbe48c8be36651a2193b8"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "27cdd42e315b39481c74fb7902a93c3740d7dcfa5eb71d4ee85fde678a4ecd26"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "e2721098ee3c262d5caf2213db2a0104dbc0788318bce176931c6318a733fac7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.pkg.tar.zst",
        "size": 26775953,
        "sha256": "d0ddc21e20ababd716c3b9328c9e7c5f3abb68c5d1c4838f540d3465e4e0dd8c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "974314340e600526139040eaf1873123c10bb54548f9d51e46bfa1d21739b5e7"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.rpm",
        "size": 39150735,
        "sha256": "6c2d06f5a007f156ca3923c1abc796a47d5cb93373db79e885abb3ab99f2e92c"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "df092686b7f0c51b75ec979b6151aa2bde67704f40ca11a27f498b8b10f8d53b"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64-nightly.tar.gz",
        "size": 26511894,
        "sha256": "fa0f9425d69daf9e17785eefc11e4f07bdc5d3b5d1556e0a5c8300c86661fa74"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "422fac6e6c5404d5b30c672fb818ac97026361a0e32c1b61fde633ea71f30129"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.AppImage",
        "size": 38328824,
        "sha256": "538a3de80e0e8d9b82484e44c31ee487b750866ed22b8a1e9f05d8cff7c64334"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "b3bf5f76ef49daba160a9eaa09e115af2a9cc02289ee61165a16710cd14cd81f"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.AppImage.zsync",
        "size": 131345,
        "sha256": "7fdaadce808abab2c6003ed95313d6d0ace9cf4b5eda39b1a9281ba818a17469"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "d80505f74492d17f586a98dfd8c32d7ce870b27c60cf361620f4a42ea6b243bf"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.deb",
        "size": 41481084,
        "sha256": "e1296e41576ed7f0dcb3f21f48a4b49113749c69e8c3075ef863da6e74f12c51"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "31244f55d5bd11fe1b44a1667cdb7798905e5d57cd185b135c11ea66b161cedd"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.flatpak",
        "size": 28882928,
        "sha256": "162fc0545c9733629f52afb810a00df553987396afc364afac637486291dfdaa"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "2584e2e9a18ff5f1c5ebc137464e523e04b382d7550af74649e3ae928474ecff"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "26edd231d766a2e622713c347c57b329c2ca2914b7b72f5d05236f82c6401838"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.oci.sig",
        "size": 381,
        "sha256": "20d6105ed487a29388a84e4318d6f979830f371042dcff6fddb2d6728f811435"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.pkg.tar.zst",
        "size": 30727356,
        "sha256": "db9903aa6a0ebd7452743d66dbb0bca6781c69e80dfa4ee08cd921aeb2f715f9"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "8a1324b363ed8f92f307a370993b0168667c270f596fcf96ec6847c8710e46ca"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.rpm",
        "size": 41188431,
        "sha256": "ae30c023c2329d5cc0598c689eb52de9d7197a6e2d95c607c1e0b89d79280a37"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "a4c756152b70d3ed5ae69ddc28327c426d9b757474c0ff2698459013957ba8f4"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-macos-aarch64-nightly.zip",
        "size": 24083073,
        "sha256": "2ec0915d4dea4a20f6904c9354fbd963ccf067e3641ce14d55f9f2c5f81209c5"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-macos-x86_64-nightly.zip",
        "size": 26056394,
        "sha256": "743d73ccef87eb4daa9f9ed87934eaaa9595f1f994e1e3ac72f8cf509829b842"
      },
      {
        "name": "anicraft-0.3.0-nightly.20261229.52416149404.1.ge3902597b29b-windows-x86_64-nightly.zip",
        "size": 25661092,
        "sha256": "022a27fe465eb1840039d0d329fc7bf215765c7e0ee079d33971e6268d360ccc"
      },
      {
        "name": "NIGHTLY.json",
        "size": 16864,
        "sha256": "b3d0530d3bb1dff2319ad60c0489937d5346d3cc62acebcc759c276b4ee587b4"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6295,
        "sha256": "76b4716834c13d3d6db8c0fbae83c4fdb41c1eb61681aab509b5001270ad32aa"
      }
    ]
  },
  "designcraft": {
    "tag": "v0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "version": "0.23.0-nightly.20261227.52039149423.1.gcde67fbbbfc2",
    "publishedAt": "2026-12-27T03:35:29Z",
    "reconciledAt": "2026-12-29T17:18:30.787Z",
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
    "reconciledAt": "2026-12-29T17:18:32.013Z",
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
    "tag": "v0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4",
    "version": "0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4",
    "publishedAt": "2026-12-29T09:27:51Z",
    "reconciledAt": "2026-12-29T17:18:33.046Z",
    "assets": [
      {
        "name": "NIGHTLY.json",
        "size": 17340,
        "sha256": "71b654b5ddf7be4b3d8f1525ca57f88de2afb7f76e137adc0abf40107e59ba03"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6417,
        "sha256": "159d207392f1db1dd6e8940dff6a9dc060891fb4ef602ecb919e32b0d7b6fd35"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-aarch64.pkg",
        "size": 48696588,
        "sha256": "a6ae9632b6ad58e9e462e4ad069dc09986204f80dfdbdc96f0273eab5a01fa56"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "c93ab95d0e546e5bd3e0394edb55ff4b56327f6d4a320b367a70aa7cac4cd1e4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-aarch64.tar.gz",
        "size": 68136873,
        "sha256": "eae703e83faa7d4cb9fd2e451d094476e0dc4823dac4ede9cddadf624d4dc0e2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "b8cc6e07389f7e4fb0f663240939465074eeec4edfffc55b00e172bf93c2fa96"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-x86_64.pkg",
        "size": 49641417,
        "sha256": "fde6389f8959f4fcbae2c87c73b685a9b42b61e73395b39ce90855ec9eacd4ad"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "ad878813a940b97e1820cae81a56320e10f5c979a32babfff2cea7572aa99ee2"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-x86_64.tar.gz",
        "size": 69866858,
        "sha256": "65d0d1740ebc806a53c65f7605f60c7bda3c1bc738e7d9ea6e08b690ebe71616"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "51b1134ddabd23bc029ef128fce8fa376ccd603a6eda66a4bffb5e17174d862c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.AppImage",
        "size": 52857352,
        "sha256": "1c6cb0daddf44792fbe3e85d42d7b5f5ade25ec47e27ec9d5407260973df5c6d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "0ee6a720bca1eb1dd5d84dac82f8a84a98d011f755f5f0b11bb6a2b4f27c1f03"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.AppImage.zsync",
        "size": 181013,
        "sha256": "b6e976a2f37969fe26315d8b3553f11fe8c8e6ea1637ba24581d9673f3882ce5"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "468cff5667eca76ea11695a93d82e0ebdfb0c58d073bce735ed12f6dc77cdd3b"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.deb",
        "size": 59448004,
        "sha256": "bcdb0bdb4f555ac8dfa9381a8d470e6d4ac3a0e94b19ca197539f9e7580d942f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "1bd8f373e706d1b1072463efcbffb08199d89213001f29b284ffdfa11d6e31cf"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.flatpak",
        "size": 34902576,
        "sha256": "be3eec7b94f6074e459c45c7e53bd07efd174f83fb5fc6aa467fc9576a987078"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "c4b593c96d6787bd01ac46a7171cf0b7537a7127adbcb52ed0249afa101f283d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "481df20001401a810eafdfcaea29ca2605552f9e5898ff703c0f09f88e090c97"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "b858a3018f9456d99cd784620292c107401cc21cb4041408674d88e33a8f14a7"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.pkg.tar.zst",
        "size": 40529116,
        "sha256": "13b13119665cff2809839886856c77c91a3bc9b3ddcac54536442854a0cb6345"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "ff7b24c5c5a2b5561aa33a03d9864d390ec84c38b725260e57903982d72e42b5"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.rpm",
        "size": 58855674,
        "sha256": "0327348499c22ad820a79ddba9646af3c029a122ed4a5fd97507761c61cde35d"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "58a84f732adacd27f2869e047719276655034c41f0c6dd98d4ce93f0a6148f2e"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64-nightly.tar.gz",
        "size": 64017339,
        "sha256": "96421cf6336e0e88421d84fcb9cafabab56c5d5e209276651d5ba3a7ba6a45a1"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "07f6328515091678902d8ad5c9abf13b6fb75794e95128b9fa08ed3ba7fef41f"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.AppImage",
        "size": 55622136,
        "sha256": "5b34c90487d5822bf4ebadebd3ca85d487c77723f560a381266d8d8a2be92d61"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "fc6572a18dc86c97beae0f4d2150725acb994ceabbfa298df57555818285f4a0"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.AppImage.zsync",
        "size": 190461,
        "sha256": "88b49281a39e8b321d0c3e421560264d4a8f2a72ddb0948ea57b1e429cc32bef"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "7566f1062e04708b67e796a66b822a4641ca612266a20643ec86ab633032b349"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.deb",
        "size": 61606258,
        "sha256": "2f706ecd03665f645298e346531a57df6ba84348c9a78cf3f883b43b2c844b68"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "8a8e24f4764d703a5058fbb1196408d1896ec87ac51b2806efac9958f3c7a1b9"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.flatpak",
        "size": 38741008,
        "sha256": "4c6777982a8d18a191817c9f5fd028285ea28d63c55a1f15ea875fc8385a2bb4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "5bcac7d5be488ed12170b073c355e7be80db6062fdedda44db86d3e7cee535ee"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "dc6eb884742672f970c62109c4524956f101e42b1431973af2d6433646d369d4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.oci.sig",
        "size": 390,
        "sha256": "abcd02ec631ee8c4f35882583bedf3c18ec79576cbaccf82e2323f789cd3ae97"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.pkg.tar.zst",
        "size": 42294907,
        "sha256": "ca85b90109536add65a96112a14bb906f158b7c3f13b6469648e53993c5db32c"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "2d35f1c9087f6ecf3d3c5327a7fb29550304ce68db6f111f109d1438dae782b4"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.rpm",
        "size": 61221040,
        "sha256": "628ca066661c2969634ebffb6ff1c5b9e463aa0ef9a276e54a5bc57d0507f409"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "c8fad71a120023351e23251dcf226a9aab3b7ef06fa13fbf2ae0149630a5701a"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-macos-aarch64-nightly.zip",
        "size": 57837197,
        "sha256": "36750af88bcee65ac302879f4254cbc15d1b56077b4e012a369aca86d2022572"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-macos-x86_64-nightly.zip",
        "size": 62240071,
        "sha256": "a523fdd4d206736924a6b7df21aca27e43249b1c37c0c17ca31739b3a7e655cf"
      },
      {
        "name": "texturecraft-0.7.4-nightly.20261229.52461621062.1.gd81788b0e8e4-windows-x86_64-nightly.zip",
        "size": 61412427,
        "sha256": "9e2aa27a4c3ff74cc7643358a537b61808100d693e2e686992a99353a2f5b5e3"
      }
    ]
  },
  "materialcraft": {
    "tag": "v0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a",
    "version": "0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a",
    "publishedAt": "2026-12-29T06:49:55Z",
    "reconciledAt": "2026-12-29T17:18:34.232Z",
    "assets": [
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-aarch64.pkg",
        "size": 75402270,
        "sha256": "5abe1b0d51fc135c0b3dc2c7c46f404d9d0d60698501090d3eb39665167b4f24"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "2a5dc1c326531fd0e5a9b1356f06ae22ec6823673676eee831245391748fc116"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-aarch64.tar.gz",
        "size": 92063274,
        "sha256": "0333dc0bf1f9529204806301550a679bca5ac19afb2c535a204073301dd8e0a7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "8b005805a13f2dbead891f340d6b5a5bc89eb77a8571347278d141f79b227a98"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-x86_64.pkg",
        "size": 76058482,
        "sha256": "106fa2c5428c78926871f88c559f86f57468f90ea60802359561690f79d0c68d"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "033cfc2df192e91b29c8bc876f5653be38fd5ad033efc902689c633a96139b38"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-x86_64.tar.gz",
        "size": 93073935,
        "sha256": "04e184d3a2e6e8cfd927e4218c25d369bfe07e1984d868dd2831ab13c14b247a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "ab133d4d711766a675596efa660c7ab1f51b03e3f4653681314c7b52a6a3bad9"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.AppImage",
        "size": 126519816,
        "sha256": "612a2a1f76b54711625ad3b4d056cd49c7bf1c4f487a2f43edff15fe42b498ec"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "89eca85508d1e766235f06dd4adf2c320728448b2f59770932e08794ac6b2c15"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.AppImage.zsync",
        "size": 216569,
        "sha256": "44da0e5c8e68403be184e7b22b26a16902732916ff5d7cb2e9976679825d9817"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b0e741f2ba0926b84318b10994015fa74f513ba7e87f2e389039dcf035e512a9"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.deb",
        "size": 133750328,
        "sha256": "765a28ff03faa28acf0e0859236147e44bf3f325981f1ac85224886af276191c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7b19c4a8b362e8a327d4af51da4a56cc9fb48d4070dab3eaee618eb03f4bbda7"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.flatpak",
        "size": 106878256,
        "sha256": "9a09ede8a82b797eeaca8ba48217b73a1c59fa3c81cb5182b04cdca75d779655"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "a9f1529e6e7f1ae26cad911444a2cba561a94053b6606ebb1da5f21395edf73a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "27a819813f211c808baa1e64e68d9297e27ea6f392b192b767fcdfe6c0983027"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.oci.sig",
        "size": 385,
        "sha256": "889fc8b6be3c9db794f345a14714f4fc82cdbe1137da0daaa75f048b44a21ed0"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.pkg.tar.zst",
        "size": 113546784,
        "sha256": "aa4884fd9ae3f7a7724eb2f494b04fd8c9aaa73ab959ee57d7faa0d0523c9e4c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "e295ff0cb6f665b2f5da6e3230738bba79e9c3ef359809707d403f55d6a2067e"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.rpm",
        "size": 133040221,
        "sha256": "765fea1156554d306af3b66652480e23d96fc6d3195f7ad115e030118b3956ff"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "254ecd9b3da78fbc46fbfed04cba2f813fbb7c10e2bcaa79d5f8531731dafd7c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64-nightly.tar.gz",
        "size": 87698499,
        "sha256": "7d417696630a473555a21517a519937129a41a07fb57342ac9f9411ab1e7e3e3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "b911ae8643fc17bb7ea440d4489f6660f4a807aa83af84c842d607d72ca2373c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.AppImage",
        "size": 129927672,
        "sha256": "016cf59f58394162d200bae382fb11502110f393d9293e0c47d1a047ddc02fc8"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "cafb8b9f58df51420e8908faa5dfef0f7b12bf9c911f388828528353cdebbf3b"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.AppImage.zsync",
        "size": 222391,
        "sha256": "6857d6465c518613ce3e8ad8c81f933ba3a2177a2e287ba5298363ec9b63167a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "42eed6ce13b92ffb719772d20ee1cee66b94c32e8525316b9b2c9f37087e34c4"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.deb",
        "size": 136365934,
        "sha256": "a85adc376f1eefab99b3ae6112b4427326ab2a5fc370e12371b72e5bfa4741ff"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "9cc3cfc595ff94ce1a1d0df8146fef208bea66e67f8ff6a7146147550f846072"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.flatpak",
        "size": 111816912,
        "sha256": "2f28b622fd6c130d5c9f2a74f25873d3e3d92477ff903aceda2a957d359d08c9"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "0c17d41f743e20df1bc65bfead61f4e8e6c68d5619ed804603a5f3e34910de0a"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "5405539945a7d4727d3c7f92ec52688b9810988bacc3d68132dcef75fe941445"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "6011d36f77d9aec93c4b8d870bf486dcaeac675d0d22d13578959c405164b27c"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.pkg.tar.zst",
        "size": 116031793,
        "sha256": "a45a8bc66167d1ff14153883dd801924dac4919f6a53ba8e09eba18a5c9c5d15"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "13b4fb6fc6c6f8ab6073f18fb31bc64cbc2e45b114a81a520a682cd9a5db3fcb"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.rpm",
        "size": 135868839,
        "sha256": "0f7b736315ca68d8963c33c3e308ef6a9b7234738dbdc44091339df611caf9b3"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "ec7ecd9e4dadeaa19192529094f030b873e2ebef2c0af1ff570616b4f4e9ef52"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-macos-aarch64-nightly.zip",
        "size": 82564718,
        "sha256": "8b6e3df347c98f608984c06b9b92fed953259993ea2945f9c941d017edb68d5f"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-macos-x86_64-nightly.zip",
        "size": 86246076,
        "sha256": "be7221088fbd3e2597b2b62f80403db2abbb7fe1c67fed323d537e94d116f7b9"
      },
      {
        "name": "materialcraft-0.5.0-nightly.20261229.52450798040.1.gd10f9669ab6a-windows-x86_64-nightly.zip",
        "size": 84346140,
        "sha256": "5ae9b0a60dd65df08b2eb3971cd5b69f90de4fec479c95822fb0d73237cc61e1"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17469,
        "sha256": "cbf3e03ef2f0ba94b56866a9d1bd7c939abac0f86dcc8a828eab3d242423a934"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6458,
        "sha256": "f8e0f285cb87bbd2036cb3d52424105999815136cfffd4e894ed3f83c511ed8f"
      }
    ]
  },
  "wordcraft": {
    "tag": "v0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "version": "0.22.0-nightly.20261228.52260235729.1.g8f27e9b2081e",
    "publishedAt": "2026-12-28T10:55:08Z",
    "reconciledAt": "2026-12-29T17:18:36.254Z",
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
    "reconciledAt": "2026-12-29T17:18:38.133Z",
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
    "tag": "v0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd",
    "version": "0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd",
    "publishedAt": "2026-12-29T02:57:59Z",
    "reconciledAt": "2026-12-29T17:18:39.776Z",
    "assets": [
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-aarch64.pkg",
        "size": 66311642,
        "sha256": "93b7e6262e741e1491ea1adcb1e4869e1ad3cf174b9788bf1f40792a0f01a157"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "a7d6715888ccbf3fec499cfcda4ccda17d518e52ce436b94367a63ca4f2995fc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-aarch64.tar.gz",
        "size": 93205645,
        "sha256": "e46e37befdc1ed9621433caea534b71eb8366f5bc9e2596bd59285c06158481d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "c8566f948bc9e913543e337848feba45926eee9eddcca1802cf1f79d1cb4a71d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-x86_64.pkg",
        "size": 67090659,
        "sha256": "2b826516025512bae75968b461dd015a8d5cbbe2ef1e74cca53f4a3c2c114701"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "d9325dbc9b04f09f2427a4b7c85acdd65d23fe118ee4da9750f3ccbe1eacff12"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-x86_64.tar.gz",
        "size": 95549971,
        "sha256": "ae4d62a02c43f36abf64659287a992fe86812048c494122a4da16df70f2e7e4f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "4360dcf70a323b20ff85f11249c6f02b8bf664cb2f4f2475d0185e7981ee3e44"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.AppImage",
        "size": 123562504,
        "sha256": "7a5533b54a183f778fd1d9f4c17f9fa4e3332d64888ac340c6526f0483659710"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "454530bd777e093f27deeeedab97726a824f22bace6a6a66e215261791bd254b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.AppImage.zsync",
        "size": 211509,
        "sha256": "fe45bdf3a6f46971a0b0bd8a77124ef2e5ad79fe26ff31fc87ab9ee12f158d6e"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "40d4d598ec275aae63428c0bd3b9898f9b67b2167f2a91163cc00d4c12a21b07"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.deb",
        "size": 135856280,
        "sha256": "634fe8488dc4f8e8f40cff79529d5920b3930957b419af04a82595495abaf4d6"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "a5fbebbfccc742f0b4d00e91d23c9600bb6306aa20bf78ad0660c3bba73edf78"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.flatpak",
        "size": 85267832,
        "sha256": "21c46bc8a35a9bf254296ce9adfc56791a98abd193e32450dae1f4b14ef253dc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "027b615e7b928a722853812a1074abf4573410c0a724a97210743cb8a283b3a7"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.oci-manifest.json",
        "size": 494,
        "sha256": "f4f0a1506465b67349a47803baec8edb7240094b01680d9175dc6f943d802fa4"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.oci.sig",
        "size": 389,
        "sha256": "1dffb9bd3f6f1a8ffc90b429aae94f2a950f13023af6eeeaea008bfa2dbc1a9f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.pkg.tar.zst",
        "size": 94397904,
        "sha256": "79683ddd2fc2e6ad1ef6b694f9157561e2e45fe1e64b726b605b81537a998fb6"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "43981c3fec9e2d0fe7c5353f2974296ce6423cb2ab6357e7d459d1d4f98d919a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.rpm",
        "size": 135084082,
        "sha256": "bf5027d6c6e4dd38a429566999dc391cadc9a72c766e81c5131d06da377e7259"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "8bf602382102d52be284469eb999374b02deaf59954b3d3556ceaff66055c6e1"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64-nightly.tar.gz",
        "size": 95137663,
        "sha256": "f6b5dde744106584444395d31ef6dc06f0450557a0170f329af7b6b16388f185"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "fe712884948b30d0247ebca2ae1c4891bcfdcb0def4c1b0d59d07ef7ff2529c8"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.AppImage",
        "size": 127633912,
        "sha256": "31e25f9b32011f17d5fcc9cbf20b1b517461a335b4f7ae8a44932a001cdf38b1"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "9015f100257f9c9a1e9854aa8e93a3066c7c1794b2064ddc096f03b4a75f2cd9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.AppImage.zsync",
        "size": 218465,
        "sha256": "eaf30b77f05901df5287922fbd4e22ec88469cae170a22230201c8a7b640d9ce"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a2a32fbe7437def8fcd3442747b9a80cca810b1c6e5c7978e844db60ac0f146a"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.deb",
        "size": 139765560,
        "sha256": "f770c9aadd055751b7aad5279d5468200acdbb2f10382cdc9c706b6a5a0a77b9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "45aa1ebec4edb0c9569487fe1d9ddc28d7a58972ed947b2e2e05fcf87b5b570b"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.flatpak",
        "size": 90452296,
        "sha256": "498e807ed29b01ae3e09018c500128f9351726d3845ba9cd97138a662ed882b9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "19f7242e0a9996df5bbc629bfdde42645a25f68c2d1e9d7aebdc7096a0515a40"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.oci-manifest.json",
        "size": 494,
        "sha256": "19735d55328187fd6a514d5233a3d851e42c04f91b936c6e59d4d250f6c17c01"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.oci.sig",
        "size": 388,
        "sha256": "aba082f02d60cc0789a5166154e58113077164da008b876e9b2fab807e62c1fc"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.pkg.tar.zst",
        "size": 97429902,
        "sha256": "ccaed37689c6441a5565ddf029564539c8626e551bac7840c6dd6dbbc91dc8c3"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "98159bd78fab94c4e1cf73d65cf55217be6e89a4e083d14c6b9362ca9edd5ee9"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.rpm",
        "size": 139136908,
        "sha256": "9d2c76ecb579d20c8e1ed466c44fda0edf7c4789c30f8a24d1bd99dafe8a7988"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "8df04a5f427303053994a29b0f474602185354edf3b5ae94caa049aa36d5cf8f"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-macos-aarch64-nightly.zip",
        "size": 86639569,
        "sha256": "df08e5563d76597eeda52fdf4e16f28d2624d4878d5fb5452b4499f24443a50d"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-macos-x86_64-nightly.zip",
        "size": 91736529,
        "sha256": "ae36209123989d3c0e07c3527b06577ce8c67447e219bffa39dbccea3ee8819c"
      },
      {
        "name": "deckcraft-0.21.0-nightly.20261229.52422558183.1.g4daa5f9d6bdd-windows-x86_64-nightly.zip",
        "size": 85906803,
        "sha256": "b83940fd655e813605aea5251a64904399b9b65bb2153f0d0723e0cae5580aed"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17089,
        "sha256": "e6336424bace91899f0489763961b3605c942b9d9c186370b3944b69ec199c7c"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6377,
        "sha256": "39a8281f058931321ec22bd2639aa61be96883fa42bc9aa55c1a98bd5b449b97"
      }
    ]
  },
  "cadcraft": {
    "tag": "v0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "version": "0.22.1-nightly.20261227.52033395503.1.g9b81d8a606f2",
    "publishedAt": "2026-12-27T02:05:10Z",
    "reconciledAt": "2026-12-29T17:18:41.511Z",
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
    "tag": "v0.20.0-nightly.20261229.52442841470.1.g0b81913c105f",
    "version": "0.20.0-nightly.20261229.52442841470.1.g0b81913c105f",
    "publishedAt": "2026-12-29T04:52:46Z",
    "reconciledAt": "2026-12-29T17:18:43.293Z",
    "assets": [
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-aarch64.pkg",
        "size": 44911512,
        "sha256": "4ad52e83cf9e45c8aad49985f71ba62b5680b109825b92881d97576a5be3a465"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "04bed022d9f5a37f8b099275740a8eff96e4e1b0e8b325b59d4448e0f42ded4d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-aarch64.tar.gz",
        "size": 60470417,
        "sha256": "c1cf89983ef0c38cce39b194854127419da18a430140014741d520f4650eeb15"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "cd0c24e82c360daf6ca07d6ae277707043433ce769d9aa9d4da40d122c57123e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-x86_64.pkg",
        "size": 45584844,
        "sha256": "cb18596a3c52503a13bd7a4ad56b5b660995f9f0e24b7b13ba62f6afa65084a0"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "46727c5a555e3ab8ddb5419e9086c2b86a650360faa6f3acaf4375f34f4e000a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-x86_64.tar.gz",
        "size": 61100895,
        "sha256": "a98d7a0f7f801a11f2102a034dcdffbc383ad864ace164ff18cf83c401a857c8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "90b952b6d2854a0ab931d1d92d8c7e82e6048d652ac3209fa54aec05a2879db3"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.AppImage",
        "size": 63101448,
        "sha256": "54c4a109740210da82116419590f102aea85b560fc737037df049e9ffa279ee6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "841e419a696423611bec71bb72406bb8add69bbb37912a846d12dfbe7bc86f39"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.AppImage.zsync",
        "size": 216023,
        "sha256": "96827e20c64cd254c7d3be81c80d5d490d80e68e931f77dd3441f5551a0a6e25"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "b12d2dd9187256b1f87a8afb28fb43b48cb9cee3e3e75086eec55e85e3a9db2b"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.deb",
        "size": 69161182,
        "sha256": "540338a5e185dd02aae0c718de0cafb7ae7a61c0f5899bec20b98a322cad8cbd"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "bc3cfd4cc1612f871a58709cece4235a5c8a145955c20cbd7076beeb0d1e89f1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.flatpak",
        "size": 44834064,
        "sha256": "740ec2d0f0a086315205eb2b8fcc896795118bba052b0783b93a2b70e4ac0482"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "f438b6c3e6c91fadf56b7a5728a973eff0abd3d83a0ff6a80acbe6877964caf2"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "1b0228b1bb3a1ec39da5f6604a81350ddab23c244937db6128568d38fa7b29b6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.oci.sig",
        "size": 380,
        "sha256": "cc9c0334e4c9571c968212cf8bf08d7f09b9a098ecbac8e88e69d4bbdf8077d1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.pkg.tar.zst",
        "size": 48307326,
        "sha256": "bc0c73b91099081d048455b323815b00a6f077f876686a3d395ee825b13f28d9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "5beceb78550aaa439b3e191923ea7616ad176995428ad40746c47c3475bf109a"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.rpm",
        "size": 68604739,
        "sha256": "5528efb36f0093a1104380de1e1ed362bb07cf0064b23fe79cab2d462b55f251"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "ccf61e5278ceda42ad0f74f908cefecc4beda8de2634ac0870b8bb0be13ddaa7"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64-nightly.tar.gz",
        "size": 61187635,
        "sha256": "596507ebed621d3d63dab510d60654b66b004237646fc6d6522d439177dbafc6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "0380b69a9e35b01a1c883ee9a6e2c2c4b924851b75badfedcc28a4653917a505"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.AppImage",
        "size": 65665528,
        "sha256": "6523854a86b3757d12224efac2e29cf59e5a2a1c8f3b748e668aade608196c70"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "a1e88e9d82cdbf457edec276f2175bfadc61b07010b8ee2bc463c5a0c7f559d1"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.AppImage.zsync",
        "size": 224785,
        "sha256": "a74ef56612c4a537d3ea969f573092a76efcdc662d45790d42e10ca4e14893aa"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "ff6b322c2446e125af85c4d97556c4e8de2967efce714150ef98936df615ca88"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.deb",
        "size": 70995438,
        "sha256": "11fd06a6712cbdd6b67202671aaf6a77046113de3cfb019aca09953c2f033b56"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "f5a044516ed0e938272f33d2417c8240bd028d6584ec531c45f8867ed7b2f1e9"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.flatpak",
        "size": 48532784,
        "sha256": "ffa8312da0e77119b3d5d7ccab3a36290b1a354281e8a85d8ad99173392dd532"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "691a9e2f7e4c44c1d397e2012f4e60a1c39409ee2f59144dbce1c2d9b74fc13e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "75f431048a1155bafa12e8c51d084912a0973629526896736282700bb4e74ca6"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.oci.sig",
        "size": 385,
        "sha256": "94aa931a1621aee9312145383f32bc49f4213bb81cc5ac138515b44ba16defb8"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.pkg.tar.zst",
        "size": 50317038,
        "sha256": "17f0de5d31f259cde4860eaeadcb5d517831ee83eb9d1926c522eec5e1b8f026"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.pkg.tar.zst.sig",
        "size": 119,
        "sha256": "7859eba3106af52abc2bae87a73b7bfc1c5bc8e367031a57ea41560626a09508"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.rpm",
        "size": 70567919,
        "sha256": "45b760a15296ff32a52f969b9121a11ef1cbc84c37f98e1c6c9d528aff994c4e"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "49a963e24c628c8717ddb28de87a45b630df90f6f52710899345e4e5486f299d"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-macos-aarch64-nightly.zip",
        "size": 56450560,
        "sha256": "ee91e0a674b033041124c0488cec252ab764d70c30207a4591841ac65d6a7001"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-macos-x86_64-nightly.zip",
        "size": 58495133,
        "sha256": "5d42d4f3556e0940e82da2ee810f59a64bd2060e44cc662c486a1491c41af507"
      },
      {
        "name": "gridcraft-0.20.0-nightly.20261229.52442841470.1.g0b81913c105f-windows-x86_64-nightly.zip",
        "size": 56576596,
        "sha256": "d5c4e18ffb81f94a0d7f93a8cae4a3683a9a3d64fee3f988a95e12d2adeb08b8"
      },
      {
        "name": "NIGHTLY.json",
        "size": 17083,
        "sha256": "eec7adcb1b8798a1e95d58277184903ddf2f7146f8dfc058922504a69630c6cd"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 6335,
        "sha256": "7057db50c52e191d3dba0896a831169f4a2228fd0ff3053399824a2e4b8cfe0c"
      }
    ]
  },
  "craft-anything": {
    "tag": "v0.7.0-nightly.20261229.52473718903.1.g58eb759543b0",
    "version": "0.7.0-nightly.20261229.52473718903.1.g58eb759543b0",
    "publishedAt": "2026-12-29T10:15:03Z",
    "reconciledAt": "2026-12-29T17:18:44.725Z",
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
    "tag": "v0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47",
    "version": "0.1.1-nightly.20261228.52258294892.1.ga13bdc57ec47",
    "publishedAt": "2026-12-28T10:54:37Z",
    "reconciledAt": "2026-12-29T17:18:45.550Z",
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
    "tag": "v0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "version": "0.1.1-nightly.20261229.52464321107.1.g091f12543ccf",
    "publishedAt": "2026-12-29T09:13:27Z",
    "reconciledAt": "2026-12-29T17:18:46.251Z",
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
    "tag": "v0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d",
    "version": "0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d",
    "publishedAt": "2026-12-29T12:12:54Z",
    "reconciledAt": "2026-12-29T17:18:46.686Z",
    "assets": [
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-aarch64.pkg",
        "size": 19415053,
        "sha256": "72a359f8ddac9afd3596c770af7016a59b3dc122d71e15b89df76c443ff45aef"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-aarch64.pkg.asc",
        "size": 228,
        "sha256": "bda279d366d0bc0a7d956f9577f49270a29e03c4b5e7608c8d553edd2e5a4355"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-aarch64.tar.gz",
        "size": 27114327,
        "sha256": "5ef859195889fda4bb46b85b7e3c5f2d18f636639c4e92fb706c798bb5f3a52f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-aarch64.tar.gz.asc",
        "size": 228,
        "sha256": "e711b261142baeb608fdeb8150f672a134e73c932b6cb5fb6502cd4699144a0c"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-x86_64.pkg",
        "size": 19684384,
        "sha256": "2cc77b38ce4b766cdb6f1edd49fab476133664693cb63838e56549aca0bf4a21"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-x86_64.pkg.asc",
        "size": 228,
        "sha256": "df54ba0c60bdfeb97da8bce0c0519219a9badb3baccdbf29bd3ca12b87db7d50"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-x86_64.tar.gz",
        "size": 27528804,
        "sha256": "dc16214dde2d894702a9f4fd191a0d69400a5721cb93859bb4441467c9fd829b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-freebsd-x86_64.tar.gz.asc",
        "size": 228,
        "sha256": "d9e3fa9e3fabba972522c4e945da5f90adc19383ec6f501126345d65c76296cd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.AppImage",
        "size": 81340936,
        "sha256": "3aa576394fcebb088fd1189cddcd0c620fc064beb87ec61571c2dfe2368984ce"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.AppImage.asc",
        "size": 228,
        "sha256": "9f93110c2c4f8b4d141f1d904f0c387022f2518f1edc3ebd1698c099404bfdf9"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.AppImage.zsync",
        "size": 278361,
        "sha256": "fd0c25c1025be252764f6185c4e6ec3fc0698844bb978be3e12f04eea5ebe399"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "125cf44e47eecdb47e2b2ee929415880519dea5ba37ce7f0b89d8ae2b2982167"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.deb",
        "size": 85348140,
        "sha256": "dab9659abf08b3a9182806fbc6df780a73dfe5938f588581448b81fb1d9933cd"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.deb.asc",
        "size": 228,
        "sha256": "7217dba77bb159a1f68cf25056899071bcbbd14c7c0b6a8008ad453c3e3dc7da"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.flatpak",
        "size": 68034760,
        "sha256": "a207cdf61b3979b150d104c8b8330edec092484464b3a06dd03802669744618f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.flatpak.asc",
        "size": 228,
        "sha256": "6897c44c4e279785a24a71436053e05ce268aaeb49fec34bf5088a7467621f43"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.oci-manifest.json",
        "size": 493,
        "sha256": "b6b018f8721ce153a2c64d0abb4d87d529a04e839ad0d1cd76df031e73345e91"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.oci.sig",
        "size": 388,
        "sha256": "8de707e959cf5b723ac9f0831adb5e86d8694b32fdc0b8af138deb93411560cc"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.rpm",
        "size": 85093312,
        "sha256": "1ec3843eee151f39f5fb2f1a93a1fddb316d01e5b458c690b4bd851636601a6b"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-aarch64.rpm.asc",
        "size": 228,
        "sha256": "2baa72adb790492c2292e81bdffa66fe40eac660986ab4d2571664dd3222c9c5"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64-nightly.tar.gz",
        "size": 84439282,
        "sha256": "47e1fbb4a0de09e22837e8511152864229bfe72ed6df9d7d6d49cc2871b61aa6"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64-nightly.tar.gz.asc",
        "size": 228,
        "sha256": "cdd84dd9746b26259738129aac061e902e41c33649cd383041aa3374c016e7f4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.AppImage",
        "size": 86063608,
        "sha256": "aa49a25c74b44671be5e95514d1a133cff5a8993f7a16a79c49cbbbe08725724"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.AppImage.asc",
        "size": 228,
        "sha256": "c0dfc74898f01f67c520f309d6e8b937c103383ccfed28639a5060f9b7413935"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.AppImage.zsync",
        "size": 294501,
        "sha256": "7500520eb2cb6161830428a9c3d10d723c4f775f16957a2778bfcdb83a898453"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.AppImage.zsync.asc",
        "size": 228,
        "sha256": "a469d2c270f38e97d06ef1b185edf8312a2ac18956e2d788583997dd8c52de21"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.deb",
        "size": 90017692,
        "sha256": "624419f7826f15c4ec3cd69885907c804a79b0b18f1bcaaa082a1621c3ae1e62"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.deb.asc",
        "size": 228,
        "sha256": "b7e61bcc7451b701a188b06d3e49fa8f55ed7a90a74e15736397f4d45546e22f"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.flatpak",
        "size": 72222432,
        "sha256": "22535a1ee46ff5922839c979f3bbaa34934ebe96aeeaeb0ece446bc46a9f8040"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.flatpak.asc",
        "size": 228,
        "sha256": "ac63160ce904212bb7462ff5267e1e95770df30ec9f0a02bae892c23b8fb0d6d"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.oci-manifest.json",
        "size": 493,
        "sha256": "4886c3ccc587ecc08ccd2f2f7b9f586be59f4fd6ea8e5f09de6e6b462c17cf46"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.oci.sig",
        "size": 387,
        "sha256": "0f89cd41229b3aa4d529593516d412dea9de04ddb2794d4dfaf532328cbc3fc4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.rpm",
        "size": 89828772,
        "sha256": "7c494e6137fb528ebc27638aef5a31ee546cd8a1f5dfffeca3388225b28ac47a"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-linux-x86_64.rpm.asc",
        "size": 228,
        "sha256": "f744a750b8c034ee7de6c6fc18d68890decafcc4d48fdf580340f60bd4384c5e"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-macos-aarch64-nightly.zip",
        "size": 81770763,
        "sha256": "db2c00ddc214c28747a5ca78dcf4a5176ca06e1f85926653a05035cb46ecd6c4"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-macos-x86_64-nightly.zip",
        "size": 82147926,
        "sha256": "8ca2377222a0971b292fbe2264d7b8610b169437a3e381614f27b400925bbb35"
      },
      {
        "name": "boxcraft-0.1.0-nightly.20261229.52487972245.1.gafa30a26f59d-windows-x86_64-nightly.zip",
        "size": 22933663,
        "sha256": "fe26134af2e4cae7d24edb9d196b4f6be728c6ae72d7ff5af1ba10603c0b795b"
      },
      {
        "name": "NIGHTLY.json",
        "size": 14857,
        "sha256": "9230bc4af684fde52ca19eaae61ae1d0eefde96835bfc88851b412347b63d727"
      },
      {
        "name": "SHA256SUMS.txt",
        "size": 5639,
        "sha256": "e27ae62ef831f17ac1c3f33337250b6f58840d882e29fb8007c989fa53aed277"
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
  solidcraft: { repo: "tangency-labs/solidcraft", stable: { tag: "v0.77.0", version: "0.77.0" }, prerelease: { tag: "v0.69.0", version: "0.69.0" }, nightly: { tag: "v0.77.0-nightly.20261229.253.1", version: "0.77.0-nightly.20261229.253.1" } },
  mailcraft: { repo: "UCSLabs/mailcraft", stable: { tag: "v0.19.0", version: "0.19.0" } },
};
