// updateSales.js
import { FarmerIdentity } from "./models/identityModel.js";

export async function updateSales(farmerDid) {
  const farmer = await FarmerIdentity.findOne({ farmerDid });
  if (!farmer) throw new Error("Farmer not found");

  // Increase sales count
  farmer.totalSales += 1;

  // Rating logic: more sales = higher rating
  // Simple formula: every 5 sales = +1 star (max 5)
  farmer.farmerRating = Math.min(5, farmer.totalSales / 5);

  await farmer.save();

  return {
    totalSales: farmer.totalSales,
    farmerRating: farmer.farmerRating,
  };
}
