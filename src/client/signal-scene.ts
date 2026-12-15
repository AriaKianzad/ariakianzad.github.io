import * as THREE from "three";

export function initSignalScene(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>("[data-signal-canvas]");
  if (!canvas) return;

  const compact = host.closest<HTMLElement>(".blog-intro-visual") !== null;
  const width = 4.8;
  const height = 3.2;
  const columns = compact ? 76 : 108;
  const rows = compact ? 48 : 72;
  const pointCount = columns * rows;
  const pointLo = new THREE.Color("#566b79");
  const pointMid = new THREE.Color("#9eafbc");
  const pointHi = new THREE.Color("#e5edf2");
  const foundColor = new THREE.Color("#c7ef55");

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
  renderer.setClearColor(0x0b1118, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  camera.position.set(0, 0, compact ? 6.6 : 6.2);

  const terrain = new THREE.Group();
  scene.add(terrain);

  const positions = new Float32Array(pointCount * 3);
  const colours = new Float32Array(pointCount * 3);
  const baseColours = new Float32Array(pointCount * 3);
  const found = new Uint8Array(pointCount);
  const temporary = new THREE.Color();

  let pointIndex = 0;
  for (let row = 0; row < rows; row += 1) {
    const y = (row / (rows - 1) - 0.5) * height;
    for (let column = 0; column < columns; column += 1) {
      const x = (column / (columns - 1) - 0.5) * width;
      const ridgeA = Math.exp(-Math.pow((x + 0.78) * 0.82, 2)) * 0.52;
      const ridgeB = Math.exp(-Math.pow((x - 0.92) * 1.2, 2)) * 0.32;
      const basin = Math.exp(-Math.pow((x * 0.72 + y * 0.9) * 1.15, 2)) * 0.22;
      const folds = Math.sin(x * 2.15 + y * 1.08) * 0.11
        + Math.cos(y * 3.1 - x * 0.54) * 0.075
        + Math.sin(x * 4.4 + y * 2.2) * 0.035;
      const z = ridgeA + ridgeB - basin + folds;

      positions[pointIndex * 3] = x;
      positions[pointIndex * 3 + 1] = y;
      positions[pointIndex * 3 + 2] = z;

      const normalizedHeight = THREE.MathUtils.clamp((z + 0.22) / 0.9, 0, 1);
      temporary.copy(pointLo).lerp(pointMid, Math.min(1, normalizedHeight * 1.5));
      if (normalizedHeight > 0.58) {
        temporary.copy(pointMid).lerp(pointHi, (normalizedHeight - 0.58) / 0.42);
      }
      const offset = pointIndex * 3;
      baseColours[offset] = temporary.r;
      baseColours[offset + 1] = temporary.g;
      baseColours[offset + 2] = temporary.b;
      colours[offset] = temporary.r;
      colours[offset + 1] = temporary.g;
      colours[offset + 2] = temporary.b;

      // A small, fixed group of points is the measured signal.
      if (x > 0.48 && x < 1.2 && z > 0.36 && row % 5 === 0 && column % 3 === 0) {
        found[pointIndex] = 1;
        colours[offset] = foundColor.r;
        colours[offset + 1] = foundColor.g;
        colours[offset + 2] = foundColor.b;
      }
      pointIndex += 1;
    }
  }

  const cloudGeometry = new THREE.BufferGeometry();
  cloudGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  cloudGeometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  const cloudMaterial = new THREE.PointsMaterial({
    size: compact ? 0.026 : 0.021,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const cloud = new THREE.Points(cloudGeometry, cloudMaterial);
  terrain.add(cloud);

  const sweepGeometry = new THREE.PlaneGeometry(0.012, height + 0.18);
  const sweepMaterial = new THREE.MeshBasicMaterial({
    color: pointHi,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sweep = new THREE.Mesh(sweepGeometry, sweepMaterial);
  sweep.position.z = 0.92;
  terrain.add(sweep);

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let frame = 0;
  let running = false;
  let visible = false;
  let startTime = 0;
  let lastTime = 0;

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const renderWidth = Math.max(1, Math.round(bounds.width));
    const renderHeight = Math.max(1, Math.round(bounds.height));
    renderer.setSize(renderWidth, renderHeight, false);
    camera.aspect = renderWidth / renderHeight;
    camera.updateProjectionMatrix();
  };

  const onPointerMove = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    targetX = THREE.MathUtils.clamp(((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1, -1, 1);
    targetY = THREE.MathUtils.clamp(-(((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1), -1, 1);
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
  };

  const drawStill = () => {
    renderer.render(scene, camera);
  };

  const animate = (now: number) => {
    if (!running) return;
    if (!startTime) startTime = now;
    const elapsed = (now - startTime) / 1000;
    const delta = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0);
    lastTime = now;

    pointerX += (targetX - pointerX) * Math.min(1, delta * 2.2);
    pointerY += (targetY - pointerY) * Math.min(1, delta * 2.2);

    terrain.rotation.y = (elapsed / (compact ? 70 : 120)) * Math.PI * 2 + pointerX * 0.055;
    terrain.rotation.x = -0.08 + pointerY * 0.035;
    terrain.rotation.z = Math.sin(elapsed * 0.16) * 0.012;

    const sweepPhase = (elapsed % 7.2) / 7.2;
    const sweepX = Math.cos(sweepPhase * Math.PI * 2) * width * 0.52;
    sweep.position.x = sweepX;

    const colourAttribute = cloudGeometry.attributes.color as THREE.BufferAttribute;
    const colourArray = colourAttribute.array as Float32Array;
    const activeRange = 0.075;
    for (let index = 0; index < pointCount; index += 1) {
      const offset = index * 3;
      const x = positions[offset];
      if (found[index]) {
        colourArray[offset] = foundColor.r;
        colourArray[offset + 1] = foundColor.g;
        colourArray[offset + 2] = foundColor.b;
      } else if (Math.abs(x - sweepX) < activeRange) {
        colourArray[offset] = pointHi.r;
        colourArray[offset + 1] = pointHi.g;
        colourArray[offset + 2] = pointHi.b;
      } else {
        colourArray[offset] = baseColours[offset];
        colourArray[offset + 1] = baseColours[offset + 1];
        colourArray[offset + 2] = baseColours[offset + 2];
      }
    }
    colourAttribute.needsUpdate = true;

    renderer.render(scene, camera);
    frame = window.requestAnimationFrame(animate);
  };

  const start = () => {
    if (running || !visible || document.visibilityState === "hidden") return;
    running = true;
    lastTime = 0;
    frame = window.requestAnimationFrame(animate);
  };
  const stop = () => {
    running = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  };

  let intersection: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) start();
      else stop();
    }, { rootMargin: "120px" });
    intersection.observe(host);
  } else {
    visible = true;
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
  } else {
    window.addEventListener("resize", resize);
  }
  resize();
  drawStill();
  if (visible) start();

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") stop();
    else start();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });

  host.classList.add("is-live");

  return () => {
    stop();
    intersection?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    cloudGeometry.dispose();
    cloudMaterial.dispose();
    sweepGeometry.dispose();
    sweepMaterial.dispose();
    renderer.dispose();
    host.classList.remove("is-live");
  };
}
