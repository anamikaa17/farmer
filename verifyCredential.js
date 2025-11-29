// verifyCredential.js
import { Credential } from "./models/credentialModel.js";
import { FarmerIdentity } from "./models/farmerModel.js";
import { verifySignature } from "./utils/signVerify.js";

export async function verifyCredential(credentialId) {
  console.log("🔍 Verifying credential...");

  const credential = await Credential.findById(credentialId);
  if (!credential) return { valid: false, reason: "Credential not found" };

  const farmer = await FarmerIdentity.findOne({ farmerDid: credential.farmerDid });
  if (!farmer) return { valid: false, reason: "Farmer DID not found" };

  // Check expiry
  if (Date.now() > credential.expiresAt) {
    return { valid: false, reason: "Expired credential" };
  }

  // Validate signature
  const verified = verifySignature(
    farmer.publicKey,
    {
      farmerDid: credential.farmerDid,
      type: credential.type,
      payload: credential.payload,
      issuedAt: credential.issuedAt,
      expiresAt: credential.expiresAt,
    },
    credential.signature
  );

  return verified
    ? { valid: true }
    : { valid: false, reason: "Signature mismatch" };
}
