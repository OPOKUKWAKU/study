const User = require("../models/User");

/**
 * Express middleware that ensures the authenticated user (set by `auth`
 * middleware, which must run first) has the "admin" role.
 *
 * Responds with 403 Forbidden if the user is not an admin, or 404 if the
 * user record can no longer be found.
 */
async function adminAuth(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    req.currentUser = user;
    next();
  } catch (err) {
    console.error("Admin auth error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

module.exports = adminAuth;
