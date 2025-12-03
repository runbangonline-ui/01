const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

router.get("/orders", auth(["staff", "admin", "root"]), async (req, res) => {
  // 你后面接 order-service
  res.json({ items: [{ id: 1, customerName: "John", total: 88, status: "paid" }] });
});

router.get("/users", auth(["staff", "admin", "root"]), (req, res) => {
  res.json({ items: [{ id: 101, email: "customer@test.com", createdAt: "today" }] });
});

router.get("/support/tickets", auth(["staff", "admin", "root"]), (req, res) => {
  res.json({ items: [{ id: 999, subject: "请问发票怎么开？", status: "open" }] });
});

module.exports = router;
