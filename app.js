export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages } = req.body;

  try {
    // 👇 THIS IS WHERE YOU CALL YOUR AI
    let rawAiOutput = await getYourAI(messages);

    // ✅ CLEAN THE RESPONSE 100%
    let cleanJson;
    const start = rawAiOutput.indexOf('{');
    const end = rawAiOutput.lastIndexOf('}') + 1;

    if (start !== -1 && end !== -1) {
      cleanJson = rawAiOutput.slice(start, end);
    } else {
      // If NO JSON was found at all, manually make our own JSON
      cleanJson = `{"reply":"${rawAiOutput.replace(/"/g, "'")}"}`;
    }

    // Now safely parse it
    const parsed = JSON.parse(cleanJson);

    // Send proper JSON to frontend
    res.status(200).json({ reply: parsed.reply });

  } catch (err) {
    console.log(err);
    res.status(200).json({ reply: "Sorry, something went wrong!" });
  }
}

