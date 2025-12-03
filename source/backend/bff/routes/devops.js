const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { runDevops } = require("../devops/runner");

/**
 * POST /admin/devops/bluegreen
 * body: { action: "switch_blue" | "switch_green" | "promote_blue" | ... }
 *
 * 只允许 role = root 的用户调用
 */
router.post("/bluegreen", auth(["root"]), async (req, res) => {
  const { action } = req.body || {};

  if (!action) {
    return res.status(400).json({ error: "Missing action" });
  }

  try {
    const result = await runDevops(action, req.user);
    res.json({
      ok: true,
      action,
      duration: result.duration,
      output: result.stdout
    });
  } catch (e) {
    res.status(500).json({
      ok: false,
      action,
      error: e.message
    });
  }
});

module.exports = router;
