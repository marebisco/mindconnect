const rateLimit = require("express-rate-limit");

// Control #8: Login Rate Limiting (Brute Force Protection)
// Stricter limit on auth endpoints specifically (per current 2026 best practice: ~10 req / 15 min)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: "Too many attempts from this device. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// General limiter for the whole API (lighter, prevents overall abuse)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, generalLimiter };
