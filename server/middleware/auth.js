const jwt = require("jsonwebtoken");

/**
 * Express middleware that verifies a JWT from the Authorization header.
 * On success, attaches `req.userId` for downstream route handlers.
 * On failure, responds with 401 Unauthorized.
 */
function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = auth;
