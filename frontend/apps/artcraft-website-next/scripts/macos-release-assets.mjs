/** Choose only complete installer sets so catalog links work throughout the migration. */
export function macosReleaseLayout(repo, slug, version, assets) {
  const names = new Set(assets.map(asset => asset.name));
  function files(arch) {
    if (repo === "artcraft") {
      return [`ArtCraft_${version}_${arch === "x86_64" ? "x64" : arch}.dmg`];
    }
    const dmg = `${slug}-${version}-macos-${arch}.dmg`;
    return repo === "craft-launcher" ? [dmg] : [dmg, `${slug}-cli-${version}-macos-${arch}.zip`];
  }
  const split = [...files("aarch64"), ...files("x86_64")];
  if (split.every(name => names.has(name))) return "split";
  if (files("universal").every(name => names.has(name))) return "universal";
  throw new Error(`${repo}@${version} has no complete macOS release. Missing: ${split.filter(name => !names.has(name)).join(", ")}`);
}
