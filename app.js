

const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const clearChat = document.getElementById("clearChat");
const suggestions = document.getElementById("suggestions");
const voiceToggle = document.getElementById("voiceToggle");

const sidebar = document.getElementById("sidebar");
const openSidebar = document.getElementById("openSidebar");
const closeSidebar = document.getElementById("closeSidebar");
const welcome = document.getElementById("welcome");

let messages = [];
let isSending = false;
let voiceEnabled = localStorage.getItem("m4o-voice") !== "false";

const speech = "speechSynthesis" in window
  ? window.speechSynthesis
  : null;

function setInitialView() {
  chat.replaceChildren();

  if (welcome) {
    chat.appendChild(welcome);
    welcome.hidden = false;
  }
}

function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

function addMessage(text, role) {
  if (welcome) welcome.hidden = true;

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "M";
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
  speech.speak(utterance);
}

function updateVoice() {
  const span = voiceToggle?.querySelector("span");

  if (span) {
    span.textContent = voiceEnabled ? "on" : "off";
  }

  if (voiceToggle) {
    voiceToggle.style.opacity = voiceEnabled ? "1" : ".5";
  }
}

async function sendMessage(text) {
  const value = text.trim();

  if (!value || isSending) return;

  isSending = true;
  form.setAttribute("aria-busy", "true");

  addMessage(value, "user");

  messages.push({
    role: "user",
    content: value
  });

  input.value = "";

  if (suggestions) suggestions.hidden = true;

  const typing = addMessage("Thinking...", "assistant");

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

    const text = await response.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("The server returned an invalid response");
    }

    if (!response.ok) {
      throw new Error(data.error || "Connection failed");
    }

    if (!data.reply) {
      throw new Error("AI returned an empty reply");
    }

    typing.textContent = data.reply;

    messages.push({
      role: "assistant",
      content: data.reply
    });

    speak(data.reply);

  } catch (error) {
    typing.textContent = "Error: " + error.message;
    messages.pop();

  } finally {
    isSending = false;
    form.removeAttribute("aria-busy");
    scrollToBottom();
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

suggestions?.addEventListener("click", event => {
  const button = event.target.closest("[data-question]");

  if (button) {
    sendMessage(button.dataset.question);
  }
});

clearChat?.addEventListener("click", () => {
  messages = [];
  setInitialView();

  if (suggestions) suggestions.hidden = false;
  if (sidebar) sidebar.classList.remove("open");

  input.focus();
});

voiceToggle?.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;

  localStorage.setItem("m4o-voice", String(voiceEnabled));

  updateVoice();

  if (!voiceEnabled && speech) speech.cancel();
});

openSidebar?.addEventListener("click", () => {
  sidebar?.classList.add("open");
});

closeSidebar?.addEventListener("click", () => {
  sidebar?.classList.remove("open");
});

updateVoice();
