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
