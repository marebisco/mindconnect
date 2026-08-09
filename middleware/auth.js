const jwt = require("jsonwebtoken");

// Control #5 (Secure Session Management, JWT version) + Control #3 (RBAC)
// Equivalent of your PHP requireLogin() — checks the token is valid before any route logic runs
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization; // expects: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authenticated. Please log in." });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, status }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired session. Please log in again." });
  }
}

// Equivalent of your PHP requireAdmin() — but generalized for any role
// Usage: requireRole("admin")  or  requireRole("counselor", "admin")
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to access this resource." });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
