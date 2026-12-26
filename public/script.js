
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

function getReply(message) {
  const text = message.toLowerCase();

  if (text.includes("course")) {
    return "We offer Web Development, Artificial Intelligence and Data Analytics courses. Which one interests you?";
  }

  if (text.includes("fee") || text.includes("price")) {
    return "Course fees depend on the selected program. Please submit an enquiry and our team can share details.";
  }

  if (text.includes("admission") || text.includes("join")) {
    return "You can submit your details through our enquiry form. Our team will contact you.";
  }

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! Welcome to BrightPath Academy. How can I help you today?";
  }

  if (text.includes("time") || text.includes("duration")) {
    return "Course duration varies by program. Please tell us which course you are interested in.";
  }

  return "Thanks for contacting BrightPath Academy! Ask me about courses, fees or admissions.";
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message) return;

  addMessage(message, "user");
  chatInput.value = "";

  // Temporary local reply. We will connect Cloudflare Worker next.
  const reply = getReply(message);

  setTimeout(() => {
    addMessage(reply, "bot");
  }, 400);
});

const enquiryForm = document.getElementById("enquiryForm");
const formMessage = document.getElementById("formMessage");

enquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(enquiryForm));

  // Temporary confirmation. Cloudflare D1 connection comes next.
  console.log("Enquiry received:", data);

  formMessage.textContent = "Thank you! Your enquiry has been received.";
  enquiryForm.reset();
});
