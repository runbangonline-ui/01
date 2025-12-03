const express = require("express");

module.exports = ({ axios, SERVICES }) => {
  const router = express.Router();
  const base = SERVICES.shipping;

  router.get("/track/:id", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/track/${req.params.id}`);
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
