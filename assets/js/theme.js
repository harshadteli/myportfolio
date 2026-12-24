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
