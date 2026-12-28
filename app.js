
const typing = addMessage(
  "M40 is thinking...",
  "assistant"
);

try {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ messages })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "AI connection error");
  }

  const answer = data.reply || "Please try again";

  typing.textContent = answer;

  messages.push({
    role: "assistant",
    content: answer
  });

} catch (error) {
  typing.textContent = "Oops! Something went wrong!";
}
