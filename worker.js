
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json();
        const messages = body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
          return Response.json(
            { error: "Invalid messages" },
            { status: 400 }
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
              model: "gpt-4o-mini",
              messages: messages.slice(-20)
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

        return Response.json({
          reply: data.choices[0].message.content
        });

      } catch (error) {
        return Response.json(
          { error: error.message },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};

