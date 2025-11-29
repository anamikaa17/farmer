// registerFarmer.js
import { FarmerIdentity } from "./models/farmerModel.js";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import {
  randomBytes,
  createCipheriv,
  createHash,
  generateKeyPairSync
} from "crypto";

// MASTER KEY (must be 32 bytes)
const MASTER_KEY = createHash("sha256")
  .update("SUPER_SECRET_KEY_123")
  .digest();

// ----------------------------
// SAFE ENCRYPTION FUNCTION
// ----------------------------
function encryptValue(text) {
  if (!text) throw new Error("❌ encryptValue() received undefined value");

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", MASTER_KEY, iv);

  let encrypted = cipher.update(text, "utf8", "base64");
  encrypted += cipher.final("base64");

  const tag = cipher.getAuthTag().toString("base64");

  return Buffer.from(
    JSON.stringify({
      iv: iv.toString("base64"),
      data: encrypted,
      tag
    })
  ).toString("base64");
}

// ----------------------------
// MOCK VERIFICATION
// ----------------------------
function verifyIdentity(type, idValue) {
  console.log("🔍 Mock verification: SUCCESS");
  return true;
}

// ----------------------------
// KEY GENERATION (Ed25519)
// ----------------------------
function generateKeyPair() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");

  return {
    publicKey: publicKey.export({ type: "spki", format: "pem" }),
    privateKey: privateKey.export({ type: "pkcs8", format: "pem" }),
  };
}

// ----------------------------
// Convert publicKey → DID
// ----------------------------
function createDID(publicKeyPem) {
  const base64 = Buffer.from(publicKeyPem).toString("base64");
  return "did:key:" + base64;
}

// ----------------------------
// SANITIZE FILENAME (IMPORTANT!)
// ----------------------------
function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}

// ----------------------------
// MAIN REGISTER FARMER FUNCTION
// ----------------------------
export async function registerFarmer(input) {
  console.log("🚜 Registering Farmer...");

  if (!input?.idType || !input?.idValue || !input?.mobile) {
    throw new Error("❌ Missing required fields (idType, idValue, mobile)");
  }

  // 1. Verify identity
  const ok = verifyIdentity(input.idType, input.idValue);
  if (!ok) {
    console.log("❌ Verification failed");
    return;
  }

  // 2. Generate Keypair & DID
  const keyPair = generateKeyPair();
  const farmerDid = createDID(keyPair.publicKey);

  // 3. Encrypt sensitive values
  const encMobile = encryptValue(input.mobile);
  let encPmKisanId = null;
  let encAadhaarToken = null;

  if (input.idType === "PMKISAN") {
    encPmKisanId = encryptValue(input.idValue);
  } else {
    encAadhaarToken = encryptValue(input.idValue);
  }

  // 4. Save to MongoDB
  const record = await FarmerIdentity.create({
    farmerDid,
    publicKey: keyPair.publicKey,
    encMobile,
    encPmKisanId,
    encAadhaarToken,
    trustScore: 0.5,
    status: "Active",
  });

  console.log("🌾 Farmer Identity Saved:", record);

  // 5. Mock blockchain transaction
  console.log("📡 Submitting On-chain Identity Transaction...");
  console.log("🧾 RegisterFarmerTx:", {
    farmerDid,
    publicKey: keyPair.publicKey,
    trustScore: 0.5,
    timestamp: Date.now(),
  });

  console.log("✅ Identity stored on mock chain");

  // 6. Save private key (SAFE FILENAME)
  if (!existsSync("./keys")) mkdirSync("./keys");

  const safeDid = sanitizeFilename(farmerDid);

  writeFileSync(
    `./keys/privateKey-${safeDid}.json`,
    JSON.stringify({ privateKey: keyPair.privateKey }, null, 2)
  );

  console.log("🔐 Private key saved safely.");

  return farmerDid;
}
