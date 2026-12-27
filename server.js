
const express = require("express");
const OpenAI = require("openai");

const app = express();

app.use(express.json({ limit: "1mb" }));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

app.post("/api/chat", async (req, res) => {
  try {
    const messages = Array.isArray(req.body.messages)
      ? req.body.messages.slice(-20)
      : [];

    if (!messages.length) {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    const response = await client.responses.create({
      model: MODEL,
      instructions:
        "You are M4O, a helpful AI assistant created by Marwan Mohamed Eldawy. Be friendly, accurate, and age-appropriate.",
      input: messages,
      tools: [{ type: "web_search" }]
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "M4O could not connect. Check the server configuration."
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("M4O server is running!");
});
