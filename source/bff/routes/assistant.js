/**
 * RBJT Global • BFF AI Assistant Router v4.3
 * ---------------------------------------------------------
 * 支持：
 *  1) /assistant/stream → 多角色流式 AI 输出（产品 / 技术 / SEO / 物流）
 *  2) /assistant/devops → DevOps 指令助手（JSON 输出）
 *
 * 采用 OpenAI 官方 SDK v4.x responses API（最稳定）
 */

const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

// ------------------------------
// 读取 BFF 私有环境变量
// ------------------------------
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* =======================================================
   1) AI Streaming Endpoint （流式输出）
   ======================================================= */
router.post("/stream", async (req, res) => {
  try {
    const { message, agentId, locale } = req.body;

    // 角色定义（企业级）
    const ROLES = {
      "product-expert":
        "You are a senior expert in automotive connectors, terminals, waterproof housings and wiring harness manufacturing.",
      "tech-expert":
        "You are a cloud & hardware solution architect with deep knowledge in enterprise networking and embedded devices.",
      "seo-writer":
        "You are an SEO copywriter specialized in multi-language corporate websites.",
      "logistics-expert":
        "You are a global trade and cross-border logistics consultant familiar with customs, duties, shipping and compliance.",
      "devops-assistant":
        "You are a DevOps engineer. (Stream mode disabled for this agent.)",
    };

    const systemPrompt =
      ROLES[agentId] || "You are RBJT Global enterprise assistant.";

    // responses.stream → 不经过 Next.js → 100% 不报错
    const stream = await client.responses.stream({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: String(message || "") },
      ],
    });

    // 必须设置响应头为 text/plain
    res.setHeader("Content-Type", "text/plain; charset=utf-8");

    // 持续推送增量（delta）
    for await (const delta of stream) {
      if (delta.type === "response.output_text.delta") {
        res.write(delta.delta);
      }
    }

    res.end();
  } catch (err) {
    console.error("AI stream error:", err);
    res.status(500).json({ error: err.message || "AI streaming failed" });
  }
});

/* =======================================================
   2) DevOps Assistant（普通 JSON 输出）
   ======================================================= */
router.post("/devops", async (req, res) => {
  try {
    const { message } = req.body;

    const response = await client.responses.create({
      model: "gpt-4.1",
      input: [
        {
          role: "system",
          content:
            "You are RBJT Global's senior DevOps assistant. Provide accurate VPS fixes, Docker help, CI/CD instructions, shell scripts, production incident repair, and container debugging.",
        },
        { role: "user", content: String(message || "") },
      ],
    });

    const result =
      response.output_text ||
      response.output_text?.join("") ||
      "No response";

    res.json({ reply: result });
  } catch (err) {
    console.error("DevOps AI error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
