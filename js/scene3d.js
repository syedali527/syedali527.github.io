/**
 * Interactive 3D Background Engine for syedali527.github.io
 *
 * Primary: Three.js WebGL scene (imported via importmap CDN)
 *   - Nested geodesic icosahedron wireframe + iridescent torus knot
 *   - Three orbital energy rings with traveling glowing satellites
 *   - Vertex-rippling holographic perspective floor grid
 *   - Soft luminous depth particle galaxy (~1,600 particles)
 *   - Click shockwave ring + pointer parallax + scroll-driven camera waypoints
 *   - Three switchable modes: "core" | "torus" | "matrix"
 *
 * Automatic Fallback: Custom Canvas 2D perspective-projected 3D engine
 *   if WebGL or CDN loading is unavailable.
 */

const SECTION_WAYPOINTS = {
  hero:     { camX: 0.0,  camY: 0.35, camZ: 9.2,  groupX: 2.95, groupY: 0.14, groupScale: 0.88 },
  about:    { camX: -0.9, camY: 0.65, camZ: 9.9,  groupX: -2.75, groupY: 0.3,  groupScale: 0.82 },
  skills:   { camX: 0.2,  camY: 1.85, camZ: 9.4,  groupX: 0.0,  groupY: -0.1, groupScale: 1.02 },
  projects: { camX: 0.8,  camY: 0.25, camZ: 10.6, groupX: 2.45, groupY: 0.45, groupScale: 0.76 },
  journey:  { camX: -0.6, camY: 0.9,  camZ: 9.8,  groupX: -2.35, groupY: 0.0,  groupScale: 0.84 },
  contact:  { camX: 0.0,  camY: 0.15, camZ: 7.9,  groupX: 0.0,  groupY: 0.35, groupScale: 1.08 },
};

function createSoftParticleTexture(THREE) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(186,230,253,0.9)");
  grad.addColorStop(0.6, "rgba(99,102,241,0.28)");
  grad.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export async function initScene3D(canvas, onStatus) {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isReducedMotion = reducedMotionQuery.matches;
  let paused = isReducedMotion;
  let currentMode = "core";
  let activeSection = "hero";

  try {
    const THREE = await import("three");
    const controller = setupThreeScene(THREE, canvas, {
      getMode: () => currentMode,
      getSection: () => activeSection,
      isPaused: () => paused,
    });
    if (onStatus) onStatus("WEBGL 3D", paused);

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
    console.warn("Falling back to Canvas 2D 3D projection:", err);
    const controller = setupCanvas2DFallback(canvas, {
      getMode: () => currentMode,
      getSection: () => activeSection,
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
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070e, 0.042);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.35, 8.6);

  // Lighting rig
  const ambient = new THREE.AmbientLight(0x94a3b8, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0x22d3ee, 42, 34);
  keyLight.position.set(6, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x8b5cf6, 48, 36);
  rimLight.position.set(-6, -2, 5);
  scene.add(rimLight);

  const topLight = new THREE.DirectionalLight(0xe0f2fe, 1.15);
  topLight.position.set(0, 10, 4);
  scene.add(topLight);

  // Hero 3D Sculpture Group
  const sculpture = new THREE.Group();
  const isCompact = window.innerWidth < 960;
  sculpture.position.set(isCompact ? 0 : 2.95, isCompact ? 1.05 : 0.14, 0);
  scene.add(sculpture);

  // --- MODE 1: CORE ---
  const coreGroup = new THREE.Group();
  sculpture.add(coreGroup);

  const icoGeo = new THREE.IcosahedronGeometry(1.95, 1);
  const icoWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(icoGeo),
    new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: isCompact ? 0.42 : 0.62,
      blending: THREE.AdditiveBlending,
    })
  );
  coreGroup.add(icoWire);

  // Glowing vertex points on the icosahedron
  const icoPts = new THREE.Points(
    icoGeo,
    new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.16,
      map: createSoftParticleTexture(THREE),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  coreGroup.add(icoPts);

  // Inner metallic/iridescent torus knot core
  const innerKnotGeo = new THREE.TorusKnotGeometry(0.76, 0.24, 128, 20);
  const innerKnotMat = new THREE.MeshPhysicalMaterial({
    color: 0x312e81,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.78,
    metalness: 0.82,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
  });
  const innerKnot = new THREE.Mesh(innerKnotGeo, innerKnotMat);
  coreGroup.add(innerKnot);

  // Subtle inner faceted cage
  const cageMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.32, 0),
    new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
    })
  );
  coreGroup.add(cageMesh);

  // Orbital energy rings + traveling satellites
  const ringConfigs = [
    { r: 2.65, tube: 0.015, color: 0x22d3ee, rx: 1.15, ry: 0.35, speed: 0.45 },
    { r: 3.05, tube: 0.012, color: 0x8b5cf6, rx: 1.48, ry: -0.58, speed: -0.32 },
    { r: 2.38, tube: 0.010, color: 0x34d399, rx: 0.58, ry: 0.92, speed: 0.58 },
  ];
  const orbitals = ringConfigs.map((cfg) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(cfg.rx, cfg.ry, 0);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.r, cfg.tube, 10, 128),
      new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
      })
    );
    pivot.add(ring);

    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 16),
      new THREE.MeshBasicMaterial({ color: cfg.color })
    );
    sat.position.set(cfg.r, 0, 0);
    pivot.add(sat);

    coreGroup.add(pivot);
    return { pivot, sat, radius: cfg.r, speed: cfg.speed };
  });

  // Floating crystal shards around the core
  const shardGroup = new THREE.Group();
  const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0e7490,
    emissiveIntensity: 0.65,
    metalness: 0.6,
    roughness: 0.25,
  });
  const shardMeta = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(shardGeo, shardMat);
    const angle = (i / 18) * Math.PI * 2;
    const elev = (Math.sin(i * 1.9) * 1.5);
    const rad = 2.8 + (i % 3) * 0.58;
    m.position.set(Math.cos(angle) * rad, elev, Math.sin(angle) * rad);
    m.scale.setScalar(0.65 + (i % 4) * 0.22);
    shardGroup.add(m);
    shardMeta.push({ mesh: m, angle, rad, baseElev: elev, phase: i * 0.7 });
  }
  coreGroup.add(shardGroup);

  // --- MODE 2: TORUS HELIX ---
  const torusGroup = new THREE.Group();
  torusGroup.visible = false;
  sculpture.add(torusGroup);

  const bigKnotGeo = new THREE.TorusKnotGeometry(1.55, 0.42, 220, 28, 3, 5);
  const bigKnotWire = new THREE.Mesh(
    bigKnotGeo,
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    })
  );
  const bigKnotPts = new THREE.Points(
    bigKnotGeo,
    new THREE.PointsMaterial({
      color: 0xc4b5fd,
      size: 0.085,
      map: createSoftParticleTexture(THREE),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  torusGroup.add(bigKnotWire, bigKnotPts);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.02, 12, 128),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending })
  );
  halo.rotation.x = Math.PI * 0.42;
  torusGroup.add(halo);

  // --- MODE 3: MATRIX CLUSTER ---
  const matrixGroup = new THREE.Group();
  matrixGroup.visible = false;
  sculpture.add(matrixGroup);

  const boxGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
  const boxEdgeGeo = new THREE.EdgesGeometry(boxGeo);
  const matrixNodes = [];
  for (let x = -2; x <= 2; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 0) continue;
        const lines = new THREE.LineSegments(
          boxEdgeGeo,
          new THREE.LineBasicMaterial({
            color: (x + y + z) % 2 === 0 ? 0x22d3ee : 0x8b5cf6,
            transparent: true,
            opacity: 0.56,
            blending: THREE.AdditiveBlending,
          })
        );
        lines.position.set(x * 0.88, y * 0.88, z * 0.88);
        matrixGroup.add(lines);
        matrixNodes.push({ lines, bx: x, by: y, bz: z });
      }
    }
  }

  // --- Holographic Rippling Horizon Grid ---
  const gridSegX = 48;
  const gridSegZ = 34;
  const gridGeo = new THREE.PlaneGeometry(42, 30, gridSegX, gridSegZ);
  gridGeo.rotateX(-Math.PI / 2);
  const gridPos = gridGeo.attributes.position;
  const gridBaseY = new Float32Array(gridPos.count);
  for (let i = 0; i < gridPos.count; i++) {
    gridBaseY[i] = gridPos.getY(i);
  }
  const gridMesh = new THREE.Mesh(
    gridGeo,
    new THREE.MeshBasicMaterial({
      color: 0x1e3a5f,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })
  );
  gridMesh.position.set(0, -3.55, -7.5);
  scene.add(gridMesh);

  // --- Soft Particle Galaxy ---
  const starCount = isCompact ? 950 : 1650;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0x67e8f9),
    new THREE.Color(0xa78bfa),
    new THREE.Color(0xe0f2fe),
    new THREE.Color(0x34d399),
  ];
  for (let i = 0; i < starCount; i++) {
    const r = 5 + Math.random() * 26;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
    starPositions[i * 3 + 2] = r * Math.cos(phi) - 6;

    const c = palette[i % palette.length];
    starColors[i * 3]     = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.14,
      map: createSoftParticleTexture(THREE),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stars);

  // --- Click Shockwave Pulse Ring ---
  const pulseGeo = new THREE.RingGeometry(0.45, 0.54, 64);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
  sculpture.add(pulseRing);
  let pulseAge = 10;

  // Input state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollProgress = 0;

  const onPointerMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  const onClick = (e) => {
    if (e.target.closest("a, button, input, textarea, dialog, .scene-hud")) return;
    pulseAge = 0;
  };
  const onScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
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
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  onScroll();

  function setMode(mode) {
    coreGroup.visible = mode === "core";
    torusGroup.visible = mode === "torus";
    matrixGroup.visible = mode === "matrix";
    gridMesh.material.color.setHex(mode === "matrix" ? 0x22d3ee : 0x1e3a5f);
    gridMesh.material.opacity = mode === "matrix" ? 0.52 : 0.30;
    pulseAge = 0;
    renderFrame(0.016, true);
  }

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let docHidden = document.hidden;

  function renderFrame(dt, force = false) {
    if (!state.isPaused() || force) {
      elapsed += Math.min(dt, 0.05);
    }
    const t = elapsed;

    // Smooth pointer damping
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    // Camera waypoint interpolation
    const wp = SECTION_WAYPOINTS[state.getSection()] || SECTION_WAYPOINTS.hero;
    const mobile = window.innerWidth < 960;
    const targetGroupX = mobile ? 0 : wp.groupX;
    const targetGroupY = mobile ? 1.05 : wp.groupY;
    const targetScale  = mobile ? wp.groupScale * 0.56 : wp.groupScale;

    sculpture.position.x += (targetGroupX - sculpture.position.x) * 0.04;
    sculpture.position.y += (targetGroupY + Math.sin(t * 0.9) * 0.14 - sculpture.position.y) * 0.04;
    sculpture.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.04);

    const targetCamX = wp.camX + pointer.x * 0.62;
    const targetCamY = wp.camY + pointer.y * 0.38;
    const targetCamZ = wp.camZ - scrollProgress * 0.6;
    camera.position.x += (targetCamX - camera.position.x) * 0.045;
    camera.position.y += (targetCamY - camera.position.y) * 0.045;
    camera.position.z += (targetCamZ - camera.position.z) * 0.045;
    camera.lookAt(sculpture.position.x * 0.25, sculpture.position.y * 0.15, 0);

    // Subtle overall pointer tilt
    sculpture.rotation.x += (pointer.y * 0.22 - sculpture.rotation.x) * 0.05;
    sculpture.rotation.y += (pointer.x * 0.35 - sculpture.rotation.y) * 0.05;

    // Animate active sculpture mode
    const mode = state.getMode();
    if (mode === "core") {
      icoWire.rotation.y = t * 0.16;
      icoWire.rotation.x = t * 0.09;
      icoPts.rotation.copy(icoWire.rotation);
      innerKnot.rotation.x = -t * 0.36;
      innerKnot.rotation.y = t * 0.44;
      cageMesh.rotation.y = -t * 0.24;
      cageMesh.rotation.z = t * 0.18;

      for (const orb of orbitals) {
        orb.pivot.rotation.z = t * orb.speed * 0.45;
        const a = t * orb.speed * 1.4;
        orb.sat.position.set(Math.cos(a) * orb.radius, Math.sin(a) * orb.radius, 0);
      }
      for (const s of shardMeta) {
        const a = s.angle + t * 0.14;
        s.mesh.position.set(
          Math.cos(a) * s.rad,
          s.baseElev + Math.sin(t * 1.3 + s.phase) * 0.24,
          Math.sin(a) * s.rad
        );
        s.mesh.rotation.x = t * 0.6 + s.phase;
        s.mesh.rotation.y = t * 0.4 + s.phase;
      }
    } else if (mode === "torus") {
      bigKnotWire.rotation.x = t * 0.22;
      bigKnotWire.rotation.y = t * 0.34;
      bigKnotPts.rotation.copy(bigKnotWire.rotation);
      halo.rotation.z = -t * 0.4;
    } else if (mode === "matrix") {
      matrixGroup.rotation.y = t * 0.18;
      matrixGroup.rotation.x = Math.sin(t * 0.35) * 0.22;
      for (const n of matrixNodes) {
        const wave = Math.sin(t * 1.6 + n.bx * 0.7 + n.bz * 0.9) * 0.18;
        n.lines.position.y = n.by * 0.88 + wave;
        n.lines.rotation.y = t * 0.35;
      }
    }

    // Ripple horizon grid
    for (let i = 0; i < gridPos.count; i++) {
      const gx = gridPos.getX(i);
      const gz = gridPos.getZ(i);
      const wave =
        Math.sin(gx * 0.28 + t * 0.85) * 0.32 +
        Math.cos(gz * 0.32 + t * 1.05) * 0.28;
      gridPos.setY(i, gridBaseY[i] + wave);
    }
    gridPos.needsUpdate = true;

    // Gentle starfield drift
    stars.rotation.y = t * 0.018;
    stars.rotation.x = Math.sin(t * 0.012) * 0.06;

    // Shockwave ring pulse
    if (pulseAge < 1.6) {
      pulseAge += Math.min(dt, 0.05);
      const p = pulseAge / 1.6;
      const sc = 1 + p * 8.5;
      pulseRing.scale.set(sc, sc, 1);
      pulseMat.opacity = (1 - p) * 0.65;
      pulseRing.lookAt(camera.position);
    } else {
      pulseMat.opacity = 0;
    }

    // Subtle light orbit
    keyLight.position.x = 6 + Math.sin(t * 0.5) * 2;
    rimLight.position.y = -2 + Math.cos(t * 0.45) * 2;

    renderer.render(scene, camera);
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (docHidden) return;
    const dt = (now - lastTime) * 0.001;
    lastTime = now;
    if (!state.isPaused()) {
      renderFrame(dt);
    }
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
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    },
  };
}

/** Graceful Canvas 2D 3D-projection fallback (zero external deps). */
function setupCanvas2DFallback(canvas, state) {
  const ctx = canvas.getContext("2d");
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const verts = raw.map(([x, y, z]) => {
    const n = Math.hypot(x, y, z);
    return [x / n, y / n, z / n];
  });
  const edges = [];
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const d = Math.hypot(
        verts[i][0] - verts[j][0],
        verts[i][1] - verts[j][1],
        verts[i][2] - verts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }
  const stars = Array.from({ length: 160 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.5,
    s: 0.2 + Math.random() * 0.8,
  }));

  let w = 0;
  let h = 0;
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

  let t = 0;
  let last = performance.now();

  function draw(dt) {
    if (!state.isPaused()) t += Math.min(dt, 0.05);
    ctx.clearRect(0, 0, w, h);

    // Starfield
    for (const s of stars) {
      const alpha = 0.25 + 0.55 * Math.sin(t * s.s + s.x * 12) ** 2;
      ctx.fillStyle = `rgba(165, 243, 252, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D wireframe polyhedron
    const cx = w < 960 ? w * 0.5 : w * 0.73;
    const cy = h * 0.48;
    const scale = Math.min(w, h) * (state.getMode() === "matrix" ? 0.24 : 0.28);
    const ax = 0.45 + t * 0.25;
    const ay = t * 0.36;

    const proj = verts.map(([x, y, z]) => {
      const y1 = y * Math.cos(ax) - z * Math.sin(ax);
      const z1 = y * Math.sin(ax) + z * Math.cos(ax);
      const x2 = x * Math.cos(ay) + z1 * Math.sin(ay);
      const z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
      const f = 3.8 / (3.8 - z2);
      return [cx + x2 * scale * f, cy + y1 * scale * f, z2];
    });

    ctx.lineWidth = 1.4;
    for (const [i, j] of edges) {
      const p1 = proj[i];
      const p2 = proj[j];
      const op = Math.max(0.15, Math.min(0.85, 0.48 + (p1[2] + p2[2]) * 0.25));
      ctx.strokeStyle = state.getMode() === "torus"
        ? `rgba(167, 139, 250, ${op.toFixed(2)})`
        : `rgba(34, 211, 238, ${op.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
    }
    for (const [px, py] of proj) {
      ctx.fillStyle = "rgba(103, 232, 249, 0.9)";
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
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

  return {
    renderOnce() {
      draw(0.016);
    },
  };
}
