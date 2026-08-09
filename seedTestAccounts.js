// One-time script to create dummy TEST accounts so you can access all three
// portals (Student, Counselor, School-Level Admin) right away, without going
// through the full real PRC verification chain first.
//
// Run once with:  node seedTestAccounts.js
// Safe to run again later — it skips any account that already exists.

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const ADMIN = {
  role: "admin",
  firstName: "Test",
  lastName: "Admin",
  email: "admin@test.qcu.edu.ph",
  password: "TestAdmin123",
  status: "approved",
  isEmailVerified: true,
};

const COUNSELOR = {
  role: "counselor",
  firstName: "Test",
  lastName: "Counselor",
  email: "counselor@test.qcu.edu.ph",
  password: "TestCounselor123",
  employeeId: "QCU-TEST-0001",
  department: "Guidance & Counseling Office",
  prcLicenseNumber: "0000000",
  prcExpiry: new Date("2030-01-01"),
  status: "approved", // skips the pending-approval step, for testing purposes only
  isEmailVerified: true,
};

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");

  for (const acct of [ADMIN, COUNSELOR]) {
    const existing = await User.findOne({ email: acct.email });
    if (existing) {
      console.log(`Skipped — ${acct.role} account already exists: ${acct.email}`);
      continue;
    }
    // new User(...).save() triggers the same pre("save") bcrypt hashing used everywhere else
    const user = new User(acct);
    await user.save();
    console.log(`Created ${acct.role} account: ${acct.email} / ${acct.password}`);
  }

  console.log("\nDone. Log in with:");
  console.log(`  Admin:      ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`  Counselor:  ${COUNSELOR.email} / ${COUNSELOR.password}`);
  console.log("\n(These are TEST accounts. Delete them later from MongoDB Atlas Data Explorer once you no longer need them.)");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});