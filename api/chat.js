module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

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
    return res.status(400).json({
      error: "Please send a valid message."
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "M4O is not configured yet. Add OPENAI_API_KEY in the deployment settings."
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
      console.error("OpenAI API error:", data.error?.message || response.status);
      return res.status(response.status >= 500 ? 502 : 429).json({
        error:
          response.status === 401
            ? "M4O's API key is invalid. Update OPENAI_API_KEY in the deployment settings."
            : "M4O couldn't reach the AI service. Please try again."
      });
    }

    const reply =
      typeof data.output_text === "string" && data.output_text.trim()
        ? data.output_text.trim()
        : "I couldn't generate a reply yet.";

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("M4O chat error:", error.message);
    return res.status(502).json({
      error: "M4O couldn't connect. Please try again."
    });
  }
}
