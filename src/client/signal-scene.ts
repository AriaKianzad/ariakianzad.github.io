import * as THREE from "three";

const vertexShader = [
  "attribute float aElevation;",
  "attribute float aFound;",
  "attribute float aScan;",
  "uniform float uSweep;",
  "uniform float uSweepVisible;",
  "uniform float uPointSize;",
  "uniform vec3 uPointLow;",
  "uniform vec3 uPointMid;",
  "uniform vec3 uPointHigh;",
  "uniform vec3 uPointFound;",
  "varying vec3 vColor;",
  "varying float vAlpha;",
  "void main() {",
  "  float sweep = (1.0 - smoothstep(0.0, 0.13, abs(aScan - uSweep))) * uSweepVisible;",
  "  vec3 base = mix(uPointLow, uPointMid, smoothstep(-1.0, 0.05, aElevation));",
  "  base = mix(base, uPointHigh, smoothstep(0.05, 1.0, aElevation));",
  "  base = mix(base, uPointFound, aFound);",
  "  base = mix(base, uPointHigh, sweep * 0.86);",
  "  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);",
  "  gl_Position = projectionMatrix * viewPosition;",
  "  gl_PointSize = uPointSize * (1.0 + sweep * 0.38) * (4.2 / max(1.0, -viewPosition.z));",
  "  vColor = base;",
  "  float depth = clamp((-viewPosition.z - 2.4) / 3.2, 0.0, 1.0);",
  "  vAlpha = 0.62 + (1.0 - depth) * 0.28;",
  "}",
].join("\n");

const fragmentShader = [
  "precision highp float;",
  "varying vec3 vColor;",
  "varying float vAlpha;",
  "void main() {",
  "  float radius = length(gl_PointCoord - vec2(0.5));",
  "  float edge = 1.0 - smoothstep(0.40, 0.50, radius);",
  "  if (edge < 0.02) discard;",
  "  gl_FragColor = vec4(vColor, vAlpha * edge);",
  "  #include <colorspace_fragment>",
  "}",
].join("\n");

function readTokenColor(host: HTMLElement, token: string, fallback: string): THREE.Color {
  const raw = getComputedStyle(host).getPropertyValue(token).trim();
  const channels = raw.split(/[\s,]+/).map(Number);
  if (channels.length === 3 && channels.every((value) => Number.isFinite(value))) {
    return new THREE.Color().setRGB(
      channels[0] / 255,
      channels[1] / 255,
      channels[2] / 255,
      THREE.SRGBColorSpace,
    );
  }
  return new THREE.Color(fallback);
}

export function initSignalScene(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>("[data-signal-canvas]");
  if (!canvas) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.devicePixelRatio <= 1.5,
      powerPreference: "low-power",
    });
  } catch {
    canvas.dataset.failed = "true";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const compact = host.closest<HTMLElement>(".blog-intro-visual") !== null;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
  const world = new THREE.Group();
  scene.add(world);

  const source = new THREE.IcosahedronGeometry(1, 5);
  const sourcePositions = source.attributes.position as THREE.BufferAttribute;
  const positions = new Float32Array(sourcePositions.count * 3);
  const elevations = new Float32Array(sourcePositions.count);
  const found = new Float32Array(sourcePositions.count);
  const scan = new Float32Array(sourcePositions.count);

  for (let i = 0; i < sourcePositions.count; i += 1) {
    const x = sourcePositions.getX(i);
    const y = sourcePositions.getY(i);
    const z = sourcePositions.getZ(i);
    const radial =
      1 +
      Math.sin(x * 5.2 + z * 2.7) * 0.065 +
      Math.cos(y * 5.1 - z * 3.3) * 0.045 +
      Math.sin(x * 9.0 + y * 7.0 + z * 4.0) * 0.018;
    const px = x * radial * 0.94;
    const py = y * radial * 1.08 + Math.sin(x * 3.5 + z * 2.1) * 0.035;
    const pz = z * radial * 0.84;
    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;
    elevations[i] = Math.max(-1, Math.min(1, py));
    scan[i] = px;
    found[i] = px > 0.34 && py > 0.18 && pz > 0.2 && i % 4 === 0 ? 1 : 0;
  }

  source.dispose();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aElevation", new THREE.Float32BufferAttribute(elevations, 1));
  geometry.setAttribute("aFound", new THREE.Float32BufferAttribute(found, 1));
  geometry.setAttribute("aScan", new THREE.Float32BufferAttribute(scan, 1));
  geometry.computeBoundingSphere();

  const pointLow = readTokenColor(host, "--point-lo-rgb", "#415263");
  const pointMid = readTokenColor(host, "--point-mid-rgb", "#A6B4C0");
  const pointHigh = readTokenColor(host, "--point-hi-rgb", "#EDF2F5");
  const pointFound = readTokenColor(host, "--point-found-rgb", "#D8F36A");

  const uniforms = {
    uSweep: { value: -1.25 },
    uSweepVisible: { value: 0 },
    uPointSize: { value: compact ? 2.1 : 2.35 },
    uPointLow: { value: new THREE.Vector3(pointLow.r, pointLow.g, pointLow.b) },
    uPointMid: { value: new THREE.Vector3(pointMid.r, pointMid.g, pointMid.b) },
    uPointHigh: { value: new THREE.Vector3(pointHigh.r, pointHigh.g, pointHigh.b) },
    uPointFound: { value: new THREE.Vector3(pointFound.r, pointFound.g, pointFound.b) },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader,
    fragmentShader,
  });
  const cloud = new THREE.Points(geometry, material);
  cloud.frustumCulled = false;
  world.add(cloud);

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;
  let visible = true;
  let running = false;
  let lastTime = 0;
  let targetX = 0;
  let targetY = 0;

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const fitRadius = compact ? 1.55 : 1.48;
    const visibleHalfHeight = fitRadius / Math.min(1, camera.aspect);
    camera.position.set(0, 0, visibleHalfHeight / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const stop = () => {
    if (!running) return;
    renderer.setAnimationLoop(null);
    running = false;
  };

  const animate = (time: number) => {
    if (document.visibilityState === "hidden" || !visible || reduced) {
      stop();
      return;
    }
    const delta = lastTime === 0 ? 0 : Math.min((time - lastTime) / 1000, 0.04);
    lastTime = time;
    world.rotation.y += delta * (Math.PI * 2 / 70);
    world.rotation.x = THREE.MathUtils.damp(world.rotation.x, 0.055 + targetY * 0.065, 3.2, delta);
    world.rotation.z = THREE.MathUtils.damp(world.rotation.z, targetX * 0.085, 3.2, delta);

    const cycle = (time % 7000) / 7000;
    const moving = cycle < 0.72;
    const progress = Math.min(1, cycle / 0.72);
    const eased = progress * progress * (3 - 2 * progress);
    uniforms.uSweep.value = -1.25 + eased * 2.5;
    uniforms.uSweepVisible.value = moving ? 1 : 0;
    renderer.render(scene, camera);
  };

  const start = () => {
    if (reduced) {
      stop();
      renderer.render(scene, camera);
      return;
    }
    if (visible && document.visibilityState === "visible" && !running) {
      lastTime = 0;
      running = true;
      renderer.setAnimationLoop(animate);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const bounds = canvas.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2;
    targetY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2;
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
  };
  const onMotionChange = () => {
    reduced = motionQuery.matches;
    start();
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") stop();
    else start();
  };

  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  const intersectionObserver = typeof IntersectionObserver === "function"
    ? new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) start();
        else stop();
      }, { rootMargin: "80px" })
    : null;

  if (resizeObserver) resizeObserver.observe(host);
  else window.addEventListener("resize", resize, { passive: true });
  intersectionObserver?.observe(host);
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
  canvas.addEventListener("pointercancel", onPointerLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  motionQuery.addEventListener("change", onMotionChange);

  resize();
  host.classList.add("is-live");
  start();

  return () => {
    stop();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("pointercancel", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motionQuery.removeEventListener("change", onMotionChange);
    host.classList.remove("is-live");
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
