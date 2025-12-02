const express = require("express");

module.exports = ({ axios, SERVICES, cartStore }) => {
  const router = express.Router();
  const base = SERVICES.order;

  router.post("/create", async (req, res) => {
    try {
      const { data } = await axios.post(`${base}/create`, req.body);
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  router.get("/detail/:id", async (req, res) => {
    try {
      const { data } = await axios.get(`${base}/detail/${req.params.id}`);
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

  // 一键打通：购物车 -> 订单 -> 支付发起（财务确认后发货）
  router.post("/checkout", async (req, res) => {
    const { userId, shippingAddress, sessionId, paymentMethod } = req.body || {};
    if (!userId) {
      return res.status(400).json({ status: "error", message: "userId required" });
    }

    const cart = await cartStore.getCart({ userId, sessionId });
    if (!cart.items || !cart.items.length) {
      return res.status(400).json({ status: "error", message: "cart is empty" });
    }

    try {
      // 1) 创建订单
      const orderPayload = {
        userId,
        shippingAddress,
        items: cart.items
      };
      const orderResp = await axios.post(`${base}/create`, orderPayload);

      // 2) 获取推荐支付方式（PayPal第一、支付宝第二，后续根据地域排序）
      const { data: methodsResp } = await axios.get(`${SERVICES.payment}/methods`, {
        headers: {
          "accept-language": req.headers["accept-language"],
          "x-forwarded-for": req.headers["x-forwarded-for"] || req.ip
        }
      });

      const preferredMethod = paymentMethod || (methodsResp.methods && methodsResp.methods[0]?.code) || "paypal";

      // 3) 发起支付（保留订单，等待用户支付与财务确认）
      const paymentPayload = {
        orderId: orderResp.data.orderId,
        amount: orderResp.data.totalAmount,
        method: preferredMethod
      };
      const payResp = await axios.post(`${SERVICES.payment}/initiate`, paymentPayload);

      // 4) 清空购物车（已生成订单）
      await cartStore.clear({ userId, sessionId });

      res.json({
        status: "ok",
        order: orderResp.data,
        payment: payResp.data,
        recommendedPayments: methodsResp,
        next: "请完成支付，财务确认后将自动安排发货"
      });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  // 财务确认后 -> 创建物流并更新订单状态
  router.post("/confirm-and-ship", async (req, res) => {
    const { orderId, paymentId, carrier, trackingNo } = req.body || {};
    if (!orderId) {
      return res.status(400).json({ status: "error", message: "orderId required" });
    }

    try {
      // 1) 财务确认
      const confirmResp = await axios.post(`${SERVICES.payment}/confirm`, { orderId, paymentId });

      // 2) 更新订单状态
      await axios.post(`${base}/status`, { orderId, status: "paid" });

      // 3) 创建物流
      const shipPayload = {
        orderId,
        carrier: carrier || "RBJT Logistics",
        trackingNo: trackingNo || `RBJT${Date.now()}`
      };
      const shipResp = await axios.post(`${SERVICES.shipping}/create`, shipPayload);

      // 4) 订单进入发货状态
      await axios.post(`${base}/status`, { orderId, status: "shipping" });

      res.json({ status: "ok", payment: confirmResp.data, shipping: shipResp.data });
    } catch (e) {
      res.status(500).json({ status: "error", message: e.message });
    }
  });

  return router;
};
