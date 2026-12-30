# Syed Ali — 3D Animated Developer Portfolio (`syedali527.github.io`)

Interactive full-viewport 3D WebGL portfolio built with **Three.js**, modern HTML5/CSS3 glassmorphism, scroll-driven camera choreography, 3D tilt cards, and live GitHub repository sync.

## Features

- **Interactive Three.js WebGL Scene** with three switchable modes (`Core`, `Torus`, `Matrix`), orbital satellites, rippling horizon grid, click shockwave pulse, pointer parallax, and scroll-linked camera waypoints.
- **Automatic Canvas 2D Fallback** if WebGL or the Three.js CDN is unavailable.
- **Live GitHub API Sync** automatically loads public repositories from `@syedali527`.
- **Single-File Customization** — edit `js/data.js` to update your bio, email, skills, featured projects, and timeline.
- **Accessibility & Performance** — semantic landmarks, native `<dialog>` modal, focus-visible rings, tab-visibility render pause, capped DPR, and full `prefers-reduced-motion` support.

## Customize

Edit [`js/data.js`](./js/data.js):

- Set `email` to enable direct `mailto:` links and the email contact chip.
- Update `skills`, `featuredProjects`, and `typedRoles` with your real projects and stack.
- Push to `main` — GitHub Pages updates `https://syedali527.github.io/` automatically.
