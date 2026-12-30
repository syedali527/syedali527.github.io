/**
 * Developer-Mode Portfolio Configuration — edit this single file to customize everything.
 */
export const PORTFOLIO_CONFIG = {
  username: "syedali527",
  name: "Syed Ali",
  handle: "@syedali527",
  roleLine: "Software Developer | Full-Stack Development",
  status: "SYSTEM: ONLINE · 200 OK · OPEN TO COLLAB",
  email: "", // Add your real email (e.g. "you@domain.com") to enable mailto chip & form send.
  githubUrl: "https://github.com/syedali527",
  portfolioUrl: "https://syedali527.github.io/",

  summary:
    "Full-Stack Software Developer building modern web applications, clean APIs, and interactive 3D developer experiences powered by WebGL, code architecture, and automation.",

  typedRoles: [
    "build --stack=full --ui=3d-webgl",
    "deploy --apps=modern --apis=clean",
    "ship --solutions=innovative --live",
    "open --terminal --try='mode cube'",
  ],

  about: [
    "I engineer modern full-stack web applications from crisp, terminal-inspired frontends down to reliable backend APIs and data models. Every project focuses on clean code, speed, and real usability.",
    "This site runs in Developer Mode: a procedural 3D laptop displaying live-highlighted code, switchable Code Cube and Server Rack scenes, an interactive CLI terminal, and live GitHub REST API sync.",
  ],

  highlights: [
    { value: "full-stack", label: "frontend • apis • data" },
    { value: "webgl-3d", label: "laptop • cube • server" },
    { value: "live-cli", label: "interactive shell built-in" },
    { value: "auto-ci", label: "github actions & pages" },
  ],

  codeTabs: {
    profile: `// developer/profile.ts
export const developer = {
  name: "Syed Ali",
  github: "github.com/syedali527",
  role: "Full-Stack Software Developer",
  theme: "developer-mode",
  focus: [
    "Modern web apps & scalable APIs",
    "Interactive 3D computer & terminal UI",
    "Clean architecture & automation",
  ],
  status: "200 OK",
} as const;`,
    stack: `{
  "frontend": ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js"],
  "graphics": ["Three.js", "WebGL", "CanvasTexture", "SVG + SMIL"],
  "backend": ["Node.js", "Python", "REST APIs"],
  "data": ["PostgreSQL", "MongoDB"],
  "tooling": ["Git", "GitHub Actions", "Docker", "VS Code"]
}`,
    mindset: `# engineering-mindset.md

- Readability beats clever one-liners.
- Pair strong engineering with memorable developer UX.
- Automate deploys, telemetry, and repetitive chores.
- Keep accessibility & performance first-class.
- Always leave the repo cleaner than you found it.`,
  },

  skills: [
    { name: "TypeScript & JS", category: "frontend", level: 92, detail: "ES modules, async flows, strict types, DOM engines", icon: "TS", accent: "#38bdf8" },
    { name: "React & Next.js", category: "frontend", level: 88, detail: "Component architecture, routing, state management", icon: "RE", accent: "#00ff88" },
    { name: "Three.js & WebGL", category: "frontend", level: 86, detail: "3D workstation rigs, CanvasTexture, shaders & motion", icon: "3D", accent: "#fbbf24" },
    { name: "HTML5 & Modern CSS", category: "frontend", level: 94, detail: "Responsive grids, IDE chrome, CRT polish, a11y", icon: "UI", accent: "#34d399" },
    { name: "Node.js", category: "backend", level: 86, detail: "RESTful services, auth pipelines, server tooling", icon: "ND", accent: "#00ff88" },
    { name: "Python", category: "backend", level: 84, detail: "Automation, APIs, SVG math generators, scripting", icon: "PY", accent: "#fbbf24" },
    { name: "REST APIs", category: "backend", level: 90, detail: "Predictable schemas, caching, error handling", icon: "AP", accent: "#38bdf8" },
    { name: "PostgreSQL", category: "data", level: 80, detail: "Relational design, indexes, SQL optimization", icon: "PG", accent: "#38bdf8" },
    { name: "MongoDB", category: "data", level: 78, detail: "Document modeling, aggregations, JSON pipelines", icon: "MG", accent: "#00ff88" },
    { name: "Git & GitHub", category: "tooling", level: 90, detail: "Branching, code review, Pages hosting, PR flows", icon: "GT", accent: "#f97316" },
    { name: "GitHub Actions", category: "tooling", level: 82, detail: "Scheduled telemetry cron & automated deployments", icon: "CI", accent: "#38bdf8" },
    { name: "Docker", category: "tooling", level: 76, detail: "Containerized local dev & reproducible builds", icon: "DK", accent: "#00ff88" },
  ],

  featuredProjects: [
    {
      id: "portfolio-3d",
      tag: "DEPLOYED // WORKSTATION",
      title: "3D Developer Workstation Portfolio",
      summary:
        "Procedural Three.js laptop with a live-animated IDE screen texture, backlit mechanical keyboard, floating holo code panels, Matrix Code Cube, Server Rack mode, and interactive CLI shell.",
      tags: ["Three.js", "WebGL", "CanvasTexture", "CLI", "Pages"],
      accent: "green",
      liveUrl: "https://syedali527.github.io/",
      repoUrl: "https://github.com/syedali527/syedali527.github.io",
      bullets: [
        "Built 100% procedurally in Three.js — zero external .glb assets that could fail to load.",
        "Live IDE code window rendered onto the 3D laptop display using a throttled CanvasTexture painter.",
        "Built-in interactive terminal (`help`, `whoami`, `stack`, `mode cube`, `mode server`, `mode laptop`) controls the live 3D scene.",
        "Automatic Canvas 2D wireframe cube fallback and full prefers-reduced-motion support.",
      ],
    },
    {
      id: "github-profile-3d",
      tag: "AUTOMATED // TERMINAL",
      title: "Developer-Mode GitHub Profile",
      summary:
        "Self-hosted GitHub profile README featuring an animated isometric 3D laptop terminal SVG, PCB circuit stack bus visualizer, htop-style live metrics card, and daily GitHub Actions cron.",
      tags: ["SVG", "SMIL 3D", "Python", "Actions"],
      accent: "sky",
      liveUrl: "https://github.com/syedali527",
      repoUrl: "https://github.com/syedali527/syedali527",
      bullets: [
        "Pure Python stdlib generators create crisp, zero-outage SVGs stored directly in the repository.",
        "Rotating 3D wireframe hologram cube computed via perspective projection matrices and SMIL keyframes.",
        "Daily GitHub Actions workflow queries the REST API and commits refreshed repo/star/language metrics.",
      ],
    },
    {
      id: "next-build-slot",
      tag: "SLOT // NEXT_REPO",
      title: "Full-Stack Project Slot",
      summary:
        "Ready-to-edit slot reserved for your next full-stack app or API — replace the copy and URLs inside js/data.js whenever you ship.",
      tags: ["Customizable", "Full-Stack", "API", "DB"],
      accent: "amber",
      liveUrl: "",
      repoUrl: "https://github.com/syedali527?tab=repositories",
      bullets: [
        "Update the object with id 'next-build-slot' inside js/data.js to showcase your next live deployment.",
        "New public repositories created under @syedali527 also appear automatically in public_repositories/ below.",
      ],
    },
  ],

  journey: [
    { step: "01", title: "spec_&_architecture()", meta: "STAGE: DESIGN", description: "Map out user journeys, data schemas, REST contracts, and component boundaries before coding." },
    { step: "02", title: "build_interface_3d()", meta: "STAGE: FRONTEND", description: "Craft responsive IDE-clean UIs, accessible keyboard flows, and lightweight WebGL 3D scenes." },
    { step: "03", title: "wire_apis_&_data()", meta: "STAGE: BACKEND", description: "Connect server endpoints, persistence layers, error handling, and clean validation." },
    { step: "04", title: "test_ci_&_deploy()", meta: "STAGE: RELEASE", description: "Verify rendering, responsiveness, reduced motion, and ship via GitHub Pages & Actions." },
  ],
};
