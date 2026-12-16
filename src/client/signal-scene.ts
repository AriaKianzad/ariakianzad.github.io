import * as THREE from "three";

export function initSignalScene(host: HTMLElement) {
  const isCompactBlogFrame = host.closest<HTMLElement>(".blog-intro-visual") !== null;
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
  renderer.setClearColor(0x10171d, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0, 7.2);

  const world = new THREE.Group();
  world.position.set(0.04, 0.015, 0);
  scene.add(world);

  // The signal object is rendered as measured surface points, not a wireframe,
  // particle network, or glowing mesh. Its silhouette stays recognizable in
  // the still fallback when WebGL is unavailable.
  const sourceGeometry = new THREE.IcosahedronGeometry(1, 5);
  const source = sourceGeometry.attributes.position as THREE.BufferAttribute;
  const positions = new Float32Array(source.count * 3);
  const colors = new Float32Array(source.count * 3);
  const pointLow = new THREE.Color("#465663");
  const pointMid = new THREE.Color("#A5B2BC");
  const pointHigh = new THREE.Color("#E6EDF1");

  for (let index = 0; index < source.count; index += 1) {
    const x = source.getX(index);
    const y = source.getY(index);
    const z = source.getZ(index);
    const radial =
      1 +
      Math.sin(x * 4.1 + z * 2.7) * 0.055 +
      Math.cos(y * 5.3 - z * 3.2) * 0.035;
    const px = x * radial;
    const py = y * (radial + Math.sin(z * 3.2) * 0.025);
    const pz = z * radial;

    positions[index * 3] = px;
    positions[index * 3 + 1] = py;
    positions[index * 3 + 2] = pz;

    const height = THREE.MathUtils.clamp((py + 1.08) / 2.16, 0, 1);
    const color = height < 0.58
      ? pointLow.clone().lerp(pointMid, height / 0.58)
      : pointMid.clone().lerp(pointHigh, (height - 0.58) / 0.42);
    const depth = THREE.MathUtils.clamp((pz + 1.1) / 2.2, 0.35, 1);
    color.multiplyScalar(0.76 + depth * 0.24);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }
  sourceGeometry.dispose();

  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pointGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const pointMaterial = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSweep: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uPointSize: { value: isCompactBlogFrame ? 3.2 : 2.45 },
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
      varying vec3 vColor;
      varying vec3 vPosition;
      void main() {
        float pointShape = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
        float scanAxis = vPosition.x * 0.72 + vPosition.y * 0.38;
        float sweep = exp(-pow(scanAxis - uSweep, 2.0) * 54.0);
        vec3 limeSignal = vec3(0.84, 0.96, 0.36);
        vec3 finalColor = mix(vColor, limeSignal, clamp(sweep * 0.9, 0.0, 0.92));
        gl_FragColor = vec4(finalColor, pointShape * 0.94);
        #include <colorspace_fragment>
        if (gl_FragColor.a < 0.02) discard;
      }
    `,
  });

  const pointCloud = new THREE.Points(pointGeometry, pointMaterial);
  world.add(pointCloud);

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let impulse = 0;
  let running = false;
  let inView = false;
  let lastTime = 0;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;

  const updatePointer = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2;
    targetY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2;
  };

  const onPointerMove = (event: PointerEvent) => updatePointer(event);
  const onPointerDown = (event: PointerEvent) => {
    updatePointer(event);
    impulse = Math.max(impulse, 1);
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
  };

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    if (isCompactBlogFrame) {
      const fitRadius = window.matchMedia("(max-width: 700px)").matches ? 2.5 : 2.35;
      const visibleHalfHeight = fitRadius / Math.min(1, camera.aspect);
      camera.position.z =
        visibleHalfHeight / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    } else {
      camera.position.z = width < 620 ? 8.1 : 7.2;
    }

    pointMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const animate = (time: number) => {
    if (document.visibilityState === "hidden" || reduced) {
      stop();
      return;
    }

    const delta = lastTime === 0 ? 0 : Math.min((time - lastTime) / 1000, 0.04);
    lastTime = time;
    pointerX = THREE.MathUtils.damp(pointerX, targetX, 4.2, delta);
    pointerY = THREE.MathUtils.damp(pointerY, targetY, 4.2, delta);
    impulse = Math.max(0, impulse - delta * 1.15);

    // One slow revolution; the scan crosses the object every seven seconds.
    world.rotation.y += delta * ((Math.PI * 2) / 70) * (1 + impulse * 0.22);
    world.rotation.x = THREE.MathUtils.damp(world.rotation.x, pointerY * 0.09, 3.4, delta);
    world.rotation.z = THREE.MathUtils.damp(world.rotation.z, pointerX * 0.11, 3.4, delta);
    world.position.x = THREE.MathUtils.damp(world.position.x, 0.04 + pointerX * 0.11, 3.8, delta);
    world.position.y = THREE.MathUtils.damp(
      world.position.y,
      0.015 - pointerY * 0.08 + Math.sin(time * 0.00028) * 0.018,
      3.8,
      delta,
    );
    pointMaterial.uniforms.uSweep.value = ((time / 7000) % 1) * 2.35 - 1.175;
    renderer.render(scene, camera);
  };

  const start = () => {
    if (inView && !reduced && !running && document.visibilityState === "visible") {
      lastTime = 0;
      running = true;
      renderer.setAnimationLoop(animate);
    } else if (reduced && inView) {
      pointMaterial.uniforms.uSweep.value = 0;
      renderer.render(scene, camera);
    }
  };

  const stop = () => {
    if (running) {
      renderer.setAnimationLoop(null);
      running = false;
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") stop();
    else start();
  };

  const onMotionPreferenceChange = () => {
    reduced = motionQuery.matches;
    if (reduced) {
      stop();
      pointMaterial.uniforms.uSweep.value = 0;
      renderer.render(scene, camera);
    } else {
      start();
    }
  };

  const intersectionObserver = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) start();
        else stop();
      }, { threshold: 0.05 })
    : null;
  if (intersectionObserver) intersectionObserver.observe(host);
  else inView = true;

  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(host);
  else window.addEventListener("resize", resize, { passive: true });

  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
  canvas.addEventListener("pointercancel", onPointerLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  motionQuery.addEventListener("change", onMotionPreferenceChange);

  resize();
  host.classList.add("is-live");
  start();

  return () => {
    stop();
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("pointercancel", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motionQuery.removeEventListener("change", onMotionPreferenceChange);

    pointGeometry.dispose();
    pointMaterial.dispose();
    renderer.dispose();
  };
}
