/**
 * Developer-Mode 3D WebGL Engine for syedali527.github.io
 *
 * Modes:
 *   - "laptop" (default): Procedural 3D Developer Laptop with live animated
 *       IDE code screen (CanvasTexture), backlit keyboard deck, and orbiting
 *       holographic code panels.
 *   - "cube": Rotating translucent Matrix Code-Rain Cube + inner CPU octahedron
 *       + floating syntax glyph tokens.
 *   - "server": 3D Data-Center Server Rack with stacked blades, blinking
 *       emerald/amber activity LEDs, and glowing bus rails.
 *
 * Automatic Fallback: Canvas 2D perspective-projected wireframe terminal cube
 * if WebGL or Three.js CDN is unavailable.
 */

const SECTION_WAYPOINTS = {
  hero:     { camX: 0.0,  camY: 0.72, camZ: 8.8,  groupX: 2.55, groupY: -0.15, groupScale: 1.00, rotY: -0.46 },
  about:    { camX: -0.8, camY: 1.05, camZ: 9.8,  groupX: -2.65, groupY: 0.12, groupScale: 0.86, rotY: 0.42 },
  skills:   { camX: 0.0,  camY: 1.95, camZ: 9.6,  groupX: 0.0,  groupY: -0.25, groupScale: 0.96, rotY: 0.12 },
  projects: { camX: 0.7,  camY: 0.8,  camZ: 10.6, groupX: 2.5,  groupY: 0.25,  groupScale: 0.82, rotY: -0.58 },
  journey:  { camX: -0.5, camY: 1.15, camZ: 9.8,  groupX: -2.4, groupY: -0.05, groupScale: 0.86, rotY: 0.36 },
  contact:  { camX: 0.0,  camY: 0.55, camZ: 8.0,  groupX: 0.0,  groupY: 0.18,  groupScale: 1.06, rotY: -0.18 },
};

function createGlyphTexture(THREE, text, color) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 128, 128);
  ctx.font = "700 48px 'JetBrains Mono', ui-monospace, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.fillText(text, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createSoftDotTexture(THREE) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(110,231,183,0.85)");
  g.addColorStop(0.7, "rgba(16,185,129,0.22)");
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function drawRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createHoloCardTexture(THREE, title, lines, accent) {
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(6, 16, 13, 0.92)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 6, 6, 348, 148, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = "700 20px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillText(title, 26, 42);

  ctx.strokeStyle = "rgba(148,163,184,0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, 56);
  ctx.lineTo(334, 56);
  ctx.stroke();

  ctx.font = "500 20px 'JetBrains Mono', ui-monospace, monospace";
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 26, 92 + idx * 32);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createLaptopScreenPainter(THREE) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace || undefined;

  const codeLines = [
    [["01 ", "#475569"], ["import ", "#fbbf24"], ["{ Scene } ", "#e2e8f0"], ["from ", "#fbbf24"], ["'three'", "#00ff88"]],
    [["02 ", "#475569"], ["export const ", "#fbbf24"], ["dev", "#38bdf8"], [" = {", "#e2e8f0"]],
    [["03 ", "#475569"], ["  name: ", "#cbd5e1"], ["'Syed Ali'", "#00ff88"], [",", "#e2e8f0"]],
    [["04 ", "#475569"], ["  role: ", "#cbd5e1"], ["'Full-Stack'", "#00ff88"], [",", "#e2e8f0"]],
    [["05 ", "#475569"], ["  stack: ", "#cbd5e1"], ["['TS','React','Node','Py']", "#38bdf8"], [",", "#e2e8f0"]],
    [["06 ", "#475569"], ["  mode: ", "#cbd5e1"], ["'DEVELOPER'", "#fbbf24"], [",", "#e2e8f0"]],
    [["07 ", "#475569"], ["  ship: ", "#cbd5e1"], ["() => ", "#fbbf24"], ["'200 OK'", "#00ff88"]],
    [["08 ", "#475569"], ["};", "#e2e8f0"]],
  ];

  function draw(t) {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 640, 400);
    bg.addColorStop(0, "#050b09");
    bg.addColorStop(1, "#07131a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 400);

    // Top IDE tab bar
    ctx.fillStyle = "#0b1412";
    ctx.fillRect(0, 0, 640, 42);
    ctx.strokeStyle = "rgba(0,255,136,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.lineTo(640, 42);
    ctx.stroke();

    // Window dots
    ["#ef4444", "#f59e0b", "#00ff88"].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 20, 21, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active tab
    ctx.fillStyle = "#07120e";
    ctx.fillRect(96, 8, 170, 34);
    ctx.fillStyle = "#00ff88";
    ctx.fillRect(96, 8, 170, 3);
    ctx.font = "600 15px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillStyle = "#d1fae5";
    ctx.fillText("developer.ts", 116, 30);

    ctx.fillStyle = "#64748b";
    ctx.fillText("server.js", 290, 30);
    ctx.fillText("deploy.yml", 408, 30);

    // Code lines with subtle active-line highlight
    const activeLine = Math.floor(t * 1.4) % codeLines.length;
    ctx.font = "500 19px 'JetBrains Mono', ui-monospace, monospace";
    codeLines.forEach((segs, row) => {
      const y = 84 + row * 28;
      if (row === activeLine) {
        ctx.fillStyle = "rgba(0, 255, 136, 0.08)";
        ctx.fillRect(16, y - 20, 608, 26);
      }
      let x = 24;
      for (const [txt, col] of segs) {
        ctx.fillStyle = col;
        ctx.fillText(txt, x, y);
        x += ctx.measureText(txt).width;
      }
    });

    // Integrated terminal panel at bottom
    ctx.fillStyle = "#060d0b";
    ctx.fillRect(0, 302, 640, 98);
    ctx.strokeStyle = "rgba(0,255,136,0.28)";
    ctx.beginPath();
    ctx.moveTo(0, 302);
    ctx.lineTo(640, 302);
    ctx.stroke();

    ctx.font = "600 15px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillStyle = "#00ff88";
    ctx.fillText("$ npm run build --mode=webgl", 24, 332);

    // Animated build bar
    const p = (Math.sin(t * 0.9 - Math.PI / 2) * 0.5 + 0.5) * 0.65 + 0.35;
    ctx.fillStyle = "#10241c";
    ctx.fillRect(24, 348, 360, 12);
    ctx.fillStyle = "#00ff88";
    ctx.fillRect(24, 348, 360 * p, 12);

    ctx.fillStyle = "#38bdf8";
    ctx.fillText("✓ compiled 3D scene • 200 OK", 24, 384);

    if (Math.floor(t * 2.4) % 2 === 0) {
      ctx.fillStyle = "#00ff88";
      ctx.fillRect(306, 319, 10, 16);
    }

    // Subtle scanlines
    ctx.fillStyle = "rgba(0,255,136,0.03)";
    for (let y = 0; y < 400; y += 6) ctx.fillRect(0, y, 640, 1);

    tex.needsUpdate = true;
  }

  draw(0.5);
  return { texture: tex, draw };
}

function createMatrixFacePainter(THREE) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  const cols = 12;
  const chars = "01{}<>/=;fn$*";
  const speeds = Array.from({ length: cols }, (_, i) => 1.2 + (i % 5) * 0.35);

  function draw(t) {
    ctx.fillStyle = "#040a08";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(0,255,136,0.32)";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 248);

    ctx.font = "700 18px 'JetBrains Mono', ui-monospace, monospace";
    for (let col = 0; col < cols; col++) {
      const x = 14 + col * 20;
      const head = ((t * speeds[col] * 2.4 + col * 1.9) % 14);
      for (let row = 0; row < 12; row++) {
        const y = 24 + row * 20;
        const dist = (head - row + 14) % 14;
        if (dist > 6) continue;
        const ch = chars[(row * 7 + col * 3 + Math.floor(t * 2)) % chars.length];
        ctx.fillStyle = dist < 1 ? "#ecfdf5" : `rgba(0, 255, 136, ${(1 - dist / 6.5).toFixed(2)})`;
        ctx.fillText(ch, x, y);
      }
    }
    tex.needsUpdate = true;
  }

  draw(1.0);
  return { texture: tex, draw };
}

export async function initScene3D(canvas, onStatus) {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isReducedMotion = reducedMotionQuery.matches;
  let paused = isReducedMotion;
  let currentMode = "laptop";
  let activeSection = "hero";

  try {
    const loadWithTimeout = (ms) =>
      Promise.race([
        import("three"),
        new Promise((_, reject) =>
          window.setTimeout(() => reject(new Error("Three.js CDN timeout")), ms)
        ),
      ]);
    const THREE = await loadWithTimeout(7500);
    const controller = setupThreeScene(THREE, canvas, {
      getMode: () => currentMode,
      getSection: () => activeSection,
      isPaused: () => paused,
    });
    if (onStatus) onStatus("WEBGL 3D", paused);

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (onStatus) onStatus("CONTEXT LOST", true);
    });

    const api = {
      setMode(mode) {
        currentMode = mode;
        controller.setMode(mode);
      },
      setSection(sectionId) {
        if (SECTION_WAYPOINTS[sectionId]) activeSection = sectionId;
      },
      setPaused(next) {
        paused = Boolean(next);
        controller.renderOnce();
        return paused;
      },
      togglePaused() {
        return api.setPaused(!paused);
      },
      isPaused() {
        return paused;
      },
      engine: "webgl",
    };

    reducedMotionQuery.addEventListener?.("change", (e) => {
      isReducedMotion = e.matches;
      if (isReducedMotion) api.setPaused(true);
    });
    return api;
  } catch (err) {
    console.warn("Falling back to Canvas 2D terminal wireframe:", err);
    const controller = setupCanvas2DFallback(canvas, {
      getMode: () => currentMode,
      isPaused: () => paused,
    });
    if (onStatus) onStatus("CANVAS 3D", paused);

    return {
      setMode(mode) {
        currentMode = mode;
        controller.renderOnce();
      },
      setSection(sectionId) {
        if (SECTION_WAYPOINTS[sectionId]) activeSection = sectionId;
      },
      setPaused(next) {
        paused = Boolean(next);
        controller.renderOnce();
        return paused;
      },
      togglePaused() {
        return this.setPaused(!paused);
      },
      isPaused() {
        return paused;
      },
      engine: "canvas2d",
    };
  }
}

function setupThreeScene(THREE, canvas, state) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050807, 0.036);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
  const initPullback = camera.aspect < 1.35 ? Math.min(7.5, (1.35 / Math.max(0.4, camera.aspect) - 1) * 4.4) : 0;
  camera.position.set(0, 0.72, 8.8 + initPullback);

  // Lighting tuned for carbon metal + phosphor green + IDE amber/sky
  scene.add(new THREE.AmbientLight(0xd1fae5, 0.52));

  const emeraldKey = new THREE.PointLight(0x00ff88, 36, 28);
  emeraldKey.position.set(4.8, 3.8, 5.2);
  scene.add(emeraldKey);

  const skyRim = new THREE.PointLight(0x38bdf8, 34, 30);
  skyRim.position.set(-5.5, 2.2, 4.4);
  scene.add(skyRim);

  const amberBack = new THREE.PointLight(0xf59e0b, 20, 24);
  amberBack.position.set(0, -1.6, -4.2);
  scene.add(amberBack);

  const dirLight = new THREE.DirectionalLight(0xf8fafc, 1.1);
  dirLight.position.set(2, 9, 6);
  scene.add(dirLight);

  const isCompact = window.innerWidth < 960;
  const stage = new THREE.Group();
  stage.position.set(isCompact ? 0 : 2.55, isCompact ? 1.1 : -0.15, 0);
  stage.rotation.y = isCompact ? -0.24 : -0.46;
  scene.add(stage);

  // =========================================================================
  // MODE 1: PROCEDURAL 3D DEVELOPER LAPTOP WORKSTATION
  // =========================================================================
  const laptopGroup = new THREE.Group();
  stage.add(laptopGroup);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x161f1c,
    metalness: 0.78,
    roughness: 0.28,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0d1412,
    metalness: 0.45,
    roughness: 0.52,
  });
  const edgeAccentMat = new THREE.MeshBasicMaterial({
    color: 0x00ff88,
    transparent: true,
    opacity: 0.65,
  });

  // Base chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.16, 2.48), chassisMat);
  base.position.set(0, -0.82, 0.22);
  laptopGroup.add(base);

  // Subtle emerald chassis outline
  const baseOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(base.geometry),
    new THREE.LineBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.36 })
  );
  baseOutline.position.copy(base.position);
  laptopGroup.add(baseOutline);

  // Keyboard recess + backlit keycap rows (InstancedMesh)
  const kbPlate = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.03, 1.3), deckMat);
  kbPlate.position.set(0, -0.73, 0.02);
  laptopGroup.add(kbPlate);

  const rows = 5;
  const cols = 12;
  const keyGeo = new THREE.BoxGeometry(0.185, 0.045, 0.165);
  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x0f1a16,
    emissive: 0x00ff88,
    emissiveIntensity: 0.14,
    metalness: 0.45,
    roughness: 0.35,
  });
  const keyMesh = new THREE.InstancedMesh(keyGeo, keyMat, rows * cols);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(-1.38 + c * 0.251, -0.7, -0.44 + r * 0.23);
      dummy.updateMatrix();
      keyMesh.setMatrixAt(idx++, dummy.matrix);
    }
  }
  keyMesh.instanceMatrix.needsUpdate = true;
  laptopGroup.add(keyMesh);

  // Trackpad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.02, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x101816, metalness: 0.6, roughness: 0.25 })
  );
  pad.position.set(0, -0.735, 1.02);
  laptopGroup.add(pad);
  const padEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(pad.geometry),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  padEdge.position.copy(pad.position);
  laptopGroup.add(padEdge);

  // Hinge bar
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 2.95, 16),
    chassisMat
  );
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, -0.74, -0.98);
  laptopGroup.add(hinge);

  // Screen lid pivot angled open (~106 deg)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, -0.74, -0.98);
  lidPivot.rotation.x = -0.26;
  laptopGroup.add(lidPivot);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(3.75, 2.38, 0.12), chassisMat);
  lid.position.set(0, 1.2, 0);
  lidPivot.add(lid);

  const lidOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(lid.geometry),
    new THREE.LineBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.52 })
  );
  lidOutline.position.copy(lid.position);
  lidPivot.add(lidOutline);

  // Live animated IDE code display
  const screenPainter = createLaptopScreenPainter(THREE);
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.46, 2.12),
    new THREE.MeshBasicMaterial({ map: screenPainter.texture })
  );
  screenMesh.position.set(0, 1.2, 0.068);
  lidPivot.add(screenMesh);

  // Webcam LED
  const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), edgeAccentMat);
  camLed.position.set(0, 2.31, 0.068);
  lidPivot.add(camLed);

  // Ambient pedestal glow ring beneath laptop
  const deskRing = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.26, 64),
    new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
    })
  );
  deskRing.rotation.x = -Math.PI / 2;
  deskRing.position.set(0, -1.04, 0.1);
  laptopGroup.add(deskRing);

  // Orbiting Holographic Mini Code Cards
  const cardDefs = [
    {
      title: "TERMINAL // ZSH",
      lines: [["$ git push origin main", "#00ff88"], ["✓ deployed pages (200)", "#38bdf8"]],
      accent: "#00ff88",
      pos: [-2.12, 1.48, 0.45],
      rotY: 0.34,
    },
    {
      title: "API // REST",
      lines: [["GET /api/portfolio", "#fbbf24"], ["{ status: '200 OK' }", "#00ff88"]],
      accent: "#38bdf8",
      pos: [2.3, 1.46, 0.22],
      rotY: -0.38,
    },
    {
      title: "BUILD // THREE.JS",
      lines: [["scene: WebGL 3D", "#e2e8f0"], ["fps: 60 • ready", "#fbbf24"]],
      accent: "#fbbf24",
      pos: [2.42, 0.32, 0.92],
      rotY: -0.28,
    },
  ];
  const holoCards = cardDefs.map((cd, i) => {
    const tex = createHoloCardTexture(THREE, cd.title, cd.lines, cd.accent);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 0.66),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
    );
    mesh.position.set(...cd.pos);
    mesh.rotation.y = cd.rotY;
    laptopGroup.add(mesh);
    return { mesh, baseY: cd.pos[1], phase: i * 1.7 };
  });

  // =========================================================================
  // MODE 2: MATRIX CODE-RAIN CUBE
  // =========================================================================
  const cubeGroup = new THREE.Group();
  cubeGroup.visible = false;
  stage.add(cubeGroup);

  const matrixPainter = createMatrixFacePainter(THREE);
  const codeCube = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 2.35, 2.35),
    new THREE.MeshBasicMaterial({
      map: matrixPainter.texture,
      transparent: true,
      opacity: 0.88,
    })
  );
  cubeGroup.add(codeCube);

  const cubeFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.58, 2.58, 2.58)),
    new THREE.LineBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.72 })
  );
  cubeGroup.add(cubeFrame);

  const innerCpu = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0.55 })
  );
  cubeGroup.add(innerCpu);

  const cubeHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.018, 10, 100),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
  );
  cubeHalo.rotation.x = Math.PI * 0.42;
  cubeGroup.add(cubeHalo);

  // =========================================================================
  // MODE 3: 3D SERVER RACK CLUSTER
  // =========================================================================
  const serverGroup = new THREE.Group();
  serverGroup.visible = false;
  stage.add(serverGroup);

  const rackBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 3.65, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x0d1412, metalness: 0.7, roughness: 0.35 })
  );
  serverGroup.add(rackBody);

  const rackFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.26, 3.74, 1.64)),
    new THREE.LineBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.62 })
  );
  serverGroup.add(rackFrame);

  const bladeLeds = [];
  for (let i = 0; i < 7; i++) {
    const by = -1.38 + i * 0.46;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.32, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x16221e, metalness: 0.6, roughness: 0.35 })
    );
    blade.position.set(0, by, 0.78);
    serverGroup.add(blade);

    // Status LEDs per blade
    for (let j = 0; j < 4; j++) {
      const col = j === 0 ? 0x00ff88 : j === 1 ? 0x38bdf8 : j === 2 ? 0xfbbf24 : 0x00ff88;
      const ledMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.04), ledMat);
      led.position.set(-0.68 + j * 0.24, by, 0.83);
      serverGroup.add(led);
      bladeLeds.push({ mat: ledMat, phase: i * 1.1 + j * 0.75, speed: 2.2 + ((i + j) % 4) * 1.2 });
    }

    // Vent strip
    const vent = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.22 })
    );
    vent.position.set(0.45, by, 0.826);
    serverGroup.add(vent);
  }

  // =========================================================================
  // PCB / TERMINAL RIPPLING FLOOR GRID
  // =========================================================================
  const gridGeo = new THREE.PlaneGeometry(46, 32, 46, 34);
  gridGeo.rotateX(-Math.PI / 2);
  const gridPos = gridGeo.attributes.position;
  const gridBaseY = new Float32Array(gridPos.count);
  for (let i = 0; i < gridPos.count; i++) gridBaseY[i] = gridPos.getY(i);
  const gridMesh = new THREE.Mesh(
    gridGeo,
    new THREE.MeshBasicMaterial({
      color: 0x0b4a33,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    })
  );
  gridMesh.position.set(0, -3.1, -6.5);
  scene.add(gridMesh);

  // =========================================================================
  // FLOATING 3D CODE TOKENS + PHOSPHOR DUST
  // =========================================================================
  const tokens = [
    ["{ }", "#00ff88"], ["< />", "#38bdf8"], ["=>", "#fbbf24"], ["01", "#00ff88"],
    ["fn()", "#38bdf8"], ["&&", "#6ee7b7"], ["0xFF", "#fbbf24"], [";", "#00ff88"],
  ];
  const glyphGroup = new THREE.Group();
  const glyphItems = [];
  for (let i = 0; i < (isCompact ? 14 : 26); i++) {
    const [txt, col] = tokens[i % tokens.length];
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlyphTexture(THREE, txt, col),
        transparent: true,
        opacity: isCompact ? 0.34 : 0.56,
        depthWrite: false,
      })
    );
    const angle = (i / 26) * Math.PI * 2;
    const rad = 4.6 + (i % 4) * 1.85;
    const y = (Math.sin(i * 2.1) * 3.1);
    const z = -2.0 + Math.cos(i * 1.4) * 4.5 - 3.0;
    sprite.position.set(Math.cos(angle) * rad, y, z);
    const s = 0.55 + (i % 3) * 0.24;
    sprite.scale.set(s, s, 1);
    glyphGroup.add(sprite);
    glyphItems.push({ sprite, baseY: y, phase: i * 0.65, speed: 0.4 + (i % 5) * 0.14 });
  }
  scene.add(glyphGroup);

  const starCount = isCompact ? 420 : 850;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0x00ff88),
    new THREE.Color(0x38bdf8),
    new THREE.Color(0xfbbf24),
    new THREE.Color(0xa7f3d0),
  ];
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3]     = (Math.random() - 0.5) * 34;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    starPos[i * 3 + 2] = -2 - Math.random() * 24;
    const c = palette[i % palette.length];
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.12,
      map: createSoftDotTexture(THREE),
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stars);

  // Click radar compile pulse ring
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x00ff88,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.54, 64), pulseMat);
  stage.add(pulseRing);
  let pulseAge = 10;

  // Input state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  const onClick = (e) => {
    if (e.target.closest("a, button, input, textarea, dialog, .scene-hud, .cli-input")) return;
    pulseAge = 0;
  };
  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);

  function setMode(mode) {
    laptopGroup.visible = mode === "laptop";
    cubeGroup.visible = mode === "cube";
    serverGroup.visible = mode === "server";
    pulseAge = 0;
    renderFrame(0.016, true);
  }

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let lastTexUpdate = -1;
  let docHidden = document.hidden;

  function renderFrame(dt, force = false) {
    if (!state.isPaused() || force) elapsed += Math.min(dt, 0.05);
    const t = elapsed;

    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    const wp = SECTION_WAYPOINTS[state.getSection()] || SECTION_WAYPOINTS.hero;
    const aspect = camera.aspect || 1;
    const mobile = window.innerWidth < 960;
    const aspectPullback = aspect < 1.35 ? Math.min(7.5, (1.35 / Math.max(0.4, aspect) - 1) * 4.4) : 0;
    const tx = mobile ? 0 : wp.groupX;
    const ty = mobile ? 0.95 : wp.groupY;
    const ts = mobile ? wp.groupScale * 0.56 : wp.groupScale;

    stage.position.x += (tx - stage.position.x) * 0.045;
    stage.position.y += (ty + Math.sin(t * 0.9) * 0.12 - stage.position.y) * 0.045;
    stage.scale.lerp(new THREE.Vector3(ts, ts, ts), 0.045);

    const targetRotY = (mobile ? -0.18 : wp.rotY) + pointer.x * 0.34;
    const targetRotX = pointer.y * 0.16 + 0.08;
    stage.rotation.y += (targetRotY - stage.rotation.y) * 0.05;
    stage.rotation.x += (targetRotX - stage.rotation.x) * 0.05;

    camera.position.x += (wp.camX + pointer.x * 0.45 - camera.position.x) * 0.045;
    camera.position.y += (wp.camY + pointer.y * 0.25 - camera.position.y) * 0.045;
    camera.position.z += (wp.camZ + aspectPullback - camera.position.z) * 0.045;
    camera.lookAt(stage.position.x * 0.24, stage.position.y * 0.16 + 0.2, 0);

    // Update animated CanvasTextures ~7 fps for low CPU overhead
    if (t - lastTexUpdate > 0.14 || force) {
      lastTexUpdate = t;
      if (state.getMode() === "laptop") screenPainter.draw(t);
      if (state.getMode() === "cube") matrixPainter.draw(t);
    }

    const mode = state.getMode();
    if (mode === "laptop") {
      keyMat.emissiveIntensity = 0.12 + Math.sin(t * 2.2) * 0.06;
      for (const hc of holoCards) {
        hc.mesh.position.y = hc.baseY + Math.sin(t * 1.15 + hc.phase) * 0.14;
      }
      deskRing.rotation.z = t * 0.22;
    } else if (mode === "cube") {
      codeCube.rotation.y = t * 0.34;
      codeCube.rotation.x = t * 0.2;
      cubeFrame.rotation.y = -t * 0.22;
      cubeFrame.rotation.z = t * 0.14;
      innerCpu.rotation.x = t * 0.6;
      innerCpu.rotation.y = -t * 0.5;
      cubeHalo.rotation.z = t * 0.32;
    } else if (mode === "server") {
      serverGroup.rotation.y = Math.sin(t * 0.38) * 0.28;
      for (const l of bladeLeds) {
        l.mat.opacity = Math.sin(t * l.speed + l.phase) > -0.15 ? 1.0 : 0.18;
      }
    }

    // Ripple PCB floor
    for (let i = 0; i < gridPos.count; i++) {
      const gx = gridPos.getX(i);
      const gz = gridPos.getZ(i);
      gridPos.setY(i, gridBaseY[i] + Math.sin(gx * 0.26 + t * 0.75) * 0.22 + Math.cos(gz * 0.3 + t * 0.9) * 0.18);
    }
    gridPos.needsUpdate = true;

    for (const g of glyphItems) {
      g.sprite.position.y = g.baseY + Math.sin(t * g.speed + g.phase) * 0.36;
    }
    stars.rotation.y = t * 0.014;

    if (pulseAge < 1.5) {
      pulseAge += Math.min(dt, 0.05);
      const p = pulseAge / 1.5;
      const sc = 1 + p * 8.2;
      pulseRing.scale.set(sc, sc, 1);
      pulseMat.opacity = (1 - p) * 0.62;
      pulseRing.lookAt(camera.position);
    } else {
      pulseMat.opacity = 0;
    }

    renderer.render(scene, camera);
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (docHidden) return;
    const dt = (now - lastTime) * 0.001;
    lastTime = now;
    if (!state.isPaused()) renderFrame(dt);
  }

  document.addEventListener("visibilitychange", () => {
    docHidden = document.hidden;
    if (!docHidden) lastTime = performance.now();
  });

  renderFrame(0.016, true);
  rafId = requestAnimationFrame(loop);

  return {
    setMode,
    renderOnce() {
      renderFrame(0.016, true);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    },
  };
}

/** Graceful Canvas 2D terminal cube fallback. */
function setupCanvas2DFallback(canvas, state) {
  const ctx = canvas.getContext("2d");
  const verts = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener("resize", resize);
  resize();

  let t = 0, last = performance.now();
  function draw(dt) {
    if (!state.isPaused()) t += Math.min(dt, 0.05);
    ctx.clearRect(0, 0, w, h);
    const cx = w < 960 ? w * 0.5 : w * 0.72;
    const cy = h * 0.48;
    const scale = Math.min(w, h) * 0.22;
    const ax = 0.45 + t * 0.22, ay = t * 0.34;
    const proj = verts.map(([x, y, z]) => {
      const y1 = y * Math.cos(ax) - z * Math.sin(ax);
      const z1 = y * Math.sin(ax) + z * Math.cos(ax);
      const x2 = x * Math.cos(ay) + z1 * Math.sin(ay);
      const z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
      const f = 3.8 / (3.8 - z2);
      return [cx + x2 * scale * f, cy + y1 * scale * f, z2];
    });
    ctx.lineWidth = 1.6;
    for (const [i, j] of edges) {
      ctx.strokeStyle = "rgba(0, 255, 136, 0.65)";
      ctx.beginPath();
      ctx.moveTo(proj[i][0], proj[i][1]);
      ctx.lineTo(proj[j][0], proj[j][1]);
      ctx.stroke();
    }
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = (now - last) * 0.001;
    last = now;
    if (!state.isPaused()) draw(dt);
  }
  draw(0.016);
  requestAnimationFrame(loop);
  return { renderOnce: () => draw(0.016) };
}
