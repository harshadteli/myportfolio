(() => {
  const launcher = document.getElementById("chatbotLauncher");
  const dialog = document.getElementById("chatbotDialog");
  const closeButton = document.getElementById("chatbotClose");
  const form = document.getElementById("chatbotForm");
  const input = document.getElementById("chatbotInput");
  const messages = document.getElementById("chatbotMessages");
  const suggestions = document.getElementById("chatbotSuggestions");
  if (!launcher || !dialog || !closeButton || !form || !input || !messages || !suggestions) return;

  let chatHistory = [];
  let isSending = false;

  function addMessage(text, sender) {
    const turn = document.createElement("div");
    turn.className = `chatbot-turn chatbot-turn-${sender}`;
    if (sender === "assistant") {
      const avatar = document.createElement("span");
      avatar.className = "chatbot-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = "HT";
      turn.appendChild(avatar);
    }
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    turn.appendChild(paragraph);
    messages.appendChild(turn);
    messages.scrollTop = messages.scrollHeight;
    return paragraph;
  }

  async function sendMessage(text) {
    const question = text.trim();
    if (!question || isSending) return;
    isSending = true;
    suggestions.hidden = true;
    input.disabled = true;
    const sendButton = form.querySelector('button[type="submit"]');
    if (sendButton) sendButton.disabled = true;
    addMessage(question, "user");
    const reply = addMessage("Thinking...", "assistant");

    try {
      if (typeof PortfolioAPI === "undefined" || typeof PortfolioAPI.askGemini !== "function") {
        throw new Error("HarshTech AI is not connected to the portfolio backend.");
      }
      const result = await PortfolioAPI.askGemini(question, chatHistory);
      if (!result.ok || typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error(result.message || "HarshTech AI couldn't get a reply. Please try again.");
      }
      const answer = result.answer.trim();
      reply.textContent = answer;
      chatHistory.push({ role: "user", text: question }, { role: "model", text: answer });
      chatHistory = chatHistory.slice(-8);
    } catch (error) {
      console.error("HarshTech AI request failed:", error);
      reply.textContent = error instanceof Error ? error.message : "HarshTech AI couldn't get a reply. Please try again.";
    } finally {
      isSending = false;
      input.disabled = false;
      if (sendButton) sendButton.disabled = false;
      messages.scrollTop = messages.scrollHeight;
      input.focus();
    }
  }

  launcher.addEventListener("click", () => {
    if (dialog.open) return;
    dialog.showModal();
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  });
  dialog.addEventListener("close", () => {
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  closeButton.addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value;
    input.value = "";
    sendMessage(question);
    input.focus();
  });
  suggestions.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-chat-prompt]");
    if (!button) return;
    sendMessage(button.dataset.chatPrompt);
    input.focus();
  });
})();
