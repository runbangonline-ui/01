const express = require("express");

module.exports = ({ axios, SERVICES, cartStore }) => {
  const router = express.Router();

  const ensureSession = () =>
    Math.random().toString(36).slice(2) + Date.now().toString(36);

  // 获取购物车
  router.get("/", async (req, res) => {
    try {
      const userId = req.query.userId;
      const sessionId = req.query.sessionId || req.headers["x-session-id"];
      const cart = await cartStore.getCart({ userId, sessionId });
      res.json({ status: "ok", sessionId: cart.key, ...cart });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  // 添加购物车
  router.post("/add", async (req, res) => {
    const { userId, sessionId, productId, quantity } = req.body || {};
    if (!productId) {
      return res.status(400).json({ status: "error", message: "productId required" });
    }

    const cartKey = sessionId || req.headers["x-session-id"] || ensureSession();
    try {
      const { data } = await axios.get(`${SERVICES.product}/detail/${productId}`);
      if (data.status !== "ok") {
        return res.status(404).json({ status: "error", message: "product not found" });
      }

      const item = {
        productId,
        quantity: quantity || 1,
        price: data.product.price,
        title: data.product.title,
        thumbnail: data.product.thumbnail || null
      };

      const cart = await cartStore.addItem({ userId, sessionId: cartKey, item });
      res.json({ status: "ok", sessionId: cart.key, ...cart });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  // 合并游客购物车到用户
  router.post("/merge", async (req, res) => {
    const { sessionId, userId } = req.body || {};
    if (!sessionId || !userId) {
      return res
        .status(400)
        .json({ status: "error", message: "sessionId & userId required" });
    }
    try {
      const merged = await cartStore.merge({ sessionId, userId });
      res.json({ status: "ok", ...merged });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  // 清空购物车
  router.delete("/clear", async (req, res) => {
    const { sessionId, userId } = req.body || {};
    try {
      const result = await cartStore.clear({ userId, sessionId });
      res.json({ status: "ok", ...result });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  return router;
};
