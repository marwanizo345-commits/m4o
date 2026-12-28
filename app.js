

const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const clearChat = document.getElementById("clearChat");
const suggestions = document.getElementById("suggestions");
const voiceToggle = document.getElementById("voiceToggle");

const speech = "speechSynthesis" in window
  ? window.speechSynthesis
  : null;

let voiceEnabled =
  localStorage.getItem("m4o-voice-enabled") !== "false";

let messages = [];
let isSending = false;

function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

function addMessage(text, role) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "M4O";
    row.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  row.appendChild(bubble);
  chat.appendChild(row);

  scrollToBottom();

  return bubble;
}

function speak(text) {
  if (!speech || !voiceEnabled) return;

  speech.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.pitch = 0.9;

  speech.speak(utterance);
}

function updateVoiceToggle() {
  voiceToggle.setAttribute(
    "aria-pressed",
    String(voiceEnabled)
  );

  voiceToggle.querySelector("span").textContent =
    voiceEnabled ? "on" : "off";
}

async function sendMessage(text) {
  const value = text.trim();

  if (!value || isSending) return;

  isSending = true;

  addMessage(value, "user");
  input.value = "";

  suggestions.hidden = true;

  messages.push({
    role: "user",
    content: value
  });

  const typing = addMessage(
    "M4O is thinking...",
    "assistant"
  );

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messages.slice(-20)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    const answer = data.reply || "Please try again.";

    typing.textContent = answer;

    messages.push({
      role: "assistant",
      content: answer
    });

    speak(answer);

  } catch (error) {
    typing.textContent = "Sorry! " + error.message;
    messages.pop();

  } finally {
    isSending = false;
    scrollToBottom();
    input.focus();
  }
}

form.addEventListener("submit", function(event) {
  event.preventDefault();
  sendMessage(input.value);
});

suggestions.addEventListener("click", function(event) {
  const button = event.target.closest("[data-question]");

  if (button) {
    sendMessage(button.dataset.question);
  }
});

clearChat.addEventListener("click", function() {
  messages = [];
  chat.replaceChildren();
  suggestions.hidden = false;

  addMessage(
    "Hello! I'm M4O. What would you like to talk about?",
    "assistant"
  );
});

voiceToggle.addEventListener("click", function() {
  voiceEnabled = !voiceEnabled;

  localStorage.setItem(
    "m4o-voice-enabled",
    String(voiceEnabled)
  );

  updateVoiceToggle();

  if (!voiceEnabled && speech) {
    speech.cancel();
  }
});

updateVoiceToggle();

addMessage(
  "Hello! I'm M4O. How can I help you today?",
  "assistant"
);
