const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";

// 生成 JWT
function signToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role || "customer",
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// 验证 JWT
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

// 密码加密
function hashPassword(pwd) {
  return crypto.createHash("sha256").update(pwd).digest("hex");
}

function verifyPassword(pwd, hash) {
  return hashPassword(pwd) === hash;
}

module.exports = {
  signToken,
  verifyToken,
  hashPassword,
  verifyPassword,
  JWT_SECRET,
};
