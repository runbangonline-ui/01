/**
 * 从 X-User-Role / X-User-Id 中做简单 RBAC
 * 这里只做轻量校验，真正的签名验证在 Gateway 已经做过
 */
function requireRole(allowed = []) {
  return function (req, res, next) {
    const role = req.headers["x-user-role"];

    if (!role) {
      return res.status(401).json({ error: "Missing user role" });
    }

    if (allowed.length > 0 && !allowed.includes(role)) {
      return res.status(403).json({ error: "Permission denied" });
    }

    next();
  };
}

module.exports = requireRole;
