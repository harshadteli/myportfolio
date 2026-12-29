(() => {
  const updatesList = document.getElementById("updatesList");
  if (!updatesList) return;

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value ?? "";
    return element.innerHTML;
  }

  async function loadUpdates() {
    const result = await PortfolioAPI.fetchUpdates();
    if (!result.ok || !Array.isArray(result.updates) || !result.updates.length) {
      updatesList.innerHTML = '<div class="loading-card">No published updates yet.</div>';
      const heroLatestUpdate = document.getElementById("heroLatestUpdate");
      if (heroLatestUpdate) heroLatestUpdate.querySelector("strong").textContent = "No updates yet";
      return;
    }
    const published = result.updates
      .filter((update) => update.published !== false && update.status !== "unpublished")
      .sort((a, b) => new Date(b.date || b.publicationDate || 0) - new Date(a.date || a.publicationDate || 0));
    if (!published.length) {
      updatesList.innerHTML = '<div class="loading-card">No published updates yet.</div>';
      const heroLatestUpdate = document.getElementById("heroLatestUpdate");
      if (heroLatestUpdate) heroLatestUpdate.querySelector("strong").textContent = "No updates yet";
      return;
    }
    const latest = published[0];
    const heroLatestUpdate = document.getElementById("heroLatestUpdate");
    if (heroLatestUpdate) {
      heroLatestUpdate.querySelector("strong").textContent = latest.title || "Portfolio update";
      if (latest.url) heroLatestUpdate.href = latest.url;
      heroLatestUpdate.target = latest.url ? "_blank" : "_self";
      heroLatestUpdate.rel = latest.url ? "noopener" : "";
    }
    updatesList.innerHTML = published.map((update) => {
      const dateValue = update.date || update.publicationDate;
      const date = dateValue ? new Date(dateValue).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" }) : "Recently";
      return `<article class="update-card">
        <time class="update-date">${escapeHtml(date)}</time>
        <div><h3>${escapeHtml(update.title)}</h3><p>${escapeHtml(update.description)}</p></div>
        ${update.url ? `<a class="button button-secondary" href="${escapeHtml(update.url)}" target="_blank" rel="noopener">Visit Now ↗</a>` : ""}
      </article>`;
    }).join("");
  }

  async function loadOtherContent() {
    const [experience, education, certificates] = await Promise.all([
      PortfolioAPI.fetchExperience(),
      PortfolioAPI.fetchEducation(),
      PortfolioAPI.fetchCertificates()
    ]);

    if (experience.ok && Array.isArray(experience.experience) && experience.experience.length) {
      document.getElementById("experienceTimeline").innerHTML = experience.experience.map((item) => `
        <article class="timeline-item reveal visible"><time>${escapeHtml(item.date || item.year || "Verified")}</time>
        <div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></div></article>`).join("");
    }
    if (education.ok && Array.isArray(education.education) && education.education.length) {
      document.getElementById("educationGrid").innerHTML = education.education.map((item) => `
        <article class="education-card reveal visible"><span class="education-year">${escapeHtml(item.year || "Present")}</span>
        <div><p class="education-type">${escapeHtml(item.degree || "")}</p><h3>${escapeHtml(item.institution)}</h3><p>${escapeHtml(item.description || "")}</p></div></article>`).join("");
    }
    if (certificates.ok && Array.isArray(certificates.certificates) && certificates.certificates.length) {
      document.getElementById("certificateGrid").innerHTML = certificates.certificates.map((item) => `
        <article class="certificate-card reveal visible"><div class="certificate-art">${escapeHtml(item.shortName || item.organization || "Certificate")}</div>
        <div><p>${escapeHtml(item.organization)}</p><h3>${escapeHtml(item.name)}</h3>${item.verificationUrl || item.url ? `<a href="${escapeHtml(item.verificationUrl || item.url)}" target="_blank" rel="noopener">Verify credential ↗</a>` : ""}</div></article>`).join("");
    }
  }

  loadUpdates();
  loadOtherContent();
})();
