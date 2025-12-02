const jwt = require("jsonwebtoken");

/**
 * Gateway 级 JWT 鉴权中间件
 * - 校验 token
 * - 将 user 信息挂到 req.user
 * - 写回下游 Header：X-User-Id / X-User-Email / X-User-Role
 */
function jwtAuth(required = false) {
  return function (req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      if (required) {
        return res.status(401).json({ error: "Missing token" });
      }
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      // 给下游服务传递用户信息
      req.headers["x-user-id"] = String(decoded.id);
      req.headers["x-user-email"] = decoded.email;
      req.headers["x-user-role"] = decoded.role;

      next();
    } catch (e) {
      if (required) {
        return res.status(401).json({ error: "Invalid token" });
      }
      next();
    }
  };
}

module.exports = jwtAuth;
