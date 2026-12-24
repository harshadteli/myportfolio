(() => {
  const repoGrid = document.getElementById("repoGrid");
  if (!repoGrid) return;

  function showUnavailable(message) {
    const card = document.createElement("div");
    card.className = "loading-card";
    card.textContent = message || "GitHub activity is temporarily unavailable.";
    const link = document.createElement("a");
    link.href = "https://github.com/harshadteli";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = " Visit GitHub ↗";
    card.appendChild(link);
    repoGrid.replaceChildren(card);
  }

  function renderRepositories(repositories) {
    const fragment = document.createDocumentFragment();
    repositories.forEach((repo) => {
      const article = document.createElement("article");
      article.className = "repo-card";

      const heading = document.createElement("h3");
      heading.textContent = repo.name;
      article.appendChild(heading);

      const description = document.createElement("p");
      description.textContent = repo.description || "A public software project by Harshad Teli.";
      article.appendChild(description);

      const meta = document.createElement("div");
      meta.className = "repo-meta";
      const language = document.createElement("span");
      language.textContent = repo.language || "Code";
      meta.appendChild(language);

      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View ↗";
      meta.appendChild(link);

      article.appendChild(meta);
      fragment.appendChild(article);
    });
    repoGrid.replaceChildren(fragment);
  }

  async function loadProfile() {
    try {
      if (typeof PortfolioAPI === "undefined" || typeof PortfolioAPI.fetchGithub !== "function") {
        throw new Error("GitHub data service is not configured.");
      }
      const result = await PortfolioAPI.fetchGithub();
      if (!result.ok || !result.profile || !Array.isArray(result.repos)) {
        throw new Error(result.message || "GitHub activity is temporarily unavailable.");
      }

      const repositoryCount = Number(result.profile.public_repos);
      const followerCount = Number(result.profile.followers);
      document.getElementById("githubRepos").textContent = Number.isFinite(repositoryCount) ? String(repositoryCount) : "—";
      document.getElementById("githubFollowers").textContent = Number.isFinite(followerCount) ? String(followerCount) : "—";
      document.getElementById("repoStat").textContent = `${Number.isFinite(repositoryCount) ? repositoryCount : 0}+`;
      if (result.repos.length) renderRepositories(result.repos);
      else showUnavailable("No public repositories were returned.");
    } catch (error) {
      console.warn("GitHub activity could not be loaded:", error.message);
      document.getElementById("githubRepos").textContent = "—";
      document.getElementById("githubFollowers").textContent = "—";
      showUnavailable(error.message);
    }
  }

  loadProfile();
})();
