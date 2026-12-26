
const chatToggle = document.getElementById("chatToggle");
const chatBox = document.getElementById("chatBox");
const closeChat = document.getElementById("closeChat");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const messages = document.getElementById("messages");

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

chatToggle.addEventListener("click", () => {
  chatBox.hidden = !chatBox.hidden;
});

closeChat.addEventListener("click", () => {
  chatBox.hidden = true;
});

menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});

function addMessage(message, type) {
  const p = document.createElement("p");
  p.className = type + "-message";
  p.textContent = message;
  messages.appendChild(p);
  messages.scrollTop = messages.scrollHeight;
}

async function loadHistory() {
  try {
    const response = await fetch("/api/history");
    if (!response.ok) throw new Error("History unavailable");

    const data = await response.json();
    messages.innerHTML = "";

    if (data.messages.length === 0) {
      addMessage(
        "Hello! Welcome to BrightPath Academy. Ask me about our courses or admissions.",
        "bot"
      );
    } else {
      data.messages.forEach(item => {
        addMessage(
          item.message,
          item.role === "user" ? "user" : "bot"
        );
      });
    }
  } catch (error) {
    messages.innerHTML = "";
    addMessage("Welcome! Ask me about courses or admissions.", "bot");
  }
}

chatForm.addEventListener("submit", async event => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message) return;

  addMessage(message, "user");
  chatInput.value = "";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Chat failed");

    addMessage(data.reply, "bot");
  } catch (error) {
    addMessage("Sorry, the chat service is not available yet.", "bot");
  }
});

const enquiryForm = document.getElementById("enquiryForm");
const formMessage = document.getElementById("formMessage");

enquiryForm.addEventListener("submit", async event => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(enquiryForm));

  try {
    const response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.error || "Submission failed");

    formMessage.textContent = "Thank you! Your enquiry has been saved.";
    enquiryForm.reset();
  } catch (error) {
    formMessage.textContent = "Could not save your enquiry. Please try again.";
  }
});

loadHistory();
