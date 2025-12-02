// /srv/repo/bff/routes/assistant/devops.js

const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

router.post("/", async (req, res) => {
  try {
    const { message, locale } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "Server missing OPENAI_API_KEY",
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = `
[RBJT Global DevOps Assistant]
User language: ${locale}

Task:
${message}
`;

    const result = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    });

    const reply = result.choices[0]?.message?.content ?? "No response";
    return res.json({ reply });
  } catch (err) {
    console.error("DevOps API error:", err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
