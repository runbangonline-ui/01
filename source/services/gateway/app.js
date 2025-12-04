const express = require("express");
const jwtAuth = require("./middleware/jwtAuth");
const passport = require("passport");
const ssoRouter = require("./auth/sso");

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

const app = express();
app.use(express.json());
app.use(passport.initialize());
app.use("/auth/sso", ssoRouter);

// 示例：保护 /admin/* 和 /ops/* 路径
app.use("/admin", jwtAuth(true)); // 强制要求登录
app.use("/ops", jwtAuth(true));   // 内部运营接口必须带 JWT

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "gateway",
    time: new Date().toISOString()
  });
});

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ★★★ 修复关键问题：统一使用 9000 ★★★
const PORT = process.env.PORT || 9000;

app.listen(PORT, () => {
  console.log(`RBJT Gateway listening on port ${PORT}`);
});
