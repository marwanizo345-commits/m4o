
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("Missing API key");
    }

    const messages = Array.isArray(req.body?.messages)
      ? req.body.messages.slice(-20)
      : [];

    if (
      messages.length === 0 ||
      messages.some(
        m =>
          !["user", "assistant"].includes(m.role) ||
          typeof m.content !== "string"
      )
    ) {
      return res.status(400).json({
        error: "Invalid messages"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
          instructions:
            "You are M4O, a helpful personal AI assistant. Be friendly, intelligent, accurate and age-appropriate.",
          input: messages
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "AI request failed"
      );
    }

    return res.status(200).json({
      reply: data.output_text || "I couldn't generate a reply."
    });

  } catch (error) {
    console.error("M4O error:", error.message);

    return res.status(500).json({
      error: "M4O couldn't connect. Please try again."
    });
  }
}

