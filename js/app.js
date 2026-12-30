import { PORTFOLIO_CONFIG as CFG } from "./data.js";
import { initScene3D } from "./scene3d.js";

const MODE_LABELS = {
  core: "Core Geometry",
  torus: "Torus Helix",
  matrix: "Matrix Lattice",
};

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let toastTimer = 0;
function showToast(msg) {
  const el = qs("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("show"), 2600);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(successMsg);
    return true;
  }
}

function hydrateContent() {
  qs("#hero-name").textContent = CFG.name;
  qs("#hero-status").textContent = CFG.status;
  qs("#hero-summary").textContent = CFG.summary;
  qs("#copy-handle-text").textContent = CFG.handle;
  qs("#about-paragraph-1").textContent = CFG.about[0] || "";
  qs("#about-paragraph-2").textContent = CFG.about[1] || "";
  qs("#year").textContent = String(new Date().getFullYear());

  if (CFG.email) {
    const chip = qs("#direct-email-chip");
    const txt = qs("#direct-email-text");
    chip.href = `mailto:${CFG.email}`;
    txt.textContent = CFG.email;
    chip.hidden = false;
  }

  // Highlights
  const highlightsGrid = qs("#highlights-grid");
  highlightsGrid.replaceChildren();
  for (const item of CFG.highlights) {
    const card = document.createElement("div");
    card.className = "highlight-card glass-panel tilt-card";
    card.dataset.tiltMax = "10";
    const strong = document.createElement("strong");
    strong.textContent = item.value;
    const span = document.createElement("span");
    span.className = "mono";
    span.textContent = item.label;
    card.append(strong, span);
    highlightsGrid.appendChild(card);
  }

  // Featured projects
  const projGrid = qs("#featured-projects");
  projGrid.replaceChildren();
  for (const p of CFG.featuredProjects) {
    const card = document.createElement("article");
    card.className = `project-card glass-panel spotlight-card tilt-card accent-${p.accent || "cyan"}`;
    card.dataset.tiltMax = "7";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Inspect ${p.title}`);

    const tag = document.createElement("span");
    tag.className = "mono project-tag";
    tag.textContent = p.tag;

    const title = document.createElement("h3");
    title.textContent = p.title;

    const summary = document.createElement("p");
    summary.textContent = p.summary;

    const tagRow = document.createElement("div");
    tagRow.className = "tag-row";
    for (const t of p.tags) {
      const pill = document.createElement("span");
      pill.className = "tag mono";
      pill.textContent = t;
      tagRow.appendChild(pill);
    }

    const foot = document.createElement("div");
    foot.className = "project-foot mono";
    const inspect = document.createElement("span");
    inspect.className = "inspect-link";
    inspect.textContent = "Inspect Architecture ->";
    foot.appendChild(inspect);

    card.append(tag, title, summary, tagRow, foot);
    card.addEventListener("click", () => openProjectModal(p));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(p);
      }
    });
    projGrid.appendChild(card);
  }

  // Timeline
  const timeline = qs("#timeline");
  for (const item of CFG.journey) {
    const row = document.createElement("article");
    row.className = "timeline-item";

    const node = document.createElement("div");
    node.className = "timeline-node mono";
    node.textContent = item.step;

    const body = document.createElement("div");
    body.className = "timeline-body glass-panel spotlight-card";

    const meta = document.createElement("span");
    meta.className = "mono timeline-meta";
    meta.textContent = item.meta;

    const h3 = document.createElement("h3");
    h3.textContent = item.title;

    const desc = document.createElement("p");
    desc.textContent = item.description;

    body.append(meta, h3, desc);
    row.append(node, body);
    timeline.appendChild(row);
  }
}

function renderSkills(filter = "all") {
  const grid = qs("#skills-grid");
  grid.replaceChildren();
  const list = filter === "all" ? CFG.skills : CFG.skills.filter((s) => s.category === filter);

  for (const s of list) {
    const card = document.createElement("article");
    card.className = "skill-card glass-panel spotlight-card tilt-card";
    card.dataset.tiltMax = "11";
    card.style.setProperty("--skill-accent", s.accent);

    const top = document.createElement("div");
    top.className = "skill-top";

    const badge = document.createElement("span");
    badge.className = "skill-icon mono";
    badge.textContent = s.icon;

    const pct = document.createElement("span");
    pct.className = "skill-pct mono";
    pct.textContent = `${s.level}%`;

    top.append(badge, pct);

    const name = document.createElement("h3");
    name.textContent = s.name;

    const detail = document.createElement("p");
    detail.textContent = s.detail;

    const bar = document.createElement("div");
    bar.className = "skill-bar";
    const fill = document.createElement("div");
    fill.className = "skill-bar-fill";
    fill.style.width = `${s.level}%`;
    bar.appendChild(fill);

    card.append(top, name, detail, bar);
    grid.appendChild(card);
  }
  bindInteractiveCards(grid);
}

function initCodeTabs() {
  const codeEl = qs("#code-content");
  const copyBtn = qs("#copy-code-btn");
  let activeKey = "profile";
  codeEl.textContent = CFG.codeTabs[activeKey];

  qsa(".code-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeKey = btn.dataset.tab;
      codeEl.textContent = CFG.codeTabs[activeKey] || "";
      qsa(".code-tab").forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
    });
  });

  copyBtn.addEventListener("click", () => {
    copyText(CFG.codeTabs[activeKey] || "", `Copied ${activeKey} snippet`);
  });
}

function initTypewriter() {
  const target = qs("#typewriter");
  const roles = CFG.typedRoles;
  if (!target || !roles.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    target.textContent = roles[0];
    return;
  }
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = false;

  const tick = () => {
    const word = roles[roleIdx];
    if (!deleting) {
      charIdx++;
      target.textContent = word.slice(0, charIdx);
      if (charIdx >= word.length) {
        deleting = true;
        window.setTimeout(tick, 2200);
        return;
      }
      window.setTimeout(tick, 48);
    } else {
      charIdx--;
      target.textContent = word.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        window.setTimeout(tick, 320);
        return;
      }
      window.setTimeout(tick, 26);
    }
  };
  window.setTimeout(() => {
    deleting = true;
    tick();
  }, 2400);
}

let lastFocusedBeforeModal = null;
function openProjectModal(project) {
  const modal = qs("#project-modal");
  lastFocusedBeforeModal = document.activeElement;

  qs("#modal-tag").textContent = project.tag;
  qs("#modal-title").textContent = project.title;
  qs("#modal-desc").textContent = project.summary;

  const bullets = qs("#modal-bullets");
  bullets.replaceChildren();
  for (const b of project.bullets || []) {
    const li = document.createElement("li");
    li.textContent = b;
    bullets.appendChild(li);
  }

  const tags = qs("#modal-tags");
  tags.replaceChildren();
  for (const t of project.tags || []) {
    const span = document.createElement("span");
    span.className = "tag mono";
    span.textContent = t;
    tags.appendChild(span);
  }

  const actions = qs("#modal-actions");
  actions.replaceChildren();
  if (project.liveUrl) {
    const a = document.createElement("a");
    a.className = "btn btn-primary btn-sm";
    a.href = project.liveUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Open Live";
    actions.appendChild(a);
  }
  if (project.repoUrl) {
    const a = document.createElement("a");
    a.className = "btn btn-secondary btn-sm";
    a.href = project.repoUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "View on GitHub";
    actions.appendChild(a);
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
  }
}

function initModal() {
  const modal = qs("#project-modal");
  const closeBtn = qs("#modal-close");

  const closeModal = () => {
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
    lastFocusedBeforeModal?.focus?.();
  };

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  modal.addEventListener("close", () => {
    lastFocusedBeforeModal?.focus?.();
  });
}

async function fetchLiveRepos() {
  const container = qs("#repos-grid");
  const fallback = [
    {
      name: "syedali527.github.io",
      description: "Full interactive 3D WebGL developer portfolio with Three.js & GitHub API sync.",
      language: "JavaScript",
      stargazers_count: 0,
      html_url: "https://github.com/syedali527/syedali527.github.io",
      updated_at: new Date().toISOString(),
    },
    {
      name: "syedali527",
      description: "Software Developer | Full-Stack Development | Building Modern Web Applications & Innovative Digital Solutions",
      language: "SVG / Python",
      stargazers_count: 0,
      html_url: "https://github.com/syedali527/syedali527",
      updated_at: new Date().toISOString(),
    },
    {
      name: "ali",
      description: "Starter workspace repository on GitHub.",
      language: null,
      stargazers_count: 0,
      html_url: "https://github.com/syedali527/ali",
      updated_at: "2025-02-07T14:43:48Z",
    },
  ];

  let repos = fallback;
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(CFG.username)}/repos?sort=updated&per_page=12`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) repos = data;
    }
  } catch {
    // Use fallback gracefully if offline or rate-limited
  }

  container.replaceChildren();
  for (const r of repos.slice(0, 6)) {
    const card = document.createElement("a");
    card.className = "repo-card glass-panel spotlight-card";
    card.href = r.html_url || CFG.githubUrl;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const top = document.createElement("div");
    top.className = "repo-top";

    const title = document.createElement("strong");
    title.className = "mono";
    title.textContent = r.name;

    const arrow = document.createElement("span");
    arrow.className = "repo-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    top.append(title, arrow);

    const desc = document.createElement("p");
    desc.textContent = r.description || "Repository hosted on GitHub.";

    const meta = document.createElement("div");
    meta.className = "repo-meta mono";

    const lang = document.createElement("span");
    lang.textContent = r.language || "Code";

    const stars = document.createElement("span");
    stars.textContent = `★ ${Number(r.stargazers_count || 0)}`;

    const updated = document.createElement("span");
    const d = new Date(r.updated_at || Date.now());
    updated.textContent = Number.isNaN(d.getTime())
      ? ""
      : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });

    meta.append(lang, stars, updated);
    card.append(top, desc, meta);
    container.appendChild(card);
  }
  bindInteractiveCards(container);
}

function bindInteractiveCards(root = document) {
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduced) return;

  qsa(".spotlight-card", root).forEach((card) => {
    if (card.dataset.spotBound) return;
    card.dataset.spotBound = "1";
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  qsa(".tilt-card", root).forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = "1";
    const maxDeg = Number(card.dataset.tiltMax || 8);

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translateZ(6px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  qsa(".magnetic", root).forEach((btn) => {
    if (btn.dataset.magBound) return;
    btn.dataset.magBound = "1";
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

function initCustomCursor() {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dot = qs("#cursor-dot");
  const ring = qs("#cursor-ring");
  if (!dot || !ring) return;

  let mx = -100, my = -100;
  let rx = -100, ry = -100;
  let visible = false;

  document.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    if (!visible) {
      visible = true;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    }
    const interactive = e.target.closest("a, button, [role='button'], input, textarea");
    ring.classList.toggle("active", Boolean(interactive));
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    visible = false;
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  });

  const animate = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

function initContactForm() {
  const form = qs("#contact-form");
  const feedback = qs("#form-feedback");
  const submitLabel = qs("#submit-label");

  if (CFG.email) {
    submitLabel.textContent = "Send via Email Client";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = qs("#sender-name").value.trim();
    const contact = qs("#sender-email").value.trim();
    const msg = qs("#sender-msg").value.trim();

    if (!name || !contact || !msg) {
      feedback.textContent = "Please fill in all fields.";
      feedback.className = "form-feedback mono err";
      return;
    }

    const formatted = `Hi ${CFG.name},\n\nFrom: ${name} (${contact})\n\n${msg}\n\n— Sent via ${CFG.portfolioUrl}`;
    if (CFG.email) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(formatted);
      window.location.href = `mailto:${CFG.email}?subject=${subject}&body=${body}`;
      feedback.textContent = "Opening your email client...";
      feedback.className = "form-feedback mono ok";
    } else {
      await copyText(formatted, "Message brief copied to clipboard");
      feedback.textContent = "Brief copied! Paste it in a message or connect via GitHub.";
      feedback.className = "form-feedback mono ok";
    }
    form.reset();
  });
}

function initScrollAndNav(sceneApi) {
  const header = qs("#site-header");
  const bar = qs("#scroll-progress-bar");
  const railFill = qs("#timeline-rail-fill");
  const timeline = qs("#timeline");
  const navLinks = qsa(".nav-link");
  const menuToggle = qs("#menu-toggle");
  const navDrawer = qs("#nav-links");

  menuToggle.addEventListener("click", () => {
    const open = navDrawer.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  navDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navDrawer.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.transform = `scaleX(${Math.min(1, y / max)})`;

    if (timeline && railFill) {
      const rect = timeline.getBoundingClientRect();
      const total = Math.max(1, rect.height);
      const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - rect.top) / total));
      railFill.style.transform = `scaleY(${progress})`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal observer
  const revealObs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 }
  );
  qsa(".reveal").forEach((el) => revealObs.observe(el));

  // Active section spy -> sync navbar + 3D camera waypoints
  const sectionObs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.id;
      sceneApi?.setSection(id);
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    },
    { threshold: [0.22, 0.45, 0.65], rootMargin: "-15% 0px -30% 0px" }
  );
  qsa("main section[id]").forEach((sec) => sectionObs.observe(sec));
}

function initHudControls(sceneApi) {
  const modeLabel = qs("#telemetry-mode-label");
  const pauseBtn = qs("#toggle-motion");

  if (sceneApi.isPaused()) {
    pauseBtn.textContent = "Play";
    pauseBtn.setAttribute("aria-pressed", "true");
  }

  qsa("[data-scene-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.sceneMode;
      sceneApi.setMode(mode);
      if (modeLabel) modeLabel.textContent = MODE_LABELS[mode] || mode;
      qsa("[data-scene-mode]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      showToast(`3D Scene -> ${MODE_LABELS[mode] || mode}`);
    });
  });

  pauseBtn.addEventListener("click", () => {
    const isPaused = sceneApi.togglePaused();
    pauseBtn.textContent = isPaused ? "Play" : "Pause";
    pauseBtn.setAttribute("aria-pressed", String(isPaused));
    showToast(isPaused ? "3D Motion Paused" : "3D Motion Resumed");
  });
}

function dismissLoader() {
  const loader = qs("#loader");
  if (!loader) return;
  window.setTimeout(() => {
    loader.classList.add("done");
    window.setTimeout(() => loader.remove(), 650);
  }, 420);
}

async function boot() {
  hydrateContent();
  renderSkills("all");
  initCodeTabs();
  initTypewriter();
  initModal();
  initContactForm();
  initCustomCursor();

  qsa(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      qsa(".filter-pill").forEach((p) => {
        const active = p === pill;
        p.classList.toggle("active", active);
        p.setAttribute("aria-selected", String(active));
      });
      renderSkills(filter);
    });
  });

  qs("#copy-handle-btn").addEventListener("click", () => {
    copyText(CFG.handle, `Copied ${CFG.handle}`);
  });

  bindInteractiveCards(document);

  const canvas = qs("#bg-canvas");
  const sceneApi = await initScene3D(canvas, (engineLabel) => {
    const labelEl = qs("#renderer-label");
    if (labelEl) labelEl.textContent = engineLabel;
  });

  initScrollAndNav(sceneApi);
  initHudControls(sceneApi);
  fetchLiveRepos();
  dismissLoader();
}

boot();
