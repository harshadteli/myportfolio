(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem("portfolio-theme");
  root.dataset.theme = saved || "light";

  const themeColor = document.querySelector('meta[name="theme-color"]');

  function updateThemeColor() {
    if (themeColor) themeColor.content = root.dataset.theme === "light" ? "#f4f7fc" : "#08111f";
  }

  function updateThemeControls() {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      button.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      const icon = button.querySelector(".theme-icon");
      if (icon) icon.textContent = nextTheme === "light" ? "☀" : "☾";
    });
  }

  updateThemeControls();
  updateThemeColor();
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("portfolio-theme", next);
      updateThemeControls();
      updateThemeColor();
    });
  });
})();

(() => {
  const root = document.documentElement, list = ["indigo", "rose", "amber", "emerald"];
  root.dataset.accent = localStorage.getItem("portfolio-accent") || "indigo";
  document.querySelector(".accent-toggle")?.addEventListener("click", () => {
    const next = list[(list.indexOf(root.dataset.accent) + 1) % list.length];
    root.dataset.accent = next; localStorage.setItem("portfolio-accent", next);
  });
  if (matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".skill-card,.project-card,.repo-card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - box.left}px`);
    card.style.setProperty("--y", `${e.clientY - box.top}px`);
  });
})();
