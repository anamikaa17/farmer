// updateTrustScore.js
import { FarmerIdentity } from "./models/farmerModel.js";

export async function updateTrustScore(farmerDid, points) {
  const farmer = await FarmerIdentity.findOne({ farmerDid });
  if (!farmer) throw new Error("Farmer not found");

  // ⭐ 1. Update trust score (range: 0.0 to 1.0)
  farmer.trustScore = Math.min(1.0, Math.max(0.0, farmer.trustScore + points));

  // ⭐ 2. Optional: Adjust farmer rating based on trust change
  // Example: every +0.1 trust = +0.2 rating
  if (points > 0) {
    farmer.farmerRating = Math.min(5, farmer.farmerRating + points * 2);
  }

  // ⭐ 3. If trust < 0.5 → product listing will be blocked
  // (actual product filtering will be done in product API)
  const trustStatus =
    farmer.trustScore < 0.5 ? "Low Trust — Product Listing Restricted" : "Good Trust";

  await farmer.save();

  return {
    trustScore: farmer.trustScore,
    farmerRating: farmer.farmerRating,
    status: trustStatus
  };
}
