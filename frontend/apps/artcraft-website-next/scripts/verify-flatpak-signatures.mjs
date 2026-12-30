import { verifyFlatpakSignatures } from "./flatpak-signatures.mjs";

const baseUrl = process.argv[2];
if (!baseUrl) throw new Error("Usage: node scripts/verify-flatpak-signatures.mjs BASE_URL");

const verified = await verifyFlatpakSignatures(baseUrl);
console.info(`Verified ${verified} OCI image signatures against the deployed descriptor key and index.`);
