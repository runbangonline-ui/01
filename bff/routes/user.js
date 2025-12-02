const express = require("express");

module.exports = ({ axios, SERVICES }) => {
  const router = express.Router();
  const base = SERVICES.user;

  // 登录
  router.post("/login", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/login`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 注册
  router.post("/register", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/register`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 健康检查
  router.get("/health", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/health`);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  return router;
};
