const express = require("express");
const router = express.Router();
const { authLimiter } = require("../middleware/rateLimiter");
const { requireAuth, requireRole } = require("../middleware/auth");
const { registerValidation, loginValidation, resetPasswordValidation } = require("../middleware/validators");
const ctrl = require("../controllers/authController");

router.post("/register", authLimiter, registerValidation, ctrl.register);
router.post("/verify-otp", authLimiter, ctrl.verifyOtp);
router.post("/login", authLimiter, loginValidation, ctrl.login);          // Control #8 applied here
router.post("/forgot-password", authLimiter, ctrl.forgotPassword);
router.post("/reset-password", authLimiter, resetPasswordValidation, ctrl.resetPassword);
router.post("/logout", requireAuth, ctrl.logout);

// Own profile — any authenticated role
router.get("/me", requireAuth, ctrl.getMe);
router.put("/me", requireAuth, ctrl.updateMe);

// School-Level Admin only
router.get("/counselors", requireAuth, requireRole("admin"), ctrl.listCounselors);
router.post("/approve-counselor", requireAuth, requireRole("admin"), ctrl.approveCounselor);

module.exports = router;