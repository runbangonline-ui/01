const express = require("express");

module.exports = ({ axios }) => {
  const router = express.Router();

  router.post("/help", async (req, res) => {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "question required" });
    }

    try {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return res.json({
          status: "error",
          message: "API Key not configured"
        });
      }

      const result = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are RBJT Global support assistant." },
            { role: "user", content: question }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          }
        }
      );

      res.json(result.data);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  return router;
};
