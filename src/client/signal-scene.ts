import * as THREE from "three";

export function initSignalScene(host: HTMLElement) {
  // The same scene, palette and motion are used on the homepage and blog.
  // Only the blog's more compact frame receives additional camera breathing room.
  const isCompactBlogFrame = host.closest<HTMLElement>(".blog-intro-visual") !== null;
  const accentColor = new THREE.Color("#315B43");
  const accentSoftColor = accentColor.clone().lerp(new THREE.Color("#D6EF68"), 0.42);
  const secondaryColor = new THREE.Color("#C9E85A");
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
  renderer.setClearColor(0xfbfbf7, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0, 7.2);

  const world = new THREE.Group();
  world.position.set(0.08, 0.02, 0);
  scene.add(world);

  const innerGlow = new THREE.PointLight(accentColor, 22, 5.5, 2);
  innerGlow.position.set(0.1, 0.05, 1.2);
  world.add(innerGlow);

  const keyLight = new THREE.DirectionalLight(0xe9efd9, 3.1);
  keyLight.position.set(3.5, 4, 4);
  scene.add(keyLight);

  scene.add(new THREE.AmbientLight(0x849487, 0.82));

  const rimLight = new THREE.DirectionalLight(secondaryColor, 2.2);
  rimLight.position.set(-4, -2, -3);
  scene.add(rimLight);

  // A deliberately uneven, low-poly signal crystal: less like a generic sphere,
  // more like a distinct idea taking shape from several competing inputs.
  const coreGeometry = new THREE.IcosahedronGeometry(0.92, 2);
  const corePositions = coreGeometry.attributes.position as THREE.BufferAttribute;
  for (let index = 0; index < corePositions.count; index += 1) {
    const x = corePositions.getX(index);
    const y = corePositions.getY(index);
    const z = corePositions.getZ(index);
    const radial = 1
      + Math.sin(x * 4.1 + z * 2.7) * 0.055
      + Math.cos(y * 5.3 - z * 3.2) * 0.035;
    corePositions.setXYZ(
      index,
      x * radial,
      y * (radial + Math.sin(z * 3.2) * 0.025),
      z * radial,
    );
  }
  coreGeometry.computeVertexNormals();
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#1E382B"),
    metalness: 0.58,
    roughness: 0.27,
    flatShading: true,
    clearcoat: 0.92,
    clearcoatRoughness: 0.16,
    emissive: 0x193126,
    emissiveIntensity: 0.32,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  world.add(core);

  const innerGeometry = new THREE.IcosahedronGeometry(0.51, 2);
  const innerMaterial = new THREE.MeshStandardMaterial({
    color: 0x18251e,
    metalness: 0.74,
    roughness: 0.22,
    wireframe: true,
  });
  const innerCore = new THREE.Mesh(innerGeometry, innerMaterial);
  innerCore.rotation.set(0.2, 0.34, 0.12);
  world.add(innerCore);

  const shellGeometry = new THREE.IcosahedronGeometry(1.12, 2);
  const shellMaterial = new THREE.MeshBasicMaterial({
    color: accentSoftColor,
    wireframe: true,
    transparent: true,
    opacity: isCompactBlogFrame ? 0.28 : 0.16,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(shellGeometry, shellMaterial);
  shell.rotation.set(0.22, -0.28, 0.14);
  world.add(shell);

  const ringMaterials = [
    new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: isCompactBlogFrame ? 0.82 : 0.65 }),
    new THREE.MeshBasicMaterial({ color: accentSoftColor, transparent: true, opacity: isCompactBlogFrame ? 0.58 : 0.34 }),
    new THREE.MeshBasicMaterial({ color: secondaryColor, transparent: true, opacity: isCompactBlogFrame ? 0.66 : 0.42 }),
  ];
  const rings = [
    new THREE.Mesh(new THREE.TorusGeometry(1.52, isCompactBlogFrame ? 0.016 : 0.005, 8, 220), ringMaterials[0]),
    new THREE.Mesh(new THREE.TorusGeometry(1.82, isCompactBlogFrame ? 0.013 : 0.004, 8, 220), ringMaterials[1]),
    new THREE.Mesh(new THREE.TorusGeometry(1.35, isCompactBlogFrame ? 0.011 : 0.003, 8, 220), ringMaterials[2]),
  ];
  rings[0].rotation.set(0.96, 0.22, -0.35);
  rings[1].rotation.set(0.35, 1.05, 0.16);
  rings[2].rotation.set(1.42, -0.5, 0.82);
  rings[0].scale.set(1.12, 0.82, 1);
  rings[1].scale.set(0.82, 1.14, 1);
  rings[2].scale.set(1.18, 0.72, 1);
  rings.forEach((ring) => world.add(ring));

  const nodeGeometry = new THREE.SphereGeometry(isCompactBlogFrame ? 0.06 : 0.035, 16, 16);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: accentSoftColor });
  const nodePositions: THREE.Vector3[] = [];
  const nodeCount = 9;
  for (let index = 0; index < nodeCount; index += 1) {
    const angle = (index / nodeCount) * Math.PI * 2 + 0.18;
    const radius = index % 2 === 0 ? 1.52 : 1.82;
    const position = new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.72,
      (index % 3 - 1) * 0.26,
    );
    nodePositions.push(position);
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    node.position.copy(position);
    world.add(node);
  }

  let connectorGeometry: THREE.BufferGeometry;
  let connectorMaterial: THREE.Material;
  if (isCompactBlogFrame) {
    const connectorCurve = new THREE.CatmullRomCurve3(nodePositions, true, "centripetal");
    connectorGeometry = new THREE.TubeGeometry(connectorCurve, 180, 0.016, 7, true);
    connectorMaterial = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    world.add(new THREE.Mesh(connectorGeometry, connectorMaterial));
  } else {
    const connectorPositions: number[] = [];
    for (let index = 0; index < nodePositions.length; index += 1) {
      const current = nodePositions[index];
      const next = nodePositions[(index + 1) % nodePositions.length];
      connectorPositions.push(current.x, current.y, current.z, next.x, next.y, next.z);
    }
    connectorGeometry = new THREE.BufferGeometry();
    connectorGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(connectorPositions, 3),
    );
    connectorMaterial = new THREE.LineBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.22,
    });
    world.add(new THREE.LineSegments(connectorGeometry, connectorMaterial as THREE.LineBasicMaterial));
  }

  const particlePositions: number[] = [];
  for (let index = 0; index < 240; index += 1) {
    const seed = index + 1;
    const angle = seed * 2.399963229728653;
    const vertical = ((seed * 0.61803398875) % 1) * 2 - 1;
    const spread = isCompactBlogFrame
      ? 1.82 + ((seed * 0.173) % 1) * 0.72
      : 2.25 + ((seed * 0.173) % 1) * 1.35;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    particlePositions.push(
      Math.cos(angle) * horizontal * spread,
      vertical * spread,
      Math.sin(angle) * horizontal * spread * 0.55,
    );
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(particlePositions, 3),
  );
  const particleMaterial = new THREE.PointsMaterial({
    color: 0xA45A70,
    size: isCompactBlogFrame ? 0.06 : 0.012,
    transparent: true,
    opacity: isCompactBlogFrame ? 0.82 : 0.55,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let impulse = 0;
  let running = false;
  let lastTime = 0;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;

  const updatePointer = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2;
    targetY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2;
    pointer.set(targetX, -targetY);
  };

  const onPointerMove = (event: PointerEvent) => {
    updatePointer(event);
  };

  const onPointerDown = (event: PointerEvent) => {
    updatePointer(event);
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const hitCore = raycaster.intersectObject(core, false).length > 0;
    impulse = Math.max(impulse, hitCore ? 1.55 : 1.05);
    if (hitCore) core.rotation.z += 0.16;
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
      // The blog places the same artwork in a compact square-ish column beside the title.
      // Increase only the camera distance; geometry, lighting and motion remain identical.
      const fitRadius = window.matchMedia("(max-width: 700px)").matches ? 2.5 : 2.35;
      const visibleHalfHeight = fitRadius / Math.min(1, camera.aspect);
      camera.position.z = visibleHalfHeight / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    } else {
      camera.position.z = width < 620 ? 8.1 : 7.2;
    }
    world.scale.setScalar(1);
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

    if (!reduced) {
      pointerX = THREE.MathUtils.damp(pointerX, targetX, 5.2, delta);
      pointerY = THREE.MathUtils.damp(pointerY, targetY, 5.2, delta);
      impulse = Math.max(0, impulse - delta * 1.35);

      world.rotation.y += delta * (0.095 + impulse * 0.045);
      world.rotation.x = THREE.MathUtils.damp(world.rotation.x, pointerY * 0.1, 3.8, delta);
      world.rotation.z = THREE.MathUtils.damp(world.rotation.z, pointerX * 0.13, 3.8, delta);
      world.position.x = THREE.MathUtils.damp(world.position.x, 0.08 + pointerX * 0.19, 4.2, delta);
      world.position.y = THREE.MathUtils.damp(
        world.position.y,
        0.02 - pointerY * 0.15 + Math.sin(time * 0.00036) * 0.035 + impulse * 0.035,
        4.2,
        delta,
      );

      core.scale.setScalar(1 + impulse * 0.065);
      innerCore.scale.setScalar(1 + impulse * 0.035);
      shell.scale.setScalar(1 + impulse * 0.095);
      shell.rotation.y -= delta * (0.045 + impulse * 0.055);
      innerCore.rotation.y += delta * 0.12;
      innerCore.rotation.x += delta * 0.018;
      rings[0].rotation.z += delta * (0.035 + impulse * 0.13);
      rings[1].rotation.x -= delta * (0.022 + impulse * 0.07);
      rings[2].rotation.y += delta * (0.028 + impulse * 0.09);
      particles.rotation.y -= delta * 0.006;
      innerGlow.intensity = 22 + impulse * 18;
    }

    renderer.render(scene, camera);
  };

  const start = () => {
    if (!reduced && !running && document.visibilityState === "visible") {
      lastTime = 0;
      running = true;
      renderer.setAnimationLoop(animate);
    } else if (reduced) {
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
      renderer.render(scene, camera);
    } else {
      start();
    }
  };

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
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("pointercancel", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motionQuery.removeEventListener("change", onMotionPreferenceChange);

    coreGeometry.dispose();
    coreMaterial.dispose();
    innerGeometry.dispose();
    innerMaterial.dispose();
    shellGeometry.dispose();
    shellMaterial.dispose();
    rings.forEach((ring) => {
      ring.geometry.dispose();
    });
    ringMaterials.forEach((material) => material.dispose());
    nodeGeometry.dispose();
    nodeMaterial.dispose();
    connectorGeometry.dispose();
    connectorMaterial.dispose();
    particleGeometry.dispose();
    particleMaterial.dispose();
    renderer.dispose();
  };
}
