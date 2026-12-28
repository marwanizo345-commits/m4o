export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages } = req.body;

  try {
    // This is where you send your messages to the AI
    // ⚠️ REPLACE getYourAIResponse WITH YOUR REAL AI CALL!
    let aiReply = await getYourAIResponse(messages);

    // We make the JSON OURSELVES!
    res.status(200).json({ reply: aiReply });

  } catch (err) {
    console.log(err);
    res.status(200).json({ reply: "Oops! Something went wrong!" });
  }
}
