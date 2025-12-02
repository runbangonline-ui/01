const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const { JWT_SECRET } = require("../../../config/auth");

// 模拟数据库（你后面改成 MySQL）
const USERS = [
  { id: 1, email: "customer@test.com", role: "customer", password: "123456" },
  { id: 2, email: "staff@test.com", role: "staff", password: "123456" },
  { id: 3, email: "admin@test.com", role: "admin", password: "123456" },
  { id: 99, email: "root@test.com", role: "root", password: "root123" }
];

router.post("/login", (req, res) => {
  const { email, pwd } = req.body;
  const user = USERS.find((u) => u.email === email && u.password === pwd);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET || JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    token
  });
});

module.exports = router;
