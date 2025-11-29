// exampleRun.js
import { connectDB } from "./db.js";
import { registerFarmer } from "./registerFarmer.js";

async function runExample() {
  await connectDB();

  await registerFarmer({
    idType: "PMKISAN",     // or "AADHAAR"
    idValue: "PMKISAN12345",
    mobile: "9876543210"
  });
}

runExample();
