// FreeBSD pkg's EdDSA verifier uses RFC 8032 with libecc's WEI25519 public-key encoding.
import { createHash } from "node:crypto";
import { ed25519 } from "@noble/curves/ed25519";
import { enums } from "openpgp";

function der(tag, ...parts) {
  const bytes = Buffer.concat(parts.map((part) => Buffer.from(part)));
  return Buffer.concat([Buffer.from([tag, bytes.length]), bytes]);
}

function integer(bytes) {
  let first = 0;
  while (first < bytes.length - 1 && bytes[first] === 0) first++;
  const magnitude = bytes.subarray(first);
  return der(2, magnitude[0] & 0x80 ? [0] : [], magnitude);
}

export async function pkgSigner(key) {
  const { keyPacket } = await key.getSigningKey();
  const seed = keyPacket.privateParams?.seed;
  if (![enums.publicKey.eddsaLegacy, enums.publicKey.ed25519].includes(keyPacket.algorithm) || seed?.length !== 32) {
    throw new Error("FreeBSD pkg requires an Ed25519 Linux signing subkey");
  }

  // libecc maps the Edwards point through Montgomery to short Weierstrass form.
  const { x, y } = ed25519.Point.fromHex(ed25519.getPublicKey(seed)).toAffine();
  const field = ed25519.Point.Fp;
  const u = field.div(1n + y, 1n - y);
  const alpha = 0x70d9120b9f5ff9442d84f723fc03b0813a5e2c2eb482e57d3391fb5500ba81e7n;
  const wx = field.add(u, field.div(486662n, 3n));
  const wy = field.div(field.mul(alpha, u), x);
  const coordinate = (n) => Buffer.from(n.toString(16).padStart(64, "0"), "hex");
  return {
    publicKey: der(0x30, der(12, "pkg"), der(2, [1]), der(12, "ecc"), der(12, "WEI25519"),
      der(1, [255]), der(3, [0, 4], coordinate(wx), coordinate(wy))),
    sign(content) {
      const digest = createHash("blake2b512").update(content).digest();
      const sig = ed25519.sign(digest, seed);
      return Buffer.concat([Buffer.from("$PKGSIGN:eddsa$"), der(0x30, integer(sig.slice(0, 32)), integer(sig.slice(32))), Buffer.alloc(1)]);
    },
  };
}
