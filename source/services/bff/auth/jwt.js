const crypto = require("crypto");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";
const EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  const padded = normalized + (pad ? "=".repeat(4 - pad) : "");
  return Buffer.from(padded, "base64").toString("utf8");
}

function signRaw(payloadJson) {
  return crypto.createHmac("sha256", JWT_SECRET).update(payloadJson).digest("hex");
}

function signToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role || "customer",
    exp: Math.floor(Date.now() / 1000) + EXPIRES_IN_SECONDS,
  };
  const payloadJson = JSON.stringify(payload);
  const signature = signRaw(payloadJson);
  return `${base64UrlEncode(payloadJson)}.${signature}`;
}

function verifyToken(token) {
  const [encodedPayload, signature] = (token || "").split(".");
  if (!encodedPayload || !signature) throw new Error("Invalid token format");

  const payloadJson = base64UrlDecode(encodedPayload);
  const expected = signRaw(payloadJson);
  if (expected !== signature) throw new Error("Invalid token signature");

  const payload = JSON.parse(payloadJson);
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token expired");
  }
  return payload;
}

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
