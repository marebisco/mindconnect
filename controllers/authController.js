const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../config/email");

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function signToken(user) {
  // Control #5: Secure Session Management (JWT version)
  return jwt.sign(
    { id: user._id, role: user.role, status: user.status },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}

/* ---------------- REGISTER ---------------- */
// Handles both student and counselor signup (role comes from the request body)
exports.register = async (req, res) => {
  try {
    const {
      role, firstName, lastName, email, password,
      studentNumber, program, yearSection,          // student-only
      employeeId, department, prcLicenseNumber, prcExpiry, // counselor-only
      prcDocument, prcDocumentName,                  // counselor-only: base64 file + original filename
    } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "An account with this email already exists." });

    // Counselors must upload a PRC ID/Certificate of Employment before Admin can review them
    if (role === "counselor" && !prcDocument) {
      return res.status(400).json({ message: "Please upload your PRC ID or Certificate of Employment." });
    }

    // Counselors require Admin approval before they can log in (Control #6)
    // Students are auto-approved but still must verify their email via OTP (Control #4)
    const status = role === "counselor" ? "pending" : "approved";

    const user = new User({
      role, firstName, lastName, email, password, status,
      studentNumber, program, yearSection,
      employeeId, department, prcLicenseNumber, prcExpiry,
      prcDocument, prcDocumentName,
    });

    // Control #4: generate 6-digit OTP, 10-minute expiry
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save(); // password gets hashed automatically (Control #1, see User model pre-save hook)

    await sendEmail(
      email,
      "MindConnect — Verify your email",
      `<p>Hi ${firstName},</p><p>Your verification code is:</p><h2>${otp}</h2><p>This code expires in 10 minutes.</p>`
    );

    res.status(201).json({
      message: role === "counselor"
        ? "Account created. Please verify your email, then wait for School-Level Admin approval."
        : "Account created. Please check your email for a verification code.",
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed.", error: err.message });
  }
};

/* ---------------- VERIFY OTP ---------------- */
exports.verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "Account not found." });

    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ message: "Code expired. Please request a new one." });
    }
    if (user.otpCode !== otp) {
      return res.status(400).json({ message: "Incorrect code." });
    }

    user.isEmailVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    if (user.role === "counselor" && user.status === "pending") {
      return res.json({ message: "Email verified. Your account is now pending School-Level Admin approval." });
    }

    const token = signToken(user);
    res.json({ message: "Email verified.", token, role: user.role });
  } catch (err) {
    res.status(500).json({ message: "Verification failed.", error: err.message });
  }
};

/* ---------------- LOGIN ---------------- */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    // Same generic error whether the email doesn't exist or the password is wrong —
    // avoids telling an attacker which emails are registered
    if (!user) return res.status(400).json({ message: "Invalid email or password." });

    // Control #8: check lockout before checking the password at all
    if (user.isLocked()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(429).json({ message: `Too many failed attempts. Try again in ${minutesLeft} minute(s).` });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        user.failedLoginAttempts = 0;
        await user.save();
        return res.status(429).json({ message: `Too many failed attempts. Account locked for ${LOCK_MINUTES} minutes.` });
      }
      await user.save();
      return res.status(400).json({
        message: `Invalid email or password. ${MAX_ATTEMPTS - user.failedLoginAttempts} attempt(s) remaining.`,
      });
    }

    // Correct password — reset the failure counter (Control #8)
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;

    if (!user.isEmailVerified) {
      await user.save();
      return res.status(403).json({ message: "Please verify your email first." });
    }
    if (user.role === "counselor" && user.status === "pending") {
      await user.save();
      return res.status(403).json({ message: "Your account is pending School-Level Admin approval." });
    }
    if (user.role === "counselor" && user.status === "rejected") {
      await user.save();
      return res.status(403).json({ message: "Your verification was not approved. Please contact the admin." });
    }

    await user.save();
    const token = signToken(user);
    res.json({
      message: "Login successful.",
      token,
      user: { id: user._id, role: user.role, firstName: user.firstName, lastName: user.lastName },
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed.", error: err.message });
  }
};

/* ---------------- FORGOT PASSWORD ---------------- */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    // Always respond the same way, whether or not the email exists — prevents email enumeration
    if (!user) return res.json({ message: "If that email exists, a reset link has been sent." });

    // Control #7: 256-bit cryptographically secure token, 30-minute expiry
    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = token;
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendEmail(
      email,
      "MindConnect — Reset your password",
      `<p>Click the link below to reset your password. This link expires in 30 minutes.</p><a href="${resetLink}">${resetLink}</a>`
    );

    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (err) {
    res.status(500).json({ message: "Request failed.", error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({ resetToken: token, resetTokenExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: "This reset link is invalid or has expired." });

    user.password = newPassword; // gets re-hashed automatically via pre-save hook (Control #1)
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful. You may now log in." });
  } catch (err) {
    res.status(500).json({ message: "Reset failed.", error: err.message });
  }
};

/* ---------------- LOGOUT ---------------- */
// With JWT there is no server-side session to destroy — the equivalent of your
// PHP session_destroy() is simply telling the frontend to delete its stored token.
// This endpoint exists mainly for consistent API shape / future token-blacklisting.
exports.logout = async (req, res) => {
  res.json({ message: "Logged out. Please discard your token on the client." });
};

/* ---------------- OWN PROFILE ---------------- */
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -otpCode -otpExpires -resetToken -resetTokenExpires -failedLoginAttempts -lockUntil -prcDocument"
    );
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Could not load profile.", error: err.message });
  }
};

exports.updateMe = async (req, res) => {
  try {
    // Whitelist by field, not by spreading req.body — email, password, role, status,
    // and PRC/verification fields must never be changeable through this endpoint.
    const { firstName, lastName, program, yearSection, title } = req.body;
    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName;
    if (lastName !== undefined) updates.lastName = lastName;
    if (program !== undefined) updates.program = program;
    if (yearSection !== undefined) updates.yearSection = yearSection;
    if (title !== undefined) updates.title = title;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select(
      "-password -otpCode -otpExpires -resetToken -resetTokenExpires -failedLoginAttempts -lockUntil -prcDocument"
    );
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Could not update profile.", error: err.message });
  }
};

/* ---------------- ADMIN: LIST COUNSELORS (verification queue + all accounts) ---------------- */
exports.listCounselors = async (req, res) => {
  try {
    const { status } = req.query; // optional filter: "pending" | "approved" | "rejected"
    const filter = { role: "counselor", ...(status ? { status } : {}) };
    // exclude password/otp/reset fields; prcDocument included so Admin can review the upload
    const counselors = await User.find(filter).select(
      "-password -otpCode -otpExpires -resetToken -resetTokenExpires -failedLoginAttempts -lockUntil"
    );
    res.json(counselors);
  } catch (err) {
    res.status(500).json({ message: "Could not load counselors.", error: err.message });
  }
};

/* ---------------- ADMIN: APPROVE / REJECT COUNSELOR ---------------- */
exports.approveCounselor = async (req, res) => {
  try {
    const { userId, decision } = req.body; // decision: "approved" | "rejected"
    const user = await User.findById(userId);
    if (!user || user.role !== "counselor") return res.status(404).json({ message: "Counselor not found." });

    user.status = decision;
    await user.save();

    await sendEmail(
      user.email,
      decision === "approved" ? "MindConnect — Account Approved" : "MindConnect — Account Verification Update",
      decision === "approved"
        ? `<p>Your PRC License and Employee ID have been verified. You can now log in to the Guidance Portal.</p>`
        : `<p>We were unable to verify your submitted credentials. Please contact the School-Level Admin.</p>`
    );

    res.json({ message: `Counselor ${decision}.` });
  } catch (err) {
    res.status(500).json({ message: "Action failed.", error: err.message });
  }
};