// /srv/repo/bff/routes/assistant/stream.js

const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

router.post("/", async (req, res) => {
  try {
    const { message, locale, agentId } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "Server missing OPENAI_API_KEY",
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      stream: true,
      messages: [
        {
          role: "system",
          content: `You are RBJT Global AI assistant. Role: ${agentId}. Locale: ${locale}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    for await (const chunk of completion) {
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) {
        res.write(text);
      }
    }

    res.end();
  } catch (err) {
    console.error("Stream API error:", err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
