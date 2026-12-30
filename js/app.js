import { PORTFOLIO_CONFIG as CFG } from "./data.js";
import { initScene3D } from "./scene3d.js";

const MODE_LABELS = {
  laptop: "Dev Laptop",
  cube: "Code Cube",
  server: "Server Rack",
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
    chip.href = `mailto:${CFG.email}`;
    qs("#direct-email-text").textContent = CFG.email;
    chip.hidden = false;
  }

  const highlightsGrid = qs("#highlights-grid");
  highlightsGrid.replaceChildren();
  for (const item of CFG.highlights) {
    const card = document.createElement("div");
    card.className = "highlight-card glass-panel tilt-card";
    card.dataset.tiltMax = "9";
    const strong = document.createElement("strong");
    strong.textContent = item.value;
    const span = document.createElement("span");
    span.className = "mono";
    span.textContent = item.label;
    card.append(strong, span);
    highlightsGrid.appendChild(card);
  }

  const projGrid = qs("#featured-projects");
  projGrid.replaceChildren();
  for (const p of CFG.featuredProjects) {
    const card = document.createElement("article");
    card.className = `project-card glass-panel spotlight-card tilt-card accent-${p.accent || "green"}`;
    card.dataset.tiltMax = "6";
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
    foot.textContent = "$ cat README.md →";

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
    card.dataset.tiltMax = "9";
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

function setSceneModeUI(sceneApi, mode) {
  sceneApi?.setMode(mode);
  const label = qs("#telemetry-mode-label");
  if (label) label.textContent = MODE_LABELS[mode] || mode;
  qsa("[data-scene-mode]").forEach((b) => {
    const active = b.dataset.sceneMode === mode;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
}

function initIdeAndTerminal(sceneApi) {
  const termPane = qs("#terminal-pane");
  const codePane = qs("#code-pane");
  const codeEl = qs("#code-content");
  const copyBtn = qs("#copy-code-btn");
  const out = qs("#cli-output");
  const form = qs("#cli-form");
  const input = qs("#cli-input");
  let activeTab = "terminal";

  const appendLine = (text, cls = "") => {
    const div = document.createElement("div");
    div.className = `cli-line ${cls}`.trim();
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  };

  appendLine("syedali527@dev-station // interactive shell v2.0", "ok");
  appendLine("Type 'help' for commands or click a chip below.", "info");

  const runCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    appendLine(`syed@dev:~$ ${cmd}`, "cmd");
    const lower = cmd.toLowerCase();

    if (lower === "help") {
      appendLine("Commands:\n  whoami        developer bio\n  ls            list sections\n  stack         core tech modules\n  repos         GitHub profile link\n  mode laptop   3D developer laptop\n  mode cube     3D matrix code cube\n  mode server   3D server rack cluster\n  pause / play  toggle 3D motion\n  contact       jump to message composer\n  clear         clear terminal");
    } else if (lower === "whoami") {
      appendLine(`${CFG.name} (${CFG.handle})\n${CFG.roleLine}\n${CFG.summary}`, "ok");
    } else if (lower === "ls") {
      appendLine("01_about.ts   02_stack.json   03_repos/   04_ci.yml   05_msg.sh", "info");
    } else if (lower === "stack") {
      appendLine("frontend : TypeScript, React, Next.js, Three.js, HTML5, CSS3\nbackend  : Node.js, Python, REST APIs\ndata     : PostgreSQL, MongoDB\ntooling  : Git, GitHub Actions, Docker");
    } else if (lower === "repos") {
      appendLine(`Opening ${CFG.githubUrl}?tab=repositories ...`, "ok");
      window.open(`${CFG.githubUrl}?tab=repositories`, "_blank", "noopener,noreferrer");
    } else if (lower === "contact") {
      appendLine("Scrolling to 05_msg.sh ...", "info");
      qs("#contact")?.scrollIntoView({ behavior: "smooth" });
    } else if (lower === "mode laptop" || lower === "laptop") {
      setSceneModeUI(sceneApi, "laptop");
      appendLine("✓ 3D scene switched -> Dev Laptop", "ok");
    } else if (lower === "mode cube" || lower === "cube") {
      setSceneModeUI(sceneApi, "cube");
      appendLine("✓ 3D scene switched -> Matrix Code Cube", "ok");
    } else if (lower === "mode server" || lower === "server") {
      setSceneModeUI(sceneApi, "server");
      appendLine("✓ 3D scene switched -> Server Rack Cluster", "ok");
    } else if (lower === "pause") {
      sceneApi?.setPaused(true);
      qs("#toggle-motion").textContent = "Play";
      appendLine("3D motion paused.", "info");
    } else if (lower === "play" || lower === "resume") {
      sceneApi?.setPaused(false);
      qs("#toggle-motion").textContent = "Pause";
      appendLine("3D motion resumed.", "ok");
    } else if (lower === "clear") {
      out.replaceChildren();
    } else {
      appendLine(`command not found: ${cmd} — try 'help'`, "err");
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    runCommand(input.value);
    input.value = "";
  });
  qsa(".cli-chip").forEach((chip) => {
    chip.addEventListener("click", () => runCommand(chip.dataset.cmd));
  });

  qsa(".code-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      qsa(".code-tab").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (activeTab === "terminal") {
        termPane.hidden = false;
        codePane.hidden = true;
      } else {
        termPane.hidden = true;
        codePane.hidden = false;
        codeEl.textContent = CFG.codeTabs[activeTab] || "";
      }
    });
  });

  copyBtn.addEventListener("click", () => {
    if (activeTab === "terminal") {
      copyText(out.innerText, "Copied terminal log");
    } else {
      copyText(CFG.codeTabs[activeTab] || "", `Copied ${activeTab}`);
    }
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
        window.setTimeout(tick, 2400);
        return;
      }
      window.setTimeout(tick, 44);
    } else {
      charIdx--;
      target.textContent = word.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        window.setTimeout(tick, 300);
        return;
      }
      window.setTimeout(tick, 24);
    }
  };
  window.setTimeout(() => { deleting = true; tick(); }, 2500);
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
    a.className = "btn btn-primary btn-sm mono";
    a.href = project.liveUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "$ open live";
    actions.appendChild(a);
  }
  if (project.repoUrl) {
    const a = document.createElement("a");
    a.className = "btn btn-secondary btn-sm mono";
    a.href = project.repoUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "$ view source";
    actions.appendChild(a);
  }

  if (typeof modal.showModal === "function") modal.showModal();
  else modal.setAttribute("open", "");
}

function initModal() {
  const modal = qs("#project-modal");
  const closeModal = () => {
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
    lastFocusedBeforeModal?.focus?.();
  };
  qs("#modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener("close", () => lastFocusedBeforeModal?.focus?.());
}

async function fetchLiveRepos() {
  const container = qs("#repos-grid");
  const fallback = [
    { name: "syedali527.github.io", description: "Developer-mode 3D workstation portfolio with Three.js laptop & CLI.", language: "JavaScript", stargazers_count: 0, html_url: "https://github.com/syedali527/syedali527.github.io", updated_at: new Date().toISOString() },
    { name: "syedali527", description: "Animated developer terminal GitHub profile & daily telemetry workflow.", language: "Python", stargazers_count: 0, html_url: "https://github.com/syedali527/syedali527", updated_at: new Date().toISOString() },
    { name: "ali", description: "Starter workspace repository on GitHub.", language: null, stargazers_count: 0, html_url: "https://github.com/syedali527/ali", updated_at: "2025-02-07T14:43:48Z" },
  ];

  let repos = fallback;
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 5500) : 0;
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(CFG.username)}/repos?sort=updated&per_page=12`,
      { headers: { Accept: "application/vnd.github+json" }, signal: ctrl?.signal }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) repos = data;
    }
  } catch { /* fallback */ } finally {
    if (timer) clearTimeout(timer);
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
    title.textContent = `${r.name}/`;
    const arrow = document.createElement("span");
    arrow.className = "repo-arrow";
    arrow.textContent = "↗";
    top.append(title, arrow);

    const desc = document.createElement("p");
    desc.textContent = r.description || "Repository hosted on GitHub.";

    const meta = document.createElement("div");
    meta.className = "repo-meta mono";
    const lang = document.createElement("span");
    lang.textContent = r.language || "code";
    const stars = document.createElement("span");
    stars.textContent = `★ ${Number(r.stargazers_count || 0)}`;
    const updated = document.createElement("span");
    const d = new Date(r.updated_at || Date.now());
    updated.textContent = Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    meta.append(lang, stars, updated);

    card.append(top, desc, meta);
    container.appendChild(card);
  }
  bindInteractiveCards(container);
}

function bindInteractiveCards(root = document) {
  if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
    const maxDeg = Number(card.dataset.tiltMax || 7);
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translateZ(5px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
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
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

function initCustomCursor() {
  if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dot = qs("#cursor-dot");
  const ring = qs("#cursor-ring");
  if (!dot || !ring) return;
  let mx = -100, my = -100, rx = -100, ry = -100, vis = false;
  document.addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    if (!vis) { vis = true; dot.style.opacity = "1"; ring.style.opacity = "1"; }
    ring.classList.toggle("active", Boolean(e.target.closest("a, button, [role='button'], input, textarea")));
  }, { passive: true });
  document.addEventListener("pointerleave", () => { vis = false; dot.style.opacity = "0"; ring.style.opacity = "0"; });
  const loop = () => {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function initContactForm() {
  const form = qs("#contact-form");
  const feedback = qs("#form-feedback");
  if (CFG.email) qs("#submit-label").textContent = "$ send --via-email";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = qs("#sender-name").value.trim();
    const contact = qs("#sender-email").value.trim();
    const msg = qs("#sender-msg").value.trim();
    if (!name || !contact || !msg) {
      feedback.textContent = "error: all fields are required";
      feedback.className = "form-feedback mono err";
      return;
    }
    const formatted = `Hi ${CFG.name},\n\nFrom: ${name} (${contact})\n\n${msg}\n\n— Sent via ${CFG.portfolioUrl}`;
    if (CFG.email) {
      window.location.href = `mailto:${CFG.email}?subject=${encodeURIComponent(`Inquiry from ${name}`)}&body=${encodeURIComponent(formatted)}`;
      feedback.textContent = "opening email client...";
      feedback.className = "form-feedback mono ok";
    } else {
      await copyText(formatted, "✓ message brief copied");
      feedback.textContent = "200 OK — brief copied to clipboard";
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
      const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - rect.top) / Math.max(1, rect.height)));
      railFill.style.transform = `scaleY(${progress})`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          revealObs.unobserve(en.target);
        }
      }
    }, { threshold: 0.04, rootMargin: "0px 0px -4% 0px" });
    qsa(".reveal").forEach((el) => revealObs.observe(el));

    // Safety fallback: ensure no section stays stuck at opacity 0 on short/tall/slow screens.
    window.setTimeout(() => {
      qsa(".reveal:not(.in-view)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.15) el.classList.add("in-view");
      });
    }, 900);
    window.setTimeout(() => {
      qsa(".reveal:not(.in-view)").forEach((el) => el.classList.add("in-view"));
    }, 2400);

    const sectionObs = new IntersectionObserver((entries) => {
      const vis = entries.filter((en) => en.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!vis) return;
      const id = vis.target.id;
      sceneApi?.setSection(id);
      navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
    }, { threshold: [0.15, 0.4, 0.65], rootMargin: "-12% 0px -28% 0px" });
    qsa("main section[id]").forEach((sec) => sectionObs.observe(sec));
  } else {
    qsa(".reveal").forEach((el) => el.classList.add("in-view"));
  }
}

function initHudControls(sceneApi) {
  const pauseBtn = qs("#toggle-motion");
  if (sceneApi.isPaused()) {
    pauseBtn.textContent = "Play";
    pauseBtn.setAttribute("aria-pressed", "true");
  }
  qsa("[data-scene-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.sceneMode;
      setSceneModeUI(sceneApi, mode);
      showToast(`$ mode ${mode}`);
    });
  });
  pauseBtn.addEventListener("click", () => {
    const p = sceneApi.togglePaused();
    pauseBtn.textContent = p ? "Play" : "Pause";
    pauseBtn.setAttribute("aria-pressed", String(p));
    showToast(p ? "3D paused" : "3D resumed");
  });
}

function dismissLoader() {
  const loader = qs("#loader");
  if (!loader) return;
  window.setTimeout(() => {
    loader.classList.add("done");
    window.setTimeout(() => loader.remove(), 600);
  }, 420);
}

function createSceneProxy() {
  let target = null;
  let pendingMode = null;
  let pendingSection = "hero";
  let pendingPaused = null;
  return {
    attach(api) {
      target = api;
      if (pendingSection) api.setSection(pendingSection);
      if (pendingMode) api.setMode(pendingMode);
      if (pendingPaused !== null) api.setPaused(pendingPaused);
    },
    setMode(mode) {
      pendingMode = mode;
      target?.setMode(mode);
    },
    setSection(id) {
      pendingSection = id;
      target?.setSection(id);
    },
    setPaused(next) {
      pendingPaused = Boolean(next);
      return target ? target.setPaused(pendingPaused) : pendingPaused;
    },
    togglePaused() {
      const next = target ? target.togglePaused() : !Boolean(pendingPaused);
      pendingPaused = next;
      return next;
    },
    isPaused() {
      return target ? target.isPaused() : Boolean(pendingPaused);
    },
  };
}

function safeRun(label, fn) {
  try {
    fn();
  } catch (err) {
    console.error(`[portfolio] ${label} failed:`, err);
  }
}

function boot() {
  window.__PORTFOLIO_BOOTED = true;
  const sceneProxy = createSceneProxy();

  // 1. Render ALL UI immediately — never block on Three.js CDN!
  safeRun("hydrateContent", hydrateContent);
  safeRun("renderSkills", () => renderSkills("all"));
  safeRun("initTypewriter", initTypewriter);
  safeRun("initModal", initModal);
  safeRun("initContactForm", initContactForm);
  safeRun("initCustomCursor", initCustomCursor);
  safeRun("initIdeAndTerminal", () => initIdeAndTerminal(sceneProxy));
  safeRun("initScrollAndNav", () => initScrollAndNav(sceneProxy));
  safeRun("initHudControls", () => initHudControls(sceneProxy));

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

  qs("#copy-handle-btn")?.addEventListener("click", () => copyText(CFG.handle, `Copied ${CFG.handle}`));
  safeRun("bindInteractiveCards", () => bindInteractiveCards(document));

  // Dismiss loader fast (UI is already ready) & stream GitHub repos in parallel.
  fetchLiveRepos().catch((err) => console.warn("[portfolio] repos fallback:", err));
  dismissLoader();

  // 2. Load 3D WebGL engine asynchronously with automatic 7.5s timeout + Canvas 2D fallback.
  const labelEl = qs("#renderer-label");
  if (labelEl) labelEl.textContent = "LOADING 3D...";
  initScene3D(qs("#bg-canvas"), (label, isPaused) => {
    if (labelEl) labelEl.textContent = label;
    const pauseBtn = qs("#toggle-motion");
    if (pauseBtn && isPaused) {
      pauseBtn.textContent = "Play";
      pauseBtn.setAttribute("aria-pressed", "true");
    }
  })
    .then((api) => sceneProxy.attach(api))
    .catch((err) => {
      console.error("[portfolio] scene3d error:", err);
      if (labelEl) labelEl.textContent = "2D FALLBACK";
    });
}

boot();
