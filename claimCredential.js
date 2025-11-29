// claimCredential.js
import { Credential } from "./models/credentialModel.js";
import { readFileSync } from "fs";
import { signData } from "./utils/signVerify.js";

export async function issueCredential(farmerDid, type, payload) {
  try {
    console.log("📝 Issuing credential...");

    // Load private key
    const keyPath = `./keys/privateKey-${farmerDid}.json`;
    const { privateKey } = JSON.parse(readFileSync(keyPath, "utf8"));

    // Create unsigned credential
    const credential = {
      farmerDid,
      type,
      payload,
      issuedAt: Date.now(),
      expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1-year expiry
    };

      // Sign the credential
    const signature = signData(privateKey, credential);

    const record = await Credential.create({
      ...credential,
      signature,
      status: "valid",
    });

    console.log("✅ Credential issued & stored:", record._id);
    return record;
  } catch (err) {
    console.error("❌ Error issuing credential:", err.message);
  }
}
