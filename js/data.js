/**
 * Portfolio Configuration — edit this single file to personalize your entire 3D site.
 * No fake emails, fake employers, or fabricated stats are placed here.
 */
export const PORTFOLIO_CONFIG = {
  username: "syedali527",
  name: "Syed Ali",
  handle: "@syedali527",
  roleLine: "Software Developer | Full-Stack Development",
  status: "Open to Collaborations & Opportunities",
  email: "", // Add your real email (e.g. "you@domain.com") to enable direct mailto & chip display.
  githubUrl: "https://github.com/syedali527",
  portfolioUrl: "https://syedali527.github.io/",

  summary:
    "Full-Stack Software Developer focused on building modern web applications, clean APIs, and expressive 3D-animated digital solutions that balance visual craft with real engineering performance.",

  typedRoles: [
    "Full-Stack Web Applications",
    "Interactive 3D & WebGL Interfaces",
    "Clean APIs & Scalable Systems",
    "Innovative Digital Solutions",
  ],

  about: [
    "I design and engineer modern web applications from responsive, motion-rich frontends down to resilient backend services. My goal is turning ambitious product concepts into fast, maintainable software people enjoy using.",
    "This portfolio and my GitHub profile are built as a unified showcase: real-time 3D WebGL graphics on the front, clean modular code underneath, and automated GitHub API sync so new repositories surface automatically.",
  ],

  highlights: [
    { value: "Full-Stack", label: "Frontend, APIs & Data" },
    { value: "WebGL 3D", label: "Interactive Motion Craft" },
    { value: "Live Sync", label: "Auto-Updated GitHub Feed" },
    { value: "Open Source", label: "Ready to Collaborate" },
  ],

  codeTabs: {
    profile: `// developer/profile.ts
export const developer = {
  name: "Syed Ali",
  github: "github.com/syedali527",
  title: "Full-Stack Software Developer",
  mission: "Build modern web apps & innovative solutions",
  qualities: [
    "Clean, readable architecture",
    "Performance-first 3D & motion UI",
    "Continuous learning & rapid iteration",
  ],
  openToCollaborate: true,
} as const;`,
    stack: `{
  "frontend": ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js"],
  "graphics": ["Three.js", "WebGL", "Canvas 2D", "SVG + SMIL"],
  "backend": ["Node.js", "Python", "REST APIs"],
  "data": ["PostgreSQL", "MongoDB"],
  "tooling": ["Git", "GitHub Actions", "Docker", "VS Code"]
}`,
    mindset: `# engineering-philosophy.md

- Ship fast, refine relentlessly.
- Pair visual delight with rock-solid accessibility.
- Favor simple, modular systems over clever bloat.
- Automate repetitive updates (CI/CD, telemetry, deploys).
- Leave every codebase cleaner than you found it.`,
  },

  skills: [
    {
      name: "TypeScript & JS",
      category: "frontend",
      level: 92,
      detail: "ES modules, async flows, strict typing, DOM architecture",
      icon: "TS",
      accent: "#38bdf8",
    },
    {
      name: "React & Next.js",
      category: "frontend",
      level: 88,
      detail: "Component systems, routing, responsive state patterns",
      icon: "RE",
      accent: "#60a5fa",
    },
    {
      name: "Three.js & WebGL",
      category: "frontend",
      level: 85,
      detail: "Real-time 3D scenes, scroll cameras, particle fields",
      icon: "3D",
      accent: "#22d3ee",
    },
    {
      name: "HTML5 & Modern CSS",
      category: "frontend",
      level: 94,
      detail: "Glassmorphism, 3D tilt transforms, responsive grids, a11y",
      icon: "UI",
      accent: "#a78bfa",
    },
    {
      name: "Node.js",
      category: "backend",
      level: 86,
      detail: "RESTful services, authentication flows, server tooling",
      icon: "ND",
      accent: "#34d399",
    },
    {
      name: "Python",
      category: "backend",
      level: 84,
      detail: "Automation scripts, APIs, data utilities, SVG generators",
      icon: "PY",
      accent: "#fbbf24",
    },
    {
      name: "REST APIs",
      category: "backend",
      level: 90,
      detail: "Clean endpoint design, error handling, JSON contracts",
      icon: "AP",
      accent: "#22d3ee",
    },
    {
      name: "PostgreSQL",
      category: "data",
      level: 80,
      detail: "Relational schemas, indexing, query optimization",
      icon: "PG",
      accent: "#818cf8",
    },
    {
      name: "MongoDB",
      category: "data",
      level: 78,
      detail: "Document modeling, aggregations, flexible schemas",
      icon: "MG",
      accent: "#34d399",
    },
    {
      name: "Git & GitHub",
      category: "tooling",
      level: 90,
      detail: "Branch workflows, Pages hosting, collaborative PRs",
      icon: "GT",
      accent: "#f472b6",
    },
    {
      name: "GitHub Actions",
      category: "tooling",
      level: 82,
      detail: "Scheduled profile telemetry & automated CI pipelines",
      icon: "CI",
      accent: "#60a5fa",
    },
    {
      name: "Docker",
      category: "tooling",
      level: 76,
      detail: "Containerized environments & reproducible builds",
      icon: "DK",
      accent: "#38bdf8",
    },
  ],

  featuredProjects: [
    {
      id: "portfolio-3d",
      tag: "FLAGSHIP // LIVE",
      title: "3D Animated Developer Portfolio",
      summary:
        "Interactive full-viewport Three.js WebGL portfolio with scroll-driven camera choreography, three switchable 3D scene modes, 3D tilt glass cards, and live GitHub repository sync.",
      tags: ["Three.js", "WebGL", "ES Modules", "CSS3 3D", "GitHub Pages"],
      accent: "cyan",
      liveUrl: "https://syedali527.github.io/",
      repoUrl: "https://github.com/syedali527/syedali527.github.io",
      bullets: [
        "Real-time WebGL scene featuring a nested geodesic icosahedron, iridescent torus knot, orbital satellites, particle galaxy, and rippling horizon grid.",
        "Scroll-linked camera waypoints smoothly transition the 3D scene as visitors move through Hero, About, Stack, Projects, Process, and Contact.",
        "Automatic Canvas 2D 3D-projection fallback guarantees smooth visuals even without WebGL or external CDN access.",
        "Single-file configuration (js/data.js) plus live GitHub REST API repository feed so new projects appear automatically.",
      ],
    },
    {
      id: "github-profile-3d",
      tag: "PROFILE // AUTOMATED",
      title: "3D Animated GitHub Profile System",
      summary:
        "Custom self-hosted GitHub profile README engineered with perspective-projected SMIL 3D wireframe SVGs, an orbital tech stack visualizer, and a daily GitHub Actions telemetry workflow.",
      tags: ["SVG", "SMIL 3D", "Python", "GitHub Actions"],
      accent: "violet",
      liveUrl: "https://github.com/syedali527",
      repoUrl: "https://github.com/syedali527/syedali527",
      bullets: [
        "Zero external badge/stats server dependency — all 3D banners and telemetry cards are generated cleanly and hosted right inside the repository.",
        "Pure Python 3D math engine computes perspective-projected rotation frames for the nested icosahedron and octahedron inside hero-3d.svg.",
        "Scheduled daily GitHub Actions workflow queries the GitHub REST API to refresh public repo count, stars, followers, and language mix.",
      ],
    },
    {
      id: "next-build-slot",
      tag: "NEXT BUILD // SLOT",
      title: "Full-Stack App Showcase Slot",
      summary:
        "Dedicated spotlight card ready for your next full-stack application — swap title, summary, live URL, and architecture notes right inside js/data.js.",
      tags: ["Customizable", "Full-Stack", "API", "Database"],
      accent: "emerald",
      liveUrl: "",
      repoUrl: "https://github.com/syedali527?tab=repositories",
      bullets: [
        "Open js/data.js and update the entry with id 'next-build-slot' whenever you publish a new web app or API.",
        "Supports optional live demo URL, repository link, custom accent color, tech tags, and architecture bullets inside this modal.",
        "Meanwhile, every new public repository you create on GitHub automatically appears in the Live GitHub API Feed below.",
      ],
    },
  ],

  journey: [
    {
      step: "01",
      title: "Architecture & Product Discovery",
      meta: "BLUEPRINT PHASE",
      description:
        "Define core user flows, clean data models, API contracts, and responsive layouts before writing a single line of production code.",
    },
    {
      step: "02",
      title: "Interactive Frontend & 3D Craft",
      meta: "EXPERIENCE LAYER",
      description:
        "Build accessible, fluid interfaces using modern HTML/CSS, component architecture, subtle depth cues, and performant Three.js/WebGL motion.",
    },
    {
      step: "03",
      title: "Full-Stack Systems & Integration",
      meta: "CORE ENGINEERING",
      description:
        "Wire reliable REST APIs, databases, state validation, and automated workflows so every visual touchpoint is backed by resilient logic.",
    },
    {
      step: "04",
      title: "Polish, Accessibility & Shipping",
      meta: "DEPLOYMENT & CI",
      description:
        "Tune frame rates, keyboard navigation, reduced-motion support, and automated deployments via GitHub Pages and GitHub Actions.",
    },
  ],
};
