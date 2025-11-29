import express from "express";
import { connectDB } from "./db.js";
import { registerFarmer } from "./registerFarmer.js";
import { FarmerIdentity } from "./models/farmerModel.js";
import { Product } from "./models/productModel.js";
import { updateSales } from "./updateSales.js";

const app = express();
app.use(express.json());

await connectDB();

// ------------------------------
//  REGISTER FARMER (Your existing flow)
// ------------------------------
app.post("/register-farmer", async (req, res) => {
  try {
    const did = await registerFarmer({
      idType: req.body.idType,
      idValue: req.body.idValue,
      mobile: req.body.mobile
    });

    res.json({
      message: "Farmer registered successfully",
      farmerDid: did
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------
//  CREATE PRODUCT (Trust Score Filtering)
// ------------------------------
app.post("/create-product", async (req, res) => {
  try {
    const { farmerDid, productName, price } = req.body;

    const farmer = await FarmerIdentity.findOne({ farmerDid });
    if (!farmer) {
      return res.status(404).json({ error: "Farmer not found" });
    }

    const trustScore = farmer.trustScore;
    const status = trustScore < 0.5 ? "Rejected" : "Approved";

    // ✅ If trustScore < 0.5 → DROP the product (do NOT save)
    if (status === "Rejected") {
      return res.status(400).json({
        message: "❌ Product rejected — Trust Score < 0.5",
      });
    }

    // ✅ If trustScore >= 0.5 → allow and store product
    const product = new Product({
      farmerId: farmer._id,
      productName,
      price,
      productTrustScore: trustScore,
      farmerRatingAtListing: farmer.farmerRating, // ⭐ NEW: snapshot of rating
      status
    });

    await product.save();

    res.json({
      message: "✅ Product listed successfully",
      product
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------
//  SALES UPDATE (Farmer Rating + Sales Increase)
// ------------------------------
app.post("/update-sales", async (req, res) => {
  try {
    const { farmerDid } = req.body;

    const updated = await updateSales(farmerDid);

    res.json({
      message: "Farmer sales updated",
      totalSales: updated.totalSales,
      farmerRating: updated.farmerRating
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------
//  START SERVER
// ------------------------------
app.listen(5000, () => {
  console.log("🌐 Server running at http://localhost:5000");
});
