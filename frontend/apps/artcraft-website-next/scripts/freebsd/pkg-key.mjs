// Encode the Linux repository's Ed25519 signing subkey for pkg's native EdDSA signer.
// pkg's libecc stores the RFC 8032 expanded secret in a DER PkgKey (pkgsign_ecc.c).
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { readPrivateKey, enums } from "openpgp";
import { normalizeArmoredKey } from "../../src/lib/repo-signing.ts";

const key = await readPrivateKey({ armoredKey: normalizeArmoredKey(process.env.LINUX_SIGNING_KEY ?? "") });
const { keyPacket } = await key.getSigningKey();
const seed = keyPacket.privateParams?.seed;
if (![enums.publicKey.eddsaLegacy, enums.publicKey.ed25519].includes(keyPacket.algorithm) ||
    !keyPacket.isDecrypted() || seed?.length !== 32) {
  throw new Error("The repository requires an unlocked Ed25519 Linux signing subkey");
}
const expanded = createHash("sha512").update(seed).digest();
expanded[0] &= 248;
expanded[31] &= 63;
expanded[31] |= 64;

// All fields of this fixed-format PkgKey fit in DER short-form lengths.
function field(tag, bytes) {
  return Buffer.concat([Buffer.from([tag, bytes.length]), Buffer.from(bytes)]);
}
const pkgKey = field(0x30, Buffer.concat([
  field(0x0c, "pkg"), field(0x02, [1]), field(0x0c, "ecc"), field(0x0c, "WEI25519"),
  field(0x01, [0]), field(0x03, Buffer.concat([Buffer.from([0, 4]), expanded])),
]));
writeFileSync(process.argv[2], pkgKey, { mode: 0o600, flag: "wx" });
writeFileSync(process.argv[3], key.toPublic().write(), { flag: "wx" });
