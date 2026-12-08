const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: "Authentication required. Please log in." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret");
    req.user = { id: payload.id, role: payload.role ? payload.role.toLowerCase() : "user" };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret");
      req.user = { id: payload.id, role: payload.role ? payload.role.toLowerCase() : "user" };
    } catch {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const userRole = (req.user.role || "").toLowerCase();
    const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({ message: `Access denied. Requires one of: ${allowedRoles.join(", ")}` });
    }
    next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  authorizeRoles,
  requireAdmin: authorizeRoles("admin"),
};
