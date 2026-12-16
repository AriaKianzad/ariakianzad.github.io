import * as THREE from "three";

type Interaction = {
  pointerX: number;
  pointerY: number;
  pulse: number;
  touchX: number;
  touchY: number;
  selectedNode: THREE.Object3D | null;
};
type Motion = (time: number, delta: number, interaction: Interaction) => void;
function profileScene(world: THREE.Group, compact: boolean, viewportWidth: number): Motion {
  const width = compact ? Math.min(8.2, Math.max(6.8, viewportWidth / 43)) : 13.2;
  const columns = compact ? 144 : 240;
  const rows = 5;
  const positions = new Float32Array(columns * rows * 3);
  const colors = new Float32Array(columns * rows * 3);
  const pointLow = new THREE.Color("#465663");
  const pointMid = new THREE.Color("#A5B2BC");
  const pointHigh = new THREE.Color("#E6EDF1");
  const signalColor = new THREE.Color("#D6F55C");

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const progress = column / Math.max(columns - 1, 1);
      const x = (progress - 0.5) * width;
      const base = Math.sin(x * 0.88) * 0.24
        + Math.cos(x * 2.05) * 0.11
        + Math.sin(x * 0.33) * 0.08;
      const rowOffset = (row - (rows - 1) / 2) * 0.085;
      const y = base + rowOffset + Math.sin(x * 1.7 + row) * 0.018;
      const z = (row - (rows - 1) / 2) * 0.035 + Math.cos(x * 0.6 + row) * 0.018;

      positions[index * 3] = x;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = z;

      const height = THREE.MathUtils.clamp((y + 0.62) / 1.24, 0, 1);
      const color = height < 0.58
        ? pointLow.clone().lerp(pointMid, height / 0.58)
        : pointMid.clone().lerp(pointHigh, (height - 0.58) / 0.42);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSweep: { value: -width / 2 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.35) },
      uPointSize: { value: compact ? 2.8 : 2.35 },
      uTouch: { value: new THREE.Vector2() },
      uPulse: { value: 0 },
      uSignalColor: { value: signalColor },
    },
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uPointSize;
      varying vec3 vColor;
      varying vec3 vPosition;
      void main() {
        vColor = color;
        vPosition = position;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uPointSize * uPixelRatio * (6.0 / max(1.0, -viewPosition.z));
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform float uSweep;
      uniform vec2 uTouch;
      uniform float uPulse;
      uniform vec3 uSignalColor;
      varying vec3 vColor;
      varying vec3 vPosition;
      void main() {
        float pointShape = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
        float scan = exp(-pow(vPosition.x - uSweep, 2.0) * 3.2);
        float touch = exp(-distance(vPosition.xy, uTouch) * 1.7) * uPulse;
        vec3 finalColor = mix(vColor, uSignalColor, clamp(scan * 0.76 + touch * 0.24, 0.0, 0.9));
        float depthFade = 0.72 + (1.0 - smoothstep(0.02, 0.22, abs(vPosition.z))) * 0.22;
        gl_FragColor = vec4(finalColor, pointShape * depthFade);
        #include <colorspace_fragment>
        if (gl_FragColor.a < 0.025) discard;
      }
    `,
  });

  world.add(new THREE.Points(geometry, material));

  return (time, _delta, interaction) => {
    material.uniforms.uSweep.value = ((time / 7) % 1) * width - width / 2;
    (material.uniforms.uTouch.value as THREE.Vector2).set(interaction.touchX, interaction.touchY);
    material.uniforms.uPulse.value = interaction.pulse;
    world.position.y = Math.sin(time * 0.12) * 0.018;
  };
}

function init(root: HTMLElement): (() => void) | undefined {
  const canvas = root.querySelector<HTMLCanvasElement>("[data-home-scene-canvas]");
  if (!canvas) return;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: window.devicePixelRatio <= 1.35, powerPreference: "low-power" });
  } catch {
    canvas.dataset.failed = "true";
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setClearColor(0x10171d, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.z = 6.5;
  const world = new THREE.Group();
  scene.add(world);
  const initialWidth = Math.max(1, root.getBoundingClientRect().width);
  const motion = profileScene(world, initialWidth < 620, initialWidth);

  let running = false;
  let lastFrame = 0;
  let lastTime = 0;
  let visible = true;
  const interaction: Interaction = {
    pointerX: 0,
    pointerY: 0,
    pulse: 0,
    touchX: 0,
    touchY: 0,
    selectedNode: null,
  };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const touchPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.25);
  const touchPoint = new THREE.Vector3();
  const stop = () => {
    if (running) {
      renderer.setAnimationLoop(null);
      running = false;
    }
    lastFrame = 0;
    lastTime = 0;
  };
  const render = () => renderer.render(scene, camera);
  const tick = (now: number) => {
    if (!visible || document.visibilityState === "hidden") {
      stop();
      return;
    }
    if (now - lastFrame < 32) return;
    const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastFrame = now;
    lastTime = now;
    interaction.pulse = Math.max(0, interaction.pulse - delta * 1.35);
    if (interaction.pulse === 0) interaction.selectedNode = null;
    motion(now / 1000, delta, interaction);
    world.rotation.x += (interaction.pointerY * 0.045 - world.rotation.x) * 0.025;
    world.rotation.z += (interaction.pointerX * 0.04 - world.rotation.z) * 0.025;
    render();
  };
  const start = () => {
    if (!running && visible && document.visibilityState !== "hidden") {
      lastFrame = 0;
      lastTime = 0;
      running = true;
      renderer.setAnimationLoop(tick);
    }
  };
  const resize = () => {
    const rect = root.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 620 ? 9.2 : 9.2;
    camera.updateProjectionMatrix();
    render();
  };
  const move = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    interaction.pointerX = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    interaction.pointerY = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
  };
  const down = (event: PointerEvent) => {
    move(event);
    const rect = root.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
      -((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1,
    );
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const pickables = world.userData.pickables as THREE.Object3D[] | undefined;
    const selected = pickables ? raycaster.intersectObjects(pickables, false)[0] : undefined;
    interaction.selectedNode = selected?.object.userData.node ?? null;
    if (raycaster.ray.intersectPlane(touchPlane, touchPoint)) {
      interaction.touchX = touchPoint.x;
      interaction.touchY = touchPoint.y;
    }
    interaction.pulse = Math.max(interaction.pulse, selected ? 1.35 : 1.1);
  };
  const leave = () => {
    interaction.pointerX = 0;
    interaction.pointerY = 0;
  };
  const visibility = () => document.visibilityState === "hidden" ? stop() : start();
  const intersection = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
    visible = Boolean(entries[0]?.isIntersecting);
    if (visible) {
      start();
    } else {
      stop();
    }
  }, { rootMargin: "40px 0px" }) : null;
  intersection?.observe(root);

  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(root);
  else window.addEventListener("resize", resize, { passive: true });
  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerdown", down, { passive: true });
  root.addEventListener("pointerleave", leave, { passive: true });
  root.addEventListener("pointercancel", leave, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  resize();
  root.classList.add("is-live");
  start();

  return () => {
    stop();
    intersection?.disconnect();
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    document.removeEventListener("visibilitychange", visibility);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse(object => {
      const item = object as THREE.Mesh;
      if ("geometry" in object && item.geometry) geometries.add(item.geometry);
      if ("material" in object && item.material) {
        const list = Array.isArray(item.material) ? item.material : [item.material];
        list.forEach(material => materials.add(material));
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    root.classList.remove("is-live");
  };
}

const roots = [...document.querySelectorAll<HTMLElement>("[data-home-scene]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const active = new Map<HTMLElement, () => void>();
let observer: IntersectionObserver | null = null;

function disposeAll() {
  observer?.disconnect();
  observer = null;
  active.forEach(dispose => dispose());
  active.clear();
  roots.forEach(root => { root.dataset.sceneLoaded = ""; });
}
function observeScenes() {
  if (reducedMotion.matches || roots.length === 0) return;
  observer?.disconnect();
  const boot = (root: HTMLElement) => {
    if (root.dataset.sceneLoaded === "true") return;
    root.dataset.sceneLoaded = "true";
    const dispose = init(root);
    if (dispose) active.set(root, dispose);
  };
  if (typeof IntersectionObserver !== "function") { roots.forEach(boot); return; }
  observer = new IntersectionObserver((entries, current) => entries.forEach(entry => {
    if (entry.isIntersecting) { current.unobserve(entry.target); boot(entry.target as HTMLElement); }
  }), { rootMargin: "180px 0px" });
  roots.forEach(root => observer?.observe(root));
}
reducedMotion.addEventListener("change", () => reducedMotion.matches ? disposeAll() : observeScenes());
window.addEventListener("pagehide", disposeAll);
window.addEventListener("pageshow", event => { if (event.persisted) observeScenes(); });
if (!reducedMotion.matches) observeScenes();
