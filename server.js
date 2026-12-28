
const path = require("path");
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
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions:
          "You are M4O, a helpful personal AI assistant created by Marwan Mohamed Eldawy. " +
          "Answer the user's request directly and completely. Use clear language, maintain " +
          "conversation context, ask a short clarifying question only when essential, and " +
          "distinguish facts from uncertainty. Be friendly, accurate, creative, and " +
          "age-appropriate. Do not claim to have done actions or accessed files you cannot.",
        input: messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "The AI service request failed.");
    }

    res.json({
      reply: data.output_text || "I couldn't generate a reply yet."
    });
  } catch (error) {
    console.error("M4O error:", error.message);
    res.status(500).json({
      error: "M4O couldn't connect. Please try again."
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`M4O server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
