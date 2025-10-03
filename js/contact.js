// js/contact.js
const form = document.getElementById("contactForm");
const yearSpan = document.getElementById("year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

const els = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    message: document.getElementById("message"),
        nameError: document.getElementById("nameError"),
    emailError: document.getElementById("emailError"),
    messageError: document.getElementById("messageError"),
    feedback: document.getElementById("formFeedback"),
};

form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();

    const name = els.name.value.trim();
    const email = els.email.value.trim();
    const message = els.message.value.trim();

    let valid = true;

    if (!name) {
        showError(els.nameError, "Le nom est requis.");
        valid = false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError(els.emailError, "Adresse email invalide.");
        valid = false;
    }

    if (!message) {
        showError(els.messageError, "Le message est requis.");
        valid = false;
    }

    if (!valid) return;

    els.feedback.textContent = "Merci ! Votre message a été envoyé.";
    form.reset();
});

function clearErrors(){
    [els.nameError, els.emailError, els.messageError].forEach(p => p.setAttribute("hidden",""));
    els.feedback.textContent = "";
}
function showError(node, text){
    node.textContent = text;
    node.removeAttribute("hidden");
}
