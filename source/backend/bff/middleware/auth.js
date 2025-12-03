const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../../config/auth");

function auth(requiredRoles = []) {
  return function (req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return res.status(401).json({ error: "Missing token" });

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET);
      req.user = decoded;

      if (requiredRoles.length > 0 && !requiredRoles.includes(decoded.role)) {
        return res.status(403).json({ error: "Permission denied" });
      }

      next();
    } catch (e) {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
}

module.exports = auth;
