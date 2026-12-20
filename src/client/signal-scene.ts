import * as THREE from "three";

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
    });
  } catch {
    canvas.dataset.failed = "true";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x2a1921, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0, 6.9);

  const sculpture = new THREE.Group();
  // Keep the artwork centered inside both hero viewports. The previous per-page\n  // offsets pushed the point cloud beyond the canvas edges at common widths.\n  sculpture.position.set(isBlog ? 0 : 0.08, 0.02, 0);
  sculpture.rotation.set(0.22, -0.28, -0.12);
  scene.add(sculpture);

  // A single folded signal ribbon, sampled as a point cloud rather than a mesh.
  const around = 300;
  const across = 38;
  const pointCount = around * across;
  const positions = new Float32Array(pointCount * 3);
  const colors = new Float32Array(pointCount * 3);
  const low = new THREE.Color("#4B1D2C");
  const middle = new THREE.Color("#A45A70");
  const high = new THREE.Color("#FBFBF7");
  const signal = new THREE.Color("#E3B72F");
  let cursor = 0;

  for (let i = 0; i < around; i += 1) {
    const u = (i / around) * Math.PI * 2;
    for (let j = 0; j < across; j += 1) {
      const v = (j / (across - 1) - 0.5) * 0.92;
      const half = u * 0.5;
      const radius = 1.58 + v * Math.cos(half);
      const x = radius * Math.cos(u);
      const y = radius * Math.sin(u) * 0.72;
      const z = v * Math.sin(half) + Math.sin(u * 2) * 0.16;

      positions[cursor * 3] = x;
      positions[cursor * 3 + 1] = y;
      positions[cursor * 3 + 2] = z;

      const elevation = THREE.MathUtils.clamp((y + 1.35) / 2.7, 0, 1);
      const color = elevation < 0.58
        ? low.clone().lerp(middle, elevation / 0.58)
        : middle.clone().lerp(high, (elevation - 0.58) / 0.42);
      colors[cursor * 3] = color.r;
      colors[cursor * 3 + 1] = color.g;
      colors[cursor * 3 + 2] = color.b;
      cursor += 1;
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
      uSweep: { value: -2.2 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uPointSize: { value: 2.15 },
      uSignal: { value: signal },
    },
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uPointSize;
      varying vec3 vColor;
      varying float vScan;
      varying float vDepth;
      void main() {
        vColor = color;
        vScan = position.x * 0.82 + position.y * 0.24;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vDepth = clamp((-viewPosition.z - 3.0) / 5.0, 0.0, 1.0);
        gl_PointSize = uPointSize * uPixelRatio * (6.2 / max(1.0, -viewPosition.z));
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform float uSweep;
      uniform vec3 uSignal;
      varying vec3 vColor;
      varying float vScan;
      varying float vDepth;
      void main() {
        float point = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
        float scan = exp(-pow(vScan - uSweep, 2.0) * 42.0);
        vec3 color = mix(vColor, uSignal, clamp(scan * 0.92, 0.0, 0.96));
        float depthFade = 0.42 + vDepth * 0.58;
        gl_FragColor = vec4(color, point * depthFade * 0.92);
        #include <colorspace_fragment>
        if (gl_FragColor.a < 0.025) discard;
      }
    `,
  });

  sculpture.add(new THREE.Points(geometry, material));

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let running = false;
  let inView = false;
  let lastTime = 0;
  let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the complete sculpture to the narrower viewport axis. Extra room
    // prevents the ribbon from clipping at the sides or lower edge.
    camera.position.z = 8.6 / Math.min(1, Math.max(0.72, camera.aspect));
    material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const onPointerMove = (event: PointerEvent) => {
    const bounds = host.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2;
    targetY = ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2;
  };
  const onPointerLeave = () => { targetX = 0; targetY = 0; };

  const stop = () => {
    if (!running) return;
    renderer.setAnimationLoop(null);
    running = false;
  };

  const animate = (time: number) => {
    if (document.visibilityState === "hidden" || reduced) {
      stop();
      return;
    }
    const delta = lastTime === 0 ? 0 : Math.min((time - lastTime) / 1000, 0.04);
    lastTime = time;
    pointerX = THREE.MathUtils.damp(pointerX, targetX, 2.8, delta);
    pointerY = THREE.MathUtils.damp(pointerY, targetY, 2.8, delta);
    sculpture.rotation.y += delta * (Math.PI * 2 / 96);
    sculpture.rotation.x = 0.22 + pointerY * 0.045;
    sculpture.rotation.z = -0.12 + pointerX * 0.055;
    sculpture.position.y = 0.02 + Math.sin(time * 0.00022) * 0.025;
    material.uniforms.uSweep.value = ((time / 7600) % 1) * 4.8 - 2.4;
    renderer.render(scene, camera);
  };

  const start = () => {
    if (!inView || reduced || running || document.visibilityState !== "visible") {
      if (inView && reduced) {
        material.uniforms.uSweep.value = 0;
        renderer.render(scene, camera);
      }
      return;
    }
    lastTime = 0;
    running = true;
    renderer.setAnimationLoop(animate);
  };

  const intersection = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) start();
        else stop();
      }, { threshold: 0.02 })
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
      material.uniforms.uSweep.value = 0;
      renderer.render(scene, camera);
    } else start();
  };

  host.addEventListener("pointermove", onPointerMove, { passive: true });
  host.addEventListener("pointerleave", onPointerLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  motionQuery.addEventListener("change", onMotion);

  resize();
  host.classList.add("is-live");
  start();

  return () => {
    stop();
    intersection?.disconnect();
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    host.removeEventListener("pointermove", onPointerMove);
    host.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    motionQuery.removeEventListener("change", onMotion);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
