


  const span = voiceTogconst chat = document.getElementById("chat");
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

const speech = "speechSynthesis" in window ? window.speechSynthesis : null;

function setInitialView() {
  if (welcome) {
    chat.replaceChildren(welcome);
    welcome.hidden = false;
  } else {
    chat.replaceChildren();
    addMessage("Hello! I'm M4O. What can I help you with today?", "assistant");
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
  utterance.rate = 1;
  speech.speak(utterance);
}

function updateVoice() {
gle.querySelector("span");

  if (span) span.textContent = voiceEnabled ? "on" : "off";

  voiceToggle.style.opacity = voiceEnabled ? "1" : ".5";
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
  suggestions.hidden = true;

  const typing = addMessage("Thinking...", "assistant");
  typing.classList.add("typing");
  typing.textContent = "";
  typing.innerHTML = '<span></span><span></span><span></span>';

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
      throw new Error(data.error || "Connection failed");
    }

    const answer = data.reply || "I couldn't generate a reply.";

    typing.classList.remove("typing");
    typing.textContent = answer;

    messages.push({
      role: "assistant",
      content: answer
    });

    speak(answer);

  } catch (error) {
    typing.classList.remove("typing");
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

suggestions.addEventListener("click", event => {
  const button = event.target.closest("[data-question]");

  if (button) sendMessage(button.dataset.question);
});

clearChat.addEventListener("click", () => {
  messages = [];
  setInitialView();

  suggestions.hidden = false;

  if (sidebar) sidebar.classList.remove("open");

  input.focus();
});

voiceToggle.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;

  localStorage.setItem("m4o-voice", String(voiceEnabled));

  updateVoice();

  if (!voiceEnabled && speech) speech.cancel();
});

if (openSidebar) {
  openSidebar.addEventListener("click", () => {
    sidebar.classList.add("open");
  });
}

if (closeSidebar) {
  closeSidebar.addEventListener("click", () => {
    sidebar.classList.remove("open");
  });
}

updateVoice();
