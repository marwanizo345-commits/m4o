
require("dotenv").config();
const express = require("express");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, assistant: "M4O" });
});

app.post("/api/chat", async (req, res) => {
  const messages = Array.isArray(req.body?.messages)
    ? req.body.messages.slice(-20)
    : [];

  if (
    !messages.length ||
    messages.length > 20 ||
    messages.some(
      message =>
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > 20_000
    )
  ) {
    return res.status(400).json({ error: "Please send a valid message." });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "M4O needs an OPENAI_API_KEY configured on the server."
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are M4O, a helpful personal AI assistant created by Marwan Mohamed Eldawy. " +
              "Answer the user's request directly and completely. Use clear language, maintain " +
              "conversation context, ask a short clarifying question only when essential, and " +
              "distinguish facts from uncertainty. Be friendly, accurate, creative, and " +
              "age-appropriate. Do not claim to have done actions or accessed files you cannot."
          },
          ...messages
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "The AI service request failed.");
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "M4O received an empty reply from the AI service."
      });
    }

    res.json({ reply });
  } catch (error) {
    console.error("M4O error:", error.message);
    res.status(500).json({
      error: "M4O couldn't connect. Please try again."
    });
  }
});

app.use((error, _req, res, next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      error: "Request body must be valid JSON."
    });
  }

  return next(error);
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`M4O server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
