// getFarmer.js
import { FarmerIdentity } from "./models/farmerModel.js";
import { decryptValue } from "./utils/decrypt.js";

export async function getFarmer(farmerDid) {
  const record = await FarmerIdentity.findOne({ farmerDid });
  if (!record) throw new Error("❌ Farmer not found");

  return {
    farmerDid,
    mobile: decryptValue(record.encMobile),
    pmKisanId: record.encPmKisanId ? decryptValue(record.encPmKisanId) : null,
    aadhaarToken: record.encAadhaarToken ? decryptValue(record.encAadhaarToken) : null,
    trustScore: record.trustScore,
    status: record.status,
    publicKey: record.publicKey,
  };
}
