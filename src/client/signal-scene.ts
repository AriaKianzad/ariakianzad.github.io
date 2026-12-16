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

  // The signal crystal is sampled as a point cloud. Per-face normals keep
  // its asymmetric facets legible without drawing a mesh or connecting lines.
  const coreGeometry = new THREE.IcosahedronGeometry(0.92, 2);
  const corePositions = coreGeometry.attributes.position as THREE.BufferAttribute;
  coreGeometry.computeVertexNormals();
  const coreNormals = coreGeometry.attributes.normal as THREE.BufferAttribute;
  const coreIndex = coreGeometry.getIndex();
  const vertexCount = coreIndex?.count ?? corePositions.count;
  const readVertex = (offset: number) => coreIndex ? coreIndex.getX(offset) : offset;
  const pointStyle = { flatShading: true as const, size: isCompactBlogFrame ? 3.2 : 2.45 };
  const subdivisions = 5;
  const samplesPerFace = ((subdivisions + 1) * (subdivisions + 2)) / 2;
  const faceCount = Math.floor(vertexCount / 3);
  const pointCount = faceCount * samplesPerFace;
  const positions = new Float32Array(pointCount * 3);
  const colors = new Float32Array(pointCount * 3);
  const pointLow = new THREE.Color("#465663");
  const pointMid = new THREE.Color("#A5B2BC");
  const pointHigh = new THREE.Color("#E6EDF1");
  const signalColor = new THREE.Color("#D6F55C");
  let cursor = 0;

  for (let face = 0; face < faceCount; face += 1) {
    const ia = readVertex(face * 3);
    const ib = readVertex(face * 3 + 1);
    const ic = readVertex(face * 3 + 2);
    const a = new THREE.Vector3(corePositions.getX(ia), corePositions.getY(ia), corePositions.getZ(ia));
    const b = new THREE.Vector3(corePositions.getX(ib), corePositions.getY(ib), corePositions.getZ(ib));
    const c = new THREE.Vector3(corePositions.getX(ic), corePositions.getY(ic), corePositions.getZ(ic));
    const faceNormal = new THREE.Vector3().subVectors(b, a)
      .cross(new THREE.Vector3().subVectors(c, a)).normalize();

    for (let row = 0; row <= subdivisions; row += 1) {
      for (let column = 0; column <= subdivisions - row; column += 1) {
        const wb = row / subdivisions;
        const wc = column / subdivisions;
        const wa = 1 - wb - wc;
        const x = a.x * wa + b.x * wb + c.x * wc;
        const y = a.y * wa + b.y * wb + c.y * wc;
        const z = a.z * wa + b.z * wb + c.z * wc;
        const smoothNormal = new THREE.Vector3(
          coreNormals.getX(ia) * wa + coreNormals.getX(ib) * wb + coreNormals.getX(ic) * wc,
          coreNormals.getY(ia) * wa + coreNormals.getY(ib) * wb + coreNormals.getY(ic) * wc,
          coreNormals.getZ(ia) * wa + coreNormals.getZ(ib) * wb + coreNormals.getZ(ic) * wc,
        ).normalize();
        const normal = pointStyle.flatShading ? faceNormal : smoothNormal;

        const radial = 1
          + Math.sin(x * 4.1 + z * 2.7) * 0.055
          + Math.cos(y * 5.3 - z * 3.2) * 0.035;
        const px = x * radial * 1.04 + Math.sin(y * 3.4) * 0.035;
        const py = y * (radial + Math.sin(z * 3.2) * 0.025) + Math.cos(x * 2.6) * 0.03;
        const pz = z * radial * 0.88 + Math.sin(x * 3.1 + y * 2.2) * 0.025;

        positions[cursor * 3] = px;
        positions[cursor * 3 + 1] = py;
        positions[cursor * 3 + 2] = pz;

        const height = THREE.MathUtils.clamp((py + 1.08) / 2.16, 0, 1);
        const color = height < 0.58
          ? pointLow.clone().lerp(pointMid, height / 0.58)
          : pointMid.clone().lerp(pointHigh, (height - 0.58) / 0.42);
        const facetLight = 0.76 + Math.max(0, normal.y) * 0.12 + Math.max(0, normal.z) * 0.12;
        color.multiplyScalar(facetLight);
        colors[cursor * 3] = color.r;
        colors[cursor * 3 + 1] = color.g;
        colors[cursor * 3 + 2] = color.b;
        cursor += 1;
      }
    }
  }
  coreGeometry.dispose();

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
      uPointSize: { value: pointStyle.size },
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
      uniform vec3 uSignalColor;
      varying vec3 vColor;
      varying vec3 vPosition;
      void main() {
        float pointShape = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
        float scanAxis = vPosition.x * 0.72 + vPosition.y * 0.38;
        float sweep = exp(-pow(scanAxis - uSweep, 2.0) * 54.0);
        vec3 finalColor = mix(vColor, uSignalColor, clamp(sweep * 0.9, 0.0, 0.92));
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
