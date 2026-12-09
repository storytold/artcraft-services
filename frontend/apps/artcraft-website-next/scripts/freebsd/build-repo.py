"""Build one atomic snapshot of the stable FreeBSD catalogs from upstream packages."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ARCHES = {"x86_64": "FreeBSD:15:amd64", "aarch64": "FreeBSD:15:aarch64"}
CATALOG = Path(__file__).resolve().parents[2] / "src/lib/craft-freebsd-assets.json"


def fetch(url, dest):
    subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                    "--retry", "3", "--output", dest, url], check=True)


def stage_packages(stage, release_key):
    expected = {abi: set() for abi in ARCHES.values()}
    for release, names in json.loads(CATALOG.read_text()).items():
        slug, tag = release.split("@")
        if not re.fullmatch(r"[a-z0-9-]+", slug) or not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
            raise ValueError(f"Unexpected release: {release}")
        files = [name for name in names if name.endswith(".pkg")]
        if not files:
            continue
        repo = "craft-launcher" if slug == "artcraft-launcher" else slug
        base = f"https://github.com/storytold/{repo}/releases/download/{tag}"
        sums = stage / "SHA256SUMS.txt"
        fetch(f"{base}/SHA256SUMS.txt", sums)
        signature = stage / "SHA256SUMS.txt.asc"
        fetch(f"{base}/SHA256SUMS.txt.asc", signature)
        subprocess.run(["gpgv", "--keyring", release_key, signature, sums], check=True)
        checksums = {}
        for line in sums.read_text().splitlines():
            match = re.fullmatch(r"([a-fA-F0-9]{64}) [ *](.+)", line)
            if match:
                checksums[match[2]] = match[1].lower()
        for name in files:
            arch = next((a for a in ARCHES if name == f"{slug}-{tag[1:]}-freebsd-{a}.pkg"), None)
            if not arch or name not in checksums:
                raise ValueError(f"Unrecognized or missing release checksum: {name}")
            abi = ARCHES[arch]
            path = stage / abi / "All" / slug / tag / name
            path.parent.mkdir(parents=True, exist_ok=True)
            fetch(f"{base}/{name}", path)
            with path.open("rb") as payload:
                if hashlib.file_digest(payload, "sha256").hexdigest() != checksums[name]:
                    raise ValueError(f"Checksum mismatch: {name}")
            identity = subprocess.check_output(["pkg", "query", "-F", path, "%n %v %q"], text=True,
                                               env={**os.environ, "ABI": abi}).strip()
            if identity != f"{slug} {tag[1:]} {abi}":
                raise ValueError(f"Unexpected package metadata in {name}: {identity}")
            expected[abi].add(identity)
    return expected


def verify_catalog(scratch, catalog, public_key, expected):
    abi = catalog.name
    repos = scratch / abi / "repos"
    db = scratch / abi / "db"
    repos.mkdir(parents=True)
    db.mkdir()
    config = {"ArtCraft": {"url": f"file://{catalog}", "signature_type": "pubkey",
                           "pubkey": str(public_key)}}
    (repos / "ArtCraft.conf").write_text(json.dumps(config))
    cmd = ["pkg", "-o", f"ABI={abi}", "-o", f"PKG_DBDIR={db}", "-R", repos]
    subprocess.run([*cmd, "update", "-f", "-r", "ArtCraft"], check=True)
    # pkg may exit zero after discarding an invalid signature. Check what it imported.
    rows = subprocess.check_output([*cmd, "rquery", "-r", "ArtCraft", "%n %v %q"], text=True)
    if set(rows.splitlines()) != expected:
        raise ValueError(f"The signed catalog for {abi} did not import all staged packages")


def build(output, key, release_key):
    output.mkdir(parents=True, exist_ok=False)
    with (output / "artcraft.pub").open("wb") as public_key:
        subprocess.run(["pkg", "key", "-t", "eddsa", "--public", key], stdout=public_key, check=True)
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        expected = stage_packages(stage, release_key)
        missing = [abi for abi in ARCHES.values() if not expected[abi]]
        if missing:
            raise ValueError(f"No native packages for {', '.join(missing)}; refusing to publish an incomplete snapshot")
        for abi in ARCHES.values():
            packages = stage / abi
            dest = output / abi
            dest.mkdir()
            subprocess.run(["pkg", "repo", "-o", dest, packages, f"eddsa:{key}"],
                           env={**os.environ, "ABI": abi}, check=True)
            verify_catalog(stage / "verify", dest, output / "artcraft.pub", expected[abi])


if __name__ == "__main__":
    build(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), Path(sys.argv[3]).resolve())
