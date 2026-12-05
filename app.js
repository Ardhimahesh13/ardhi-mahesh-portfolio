(function () {
  "use strict";

  const DRAFT_STORAGE_KEY = "ardhi_portfolio_draft_v1";
  const THEME_STORAGE_KEY = "ardhi_portfolio_theme_v1";

  const ICON_PATHS = {
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3m-3 6h3"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function createSvgIcon(pathsMarkup) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = pathsMarkup;
    return svg;
  }

  function loadPortfolioData() {
    const params = new URLSearchParams(window.location.search);
    const isDraftPreview = params.get("preview") === "draft";
    if (isDraftPreview) {
      try {
        const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const banner = document.getElementById("draftBanner");
          if (banner) banner.classList.remove("hidden");
          return parsed;
        }
      } catch (err) {
        console.warn("Could not parse draft data:", err);
      }
    }
    return window.PORTFOLIO_DATA || {};
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2600);
  }

  async function copyToClipboard(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard`);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      showToast(`${label} copied to clipboard`);
    }
  }

  function safeUrl(url) {
    if (!url || typeof url !== "string") return "#";
    const trimmed = url.trim();
    if (!trimmed) return "#";
    if (/^(javascript|vbscript|data):/i.test(trimmed)) {
      return "#";
    }
    return trimmed;
  }

  function applyTheme(data) {
    const meta = data.meta || {};
    const accent = meta.accentTheme || "cyan";
    document.documentElement.setAttribute("data-accent", accent);

    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const theme = savedTheme || meta.defaultColorMode || "dark";
    document.documentElement.setAttribute("data-theme", theme);

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(THEME_STORAGE_KEY, next);
      });
    }
  }

  function renderProfileAndLinks(data) {
    const meta = data.meta || {};
    const profile = data.profile || {};
    const links = data.links || {};

    if (meta.siteTitle) document.title = meta.siteTitle;

    const initials = profile.initials || "AM";
    const name = profile.name || "Ardhi Mahesh";

    document.getElementById("navInitials").textContent = initials;
    document.getElementById("navName").textContent = name;
    document.getElementById("heroName").textContent = name;
    document.getElementById("cardName").textContent = name;
    document.getElementById("avatarFallback").textContent = initials;

    document.getElementById("availabilityBadge").textContent =
      meta.availabilityBadge || "Open to AI / GenAI Engineering Roles";
    document.getElementById("heroHeadline").textContent = profile.headline || "";
    document.getElementById("heroSubheadline").textContent = profile.subheadline || "";
    document.getElementById("heroLocation").textContent = profile.location || "";
    document.getElementById("heroSummary").textContent = profile.summary || "";

    // Avatar image or monogram fallback
    const avatarImg = document.getElementById("avatarImage");
    const avatarFallback = document.getElementById("avatarFallback");
    if (profile.avatarUrl && profile.avatarUrl.trim() !== "") {
      avatarImg.src = profile.avatarUrl.trim();
      avatarImg.alt = `${name} profile photo`;
      avatarImg.classList.remove("hidden");
      avatarFallback.classList.add("hidden");
      avatarImg.onerror = () => {
        avatarImg.classList.add("hidden");
        avatarFallback.classList.remove("hidden");
      };
    } else {
      avatarImg.classList.add("hidden");
      avatarFallback.classList.remove("hidden");
    }

    // Resume PDF button (visible when provided)
    const resumeBtn = document.getElementById("heroResumeBtn");
    if (profile.resumeUrl && profile.resumeUrl.trim() !== "") {
      resumeBtn.href = safeUrl(profile.resumeUrl);
      resumeBtn.classList.remove("hidden");
    } else {
      resumeBtn.classList.add("hidden");
    }

    // Stats strip
    const statsContainer = document.getElementById("heroStats");
    statsContainer.innerHTML = "";
    (profile.stats || []).forEach((st) => {
      const tile = el("div", "stat-tile");
      tile.appendChild(el("span", "stat-value", st.value));
      tile.appendChild(el("span", "stat-label", st.label));
      statsContainer.appendChild(tile);
    });

    // Social links across nav, hero, contact, footer
    const linkedinUrl = safeUrl(links.linkedin);
    const githubUrl = safeUrl(links.github);
    ["navLinkedin", "heroLinkedin", "contactLinkedin", "footerLinkedin"].forEach((id) => {
      const a = document.getElementById(id);
      if (a) a.href = linkedinUrl;
    });
    ["navGithub", "heroGithub", "contactGithub", "footerGithub"].forEach((id) => {
      const a = document.getElementById(id);
      if (a) a.href = githubUrl;
    });

    // Extra custom links
    const extraRow = document.getElementById("heroExtraLinks");
    extraRow.innerHTML = "";
    (links.extraLinks || []).forEach((item) => {
      if (!item || !item.url) return;
      const chip = el("a", "extra-link-chip", item.label || item.url);
      chip.href = safeUrl(item.url);
      chip.target = "_blank";
      chip.rel = "noopener noreferrer";
      extraRow.appendChild(chip);
    });

    // Contact details
    const email = profile.email || "";
    const phone = profile.phone || "";
    document.getElementById("contactEmailText").textContent = email;
    document.getElementById("contactPhoneText").textContent = phone;
    document.getElementById("contactLocationText").textContent = profile.location || "";
    document.getElementById("contactMailto").href = email ? `mailto:${email}` : "#";

    document.getElementById("heroCopyEmail").onclick = () => copyToClipboard(email, "Email");
    document.getElementById("copyEmailBtn").onclick = () => copyToClipboard(email, "Email");
    document.getElementById("copyPhoneBtn").onclick = () => copyToClipboard(phone, "Phone");

    document.getElementById("footerCopy").textContent =
      `© ${new Date().getFullYear()} ${name}. Built for clarity, speed, and engineering depth.`;
  }

  function openProjectModal(project) {
    const modal = document.getElementById("projectModal");
    document.getElementById("modalCategory").textContent =
      `${project.category || "Project"} · ${project.affiliation || ""}`.replace(/\s·\s$/, "");
    document.getElementById("modalTitle").textContent = project.title || "";
    document.getElementById("modalSubtitle").textContent = project.subtitle || "";

    const body = document.getElementById("modalBody");
    body.innerHTML = "";

    body.appendChild(el("p", "project-summary", project.summary || ""));

    if (project.pipelineSteps && project.pipelineSteps.length) {
      const pipeTitle = el("h4", "subsection-title", "System Architecture Flow");
      body.appendChild(pipeTitle);
      const list = el("div", "pipeline-steps");
      project.pipelineSteps.forEach((step) => {
        const node = el("div", "pipeline-node active");
        node.appendChild(el("span", "pipeline-step-num", `STEP ${step.step}`));
        node.appendChild(el("span", "pipeline-step-name", step.name));
        node.appendChild(el("span", "pipeline-step-detail", step.detail));
        list.appendChild(node);
      });
      body.appendChild(list);
    }

    if (project.highlights && project.highlights.length) {
      const hTitle = el("h4", "subsection-title", "Implementation Highlights");
      hTitle.style.marginTop = "20px";
      body.appendChild(hTitle);
      const ul = el("ul", "project-highlights");
      project.highlights.forEach((h) => ul.appendChild(el("li", "", h)));
      body.appendChild(ul);
    }

    if (project.techStack && project.techStack.length) {
      const tags = el("div", "tech-tags");
      project.techStack.forEach((t) => tags.appendChild(el("span", "tech-tag", t)));
      body.appendChild(tags);
    }

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    const modal = document.getElementById("projectModal");
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function renderProjects(data) {
    const grid = document.getElementById("projectsGrid");
    grid.innerHTML = "";
    const projects = data.projects || [];

    projects.forEach((proj) => {
      const card = el("article", "project-card glass-card");

      // Top bar
      const top = el("div", "project-top");
      const titleGroup = el("div");

      const badges = el("div", "project-badges");
      if (proj.category) badges.appendChild(el("span", "badge", proj.category));
      if (proj.affiliation) badges.appendChild(el("span", "badge badge-neutral", proj.affiliation));
      titleGroup.appendChild(badges);

      titleGroup.appendChild(el("h3", "project-title", proj.title));
      titleGroup.appendChild(el("p", "project-subtitle", proj.subtitle));
      top.appendChild(titleGroup);

      const linksDiv = el("div", "project-links");
      if (proj.githubUrl && proj.githubUrl.trim() !== "") {
        const gh = el("a", "btn btn-secondary btn-sm", "GitHub Repo");
        gh.href = safeUrl(proj.githubUrl);
        gh.target = "_blank";
        gh.rel = "noopener noreferrer";
        linksDiv.appendChild(gh);
      }
      if (proj.liveUrl && proj.liveUrl.trim() !== "") {
        const live = el("a", "btn btn-primary btn-sm", "Live Demo");
        live.href = safeUrl(proj.liveUrl);
        live.target = "_blank";
        live.rel = "noopener noreferrer";
        linksDiv.appendChild(live);
      }
      const deepDiveBtn = el("button", "btn btn-ghost btn-sm", "Deep Dive");
      deepDiveBtn.type = "button";
      deepDiveBtn.addEventListener("click", () => openProjectModal(proj));
      linksDiv.appendChild(deepDiveBtn);

      top.appendChild(linksDiv);
      card.appendChild(top);

      card.appendChild(el("p", "project-summary", proj.summary || ""));

      // Interactive architecture pipeline
      if (proj.pipelineSteps && proj.pipelineSteps.length) {
        const pipeBox = el("div", "pipeline-box");
        const pipeHead = el("div", "pipeline-header");
        pipeHead.appendChild(el("span", "", "Interactive Architecture Flow"));
        pipeHead.appendChild(el("span", "", "Click any stage"));
        pipeBox.appendChild(pipeHead);

        const stepsRow = el("div", "pipeline-steps");
        const inspector = el("div", "pipeline-inspector");

        const setActiveStep = (idx) => {
          const step = proj.pipelineSteps[idx];
          Array.from(stepsRow.children).forEach((child, cIdx) => {
            child.classList.toggle("active", cIdx === idx);
          });
          inspector.innerHTML = "";
          const strong = el("strong", "", `Stage ${step.step} — ${step.name}: `);
          inspector.appendChild(strong);
          inspector.appendChild(document.createTextNode(step.detail));
        };

        proj.pipelineSteps.forEach((step, idx) => {
          const btn = el("button", "pipeline-node");
          btn.type = "button";
          btn.appendChild(el("span", "pipeline-step-num", step.step));
          btn.appendChild(el("span", "pipeline-step-name", step.name));
          btn.appendChild(el("span", "pipeline-step-detail", step.detail));
          btn.addEventListener("click", () => setActiveStep(idx));
          stepsRow.appendChild(btn);
        });

        pipeBox.appendChild(stepsRow);
        pipeBox.appendChild(inspector);
        setActiveStep(0);
        card.appendChild(pipeBox);
      }

      // Highlights
      if (proj.highlights && proj.highlights.length) {
        const ul = el("ul", "project-highlights");
        proj.highlights.forEach((item) => ul.appendChild(el("li", "", item)));
        card.appendChild(ul);
      }

      // Tech stack tags
      if (proj.techStack && proj.techStack.length) {
        const tags = el("div", "tech-tags");
        proj.techStack.forEach((t) => tags.appendChild(el("span", "tech-tag", t)));
        card.appendChild(tags);
      }

      grid.appendChild(card);
    });
  }

  function renderSkills(data) {
    const skills = data.skills || [];
    const tabsEl = document.getElementById("skillFilterTabs");
    const gridEl = document.getElementById("skillsGrid");
    const searchInput = document.getElementById("skillSearchInput");

    let activeCategory = "All";
    let query = "";

    const renderTabs = () => {
      tabsEl.innerHTML = "";
      const categories = ["All", ...skills.map((s) => s.category)];
      categories.forEach((cat) => {
        const btn = el("button", `filter-tab${cat === activeCategory ? " active" : ""}`, cat);
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(cat === activeCategory));
        btn.addEventListener("click", () => {
          activeCategory = cat;
          renderTabs();
          renderGrid();
        });
        tabsEl.appendChild(btn);
      });
    };

    const renderGrid = () => {
      gridEl.innerHTML = "";
      const q = query.trim().toLowerCase();

      const filtered = skills.filter((group) => {
        if (activeCategory !== "All" && group.category !== activeCategory) return false;
        if (!q) return true;
        const catMatch = group.category.toLowerCase().includes(q);
        const itemMatch = (group.items || []).some((item) => item.toLowerCase().includes(q));
        return catMatch || itemMatch;
      });

      if (filtered.length === 0) {
        const empty = el("div", "glass-card skill-card");
        empty.appendChild(el("p", "project-summary", `No skills matched "${query}". Try another term.`));
        gridEl.appendChild(empty);
        return;
      }

      filtered.forEach((group) => {
        const card = el("div", "glass-card skill-card");
        const head = el("div", "skill-card-head");

        const iconBox = el("div", "skill-icon");
        iconBox.appendChild(createSvgIcon(ICON_PATHS[group.icon] || ICON_PATHS.code));
        head.appendChild(iconBox);
        head.appendChild(el("h3", "skill-cat-title", group.category));
        card.appendChild(head);

        const pills = el("div", "skill-pills");
        (group.items || []).forEach((item) => {
          const isMatch = q && item.toLowerCase().includes(q);
          pills.appendChild(el("span", `skill-pill${isMatch ? " highlight" : ""}`, item));
        });
        card.appendChild(pills);
        gridEl.appendChild(card);
      });
    };

    searchInput.addEventListener("input", (e) => {
      query = e.target.value;
      renderGrid();
    });

    renderTabs();
    renderGrid();
  }

  function renderExperience(data) {
    const timeline = document.getElementById("experienceTimeline");
    timeline.innerHTML = "";
    (data.experience || []).forEach((exp) => {
      const item = el("article", "timeline-item glass-card");
      item.appendChild(el("span", "timeline-dot"));

      const head = el("div", "timeline-head");
      const left = el("div");
      left.appendChild(el("h3", "timeline-role", exp.role));

      const compLine = el("div");
      compLine.appendChild(el("span", "timeline-company", exp.company));
      if (exp.client) {
        compLine.appendChild(el("span", "timeline-client", `· ${exp.client}`));
      }
      left.appendChild(compLine);
      head.appendChild(left);

      const right = el("div", "project-badges");
      if (exp.type) right.appendChild(el("span", "badge", exp.type));
      if (exp.period) right.appendChild(el("span", "timeline-period", exp.period));
      head.appendChild(right);

      item.appendChild(head);

      if (exp.highlights && exp.highlights.length) {
        const ul = el("ul", "timeline-bullets");
        exp.highlights.forEach((b) => ul.appendChild(el("li", "", b)));
        item.appendChild(ul);
      }

      timeline.appendChild(item);
    });
  }

  function renderEducationAndCerts(data) {
    const eduList = document.getElementById("educationList");
    eduList.innerHTML = "";
    (data.education || []).forEach((edu) => {
      const card = el("div", "credential-card glass-card");
      card.appendChild(el("h4", "credential-title", edu.degree));
      card.appendChild(el("div", "credential-sub", edu.field));
      const meta = el("div", "credential-meta");
      meta.appendChild(el("span", "", edu.institution));
      if (edu.period) meta.appendChild(el("span", "", `· ${edu.period}`));
      if (edu.score) meta.appendChild(el("span", "badge", edu.score));
      card.appendChild(meta);
      eduList.appendChild(card);
    });

    const certList = document.getElementById("certificationsList");
    certList.innerHTML = "";
    (data.certifications || []).forEach((cert) => {
      const card = el("div", "credential-card glass-card");
      card.appendChild(el("h4", "credential-title", cert.title));
      card.appendChild(el("div", "credential-sub", cert.issuer));
      certList.appendChild(card);
    });
  }

  function setupInteractions() {
    // Mobile menu
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener("click", () => {
        const open = mobileMenu.classList.toggle("hidden");
        mobileBtn.setAttribute("aria-expanded", String(!open));
      });
      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileMenu.classList.add("hidden");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Modal close events
    document.getElementById("modalCloseBtn")?.addEventListener("click", closeProjectModal);
    document.getElementById("modalBackdrop")?.addEventListener("click", closeProjectModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProjectModal();
      // Quick shortcut Shift+E to open Portfolio Editor (only when not typing in an input)
      if (
        e.shiftKey &&
        e.key.toLowerCase() === "e" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName || "")
      ) {
        window.location.href = "editor.html";
      }
    });

    // Exit draft preview
    document.getElementById("exitPreviewBtn")?.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const data = loadPortfolioData();
    applyTheme(data);
    renderProfileAndLinks(data);
    renderProjects(data);
    renderSkills(data);
    renderExperience(data);
    renderEducationAndCerts(data);
    setupInteractions();
  });
})();
