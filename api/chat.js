const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

function validMessages(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= 20 &&
    messages.every(
      message =>
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= 20_000
    )
  );
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const messages = Array.isArray(req.body?.messages)
    ? req.body.messages.slice(-20)
    : [];

  if (!validMessages(messages)) {
    return res.status(400).json({ error: "Please send a valid message." });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "M4O needs an OPENAI_API_KEY configured on the server."
    });
  }

  try {
    const response = await fetch(OPENAI_URL, {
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
              "Answer clearly and directly, maintain conversation context, and distinguish facts " +
              "from uncertainty."
          },
          ...messages
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "The AI service request failed."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "M4O received an empty reply from the AI service."
      });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("M4O error:", error);
    return res.status(500).json({
      error: "M4O couldn't connect. Please try again."
    });
  }
};
