(function () {
  "use strict";

  const DRAFT_STORAGE_KEY = "ardhi_portfolio_draft_v1";
  let activeTab = "profile";
  let state = loadInitialState();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadInitialState() {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Draft load failed:", e);
    }
    return clone(window.PORTFOLIO_DATA || {});
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
      document.documentElement.setAttribute("data-accent", state.meta?.accentTheme || "cyan");
    } catch (e) {
      showToast("Storage limit reached — download portfolio-data.js to keep changes.");
    }
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.add("hidden"), 2600);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function createInputField({ label, value, type = "text", placeholder = "", full = false, warning = "", hint = "", onChange }) {
    const wrap = el("div", `form-field${full ? " full" : ""}`);
    const lbl = el("label", "", label);
    if (warning) lbl.appendChild(el("span", "warn-pill", warning));
    wrap.appendChild(lbl);

    let input;
    if (type === "textarea") {
      input = document.createElement("textarea");
      input.value = value || "";
    } else {
      input = document.createElement("input");
      input.type = type;
      input.value = value || "";
    }
    if (placeholder) input.placeholder = placeholder;
    input.addEventListener("input", (e) => {
      onChange(e.target.value);
      saveDraft();
    });
    wrap.appendChild(input);
    if (hint) wrap.appendChild(el("span", "hint-text", hint));
    return wrap;
  }

  function createSelectField({ label, value, options, onChange }) {
    const wrap = el("div", "form-field");
    wrap.appendChild(el("label", "", label));
    const sel = document.createElement("select");
    options.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === value) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", (e) => {
      onChange(e.target.value);
      saveDraft();
    });
    wrap.appendChild(sel);
    return wrap;
  }

  function resizeImageToDataUrl(file, maxDim = 480) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.88));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderProfileTab(panel) {
    state.meta = state.meta || {};
    state.profile = state.profile || {};

    const head = el("div", "editor-panel-head");
    head.appendChild(el("h2", "", "Profile, Display Picture (DP) & Appearance"));
    panel.appendChild(head);

    // DP uploader block
    const dpBox = el("div", "dp-box");
    const ring = el("div", "avatar-ring");
    if (state.profile.avatarUrl) {
      const img = el("img", "avatar-img");
      img.src = state.profile.avatarUrl;
      img.alt = "DP preview";
      ring.appendChild(img);
    } else {
      ring.appendChild(el("div", "avatar-fallback", state.profile.initials || "AM"));
    }
    dpBox.appendChild(ring);

    const dpControls = el("div", "dp-controls");
    dpControls.appendChild(el("strong", "", "Display Picture (DP)"));
    dpControls.appendChild(
      el("span", "hint-text", "Upload a photo (auto-optimized for web) or set a file path like assets/profile.jpg.")
    );
    const btnRow = el("div", "dp-btn-row");

    const uploadLbl = el("label", "btn btn-primary btn-sm", "Upload Photo");
    uploadLbl.style.cursor = "pointer";
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.className = "hidden";
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await resizeImageToDataUrl(file);
        state.profile.avatarUrl = dataUrl;
        saveDraft();
        renderPanel();
        showToast("Display picture updated");
      } catch {
        showToast("Could not read image file");
      }
    });
    uploadLbl.appendChild(fileInput);
    btnRow.appendChild(uploadLbl);

    const clearDpBtn = el("button", "btn btn-ghost btn-sm", "Use Monogram Instead");
    clearDpBtn.type = "button";
    clearDpBtn.addEventListener("click", () => {
      state.profile.avatarUrl = "";
      saveDraft();
      renderPanel();
      showToast("Switched to monogram avatar");
    });
    btnRow.appendChild(clearDpBtn);
    dpControls.appendChild(btnRow);
    dpBox.appendChild(dpControls);
    panel.appendChild(dpBox);

    const grid = el("div", "form-grid");
    grid.appendChild(
      createInputField({
        label: "Full Name",
        value: state.profile.name,
        onChange: (v) => (state.profile.name = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Monogram Initials",
        value: state.profile.initials,
        onChange: (v) => (state.profile.initials = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Headline / Role Strip",
        value: state.profile.headline,
        full: true,
        onChange: (v) => (state.profile.headline = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Hero Tagline",
        value: state.profile.subheadline,
        type: "textarea",
        full: true,
        onChange: (v) => (state.profile.subheadline = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Professional Summary",
        value: state.profile.summary,
        type: "textarea",
        full: true,
        onChange: (v) => (state.profile.summary = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Email",
        value: state.profile.email,
        onChange: (v) => (state.profile.email = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Phone",
        value: state.profile.phone,
        onChange: (v) => (state.profile.phone = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Location",
        value: state.profile.location,
        onChange: (v) => (state.profile.location = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Availability Pill Text",
        value: state.meta.availabilityBadge,
        onChange: (v) => (state.meta.availabilityBadge = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Avatar Image Path or URL (optional)",
        value: state.profile.avatarUrl?.startsWith("data:") ? "" : state.profile.avatarUrl,
        placeholder: "e.g. assets/profile.jpg",
        hint: state.profile.avatarUrl?.startsWith("data:") ? "Currently using uploaded photo." : "",
        onChange: (v) => (state.profile.avatarUrl = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "Resume PDF Path or URL (optional)",
        value: state.profile.resumeUrl,
        placeholder: "e.g. assets/Ardhi_Mahesh_Resume.pdf",
        hint: "When set, a Resume PDF download button appears in your hero.",
        onChange: (v) => (state.profile.resumeUrl = v)
      })
    );
    grid.appendChild(
      createSelectField({
        label: "Accent Color Theme",
        value: state.meta.accentTheme || "cyan",
        options: [
          { value: "cyan", label: "Electric Cyan (Default)" },
          { value: "emerald", label: "Emerald Green" },
          { value: "indigo", label: "Deep Indigo" },
          { value: "amber", label: "Warm Amber" }
        ],
        onChange: (v) => (state.meta.accentTheme = v)
      })
    );
    grid.appendChild(
      createSelectField({
        label: "Default Color Mode",
        value: state.meta.defaultColorMode || "dark",
        options: [
          { value: "dark", label: "Dark Mode (Recruiter Spotlight)" },
          { value: "light", label: "Light Mode" }
        ],
        onChange: (v) => (state.meta.defaultColorMode = v)
      })
    );
    panel.appendChild(grid);

    // Top 3 stats
    const statsHead = el("h3", "subsection-title", "Recruiter Snapshot Metrics (3 tiles)");
    panel.appendChild(statsHead);
    state.profile.stats = state.profile.stats || [];
    const statsWrap = el("div", "form-grid");
    state.profile.stats.forEach((st, idx) => {
      statsWrap.appendChild(
        createInputField({
          label: `Metric ${idx + 1} Value`,
          value: st.value,
          onChange: (v) => (st.value = v)
        })
      );
      statsWrap.appendChild(
        createInputField({
          label: `Metric ${idx + 1} Label`,
          value: st.label,
          onChange: (v) => (st.label = v)
        })
      );
    });
    panel.appendChild(statsWrap);
  }

  function renderLinksTab(panel) {
    state.links = state.links || { linkedin: "", github: "", extraLinks: [] };
    state.links.extraLinks = state.links.extraLinks || [];

    const head = el("div", "editor-panel-head");
    head.appendChild(el("h2", "", "LinkedIn, GitHub & Custom Links"));
    panel.appendChild(head);

    const grid = el("div", "form-grid");
    const liWarn = (state.links.linkedin || "").includes("your-linkedin") ? "Update with your real URL" : "";
    const ghWarn = (state.links.github || "").includes("your-github") ? "Update with your real URL" : "";

    grid.appendChild(
      createInputField({
        label: "LinkedIn Profile URL",
        value: state.links.linkedin,
        placeholder: "https://www.linkedin.com/in/your-handle",
        warning: liWarn,
        full: true,
        onChange: (v) => (state.links.linkedin = v)
      })
    );
    grid.appendChild(
      createInputField({
        label: "GitHub Profile URL",
        value: state.links.github,
        placeholder: "https://github.com/your-handle",
        warning: ghWarn,
        full: true,
        onChange: (v) => (state.links.github = v)
      })
    );
    panel.appendChild(grid);

    const extraHead = el("div", "editor-panel-head");
    extraHead.appendChild(el("h3", "subsection-title", "Extra Profile Links (Hugging Face, Medium, LeetCode, etc.)"));
    const addBtn = el("button", "btn btn-secondary btn-sm", "+ Add Link");
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      state.links.extraLinks.push({ label: "Hugging Face", url: "https://huggingface.co/" });
      saveDraft();
      renderPanel();
    });
    extraHead.appendChild(addBtn);
    panel.appendChild(extraHead);

    state.links.extraLinks.forEach((item, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", item.label || `Link #${idx + 1}`));
      const delBtn = el("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.links.extraLinks.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      cHead.appendChild(delBtn);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(
        createInputField({
          label: "Label",
          value: item.label,
          onChange: (v) => (item.label = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "URL",
          value: item.url,
          onChange: (v) => (item.url = v)
        })
      );
      card.appendChild(fg);
      panel.appendChild(card);
    });
  }

  function renderProjectsTab(panel) {
    state.projects = state.projects || [];
    const head = el("div", "editor-panel-head");
    head.appendChild(el("h2", "", "Projects & Architecture Flows"));
    const addBtn = el("button", "btn btn-primary btn-sm", "+ Add Project");
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      state.projects.unshift({
        id: `project-${Date.now()}`,
        title: "New AI Project",
        subtitle: "Short descriptive subtitle",
        category: "Generative AI",
        affiliation: "Independent Project",
        featured: true,
        githubUrl: "https://github.com/your-github-username/repo",
        liveUrl: "",
        summary: "Describe the problem solved, architecture, and impact.",
        pipelineSteps: [
          { step: "01", name: "Input", detail: "User query or document ingestion" },
          { step: "02", name: "Processing", detail: "LLM / RAG orchestration" },
          { step: "03", name: "Output", detail: "Structured response & observability" }
        ],
        highlights: ["Key engineering achievement or metric."],
        techStack: ["Python", "LangGraph", "FastAPI"]
      });
      saveDraft();
      renderPanel();
    });
    head.appendChild(addBtn);
    panel.appendChild(head);

    state.projects.forEach((proj, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", proj.title || `Project #${idx + 1}`));

      const controls = el("div", "dp-btn-row");
      if (idx > 0) {
        const upBtn = el("button", "btn btn-ghost btn-sm", "Move Up");
        upBtn.type = "button";
        upBtn.addEventListener("click", () => {
          const [moved] = state.projects.splice(idx, 1);
          state.projects.splice(idx - 1, 0, moved);
          saveDraft();
          renderPanel();
        });
        controls.appendChild(upBtn);
      }
      const delBtn = el("button", "btn btn-danger btn-sm", "Delete");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.projects.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      controls.appendChild(delBtn);
      cHead.appendChild(controls);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(
        createInputField({
          label: "Project Title",
          value: proj.title,
          onChange: (v) => (proj.title = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Subtitle",
          value: proj.subtitle,
          onChange: (v) => (proj.subtitle = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Category Badge",
          value: proj.category,
          onChange: (v) => (proj.category = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Affiliation / Type",
          value: proj.affiliation,
          onChange: (v) => (proj.affiliation = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "GitHub Repository URL",
          value: proj.githubUrl,
          warning: (proj.githubUrl || "").includes("your-github") ? "Update repo URL" : "",
          onChange: (v) => (proj.githubUrl = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Live Demo URL (optional)",
          value: proj.liveUrl,
          placeholder: "https://your-demo-link.com",
          onChange: (v) => (proj.liveUrl = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Summary",
          value: proj.summary,
          type: "textarea",
          full: true,
          onChange: (v) => (proj.summary = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Key Highlights (one bullet per line)",
          value: (proj.highlights || []).join("\n"),
          type: "textarea",
          full: true,
          onChange: (v) =>
            (proj.highlights = v
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean))
        })
      );
      fg.appendChild(
        createInputField({
          label: "Tech Stack (comma-separated)",
          value: (proj.techStack || []).join(", "),
          full: true,
          onChange: (v) =>
            (proj.techStack = v
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean))
        })
      );
      fg.appendChild(
        createInputField({
          label: "Architecture Pipeline Steps (one per line: Step | Name | Detail)",
          value: (proj.pipelineSteps || [])
            .map((s) => `${s.step} | ${s.name} | ${s.detail}`)
            .join("\n"),
          type: "textarea",
          full: true,
          hint: "Format each line as: 01 | Stage Name | Short technical detail",
          onChange: (v) => {
            proj.pipelineSteps = v
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, i) => {
                const parts = line.split("|").map((p) => p.trim());
                return {
                  step: parts[0] || String(i + 1).padStart(2, "0"),
                  name: parts[1] || "Stage",
                  detail: parts[2] || ""
                };
              });
          }
        })
      );

      card.appendChild(fg);
      panel.appendChild(card);
    });
  }

  function renderExperienceTab(panel) {
    state.experience = state.experience || [];
    const head = el("div", "editor-panel-head");
    head.appendChild(el("h2", "", "Experience & Career Timeline"));
    const addBtn = el("button", "btn btn-primary btn-sm", "+ Add Experience");
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      state.experience.unshift({
        id: `exp-${Date.now()}`,
        role: "AI Engineer",
        company: "Company Name",
        client: "",
        period: "Month Year – Present",
        type: "AI Engineering",
        highlights: ["Describe key deliverables and impact."]
      });
      saveDraft();
      renderPanel();
    });
    head.appendChild(addBtn);
    panel.appendChild(head);

    state.experience.forEach((exp, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", `${exp.role || "Role"} — ${exp.company || ""}`));
      const delBtn = el("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.experience.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      cHead.appendChild(delBtn);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(createInputField({ label: "Role / Title", value: exp.role, onChange: (v) => (exp.role = v) }));
      fg.appendChild(createInputField({ label: "Company / Organization", value: exp.company, onChange: (v) => (exp.company = v) }));
      fg.appendChild(createInputField({ label: "Client (optional)", value: exp.client, onChange: (v) => (exp.client = v) }));
      fg.appendChild(createInputField({ label: "Time Period", value: exp.period, onChange: (v) => (exp.period = v) }));
      fg.appendChild(createInputField({ label: "Badge Type", value: exp.type, onChange: (v) => (exp.type = v) }));
      fg.appendChild(
        createInputField({
          label: "Bullets (one per line)",
          value: (exp.highlights || []).join("\n"),
          type: "textarea",
          full: true,
          onChange: (v) =>
            (exp.highlights = v
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean))
        })
      );
      card.appendChild(fg);
      panel.appendChild(card);
    });
  }

  function renderSkillsTab(panel) {
    state.skills = state.skills || [];
    const head = el("div", "editor-panel-head");
    head.appendChild(el("h2", "", "Technical Skill Categories"));
    const addBtn = el("button", "btn btn-primary btn-sm", "+ Add Category");
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      state.skills.push({ category: "New Category", icon: "code", items: ["Skill 1", "Skill 2"] });
      saveDraft();
      renderPanel();
    });
    head.appendChild(addBtn);
    panel.appendChild(head);

    state.skills.forEach((grp, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", grp.category || "Category"));
      const delBtn = el("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.skills.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      cHead.appendChild(delBtn);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(
        createInputField({
          label: "Category Name",
          value: grp.category,
          onChange: (v) => (grp.category = v)
        })
      );
      fg.appendChild(
        createSelectField({
          label: "Icon",
          value: grp.icon || "code",
          options: [
            { value: "cpu", label: "AI / CPU" },
            { value: "activity", label: "Observability / Pulse" },
            { value: "server", label: "Backend / Server" },
            { value: "database", label: "Database / Vector" },
            { value: "cloud", label: "Cloud / DevOps" },
            { value: "layers", label: "ML / Layers" },
            { value: "code", label: "Code" }
          ],
          onChange: (v) => (grp.icon = v)
        })
      );
      fg.appendChild(
        createInputField({
          label: "Skills (comma-separated)",
          value: (grp.items || []).join(", "),
          full: true,
          onChange: (v) =>
            (grp.items = v
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean))
        })
      );
      card.appendChild(fg);
      panel.appendChild(card);
    });
  }

  function renderEducationTab(panel) {
    state.education = state.education || [];
    state.certifications = state.certifications || [];

    const eduHead = el("div", "editor-panel-head");
    eduHead.appendChild(el("h2", "", "Education"));
    const addEduBtn = el("button", "btn btn-primary btn-sm", "+ Add Degree");
    addEduBtn.type = "button";
    addEduBtn.addEventListener("click", () => {
      state.education.push({ degree: "Degree Name", field: "Field of Study", institution: "University", period: "2020 – 2022", score: "" });
      saveDraft();
      renderPanel();
    });
    eduHead.appendChild(addEduBtn);
    panel.appendChild(eduHead);

    state.education.forEach((edu, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", edu.degree || "Degree"));
      const delBtn = el("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.education.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      cHead.appendChild(delBtn);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(createInputField({ label: "Degree", value: edu.degree, onChange: (v) => (edu.degree = v) }));
      fg.appendChild(createInputField({ label: "Specialization / Field", value: edu.field, onChange: (v) => (edu.field = v) }));
      fg.appendChild(createInputField({ label: "Institution", value: edu.institution, onChange: (v) => (edu.institution = v) }));
      fg.appendChild(createInputField({ label: "Period", value: edu.period, onChange: (v) => (edu.period = v) }));
      fg.appendChild(createInputField({ label: "Score / CGPA (optional)", value: edu.score, onChange: (v) => (edu.score = v) }));
      card.appendChild(fg);
      panel.appendChild(card);
    });

    const certHead = el("div", "editor-panel-head");
    certHead.appendChild(el("h2", "", "Certifications & Training"));
    const addCertBtn = el("button", "btn btn-secondary btn-sm", "+ Add Certification");
    addCertBtn.type = "button";
    addCertBtn.addEventListener("click", () => {
      state.certifications.push({ title: "Certification Title", issuer: "Issuing Organization" });
      saveDraft();
      renderPanel();
    });
    certHead.appendChild(addCertBtn);
    panel.appendChild(certHead);

    state.certifications.forEach((cert, idx) => {
      const card = el("div", "repeat-card");
      const cHead = el("div", "repeat-card-head");
      cHead.appendChild(el("span", "repeat-card-title", cert.title || "Certification"));
      const delBtn = el("button", "btn btn-danger btn-sm", "Remove");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => {
        state.certifications.splice(idx, 1);
        saveDraft();
        renderPanel();
      });
      cHead.appendChild(delBtn);
      card.appendChild(cHead);

      const fg = el("div", "form-grid");
      fg.appendChild(createInputField({ label: "Certification Title", value: cert.title, onChange: (v) => (cert.title = v) }));
      fg.appendChild(createInputField({ label: "Issuer", value: cert.issuer, onChange: (v) => (cert.issuer = v) }));
      card.appendChild(fg);
      panel.appendChild(card);
    });
  }

  function renderPanel() {
    const panel = document.getElementById("editorPanel");
    panel.innerHTML = "";
    if (activeTab === "profile") renderProfileTab(panel);
    else if (activeTab === "links") renderLinksTab(panel);
    else if (activeTab === "projects") renderProjectsTab(panel);
    else if (activeTab === "experience") renderExperienceTab(panel);
    else if (activeTab === "skills") renderSkillsTab(panel);
    else if (activeTab === "education") renderEducationTab(panel);
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function setupTopActions() {
    document.querySelectorAll(".editor-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        document.querySelectorAll(".editor-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderPanel();
      });
    });

    document.getElementById("previewBtn").addEventListener("click", () => {
      saveDraft();
      window.location.href = "index.html?preview=draft";
    });

    document.getElementById("downloadJsBtn").addEventListener("click", () => {
      saveDraft();
      const jsContent =
        "/**\n" +
        " * ARDHI MAHESH — PORTFOLIO DATA CONFIGURATION\n" +
        " * Generated via Portfolio Studio Editor.\n" +
        " */\n\n" +
        "window.PORTFOLIO_DATA = " +
        JSON.stringify(state, null, 2) +
        ";\n";
      triggerDownload("portfolio-data.js", jsContent, "application/javascript");
      showToast("Downloaded portfolio-data.js — replace the file in your folder!");
    });

    document.getElementById("previewBtnBottom")?.addEventListener("click", () => {
      document.getElementById("previewBtn").click();
    });

    document.getElementById("downloadJsBtnBottom")?.addEventListener("click", () => {
      document.getElementById("downloadJsBtn").click();
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      saveDraft();
      triggerDownload("portfolio-backup.json", JSON.stringify(state, null, 2), "application/json");
      showToast("Exported portfolio-backup.json");
    });

    document.getElementById("importJsonInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = parsed;
          saveDraft();
          renderPanel();
          showToast("Imported JSON backup");
        } catch {
          showToast("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      state = clone(window.PORTFOLIO_DATA || {});
      renderPanel();
      showToast("Draft reset to saved portfolio-data.js");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.setAttribute("data-accent", state.meta?.accentTheme || "cyan");
    setupTopActions();
    renderPanel();
  });
})();
