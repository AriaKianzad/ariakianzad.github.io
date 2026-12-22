import * as THREE from "three";

type OrbitSpec = {
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  tilt: THREE.Euler;
};

export function initSignalScene(host: HTMLElement) {
  const isBlog = host.dataset.heroVisual === "blog" || host.closest<HTMLElement>(".blog-intro-visual") !== null;
  const canvas = host.querySelector<HTMLCanvasElement>("[data-signal-canvas]");
  if (!canvas) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.devicePixelRatio <= 1.5,
      powerPreference: "low-power",
      depth: true,
      stencil: false,
    });
  } catch {
    canvas.dataset.failed = "true";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x49343d, 1.65));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3.5, 4.5, 5);
  scene.add(keyLight);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0, 8.2);

  const orbitSystem = new THREE.Group();
  scene.add(orbitSystem);

  // Three intersecting orbital planes, baked into one line geometry to keep
  // the entire orbital structure to a single draw call.
  const segmentsPerOrbit = 180;
  const orbitRadii = [
    { x: 2.08, y: 1.05, tilt: new THREE.Euler(1.08, 0.12, -0.34), color: new THREE.Color() },
    { x: 1.78, y: 1.34, tilt: new THREE.Euler(0.52, 0.92, 0.18), color: new THREE.Color() },
    { x: 1.48, y: 1.72, tilt: new THREE.Euler(1.38, -0.58, 0.62), color: new THREE.Color() },
  ];
  const segmentCount = segmentsPerOrbit * orbitRadii.length;
  const orbitPositions = new Float32Array(segmentCount * 2 * 3);
  const orbitColors = new Float32Array(segmentCount * 2 * 3);
  const orbitPoint = new THREE.Vector3();
  let vertex = 0;

  for (const orbit of orbitRadii) {
    for (let segment = 0; segment < segmentsPerOrbit; segment += 1) {
      const start = (segment / segmentsPerOrbit) * Math.PI * 2;
      const end = ((segment + 1) / segmentsPerOrbit) * Math.PI * 2;
      for (const angle of [start, end]) {
        orbitPoint.set(Math.cos(angle) * orbit.x, Math.sin(angle) * orbit.y, 0).applyEuler(orbit.tilt);
        orbitPositions[vertex * 3] = orbitPoint.x;
        orbitPositions[vertex * 3 + 1] = orbitPoint.y;
        orbitPositions[vertex * 3 + 2] = orbitPoint.z;
        orbitColors[vertex * 3] = orbit.color.r;
        orbitColors[vertex * 3 + 1] = orbit.color.g;
        orbitColors[vertex * 3 + 2] = orbit.color.b;
        vertex += 1;
      }
    }
  }

  const orbitGeometry = new THREE.BufferGeometry();
  orbitGeometry.setAttribute("position", new THREE.BufferAttribute(orbitPositions, 3));
  orbitGeometry.setAttribute("color", new THREE.BufferAttribute(orbitColors, 3));
  orbitGeometry.computeBoundingSphere();

  const orbitMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const orbitLines = new THREE.LineSegments(orbitGeometry, orbitMaterial);
  orbitSystem.add(orbitLines);

  // A quiet, pearl-like anchor keeps the moving paths visually coherent.
  const coreGeometry = new THREE.SphereGeometry(0.31, 32, 24);
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: "#F7F8FC",
    metalness: 0.48,
    roughness: 0.24,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  orbitSystem.add(core);

  const nodeGeometry = new THREE.SphereGeometry(0.095, 16, 12);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nodes = new THREE.InstancedMesh(nodeGeometry, nodeMaterial, 3);
  nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const nodeColors = [
    new THREE.Color(),
    new THREE.Color(),
    new THREE.Color(),
  ];
  nodeColors.forEach((color, index) => nodes.setColorAt(index, color));
  if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
  orbitSystem.add(nodes);

  // Read the active site's semantic hero palette instead of baking colors into WebGL.
  const heroColorTokens = [
    "--hero-orbit-primary",
    "--hero-orbit-secondary",
    "--hero-orbit-tertiary",
  ] as const;
  const readThemeColor = (token: string, fallback: string) => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    return new THREE.Color(value || fallback);
  };
  const applyThemeColors = () => {
    const palette = [
      readThemeColor(heroColorTokens[0], "#2937D6"),
      readThemeColor(heroColorTokens[1], "#A8C82A"),
      readThemeColor(heroColorTokens[2], "#E45436"),
    ];

    orbitRadii.forEach((orbit, index) => orbit.color.copy(palette[index]));
    let colorVertex = 0;
    for (const color of palette) {
      for (let segment = 0; segment < segmentsPerOrbit * 2; segment += 1) {
        orbitColors[colorVertex * 3] = color.r;
        orbitColors[colorVertex * 3 + 1] = color.g;
        orbitColors[colorVertex * 3 + 2] = color.b;
        colorVertex += 1;
      }
    }
    orbitGeometry.attributes.color.needsUpdate = true;

    coreMaterial.color.copy(readThemeColor("--hero-core", "#F7F8FC"));
    palette.forEach((color, index) => nodes.setColorAt(index, color));
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
  };
  applyThemeColors();

  const nodeOrbits: OrbitSpec[] = [
    { radiusX: 2.08, radiusY: 1.05, speed: 0.19, phase: 0.4, tilt: orbitRadii[0].tilt },
    { radiusX: 1.78, radiusY: 1.34, speed: -0.145, phase: 2.2, tilt: orbitRadii[1].tilt },
    { radiusX: 1.48, radiusY: 1.72, speed: 0.11, phase: 4.1, tilt: orbitRadii[2].tilt },
  ];
  const nodeTransform = new THREE.Object3D();
  const nodePosition = new THREE.Vector3();

  let running = false;
  let inView = false;
  let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    const aspect = width / height;
    const compact = aspect < 0.9;

    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.position.z = compact ? 9.2 : 8.2;
    const scale = THREE.MathUtils.clamp(aspect / 1.15, 0.68, 1);
    const horizontalProgress = THREE.MathUtils.clamp((aspect - 0.8) / 0.9, 0, 1);
    const desktopOffset = isBlog ? -1.68 : 1.62;
    const horizontalOffset = THREE.MathUtils.lerp(0.08, desktopOffset, horizontalProgress);
    orbitSystem.scale.setScalar(scale);
    // Move the composition away from the copy on wide screens and center it on phones.
    orbitSystem.position.set(horizontalOffset, 0, 0);
    if (isBlog && compact) orbitSystem.position.y = -0.16;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const stop = () => {
    if (!running) return;
    renderer.setAnimationLoop(null);
    running = false;
  };

  const animate = (timestamp: number) => {
    if (document.visibilityState === "hidden" || reduced) {
      stop();
      return;
    }

    const time = timestamp * 0.001;
    orbitSystem.rotation.set(
      0.12 + Math.sin(time * 0.12) * 0.035,
      Math.sin(time * 0.09) * 0.16,
      Math.cos(time * 0.1) * 0.035,
    );
    core.rotation.y = time * 0.12;
    core.scale.setScalar(1 + Math.sin(time * 0.7) * 0.018);

    for (let index = 0; index < nodeOrbits.length; index += 1) {
      const orbit = nodeOrbits[index];
      const angle = time * orbit.speed + orbit.phase;
      nodePosition
        .set(Math.cos(angle) * orbit.radiusX, Math.sin(angle) * orbit.radiusY, Math.sin(angle * 0.5) * 0.045)
        .applyEuler(orbit.tilt);
      nodeTransform.position.copy(nodePosition);
      nodeTransform.rotation.set(0, angle * 0.22, 0);
      nodeTransform.scale.setScalar(index === 1 ? 0.82 : 1);
      nodeTransform.updateMatrix();
      nodes.setMatrixAt(index, nodeTransform.matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const start = () => {
    if (!inView || reduced || running || document.visibilityState !== "visible") {
      if (inView && reduced) renderer.render(scene, camera);
      return;
    }
    running = true;
    renderer.setAnimationLoop(animate);
  };

  const intersection = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) start();
        else stop();
      }, { threshold: 0.01 })
    : null;
  if (intersection) intersection.observe(host);
  else inView = true;

  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(host);
  else window.addEventListener("resize", resize, { passive: true });

  const onVisibility = () => {
    if (document.visibilityState === "hidden") stop();
    else start();
  };
  const onMotion = () => {
    reduced = motionQuery.matches;
    if (reduced) {
      stop();
      renderer.render(scene, camera);
    } else {
      start();
    }
  };

  document.addEventListener("visibilitychange", onVisibility);
  motionQuery.addEventListener("change", onMotion);

  // ThemeToggle updates data-site-theme on <html>; refresh the live scene immediately.
  const themeObserver = typeof MutationObserver === "function"
    ? new MutationObserver(() => {
        applyThemeColors();
        renderer.render(scene, camera);
      })
    : null;
  themeObserver?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-site-theme"],
  });

  resize();
  host.classList.add("is-live");
  start();

  return () => {
    stop();
    intersection?.disconnect();
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    motionQuery.removeEventListener("change", onMotion);
    themeObserver?.disconnect();
    orbitGeometry.dispose();
    orbitMaterial.dispose();
    coreGeometry.dispose();
    coreMaterial.dispose();
    nodeGeometry.dispose();
    nodeMaterial.dispose();
    renderer.dispose();
  };
}
