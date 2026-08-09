const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["student", "counselor", "admin"], required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as bcrypt hash, never plain text

    // Student-only fields
    studentNumber: String,
    program: String,
    yearSection: String,

    // Counselor-only fields (Control: Admin Approval Workflow + strong verification)
    employeeId: String,
    department: String,
    prcLicenseNumber: String,
    prcExpiry: Date,
    // Base64-encoded PRC ID / Certificate of Employment (PDF or image), reviewed by School-Level Admin
    prcDocument: String,
    prcDocumentName: String,
    // Free-text title shown on the counselor/admin profile (e.g. "RGC — Registered Guidance
    // Counselor", "ICT Head / System Administrator"). Not used for authorization — display only.
    title: String,
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
    // students/admin default to "approved" immediately; counselors default to "pending" (set in controller)

    // Control: Email OTP / MFA
    otpCode: String,
    otpExpires: Date,
    isEmailVerified: { type: Boolean, default: false },

    // Control: Secure Token-Based Password Reset
    resetToken: String,
    resetTokenExpires: Date,

    // Control: Login Rate Limiting (Brute Force Protection)
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: Date,
  },
  { timestamps: true }
);

// Control #1: BCrypt Password Hashing — hash automatically before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password against the stored hash (no decryption, matches Control #1)
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Virtual check: is this account currently locked out? (Control #8)
userSchema.methods.isLocked = function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

module.exports = mongoose.model("User", userSchema);