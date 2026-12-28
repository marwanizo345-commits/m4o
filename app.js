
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
  if (chat) {
    chat.scrollTop = chat.scrollHeight;
  }
}

function updateVoiceToggle() {
  if (!voiceToggle) return;

  voiceToggle.setAttribute("aria-pressed", String(voiceEnabled));

  const label = voiceToggle.querySelector("span");

  if (label) {
    label.textContent = `Voice ${voiceEnabled ? "on" : "off"}`;
  }
}

function speak(text) {
  if (!speech || !voiceEnabled) return;

  speech.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.pitch = 0.9;

  speech.speak(utterance);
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

async function sendMessage(text) {
  const value = text.trim();

  if (!value || isSending) return;

  isSending = true;

  addMessage(value, "user");

  input.value = "";

  if (suggestions) {
    suggestions.hidden = true;
  }

  messages.push({
    role: "user",
    content: value
  });

  const typing = addMessage(
    "M4O is thinking...",
    "assistant"
  );
let data;
try {
  const rawText = await response.text();
  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}') + 1;
  const cleanText = rawText.slice(start, end);
  data = JSON.parse(cleanText);
} catch (err) {
  console.error(err);
  data = { reply: "Oops! Try again!" };
}

  
  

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
  }
}

if (form) {
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    sendMessage(input.value);
  });
}

if (suggestions) {
  suggestions.addEventListener("click", function(event) {
    const button = event.target.closest("[data-question]");

    if (button) {
      sendMessage(button.dataset.question);
    }
  });
}

if (clearChat) {
  clearChat.addEventListener("click", function() {
    messages = [];

    chat.replaceChildren();

    if (suggestions) {
      suggestions.hidden = false;
    }

    addMessage(
      "Chat cleared. What would you like to ask?",
      "assistant"
    );
  });
}

if (voiceToggle) {
  updateVoiceToggle();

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
}

