(() => {
  const loader = document.getElementById("pageLoader");
  window.addEventListener("load", () => setTimeout(() => loader?.classList.add("hidden"), 350));

  document.getElementById("year").textContent = new Date().getFullYear();

  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress span");
  const backToTop = document.querySelector(".back-to-top");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const mobileMenuClose = document.querySelector(".mobile-menu-close");

  function closeMobileMenu() {
    navLinks?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle("scrolled", scrollTop > 20);
    if (progress) progress.style.width = `${height > 0 ? (scrollTop / height) * 100 : 0}%`;
    backToTop?.classList.toggle("visible", scrollTop > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  menuToggle?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    if (open) mobileMenuClose?.focus();
  });
  mobileMenuClose?.addEventListener("click", () => {
    closeMobileMenu();
    menuToggle?.focus();
  });
  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks?.classList.contains("open")) {
      closeMobileMenu();
      menuToggle?.focus();
    }
  });

  document.querySelectorAll('img').forEach((image) => {
    const fallbackSrc = image.getAttribute("src");
    image.addEventListener("error", () => {
      if (!image.dataset.fallbackTried && fallbackSrc &&
          image.src !== new URL(fallbackSrc, document.baseURI).href) {
        image.dataset.fallbackTried = "true";
        image.src = fallbackSrc;
        return;
      }
      image.style.display = "none";
      const placeholder = image.parentElement?.querySelector(".portrait-placeholder");
      if (placeholder) placeholder.classList.add("visible");
      else image.insertAdjacentHTML("afterend", '<div class="portrait-placeholder visible"><span>HT</span></div>');
    });
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-35% 0px -55%" });
  sections.forEach((section) => sectionObserver.observe(section));

  const defaultWords = ["Aspiring Data Analyst", "AI & Machine Learning", "Business Intelligence Enthusiast", "Full Stack Developer"];
  let words = defaultWords.slice();
  const typing = document.getElementById("typingText");
  let wordIndex = 0, characterIndex = words[0].length, deleting = true;
  function typeLoop() {
    if (!typing) return;
    const word = words[wordIndex];
    typing.textContent = word.slice(0, characterIndex);
    if (deleting) {
      characterIndex--;
      if (characterIndex < 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; characterIndex = 0; }
    } else {
      characterIndex++;
      if (characterIndex > word.length) { deleting = true; setTimeout(typeLoop, 1400); return; }
    }
    setTimeout(typeLoop, deleting ? 42 : 75);
  }
  setTimeout(typeLoop, 900);

  function safeHttpUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value.trim(), window.location.href);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  function renderSkills(skills) {
    const grid = document.getElementById("skillsGrid");
    const groups = new Map();
    skills.forEach((skill) => {
      if (!skill || typeof skill.name !== "string" || !skill.name.trim()) return;
      const category = typeof skill.category === "string" && skill.category.trim()
        ? skill.category.trim()
        : "Other";
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(skill);
    });
    if (!groups.size) return;

    const escapeHtml = (value) => {
      const element = document.createElement("div");
      element.textContent = value ?? "";
      return element.innerHTML;
    };
    grid.innerHTML = [...groups.entries()].map(([category, items]) => `
      <article class="skill-card">
        <div class="skill-icon">${escapeHtml(items[0].icon || category.slice(0, 2))}</div>
        <h3>${escapeHtml(category)}</h3>
        <div class="tag-list">${items.map((skill) =>
          `<span>${escapeHtml(skill.name)}${skill.level ? ` · ${escapeHtml(skill.level)}` : ""}</span>`
        ).join("")}</div>
      </article>
    `).join("");
  }

  async function loadPortfolioData() {
    if (typeof PortfolioAPI === "undefined") return;
    const [portfolioResult, skillsResult] = await Promise.all([
      PortfolioAPI.fetchPortfolio(),
      PortfolioAPI.fetchSkills()
    ]);

    if (!portfolioResult.ok) {
      console.error("Portfolio profile could not be loaded:", portfolioResult.message);
    } else {
      const profile = portfolioResult.profile || {};
      if (profile.name) {
        document.getElementById("heroName").textContent = profile.name;
        document.getElementById("heroPhoto").alt = `${profile.name} portrait`;
      }
      if (profile.about) document.getElementById("aboutIntro").textContent = profile.about;
      if (profile.title) {
        words = [profile.title, ...defaultWords.filter((word) => word.toLowerCase() !== String(profile.title).toLowerCase())];
        wordIndex = 0;
        characterIndex = profile.title.length;
        deleting = true;
        typing.textContent = profile.title;
      }

      const resumeUrl = safeHttpUrl(profile.resumeUrl);
      if (resumeUrl) document.getElementById("resumeLink").href = resumeUrl;

      const githubUrl = safeHttpUrl(profile.github);
      if (githubUrl) {
        document.getElementById("profileGithubLink").href = githubUrl;
        const contactGithub = document.getElementById("contactGithubLink");
        contactGithub.href = githubUrl;
        contactGithub.textContent = githubUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
      }

      const linkedinUrl = safeHttpUrl(profile.linkedin);
      const linkedinLink = document.getElementById("profileLinkedinLink");
      if (linkedinUrl && new URL(linkedinUrl).hostname === "www.linkedin.com" &&
          new URL(linkedinUrl).pathname !== "/") {
        linkedinLink.href = linkedinUrl;
        linkedinLink.hidden = false;
      }

      if (typeof profile.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
        const emailLink = document.getElementById("contactEmailLink");
        emailLink.href = `mailto:${profile.email}`;
        emailLink.textContent = profile.email;
      }

      const photoUrl = safeHttpUrl(profile.image);
      if (photoUrl) document.getElementById("heroPhoto").src = photoUrl;
    }

    if (skillsResult.ok && Array.isArray(skillsResult.skills)) {
      renderSkills(skillsResult.skills);
    } else {
      console.error("Portfolio skills could not be loaded:", skillsResult.message);
    }
  }
  loadPortfolioData();
})();
