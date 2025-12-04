const express = require("express");

module.exports = ({ axios, SERVICES }) => {
  const router = express.Router();
  const base = SERVICES.product;

  // 获取产品列表
  router.get("/list", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/list`);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 健康检测
  router.get("/health", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/health`);
      res.json(data);
    } catch {}
  });

  return router;
};
