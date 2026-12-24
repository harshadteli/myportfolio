(() => {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = "Please complete all required fields correctly.";
      status.className = "form-status error";
      return;
    }

    const formData = new FormData(form);
    if (formData.get("website")) return;
    const payload = {
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      subject: formData.get("subject").trim(),
      message: formData.get("message").trim(),
      submittedAt: new Date().toISOString()
    };

    form.classList.add("loading");
    const submitButton = form.querySelector("button");
    submitButton.disabled = true;
    status.textContent = "Sending your message...";
    status.className = "form-status";

    const result = await PortfolioAPI.submitContact(payload);
    form.classList.remove("loading");
    submitButton.disabled = false;

    if (result.ok) {
      form.reset();
      status.textContent = "Message sent successfully.";
      status.className = "form-status success";
    } else {
      status.textContent = result.notConfigured
        ? "The contact form is ready, but the Google Apps Script URL has not been configured."
        : (result.message || "Your message could not be sent.");
      status.className = "form-status error";
    }
  });
})();
