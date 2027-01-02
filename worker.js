
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: "Request body must be valid JSON." },
          { status: 400 }
        );
      }

      try {
        const messages = body.messages;

        if (
          !Array.isArray(messages) ||
          messages.length === 0 ||
          messages.length > 20 ||
          messages.some(
            message =>
              !["user", "assistant"].includes(message.role) ||
              typeof message.content !== "string" ||
              !message.content.trim() ||
              message.content.length > 20_000
          )
        ) {
          return Response.json(
            { error: "Please send a valid message." },
            { status: 400 }
          );
        }

        if (!env.OPENAI_API_KEY) {
          return Response.json(
            { error: "M4O needs an OPENAI_API_KEY configured on the server." },
            { status: 503 }
          );
        }

        const response = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
              model: env.OPENAI_MODEL || "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content:
                    "You are M4O, a helpful personal AI assistant created by Marwan Mohamed Eldawy. " +
                    "Answer clearly and directly, maintain conversation context, and distinguish facts " +
                    "from uncertainty."
                },
                ...messages.slice(-20)
              ]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json(
            { error: data.error?.message || "OpenAI error" },
            { status: response.status }
          );
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
          return Response.json(
            { error: "M4O received an empty reply from the AI service." },
            { status: 502 }
          );
        }

        return Response.json({ reply });

      } catch (error) {
        return Response.json(
          { error: error instanceof Error ? error.message : "M4O couldn't connect." },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};

