import { aptPackageIdentity, getLinuxRepoApps } from "../src/lib/linux-repos.ts";
import { getFlatpakOciIndex } from "../src/lib/flatpak-oci.ts";

const mode = process.argv[2] || "";
const targetArch = process.argv[3];

let filter = {};
if (mode.startsWith("apt")) {
  filter = { deb: true };
} else if (mode.startsWith("dnf") || mode.startsWith("rpm") || mode.startsWith("zypper")) {
  filter = { rpm: true };
} else if (mode.startsWith("pacman")) {
  filter = { arch: true };
} else if (mode === "flatpak-apps") {
  filter = {};
} else {
  filter = { deb: true, rpm: true, arch: true };
}

// MANIFEST_ARCH (x86_64, aarch64 or riscv64) limits the package lists to one architecture, so CI can
// test each architecture on its own runner instead of downloading every package onto one disk.
const MANIFEST_ARCH = process.env.MANIFEST_ARCH;
const DEB_ARCH = { x86_64: "amd64", aarch64: "arm64", riscv64: "riscv64" };
if (MANIFEST_ARCH && !DEB_ARCH[MANIFEST_ARCH]) {
  console.error(`Error: unsupported MANIFEST_ARCH ${MANIFEST_ARCH}`);
  process.exit(1);
}
const LINUX_REPO_APPS = (await getLinuxRepoApps(filter)).map((app) => MANIFEST_ARCH ? {
  ...app,
  debAssets: app.debAssets.filter((a) => a.arch === DEB_ARCH[MANIFEST_ARCH]),
  rpmAssets: app.rpmAssets.filter((a) => a.arch === MANIFEST_ARCH),
  archAssets: app.archAssets.filter((a) => a.arch === MANIFEST_ARCH),
} : app);

switch (mode) {
  case "apt-packages": {
    // Package identifiers for apt-get download: <name>:<arch>, as the index names them
    const pkgs = LINUX_REPO_APPS.flatMap((app) =>
      app.debAssets.map((asset) => `${aptPackageIdentity(app, asset).name}:${asset.arch}`)
    );
    console.log(pkgs.join(" "));
    break;
  }

  case "apt-install-packages": {
    // Unique package names to install on native system, as the index names them
    const names = Array.from(new Set(
      LINUX_REPO_APPS.flatMap((app) => app.debAssets.map((asset) => aptPackageIdentity(app, asset).name))
    ));
    console.log(names.join(" "));
    break;
  }

  case "apt-install-binaries":
  case "dnf-install-packages": {
    // Unique package names to install on native system
    const names = Array.from(new Set(LINUX_REPO_APPS.map((app) => app.name)));
    console.log(names.join(" "));
    break;
  }

  case "apt-checksums": {
    // sha256 checksum file content for sha256sum -c
    // apt-get download stores files as <name>_<version>_<arch>.deb, with the index's name and version
    const lines = LINUX_REPO_APPS.flatMap((app) =>
      app.debAssets.map((asset) => {
        const { name, version } = aptPackageIdentity(app, asset);
        const debFilename = `${name}_${version.replace(/:/g, "%3a")}_${asset.arch}.deb`;
        return `${asset.sha256}  ${debFilename}`;
      })
    );
    console.log(lines.join("\n"));
    break;
  }

  case "dnf-packages": {
    // Package identifiers for dnf download: <name>.<arch>
    const pkgs = LINUX_REPO_APPS.flatMap((app) =>
      app.rpmAssets.map((asset) => `${app.name}.${asset.arch}`)
    );
    console.log(pkgs.join(" "));
    break;
  }

  case "rpm-checksums": {
    // sha256 checksum file content for sha256sum -c
    // dnf and zypper download store files as <asset.filename>
    const lines = LINUX_REPO_APPS.flatMap((app) =>
      app.rpmAssets.map((asset) => `${asset.sha256}  ${asset.filename}`)
    );
    console.log(lines.join("\n"));
    break;
  }

  case "zypper-packages": {
    if (!targetArch) {
      console.error("Error: Arch argument required for zypper-packages");
      process.exit(1);
    }
    const pkgs = LINUX_REPO_APPS.filter((app) =>
      app.rpmAssets.some((a) => a.arch === targetArch)
    ).map((app) => `artcraft-${targetArch}:${app.name}`);
    console.log(pkgs.join(" "));
    break;
  }

  case "zypper-install-packages": {
    // Package names to install using zypper
    const names = Array.from(new Set(LINUX_REPO_APPS.map((app) => `artcraft:${app.name}`)));
    console.log(names.join(" "));
    break;
  }

  case "flatpak-apps": {
    // Full app IDs of the images the remote actually serves. The index throws when a stable image is
    // missing, but leaves out a nightly image the release did not push, so expect only what it lists.
    const index = await getFlatpakOciIndex();
    const apps = Array.from(
      new Set(
        index.Results.flatMap((repo) => repo.Images.map((image) => image.Labels["org.flatpak.ref"]?.split("/")[1]))
      )
    )
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    console.log(apps.join(" "));
    break;
  }

  case "pacman-checksums": {
    const lines = LINUX_REPO_APPS.flatMap((app) =>
      app.archAssets.map((asset) => `${asset.sha256}  ${asset.filename}`)
    );
    console.log(lines.join("\n"));
    break;
  }

  case "pacman-install-packages": {
    const names = Array.from(
      new Set(
        LINUX_REPO_APPS.filter((app) => app.archAssets.length > 0).map((app) => app.name)
      )
    );
    console.log(names.join(" "));
    break;
  }

  default: {
    console.error(`Unknown mode: ${mode}`);
    console.error("Supported modes: apt-packages, apt-install-packages, apt-install-binaries, apt-checksums, dnf-packages, dnf-install-packages, rpm-checksums, zypper-packages <arch>, zypper-install-packages, flatpak-apps, pacman-checksums, pacman-install-packages");
    process.exit(1);
  }
}
