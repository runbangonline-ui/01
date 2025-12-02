const express = require("express");

module.exports = ({ axios, SERVICES }) => {
  const router = express.Router();
  const base = SERVICES.payment;

  // 支付方式列表（按地域排序）
  router.get("/methods", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/methods`, {
        headers: {
          "accept-language": req.headers["accept-language"],
          "x-forwarded-for": req.headers["x-forwarded-for"] || req.ip
        }
      });
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 对公支付提交
  router.post("/bank", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/bank`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 任意支付方式创建
  router.post("/initiate", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/initiate`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 用户提交支付凭证（待财务确认）
  router.post("/mark-paid", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/mark-paid`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // 财务确认到账
  router.post("/confirm", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/confirm`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  router.get("/health", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/health`);
      res.json(data);
    } catch {}
  });

  return router;
};
