// Amanuel Solomon portfolio interactions
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const themeToggle = document.getElementById("theme-toggle");

function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
document.addEventListener("click", event => {
  if (window.innerWidth <= 680 && navLinks.classList.contains("open") &&
      !navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});
window.addEventListener("resize", () => { if (window.innerWidth > 680) closeMenu(); });

function updateThemeButton() {
  const dark = document.body.classList.contains("dark-theme");
  themeToggle.textContent = dark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  themeToggle.title = dark ? "Switch to light theme" : "Switch to dark theme";
}
try {
  if (localStorage.getItem("portfolio-theme") === "light") document.body.classList.remove("dark-theme");
} catch (_) { /* Keep the default dark theme if storage is unavailable. */ }
updateThemeButton();
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  try { localStorage.setItem("portfolio-theme", document.body.classList.contains("dark-theme") ? "dark" : "light"); } catch (_) {}
  updateThemeButton();
});

// Project status filters
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
filterButtons.forEach(button => button.addEventListener("click", () => {
  const filter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  projectCards.forEach(card => { card.hidden = !(filter === "all" || card.dataset.category === filter); });
}));

// Contact validation + Formspree delivery (requires replacing YOUR_FORM_ID).
const contactForm = document.getElementById("contact-form");
const feedback = document.getElementById("form-feedback");
const submitButton = contactForm.querySelector('button[type="submit"]');
function showFieldError(id, message) {
  document.getElementById(`${id}-error`).textContent = message;
  document.getElementById(id).setAttribute("aria-invalid", message ? "true" : "false");
}
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  feedback.classList.remove("error");
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const honeypot = document.getElementById("company").value.trim();
  if (honeypot) return;
  showFieldError("name", name.length >= 2 ? "" : "Please enter at least 2 characters.");
  showFieldError("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Please enter a valid email address.");
  showFieldError("message", message.length >= 10 ? "" : "Please write at least 10 characters.");
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    feedback.textContent = "Please correct the highlighted fields.";
    feedback.classList.add("error");
    return;
  }
  const endpoint = contactForm.getAttribute("action");
  if (!endpoint || endpoint.includes("YOUR_FORM_ID")) {
    feedback.textContent = "Your message is valid, but email delivery is not configured yet. Follow the Formspree setup guide.";
    feedback.classList.add("error");
    return;
  }
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("The form service did not accept the message.");
    contactForm.reset();
    feedback.textContent = "Thank you! Your message was sent successfully.";
  } catch (error) {
    feedback.textContent = "Sorry, the message could not be sent. Please try again later.";
    feedback.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send message <span aria-hidden="true">↗</span>';
  }
});
contactForm.addEventListener("input", () => {
  feedback.textContent = "";
  feedback.classList.remove("error");
});
document.getElementById("current-year").textContent = new Date().getFullYear();
