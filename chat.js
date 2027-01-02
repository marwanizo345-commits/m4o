

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Missing API key"
      });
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

const response = await fetch("/api/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    messages: messages
  })
});

  
    
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: messages,
          temperature: 0.7
        })
      }
    );


    const text = await response.text();

let data;

try {
    data = JSON.parse(text);
} catch (error) {
    console.error("Server response:", text);
    throw new Error("Server did not return valid JSON. Check the API endpoint.");
}
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "OpenAI API error"
      });
    }

    return res.status(200).json({
      reply: data.choices?.[0]?.message?.content || ""
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
}
