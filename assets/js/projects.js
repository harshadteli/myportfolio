(() => {
  const grid = document.getElementById("projectsGrid");
  if (!grid) return;

  const fallbackProjects = [
    {
      title: "PackScan Bharat",
      description: "AI-powered Legal Metrology compliance and inspection system for verifying packaged-commodity declarations.",
      stack: ["JavaScript", "OCR", "AI"],
      category: "AI / ML",
      demo: "https://packscanai.vercel.app",
      github: "https://github.com/harshadteli/PackScan_Bharat"
    },
    {
      title: "NF Fire Safety Software",
      description: "A modern fire safety service website and software interface for NF-Fire operations.",
      stack: ["JavaScript", "HTML", "CSS"],
      category: "Web Development",
      demo: "https://nffsw11.vercel.app",
      github: "https://github.com/harshadteli/NF-Fire-Safety-Security-Services-1.1"
    },
    {
      title: "To-Do App",
      description: "A practical task management application focused on simple, clear everyday productivity.",
      stack: ["JavaScript", "HTML", "CSS"],
      category: "Software Development",
      github: "https://github.com/harshadteli/To-Do-App"
    }
  ];

  let projects = fallbackProjects;
  let current = "All";
  document.getElementById("projectSearch")?.addEventListener("input", () => render(current));

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value ?? "";
    return element.innerHTML;
  }

  function render(filter = "All") {
    current = filter;
    const query = (document.getElementById("projectSearch")?.value || "").trim().toLowerCase();
    const visible = projects.filter((p) => (filter === "All" || (p.category || "Other") === filter) &&
      `${p.title} ${p.description} ${(p.stack || []).join(" ")}`.toLowerCase().includes(query));
    if (!visible.length) {
      grid.innerHTML = '<div class="loading-card">No projects match. Try another search or category.</div>';
      return;
    }
    grid.innerHTML = visible.map((project) => {
      const title = escapeHtml(project.title);
      const image = project.image ? `<img src="${escapeHtml(project.image)}" alt="${title}" loading="lazy">` : `<div class="project-placeholder"><span>${title.charAt(0)}</span></div>`;
      const stack = (project.stack || []).map((item) => `<span>${escapeHtml(item)}</span>`).join("");
      return `<article class="project-card">
        <div class="project-image">${image}</div>
        <div class="project-body">
          <span class="project-category">${escapeHtml(project.category || "Other")}</span>
          <h3>${title}</h3>
          <p>${escapeHtml(project.description)}</p>
          <div class="project-stack">${stack}</div>
          <div class="project-links">
            ${project.demo ? `<a href="${escapeHtml(project.demo)}" target="_blank" rel="noopener">Live Demo ↗</a>` : ""}
            ${project.github ? `<a href="${escapeHtml(project.github)}" target="_blank" rel="noopener">GitHub</a>` : ""}
          </div>
        </div>
      </article>`;
    }).join("");
  }

  document.querySelectorAll(".project-filters button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".project-filters button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      render(button.dataset.filter);
    });
  });

  async function load() {
    const result = await PortfolioAPI.fetchProjects();
    if (result.ok && Array.isArray(result.projects) && result.projects.length) {
      projects = result.projects.map((project) => ({
        ...project,
        stack: Array.isArray(project.stack) ? project.stack : String(project.stack || "").split(",").map((item) => item.trim()).filter(Boolean)
      }));
    }
    render(current);
  }

  render();
  load();
})();
