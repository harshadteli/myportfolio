(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".reveal").forAll?.(() => {});
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

  const shell = document.getElementById("portraitShell");
  if (shell && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    shell.parentElement.addEventListener("mousemove", (event) => {
      const rect = shell.parentElement.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      shell.style.transform = `rotateY(${x * 9}deg) rotateX(${y * -9}deg)`;
    });
    shell.parentElement.addEventListener("mouseleave", () => { shell.style.transform = ""; });
  }
})();
