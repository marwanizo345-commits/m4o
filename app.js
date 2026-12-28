const chat = document.getElementById("chat");
const chat = document.getElementById("chat");
const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const clearChat = document.getElementById("clearChat");
const suggestions = document.getElementById("suggestions");
const voiceToggle = document.getElementById("voiceToggle");

const speech = "speechSynthesis" in window
  ? window.speechSynthesis : null;

let voiceEnabled =
  localStorage.getItem("m4o-voice-enabled") !== "false";

let messages = [];

function updateVoiceToggle() {
  if (!voiceToggle) return;
  voiceToggle.setAttribute("aria-pressed", String(voiceEnabled));
  voiceToggle.querySelector("span").textContent =
    `Voice ${voiceEnabled ? "on" : "off"}`;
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
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

async function sendMessage(text) {
  const value = text.trim();
  if (!value) return;

  addMessage(value, "user");
  input.value = "";
  suggestions.hidden = true;

  messages.push({ role: "user", content: value });

  const typing = addMessage("M4O is thinking...", "assistant");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    const answer = data.reply || "Please try again.";
    typing.textContent = answer;

    messages.push({ role: "assistant", content: answer });
    speak(answer);

  } catch (error) {
    typing.textContent = "Sorry! " + error.message;
    messages.pop();
  }

  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

suggestions.addEventListener("click", event => {
  const button = event.target.closest("[data-question]");
  if (button) sendMessage(button.dataset.question);
});

clearChat.addEventListener("click", () => {
  messages = [];
  chat.replaceChildren();
  suggestions.hidden = false;
  addMessage("Chat cleared. What would you like to ask?", "assistant");
});

if (voiceToggle) {
  updateVoiceToggle();

  voiceToggle.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem(
      "m4o-voice-enabled",
      String(voiceEnabled)
    );
    updateVoiceToggle();

    if (!voiceEnabled && speech) speech.cancel();
  });
}

const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const clearChat = document.getElementById("clearChat");
const suggestions = document.getElementById("suggestions");
const voiceToggle = document.getElementById("voiceToggle");

const speech = "speechSynthesis" in window
  ? window.speechSynthesis : null;

let voiceEnabled =
  localStorage.getItem("m4o-voice-enabled") !== "false";

let messages = [];

function updateVoiceToggle() {
  if (!voiceToggle) return;
  voiceToggle.setAttribute("aria-pressed", String(voiceEnabled));
  voiceToggle.querySelector("span").textContent =
    `Voice ${voiceEnabled ? "on" : "off"}`;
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
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

async function sendMessage(text) {
  const value = text.trim();
  if (!value) return;

  addMessage(value, "user");
  input.value = "";
  suggestions.hidden = true;

  messages.push({ role: "user", content: value });

  const typing = addMessage("M4O is thinking...", "assistant");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    const answer = data.reply || "Please try again.";
    typing.textContent = answer;

    messages.push({ role: "assistant", content: answer });
    speak(answer);

  } catch (error) {
    typing.textContent = "Sorry! " + error.message;
    messages.pop();
  }

  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

suggestions.addEventListener("click", event => {
  const button = event.target.closest("[data-question]");
  if (button) sendMessage(button.dataset.question);
});

clearChat.addEventListener("click", () => {
  messages = [];
  chat.replaceChildren();
  suggestions.hidden = false;
  addMessage("Chat cleared. What would you like to ask?", "assistant");
});

if (voiceToggle) {
  updateVoiceToggle();

  voiceToggle.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem(
      "m4o-voice-enabled",
      String(voiceEnabled)
    );
    updateVoiceToggle();

    if (!voiceEnabled && speech) speech.cancel();
  });
}

const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const clearChat = document.getElementById("clearChat");
const suggestions = document.getElementById("suggestions");
const voiceToggle = document.getElementById("voiceToggle");
const speech = "speechSynthesis" in window ? window.speechSynthesis : null;
let voiceEnabled = localStorage.getItem("m4o-voice-enabled") !== "false";

function updateVoiceToggle() {
  voiceToggle.setAttribute("aria-pressed", String(voiceEnabled));
  voiceToggle.setAttribute("aria-label", `Turn voice ${voiceEnabled ? "off" : "on"}`);
  voiceToggle.querySelector("span").textContent = `Voice ${voiceEnabled ? "on" : "off"}`;
}

function speak(text) {
  if (!speech || !voiceEnabled) return;

  speech.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speech.getVoices();
  const englishVoices = voices.filter(voice => voice.lang.toLowerCase().startsWith("en"));
  const maleName = /\b(male|man|david|mark|guy|james|daniel|alex|tom|george|fred|rishi)\b/i;
  utterance.voice = englishVoices.find(voice => maleName.test(voice.name)) || englishVoices[0] || null;
  utterance.pitch = 0.85;
  utterance.rate = 0.96;
  speech.speak(utterance);
}

if (!speech) {
  voiceToggle.disabled = true;
  voiceToggle.title = "Voice playback is not supported in this browser.";
} else {
  updateVoiceToggle();
  voiceToggle.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem("m4o-voice-enabled", String(voiceEnabled));
    updateVoiceToggle();
    if (!voiceEnabled) speech.cancel();
  });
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
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

function normalize(text) {
  return text.toLowerCase().replace(/[^\w\s+×x*/().-]/g, "").trim();
}

function isCreatorQuestion(text) {
  return /(who (created|made|built|is the creator of)|your creator|creator.*(you|m4o)|who are (you|m4o) created by)/i.test(text);
}

function calculateExpression(text) {
  const match = text.match(/(?:solve|calculate|what is|compute)?\s*([+\-]?\s*\d+(?:\.\d+)?(?:\s*[+\-×x*/]\s*\d+(?:\.\d+)*)+)/i);
  if (!match) return null;

  let expression = match[1].replace(/×|x/g, "*").replace(/\s+/g, "");
  if (!/^[+\-]?[\d.+\-*/()]+$/.test(expression)) return null;

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    if (typeof result === "number" && Number.isFinite(result)) {
      return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(10)));
    }
  } catch (_) {
    return null;
  }
  return null;
}

function getAnswer(rawText) {
  const text = rawText.trim();
  const lower = normalize(text);

  if (isCreatorQuestion(text) || /\bcreator\b/.test(lower)) {
    return "My creator is Marwan Mohamed Eldawy.";
  }
  if (/\b(hello|hi|hey|good morning|good evening)\b/.test(lower)) {
    return "Hello! I'm M4O. What would you like to learn or discuss?";
  }
  if (/(how are you|how do you feel)/.test(lower)) {
    return "I'm ready and happy to help. What would you like to know?";
  }
  if (/name/.test(lower) && /(your|you|called)/.test(lower)) {
    return "My name is M4O.";
  }

  const calculation = calculateExpression(text);
  if (calculation !== null) return `The answer is ${calculation}.`;

  if (/(photosynthesis|plants make food)/.test(lower)) {
    return "Photosynthesis is the process plants use to convert sunlight, water, and carbon dioxide into glucose and oxygen. It mainly happens in chloroplasts.";
  }
  if (/gravity/.test(lower)) {
    return "Gravity is the attraction between objects that have mass. On Earth, it gives objects weight and keeps us and the atmosphere near the surface.";
  }
  if (/(atom|atoms)/.test(lower)) {
    return "An atom is the basic unit of an element. It contains a nucleus of protons and neutrons, with electrons surrounding it.";
  }
  if (/(water|h2o)/.test(lower)) {
    return "Water is H2O: two hydrogen atoms bonded to one oxygen atom. It is essential for life and exists as solid ice, liquid water, and gas vapor.";
  }
  if (/speed/.test(lower) && /=(\s*)/.test(lower) === false) {
    return "Average speed is distance divided by time: speed = distance ÷ time.";
  }
  if (/pythagorean|right triangle/.test(lower)) {
    return "The Pythagorean theorem says a² + b² = c² for a right triangle, where c is the hypotenuse.";
  }
  if (/percentage|percent/.test(lower)) {
    return "To find a percentage of a number, divide the percentage by 100 and multiply by the number. For example, 20% of 50 is 0.20 × 50 = 10.";
  }
  if (/fraction/.test(lower)) {
    return "A fraction has a numerator on top and a denominator on the bottom. For example, 3/4 means three of four equal parts.";
  }
  if (/(healthy|health|exercise|diet)/.test(lower)) {
    return "A healthy routine includes balanced meals, regular movement, enough sleep, hydration, and time to relax. Small consistent habits are more sustainable than extremes.";
  }
  if (/(sleep|tired)/.test(lower)) {
    return "Most adults need about 7–9 hours of sleep each night. A consistent schedule, dim lights, and a calm routine can improve sleep.";
  }
  if (/(water.*drink|drink.*water|hydrated|hydration)/.test(lower)) {
    return "Drink water regularly throughout the day. Needs vary with body size, climate, and activity, but thirst and dark urine can be useful signals.";
  }
  if (/(stress|anxiety|calm)/.test(lower)) {
    return "Slow breathing, a short walk, taking a break, and talking to someone you trust can help with stress. Persistent distress may benefit from professional support.";
  }
  if (/(time|clock)/.test(lower) && /\b(24|12|am|pm)\b/.test(lower)) {
    return "Time uses 12-hour or 24-hour formats. For example, 2 PM is 14:00 in 24-hour time.";
  }
  if (/earth|planet/.test(lower)) {
    return "Earth is the third planet from the Sun. It has liquid surface water, a protective atmosphere, and a biosphere that supports life.";
  }
  if (/sun/.test(lower)) {
    return "The Sun is a star made mostly of hydrogen and helium. It provides nearly all of Earth's usable energy through light and heat.";
  }

  return "I can help with basic math, everyday health and life topics, and simple science concepts. Try asking for a calculation, a definition, or an explanation.";
}

async function sendMessage(text) {
  const value = text.trim();
  if (!value) return;

  addMessage(value, "user");
  input.value = "";
  suggestions.hidden = true;

  const typing = addMessage("", "assistant");
  typing.classList.add("typing");
  await new Promise(resolve => setTimeout(resolve, 320));
  typing.classList.remove("typing");
  const answer = getAnswer(value);
  typing.textContent = answer;
  speak(answer);
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

suggestions.addEventListener("click", event => {
  const button = event.target.closest("[data-question]");
  if (button) sendMessage(button.dataset.question);
});

clearChat.addEventListener("click", () => {
  chat.replaceChildren();
  suggestions.hidden = false;
  addMessage("Chat cleared. What would you like to ask?", "assistant");
  input.focus();
});
const sendButton = document.getElementById("sendButton");
sendButton.addEventListener("click", () => {
  sendMessage(input.value);
});
