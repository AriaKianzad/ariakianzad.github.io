import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = {
    step: 0,
    answers: [null, null, null],
    progress: 0.025,
    animation: null,
    celebrating: false,
    celebrationStarted: 0,
    musicOn: false,
    musicEnergy: 0,
    submissionId: null,
    emailDelivery: "idle",
    flow: "intro",
    awaitingChoice: false,
    selectedChoice: null
  };

  const questions = [
    {
      title: "برای پنج‌شنبه چه حال‌وهوایی رو بیشتر دوست داری؟",
      choices: [
        ["☕", "آروم و دنج باشه"],
        ["🎈", "پر از خنده و شیطنت"],
        ["🧭", "کمی ماجراجویی داشته باشه"],
        ["🌷", "از همه‌ش یه کم داشته باشه"]
      ]
    },
    {
      title: "فکر می‌کنی من برای پنج‌شنبه چی چیدم؟",
      choices: [
        ["🗺️", "یه جای تازه توی برنامه‌ست؟"],
        ["🍰", "یه برنامه‌ی خوشمزه‌ست؟"],
        ["🎡", "یه تجربه‌ی متفاوت چیدم؟"],
        ["🤫", "هیچ حدسی ندارم؛ خودت رو کن!"]
      ]
    },
    {
      title: "خب ملیکا… سورپرایز رو باز کنم؟",
      choices: [
        ["💌", "آره، دیگه کنجکاوم کردی!"],
        ["🌸", "یه راهنمایی کوچولو بده"],
        ["🍃", "نه، برای پنج‌شنبه نگهش دار"],
        ["🧸", "من فقط اومدم بازی کنم"]
      ]
    }
  ];
  const progressTargets = [0.29, 0.61, 0.86];
  const choiceObjectTypes = [
    ["lantern", "balloons", "compass", "flower"],
    ["map", "dessert", "ticket", "gift"],
    ["envelope", "blossom", "leaf", "teddy"]
  ];

  let scene, camera, renderer, timer, pathCurve, boy, girl, cameraTarget;
  let fireflies = [];
  let confettiGroups = [];
  let celebrationRing = null;
  let celebrationLight = null;
  let lastFrameTime = 0;
  let audioContext = null;
  let musicMaster = null;
  let musicTimer = null;
  let musicIndex = 0;
  let musicAnalyser = null;
  let musicSpectrum = null;
  let musicReverb = null;
  let musicReverbGain = null;
  let musicCompressor = null;
  let musicReactiveLamps = [];
  let choiceObjects = [];
  let startFlower = null;
  let retryEnvelope = null;
  let raycaster = null;
  let pointer = null;
  let choiceLabels = null;
  let stageMarkerElements = [];
  let selectionTimer = null;

  const GAME_EMAIL_ENDPOINT = "https://bkohdqwecnvbmeaiuyyx.supabase.co/functions/v1/melika-game-submit";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FZBK8LPOyf2nAtS8jhchUw_3SVXvo6h";
  const dummy = new THREE.Object3D();
  const scratchColor = new THREE.Color();

  function randomGenerator(seed) {
    let value = seed >>> 0;
    return function () {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }
  const random = randomGenerator(291229);

  function material(color, roughness, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      roughness: roughness === undefined ? 0.78 : roughness
    }, extra || {}));
  }

  function mesh(parent, geometry, mat, position, scale) {
    const item = new THREE.Mesh(geometry, mat);
    if (position) item.position.set(position[0], position[1], position[2]);
    if (scale) item.scale.set(scale[0], scale[1], scale[2]);
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    return item;
  }

  function makeOffsetCurve(curve, side, distance) {
    const points = [];
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const normal = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
      point.addScaledVector(normal, side * distance);
      point.y = 0.045;
      points.push(point);
    }
    return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.35);
  }

  function makeRibbonGeometry(curve, width, segments) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const total = segments || 160;
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
      const left = point.clone().addScaledVector(side, width * 0.5);
      const right = point.clone().addScaledVector(side, -width * 0.5);
      positions.push(left.x, 0.035, left.z, right.x, 0.035, right.z);
      uvs.push(t, 0, t, 1);
      if (i < total) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  function createFlower(position, scale, petalColor) {
    const group = new THREE.Group();
    group.position.set(position[0], position[1], position[2]);
    group.scale.setScalar(scale || 1);
    const stemMat = material(0x567b68, 0.9);
    const leafMat = material(0x789777, 0.88);
    const petalMat = material(petalColor || 0xe9a4b9, 0.55);
    const centerMat = material(0xf2cc91, 0.5, { emissive: 0x7d4d24, emissiveIntensity: 0.12 });
    mesh(group, new THREE.CylinderGeometry(0.018, 0.026, 0.48, 7), stemMat, [0, 0.25, 0]);
    const leafA = mesh(group, new THREE.SphereGeometry(0.105, 10, 7), leafMat, [-0.08, 0.22, 0.015], [1.35, 0.42, 0.55]);
    leafA.rotation.z = 0.38;
    const leafB = mesh(group, new THREE.SphereGeometry(0.09, 10, 7), leafMat, [0.08, 0.34, -0.02], [1.3, 0.4, 0.55]);
    leafB.rotation.z = -0.42;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const petal = mesh(group, new THREE.SphereGeometry(0.095, 10, 8), petalMat, [
        Math.cos(angle) * 0.105,
        0.56 + Math.sin(angle) * 0.025,
        Math.sin(angle) * 0.105
      ], [1.05, 0.74, 0.78]);
      petal.rotation.y = -angle;
    }
    mesh(group, new THREE.SphereGeometry(0.07, 12, 9), centerMat, [0, 0.57, 0], [1, 0.85, 1]);
    return group;
  }

  function createBouquet(parent) {
    const bouquet = new THREE.Group();
    bouquet.position.set(0.015, -0.46, -0.13);
    bouquet.rotation.z = -0.2;
    const stemMat = material(0x61856a, 0.8);
    const leafMat = material(0x83a077, 0.75);
    const colors = [0xf0a6bc, 0xe98eab, 0xf6c0cd, 0xd989a8, 0xf3b5c3];
    for (let i = 0; i < 5; i++) {
      const offsetX = (i - 2) * 0.075;
      const offsetZ = (i % 2 === 0 ? 0.035 : -0.035);
      mesh(bouquet, new THREE.CylinderGeometry(0.009, 0.012, 0.38, 6), stemMat,
        [offsetX * 0.48, 0.02, offsetZ]);
      const leaf = mesh(bouquet, new THREE.SphereGeometry(0.07, 9, 7), leafMat,
        [offsetX * 0.5 + (i % 2 ? 0.055 : -0.055), -0.01 + i * 0.018, offsetZ],
        [1.5, 0.42, 0.55]);
      leaf.rotation.z = i % 2 ? -0.55 : 0.55;

      const blossom = new THREE.Group();
      blossom.position.set(offsetX, 0.23 + (i % 2) * 0.045, offsetZ);
      for (let p = 0; p < 5; p++) {
        const angle = (p / 5) * Math.PI * 2;
        mesh(blossom, new THREE.SphereGeometry(0.075, 9, 7), material(colors[i], 0.55), [
          Math.cos(angle) * 0.075, 0, Math.sin(angle) * 0.075
        ], [1.05, 0.75, 0.9]);
      }
      mesh(blossom, new THREE.SphereGeometry(0.042, 9, 7), material(0xf6d79e, 0.5), [0, 0.012, 0]);
      bouquet.add(blossom);
    }
    parent.add(bouquet);
    return bouquet;
  }

  function createPerson(kind) {
    const isBoy = kind === "boy";
    const root = new THREE.Group();
    const skin = material(isBoy ? 0xdba982 : 0xe8b995, 0.86);
    const outfit = material(isBoy ? 0x426176 : 0x9d526f, 0.68);
    const outfitLight = material(isBoy ? 0x6e8fa0 : 0xc47a91, 0.68);
    const hair = material(isBoy ? 0x382a2a : 0x30222b, 0.9);
    const trouser = material(isBoy ? 0x28364c : 0x6a405d, 0.78);
    const shoeMat = material(0x252a3b, 0.68);
    const eyeMat = material(0x29212a, 0.48);
    const whiteMat = material(0xfff4e8, 0.5);
    const blushMat = material(0xd77d88, 0.72, { transparent: true, opacity: 0.5 });

    if (isBoy) {
      mesh(root, new THREE.CapsuleGeometry(0.27, 0.58, 5, 12), outfit, [0, 1.05, 0]);
      mesh(root, new THREE.CylinderGeometry(0.24, 0.27, 0.14, 14), outfitLight, [0, 1.43, 0]);
      mesh(root, new THREE.CapsuleGeometry(0.19, 0.18, 4, 10), skin, [0, 1.56, 0]);
    } else {
      mesh(root, new THREE.ConeGeometry(0.48, 0.95, 20), outfit, [0, 0.56, 0]);
      mesh(root, new THREE.CylinderGeometry(0.23, 0.27, 0.15, 16), outfitLight, [0, 1.1, 0]);
      mesh(root, new THREE.CapsuleGeometry(0.21, 0.37, 4, 10), outfit, [0, 1.31, 0]);
      mesh(root, new THREE.SphereGeometry(0.055, 9, 7), material(0xf0c98e, 0.52, {
        metalness: 0.2, emissive: 0x7b4c2b, emissiveIntensity: 0.1
      }), [0, 0.78, 0.455], [0.8, 1.1, 0.45]);
    }

    const head = new THREE.Group();
    head.position.set(0, isBoy ? 1.82 : 1.86, 0);
    mesh(head, new THREE.SphereGeometry(0.305, 22, 18), skin, [0, 0, 0], [0.96, 1.05, 0.92]);
    mesh(head, new THREE.SphereGeometry(0.31, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hair,
      [0, 0.105, -0.018], [1.04, 0.96, 1.03]);

    if (isBoy) {
      mesh(head, new THREE.SphereGeometry(0.16, 14, 10), hair, [0, 0.2, -0.13], [1.25, 0.55, 0.7]);
      const fringe = mesh(head, new THREE.SphereGeometry(0.13, 12, 9), hair, [0.12, 0.17, 0.19], [1.25, 0.55, 0.65]);
      fringe.rotation.z = -0.35;
    } else {
      mesh(head, new THREE.SphereGeometry(0.29, 16, 12), hair, [0, -0.08, -0.12], [1.07, 1.18, 0.72]);
      mesh(head, new THREE.CapsuleGeometry(0.09, 0.34, 4, 8), hair, [-0.245, -0.17, -0.015], [1, 1, 0.85]);
      mesh(head, new THREE.CapsuleGeometry(0.09, 0.34, 4, 8), hair, [0.245, -0.17, -0.015], [1, 1, 0.85]);
      const bun = mesh(head, new THREE.SphereGeometry(0.16, 12, 10), hair, [0, 0.06, -0.28], [1, 0.92, 0.85]);
      bun.rotation.z = -0.2;
    }

    for (const side of [-1, 1]) {
      mesh(head, new THREE.SphereGeometry(0.047, 10, 8), whiteMat, [side * 0.105, 0.018, 0.267], [0.9, 1.1, 0.62]);
      mesh(head, new THREE.SphereGeometry(0.024, 9, 7), eyeMat, [side * 0.105, 0.018, 0.292], [0.9, 1, 0.55]);
      mesh(head, new THREE.SphereGeometry(0.039, 9, 7), blushMat, [side * 0.19, -0.082, 0.235], [1.2, 0.55, 0.42]);
      mesh(head, new THREE.SphereGeometry(0.065, 10, 8), skin, [side * 0.298, -0.005, -0.005], [0.44, 0.72, 0.48]);
    }
    mesh(head, new THREE.SphereGeometry(0.034, 9, 7), skin, [0, -0.045, 0.293], [0.8, 0.72, 0.75]);
    const smilePath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.066, -0.112, 0.267),
      new THREE.Vector3(0, -0.14, 0.282),
      new THREE.Vector3(0.066, -0.112, 0.267)
    ]);
    mesh(head, new THREE.TubeGeometry(smilePath, 10, 0.009, 5, false), eyeMat);
    root.add(head);

    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * (isBoy ? 0.275 : 0.255), isBoy ? 1.34 : 1.43, 0);
      mesh(arm, new THREE.CapsuleGeometry(0.077, 0.38, 4, 8), isBoy ? outfit : skin, [0, -0.22, 0]);
      if (!isBoy) mesh(arm, new THREE.SphereGeometry(0.09, 10, 8), outfitLight, [0, -0.04, 0]);
      mesh(arm, new THREE.SphereGeometry(0.083, 10, 8), skin, [0, -0.445, 0.035]);
      root.add(arm);
      arms.push(arm);
    }

    const legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.135, 0.49, 0);
      mesh(leg, new THREE.CapsuleGeometry(0.09, 0.39, 4, 8), trouser, [0, -0.22, 0]);
      mesh(leg, new THREE.SphereGeometry(0.105, 10, 8), shoeMat, [0, -0.435, 0.095], [0.9, 0.68, 1.42]);
      root.add(leg);
      legs.push(leg);
    }

    let bouquet = null;
    if (isBoy) bouquet = createBouquet(arms[1]);

    root.userData = { head, arms, legs, bouquet, isBoy };
    return root;
  }

  function createFlowerField() {
    const count = 64;
    const stems = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.018, 0.024, 0.52, 6),
      material(0x567b68, 0.92), count
    );
    const petals = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.083, 9, 7),
      material(0xe8a0b7, 0.58), count * 5
    );
    const centers = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.06, 9, 7),
      material(0xf2cc91, 0.5, { emissive: 0x7d4d24, emissiveIntensity: 0.12 }), count
    );
    const leaves = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.085, 8, 7),
      material(0x789777, 0.9), count * 2
    );
    [stems, petals, centers, leaves].forEach((item) => {
      item.castShadow = false;
      item.receiveShadow = true;
    });

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (1.45 + random() * 3.6);
      const z = -5.8 + random() * 11.6;
      const size = 0.52 + random() * 0.55;

      dummy.position.set(x, 0.26 * size, z);
      dummy.rotation.set(0, random() * Math.PI * 2, 0);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      stems.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 0.55 * size, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(size, size * 0.85, size);
      dummy.updateMatrix();
      centers.setMatrixAt(i, dummy.matrix);

      for (let p = 0; p < 5; p++) {
        const angle = (p / 5) * Math.PI * 2;
        dummy.position.set(
          x + Math.cos(angle) * 0.095 * size,
          0.55 * size,
          z + Math.sin(angle) * 0.095 * size
        );
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(size, size * 0.72, size * 0.82);
        dummy.updateMatrix();
        petals.setMatrixAt(i * 5 + p, dummy.matrix);
      }

      for (let leaf = 0; leaf < 2; leaf++) {
        const sideLeaf = leaf === 0 ? -1 : 1;
        dummy.position.set(x + sideLeaf * 0.085 * size, (0.25 + leaf * 0.12) * size, z);
        dummy.rotation.set(0, 0, sideLeaf * 0.5);
        dummy.scale.set(size * 1.3, size * 0.42, size * 0.55);
        dummy.updateMatrix();
        leaves.setMatrixAt(i * 2 + leaf, dummy.matrix);
      }
    }

    stems.instanceMatrix.needsUpdate = true;
    petals.instanceMatrix.needsUpdate = true;
    centers.instanceMatrix.needsUpdate = true;
    leaves.instanceMatrix.needsUpdate = true;
    scene.add(stems, leaves, petals, centers);
  }

  function createLantern(point, side) {
    const group = new THREE.Group();
    group.position.set(point.x + side * 1.22, 0, point.z);
    const metal = material(0x435262, 0.6, { metalness: 0.48 });
    const glass = new THREE.MeshStandardMaterial({
      color: 0xf6d6aa, emissive: 0xf0b875, emissiveIntensity: 1.2,
      roughness: 0.35, transparent: true, opacity: 0.92
    });
    mesh(group, new THREE.CylinderGeometry(0.035, 0.055, 0.72, 8), metal, [0, 0.36, 0]);
    mesh(group, new THREE.CylinderGeometry(0.12, 0.14, 0.07, 8), metal, [0, 0.73, 0]);
    mesh(group, new THREE.SphereGeometry(0.125, 12, 10), glass, [0, 0.89, 0], [0.88, 1.08, 0.88]);
    mesh(group, new THREE.ConeGeometry(0.14, 0.12, 8), metal, [0, 1.04, 0]);
    scene.add(group);
    const lamp = new THREE.PointLight(0xffc98d, 0.62, 3.1, 2);
    lamp.position.set(group.position.x, 0.9, group.position.z);
    scene.add(lamp);
    musicReactiveLamps.push({ light: lamp, phase: Math.random() * Math.PI * 2 });
    return lamp;
  }

  function createConfetti() {
    const colors = [0xf1a5bd, 0xf2ce93, 0xc3a7d8, 0xf4e8dc];
    const geometry = new THREE.BoxGeometry(0.065, 0.13, 0.035);
    confettiGroups = colors.map((color) => {
      const count = 48;
      const mat = new THREE.MeshStandardMaterial({
        color, roughness: 0.5, metalness: 0.08, emissive: color, emissiveIntensity: 0.12
      });
      const instanced = new THREE.InstancedMesh(geometry, mat, count);
      instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      instanced.frustumCulled = false;
      const particles = [];
      for (let i = 0; i < count; i++) {
        const particle = {
          position: new THREE.Vector3(0, -10, 0),
          velocity: new THREE.Vector3(),
          rotation: new THREE.Euler(),
          spin: new THREE.Vector3(),
          active: false
        };
        particles.push(particle);
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
      scene.add(instanced);
      return { mesh: instanced, particles };
    });
  }

  function burstConfetti() {
    const colors = confettiGroups.length;
    const center = new THREE.Vector3(0, 2.1, -4.7);
    confettiGroups.forEach((group, colorIndex) => {
      group.particles.forEach((p, index) => {
        p.active = true;
        p.position.set(
          center.x + (random() - 0.5) * 0.8,
          center.y + (random() - 0.5) * 0.55,
          center.z + (random() - 0.5) * 0.8
        );
        p.velocity.set(
          (random() - 0.5) * 4.1,
          2.0 + random() * 4.2,
          (random() - 0.5) * 2.3
        );
        p.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
        p.spin.set((random() - 0.5) * 7, (random() - 0.5) * 7, (random() - 0.5) * 7);
      });
      group.mesh.visible = true;
    });
    state.celebrating = true;
    state.celebrationStarted = performance.now();
    if (celebrationRing) {
      celebrationRing.visible = true;
      celebrationRing.scale.setScalar(0.2);
      celebrationRing.material.opacity = 0.9;
    }
    if (celebrationLight) celebrationLight.intensity = 4;
  }

  function createScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x121a2d);
    scene.fog = new THREE.FogExp2(0x172239, 0.021);

    camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 90);
    camera.position.set(0, 9.5, 16.8);
    camera.lookAt(0, 0.5, 1.8);

    renderer = new THREE.WebGLRenderer({
      canvas: $("scene"),
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.65));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.add(new THREE.HemisphereLight(0xf6dce1, 0x263e42, 1.55));
    const keyLight = new THREE.DirectionalLight(0xffd9c3, 2.2);
    keyLight.position.set(-5.5, 11, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -11;
    keyLight.shadow.bias = -0.00025;
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0xb9a9ef, 1.25, 15, 2);
    fillLight.position.set(4.5, 4.2, -4.5);
    scene.add(fillLight);
    const warmLight = new THREE.PointLight(0xf4b99e, 0.9, 13, 2);
    warmLight.position.set(-4, 2.7, 3.8);
    scene.add(warmLight);

    const ground = mesh(scene, new THREE.PlaneGeometry(34, 34), material(0x243b3d, 0.98), [0, -0.1, -0.2]);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;

    const hillMat = material(0x1b303a, 0.98);
    const hillPositions = [
      [-8, -0.6, -7, 4.2, 1.7, 3.7], [8, -0.7, -8, 4.8, 1.8, 4.2],
      [-9, -0.65, 3, 4.2, 1.8, 4], [9, -0.7, 4, 4.8, 2.1, 4.5],
      [-4.6, -0.75, -11, 4.2, 1.6, 2.7], [5.5, -0.7, -12, 4.5, 1.8, 3]
    ];
    hillPositions.forEach((v) => mesh(scene, new THREE.SphereGeometry(1, 20, 14), hillMat,
      [v[0], v[1], v[2]], [v[3], v[4], v[5]]));

    const moon = mesh(scene, new THREE.SphereGeometry(0.95, 28, 22),
      material(0xf0ddca, 0.55, { emissive: 0xd5a98e, emissiveIntensity: 0.35 }),
      [-6.4, 7.3, -10.5]);
    moon.castShadow = false;
    const moonHalo = mesh(scene, new THREE.SphereGeometry(1.38, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xb9a8d7, transparent: true, opacity: 0.09, depthWrite: false }),
      [-6.4, 7.3, -10.5]);
    moonHalo.castShadow = false;
    moonHalo.receiveShadow = false;

    const starPositions = new Float32Array(210 * 3);
    for (let i = 0; i < 210; i++) {
      starPositions[i * 3] = (random() - 0.5) * 28;
      starPositions[i * 3 + 1] = 3.1 + random() * 10;
      starPositions[i * 3 + 2] = -15 + random() * 25;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xf4dfd6, size: 0.045, transparent: true, opacity: 0.75, sizeAttenuation: true
    }));
    scene.add(stars);

    pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.035, 6.1),
      new THREE.Vector3(-0.9, 0.035, 4.1),
      new THREE.Vector3(0.75, 0.035, 2.0),
      new THREE.Vector3(-0.62, 0.035, -0.25),
      new THREE.Vector3(0.48, 0.035, -2.4),
      new THREE.Vector3(0.05, 0.035, -5.1)
    ], false, "catmullrom", 0.42);

    mesh(scene, makeRibbonGeometry(pathCurve, 1.34, 190),
      material(0x62706d, 0.94), [0, 0, 0]);
    const centerLine = mesh(scene, new THREE.TubeGeometry(pathCurve, 190, 0.022, 6, false),
      material(0xd4ad8b, 0.42, { emissive: 0xc28b69, emissiveIntensity: 0.55 }), [0, 0, 0]);
    centerLine.castShadow = false;
    [ -1, 1 ].forEach((side) => {
      const curve = makeOffsetCurve(pathCurve, side, 0.64);
      const edge = mesh(scene, new THREE.TubeGeometry(curve, 100, 0.025, 6, false),
        material(0xb8a18e, 0.75), [0, 0, 0]);
      edge.castShadow = false;
    });

    const pathLights = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.043, 8, 6),
      material(0xf1c994, 0.38, { emissive: 0xe8a96d, emissiveIntensity: 1.1 }),
      76
    );
    for (let i = 0; i < 76; i++) {
      const p = pathCurve.getPointAt(0.025 + (i / 75) * 0.95);
      dummy.position.set(p.x, 0.105, p.z);
      dummy.scale.setScalar(i % 4 === 0 ? 1.18 : 0.78);
      dummy.updateMatrix();
      pathLights.setMatrixAt(i, dummy.matrix);
    }
    scene.add(pathLights);

    for (let i = 0; i < 8; i++) {
      const t = 0.1 + i * 0.112;
      const point = pathCurve.getPointAt(t);
      createLantern(point, i % 2 === 0 ? -1 : 1);
    }

    createFlowerField();

    fireflies = [];
    const fireflyMaterial = new THREE.MeshStandardMaterial({
      color: 0xf2d6a0, emissive: 0xf5bd75, emissiveIntensity: 2.1, roughness: 0.3
    });
    for (let i = 0; i < 26; i++) {
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.035 + random() * 0.022, 8, 6), fireflyMaterial);
      glow.position.set((random() - 0.5) * 8, 0.45 + random() * 2.7, -6.5 + random() * 13);
      scene.add(glow);
      fireflies.push({
        mesh: glow,
        home: glow.position.clone(),
        phase: random() * Math.PI * 2,
        drift: 0.25 + random() * 0.42
      });
    }

    boy = createPerson("boy");
    girl = createPerson("girl");
    const startPoint = pathCurve.getPointAt(0.025);
    const endPoint = pathCurve.getPointAt(0.985);
    boy.position.set(startPoint.x, 0.035, startPoint.z);
    boy.rotation.y = Math.PI;
    boy.userData.head.rotation.y = Math.PI;
    girl.position.set(endPoint.x + 0.34, 0.035, endPoint.z);
    girl.rotation.y = 0;
    girl.scale.setScalar(0.98);
    scene.add(boy, girl);
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    createStartFlower();

    createConfetti();
    celebrationRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.022, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0xf2c98f, transparent: true, opacity: 0, depthWrite: false })
    );
    celebrationRing.rotation.x = Math.PI / 2;
    celebrationRing.position.set(0, 1.35, -4.7);
    celebrationRing.visible = false;
    scene.add(celebrationRing);
    celebrationLight = new THREE.PointLight(0xf4bad0, 0, 7, 2);
    celebrationLight.position.set(0, 2.3, -4.65);
    scene.add(celebrationLight);

    timer = new THREE.Timer();
    timer.connect(document);
    resizeScene();
    renderer.setAnimationLoop(frame);
  }

  function resizeScene() {
    if (!renderer || !camera) return;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    camera.aspect = width / height;
    if (width < 700) {
      camera.fov = 45;
      camera.position.set(0, 11.2, 19.5);
    } else {
      camera.fov = 42;
      camera.position.set(0, 9.5, 16.8);
    }
    cameraTarget = new THREE.Vector3(0, 0.5, 1.8);
    camera.lookAt(cameraTarget);
    if (state.flow !== "intro" && pathCurve) {
      const pose = cameraPoseForProgress(state.progress);
      camera.position.copy(pose.position);
      cameraTarget.copy(pose.target);
      camera.lookAt(cameraTarget);
    }
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function lerpAngle(a, b, t) {
    return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  }

  function setWalkPose(person, phase, amount) {
    const data = person.userData;
    const stridePhase = phase * 9.6;
    const leftSwing = Math.sin(stridePhase) * 0.5 * amount;
    const rightSwing = Math.sin(stridePhase + Math.PI) * 0.5 * amount;
    const leftLift = Math.max(0, Math.cos(stridePhase)) * 0.045 * amount;
    const rightLift = Math.max(0, Math.cos(stridePhase + Math.PI)) * 0.045 * amount;

    data.legs[0].rotation.x = leftSwing;
    data.legs[1].rotation.x = rightSwing;
    data.legs[0].position.y = 0.49 + leftLift;
    data.legs[1].position.y = 0.49 + rightLift;
    data.legs[0].rotation.z = Math.sin(stridePhase) * 0.018 * amount;
    data.legs[1].rotation.z = Math.sin(stridePhase + Math.PI) * 0.018 * amount;
    data.arms[0].rotation.x = -leftSwing * 0.48;
    data.arms[1].rotation.x = -rightSwing * (data.isBoy ? 0.08 : 0.42);
    data.arms[0].rotation.z = Math.sin(stridePhase + Math.PI / 2) * 0.035 * amount;
    data.arms[1].rotation.z = data.isBoy
      ? -0.18 + Math.sin(stridePhase * 0.5) * 0.045 * amount
      : -Math.sin(stridePhase + Math.PI / 2) * 0.035 * amount;
    data.head.rotation.x = Math.abs(Math.sin(stridePhase)) * 0.018 * amount;
    data.head.rotation.z = Math.sin(stridePhase * 0.5) * 0.014 * amount;
    person.rotation.z = Math.sin(stridePhase * 0.5) * 0.018 * amount;
    if (data.bouquet) {
      data.bouquet.rotation.z = -0.2 + Math.sin(stridePhase * 0.5 + 0.4) * 0.075 * amount;
      data.bouquet.rotation.x = 0.035 + Math.cos(stridePhase) * 0.035 * amount;
    }
  }

  function resetCharacterPose() {
    if (!boy || !girl) return;
    [boy, girl].forEach((person) => {
      person.userData.legs.forEach((leg) => {
        leg.rotation.set(0, 0, 0);
        leg.position.y = 0.49;
      });
      person.userData.arms.forEach((arm) => { arm.rotation.set(0, 0, 0); });
      person.userData.head.rotation.set(0, person.userData.isBoy ? Math.PI : 0, 0);
      person.rotation.z = 0;
      if (person.userData.bouquet) person.userData.bouquet.rotation.set(0, 0, -0.2);
    });
  }

  function walkTo(target, callback) {
    if (!renderer || !boy) {
      window.setTimeout(callback, 180);
      return;
    }
    state.animation = {
      type: "walk",
      from: state.progress,
      to: target,
      fromYaw: boy.rotation.y,
      start: performance.now(),
      duration: reducedMotion.matches ? 220 : 1780,
      callback
    };
  }

  function moveBack(target, callback) {
    if (!renderer || !boy) {
      window.setTimeout(callback, 180);
      return;
    }
    state.animation = {
      type: "walk",
      from: state.progress,
      to: target,
      fromYaw: boy.rotation.y,
      start: performance.now(),
      duration: reducedMotion.matches ? 220 : 1220,
      callback
    };
  }

  function beginHug() {
    if (!renderer || !boy || !girl) {
      window.setTimeout(showEnding, 350);
      return;
    }
    const end = pathCurve.getPointAt(0.94);
    const boyTarget = new THREE.Vector3(-0.43, 0.035, -4.75);
    const girlTarget = new THREE.Vector3(0.43, 0.035, -4.75);
    state.animation = {
      type: "hug",
      start: performance.now(),
      duration: reducedMotion.matches ? 260 : 2050,
      boyFrom: boy.position.clone(),
      girlFrom: girl.position.clone(),
      boyTo: boyTarget,
      girlTo: girlTarget,
      boyYawFrom: boy.rotation.y,
      girlYawFrom: girl.rotation.y,
      boyYawTo: Math.PI / 2,
      girlYawTo: -Math.PI / 2,
      cameraFrom: camera.position.clone(),
      cameraTo: new THREE.Vector3(0, 5.2, 3.8),
      targetFrom: cameraTarget.clone(),
      targetTo: new THREE.Vector3(0, 1.15, -4.72),
      startPoint: end
    };
  }

  function applyHugPose() {
    boy.userData.head.rotation.set(-0.035, 0, -0.045);
    girl.userData.head.rotation.set(0.035, 0, 0.045);
    boy.userData.arms[0].rotation.set(0.12, 0, 1.08);
    boy.userData.arms[1].rotation.set(0.1, 0, -0.84);
    girl.userData.arms[0].rotation.set(0.12, 0, 1.0);
    girl.userData.arms[1].rotation.set(0.1, 0, -1.02);
    boy.userData.legs.forEach((leg) => { leg.rotation.x = 0.08; });
    girl.userData.legs.forEach((leg) => { leg.rotation.x = -0.06; });
    boy.rotation.z = -0.035;
    girl.rotation.z = 0.035;
    if (boy.userData.bouquet) boy.userData.bouquet.rotation.set(0.08, 0, -0.34);
  }

  function celebrate() {
    if (reducedMotion.matches) {
      showEnding();
      return;
    }
    burstConfetti();
    playChime();
    window.setTimeout(showEnding, 1800);
  }

  function createSubmissionId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
    return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
  }

  function setEmailStatus(message, failed) {
    $("emailStatus").textContent = message;
    $("retryEmail").hidden = !failed;
  }

  async function sendSelectionEmail() {
    if (state.emailDelivery === "sent" || state.emailDelivery === "sending") return;
    if (!state.answers.every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 3)) {
      state.emailDelivery = "failed";
      setEmailStatus("انتخاب‌ها کامل ثبت نشدن.", true);
      return;
    }

    const submissionId = state.submissionId || createSubmissionId();
    const answers = state.answers.slice();
    state.submissionId = submissionId;
    state.emailDelivery = "sending";
    setEmailStatus("دارم انتخاب‌هات رو برای آریا می‌فرستم…", false);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(GAME_EMAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ submissionId: submissionId, answers: answers }),
        signal: controller.signal,
        cache: "no-store"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) throw new Error("email delivery rejected");
      if (state.submissionId !== submissionId) return;
      state.emailDelivery = "sent";
      setEmailStatus("انتخاب‌هات برای آریا فرستاده شد. ❤️", false);
    } catch (error) {
      if (state.submissionId !== submissionId) return;
      state.emailDelivery = "failed";
      setEmailStatus("ارسال ایمیل انجام نشد؛ دوباره امتحان کن.", true);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function showEnding() {
    const reveal = state.answers[2] === null ? 0 : state.answers[2];
    const titles = [
      "ملیکا، این گل برای توئه.",
      "فقط یه راهنمایی کوچولو…",
      "باشه، سورپرایز می‌مونه برای پنج‌شنبه.",
      "تو برای بازی اومدی، منم فرصت رو غنیمت شمردم!"
    ];
    const messages = [
      "پنج‌شنبه رو از صبح تا شب برای خودمون کنار گذاشتم. برنامه‌ش با منه؛ دلم می‌خواد باقی‌ش رو کنار هم کشف کنیم. ❤️",
      "یه راهنمایی: پنج‌شنبه از صبح تا شب کنار همیم. باقی‌ش رو وقتی رسیدیم به هم می‌فهمی.",
      "قبول، راز می‌مونه برای پنج‌شنبه. فقط بدون من با یه شاخه گل و کلی ذوق می‌رسم.",
      "یه خبر کوچیک از طرف من: پنج‌شنبه از صبح تا شب برای خودمونه. جزئیاتش رو حضوری می‌گم."
    ];
    $("resultTitle").textContent = titles[reveal];
    $("resultSub").textContent = messages[reveal];
    $("status").textContent = "رسیدی به ملیکا؛ آغوش و جشن شروع شد.";
    showView("result");
    void sendSelectionEmail();
  }

  function updateAnimation(now) {
    const animation = state.animation;
    if (!animation) return;

    const raw = THREE.MathUtils.clamp((now - animation.start) / animation.duration, 0, 1);
    const progress = ease(raw);
    if (animation.type === "walk" && animation.cameraTo && camera && cameraTarget) {
      camera.position.lerpVectors(animation.cameraFrom, animation.cameraTo, progress);
      cameraTarget.lerpVectors(animation.targetFrom, animation.targetTo, progress);
      camera.lookAt(cameraTarget);
    }

    if (animation.type === "walk") {
      const next = THREE.MathUtils.lerp(animation.from, animation.to, progress);
      state.progress = next;
      const point = pathCurve.getPointAt(next);
      const tangent = pathCurve.getTangentAt(THREE.MathUtils.clamp(next, 0.002, 0.998));
      const reverse = animation.to < animation.from;
      const targetYaw = Math.atan2(tangent.x, tangent.z) + (reverse ? Math.PI : 0);
      const turnProgress = THREE.MathUtils.smoothstep(raw, 0.025, 0.58);
      boy.position.set(point.x, 0.035, point.z);
      boy.rotation.y = lerpAngle(animation.fromYaw, targetYaw, turnProgress) +
        Math.sin(raw * Math.PI * 2) * 0.012 * (1 - raw);
      const lookAhead = THREE.MathUtils.smoothstep(next, 0.44, 0.86);
      boy.userData.head.rotation.y = reverse ? 0 : THREE.MathUtils.lerp(Math.PI, 0, lookAhead);
      setWalkPose(boy, now * 0.001 * Math.sign(animation.to - animation.from), 1 - raw * 0.16);
      boy.position.y = 0.035 + (reducedMotion.matches ? 0 : Math.abs(Math.sin((now - animation.start) * 0.010)) * 0.038);
    } else if (animation.type === "hug") {
      boy.position.lerpVectors(animation.boyFrom, animation.boyTo, progress);
      girl.position.lerpVectors(animation.girlFrom, animation.girlTo, progress);
      boy.rotation.y = lerpAngle(animation.boyYawFrom, animation.boyYawTo, progress);
      girl.rotation.y = lerpAngle(animation.girlYawFrom, animation.girlYawTo, progress);
      boy.userData.head.rotation.y = THREE.MathUtils.lerp(0, 0.03, progress);
      girl.userData.head.rotation.y = THREE.MathUtils.lerp(0, -0.03, progress);
      camera.position.lerpVectors(animation.cameraFrom, animation.cameraTo, progress);
      cameraTarget.lerpVectors(animation.targetFrom, animation.targetTo, progress);
      camera.lookAt(cameraTarget);
      setWalkPose(boy, now * 0.001, 1 - progress);
      setWalkPose(girl, now * 0.001 + 1.5, 0.72 * (1 - progress));
      girl.position.y = Math.sin(progress * Math.PI) * 0.045;
      boy.position.y = Math.sin(progress * Math.PI) * 0.035;
      if (raw >= 1) {
        boy.position.copy(animation.boyTo);
        girl.position.copy(animation.girlTo);
        boy.rotation.y = animation.boyYawTo;
        girl.rotation.y = animation.girlYawTo;
        state.animation = null;
        applyHugPose();
        celebrate();
      }
      return;
    }

    if (raw >= 1) {
      state.progress = animation.to;
      state.animation = null;
      if (animation.callback) animation.callback();
    }
  }

  function updateMusicResponse(delta, time) {
    let energy = 0;
    if (musicAnalyser && musicSpectrum && state.musicOn) {
      musicAnalyser.getByteFrequencyData(musicSpectrum);
      const end = Math.min(12, musicSpectrum.length);
      for (let i = 1; i < end; i += 1) energy += musicSpectrum[i];
      energy = energy / Math.max(1, end - 1) / 255;
    }
    state.musicEnergy = THREE.MathUtils.damp(state.musicEnergy, energy, 6.5, Math.min(delta, 0.04));
    musicReactiveLamps.forEach((item) => {
      const flicker = reducedMotion.matches ? 0 : Math.sin(time * 1.65 + item.phase) * 0.035;
      item.light.intensity = 0.62 + flicker + state.musicEnergy * 1.1;
    });
  }

  function updateFireflies(time) {
    if (reducedMotion.matches) return;
    fireflies.forEach((item) => {
      const phase = time * item.drift + item.phase;
      item.mesh.position.set(
        item.home.x + Math.sin(phase) * 0.24,
        item.home.y + Math.sin(phase * 1.3) * 0.19,
        item.home.z + Math.cos(phase * 0.8) * 0.2
      );
      const pulse = 0.68 + (Math.sin(phase * 2.2) + 1) * 0.27 + state.musicEnergy * 0.22;
      item.mesh.scale.setScalar(pulse);
      item.mesh.material.emissiveIntensity = 1.35 + pulse * 0.8 + state.musicEnergy * 1.4;
    });
  }

  function updateConfetti(delta) {
    if (!state.celebrating) return;
    let activeCount = 0;
    confettiGroups.forEach((group) => {
      group.particles.forEach((p, index) => {
        if (p.active) {
          activeCount++;
          p.velocity.y -= 4.6 * delta;
          p.position.addScaledVector(p.velocity, delta);
          p.rotation.x += p.spin.x * delta;
          p.rotation.y += p.spin.y * delta;
          p.rotation.z += p.spin.z * delta;
          if (p.position.y < -0.2) p.active = false;
        }
        dummy.position.copy(p.position);
        dummy.rotation.copy(p.rotation);
        dummy.scale.setScalar(p.active ? 1 : 0);
        dummy.updateMatrix();
        group.mesh.setMatrixAt(index, dummy.matrix);
      });
      group.mesh.instanceMatrix.needsUpdate = true;
    });
    if (celebrationRing && celebrationRing.visible) {
      const elapsed = (performance.now() - state.celebrationStarted) / 1000;
      const scale = 0.2 + Math.min(elapsed, 1.1) * 1.15;
      celebrationRing.scale.setScalar(scale);
      celebrationRing.material.opacity = Math.max(0, 0.86 - elapsed * 0.48);
      if (elapsed > 1.9) celebrationRing.visible = false;
    }
    if (celebrationLight) {
      celebrationLight.intensity = Math.max(0, 4.2 - (performance.now() - state.celebrationStarted) / 420);
    }
    if (activeCount === 0 && celebrationRing && !celebrationRing.visible) {
      state.celebrating = false;
    }
  }

  function frame() {
    if (document.hidden || !renderer || !scene) return;
    timer.update();
    const delta = Math.min(timer.getDelta(), 0.045);
    const time = timer.getElapsed();
    const now = performance.now();

    updateMusicResponse(delta, time);
    updateAnimation(now);
    updateFireflies(time);
    updateChoiceObjects(time);
    updateChoiceLabelPositions();
    updateConfetti(delta);

    if (boy && !state.animation && !state.celebrating && !reducedMotion.matches) {
      const idle = Math.sin(time * 1.7) * 0.018;
      boy.rotation.z = idle * 0.22;
      girl.rotation.z = Math.sin(time * 1.45 + 0.8) * 0.018;
      if (boy.userData.bouquet) boy.userData.bouquet.rotation.z = -0.2 + Math.sin(time * 1.8) * 0.035;
      girl.userData.head.rotation.z = Math.sin(time * 1.25) * 0.018;
    }
    renderer.render(scene, camera);
    lastFrameTime = now;
  }

  function showView(id) {
    document.querySelectorAll(".view").forEach((view) => {
      view.classList.toggle("active", view.id === id);
    });
    $("panel").classList.remove("is-moving");
    $("panel").setAttribute("aria-hidden", "false");
  }

  function hidePanel() {
    $("panel").classList.add("is-moving");
    $("panel").setAttribute("aria-hidden", "true");
  }

  function drawGame() {
    const question = questions[state.step];
    $("stepLabel").textContent = (state.step + 1) + " از ۳";
    $("progressFill").style.width = (((state.step + 1) / 3) * 100) + "%";
    $("question").textContent = question.title;
    $("error").textContent = "";
    $("back").style.visibility = state.step === 0 ? "hidden" : "visible";
    $("next").innerHTML = state.step === 2 ? 'رسیدن بهت <span aria-hidden="true">←</span>' : 'ادامه مسیر <span aria-hidden="true">←</span>';
    $("options").innerHTML = question.choices.map((choice, index) => {
      const selected = state.answers[state.step] === index;
      return '<button class="option' + (selected ? ' selected' : '') + '" type="button" data-choice="' + index +
        '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<span class="option-mark" aria-hidden="true">' + choice[0] + '</span>' +
        '<span class="option-text">' + escapeHTML(choice[1]) + '</span></button>';
    }).join("");
    showView("game");
    $("status").textContent = "مرحله " + (state.step + 1) + " از سه.";
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function resetJourney() {
    state.step = 0;
    state.answers = [null, null, null];
    state.progress = 0.025;
    state.animation = null;
    state.celebrating = false;
    state.submissionId = createSubmissionId();
    state.emailDelivery = "idle";
    if ($("emailStatus")) $("emailStatus").textContent = "";
    if ($("retryEmail")) $("retryEmail").hidden = true;
    if (boy && girl && pathCurve) {
      const start = pathCurve.getPointAt(0.025);
      const end = pathCurve.getPointAt(0.985);
      boy.position.set(start.x, 0.035, start.z);
      boy.rotation.set(0, Math.PI, 0);
      girl.position.set(end.x + 0.34, 0.035, end.z);
      girl.rotation.set(0, 0, 0);
      resetCharacterPose();
      confettiGroups.forEach((group) => {
        group.particles.forEach((p) => { p.active = false; p.position.set(0, -10, 0); });
        group.mesh.visible = false;
      });
      if (celebrationRing) celebrationRing.visible = false;
      if (celebrationLight) celebrationLight.intensity = 0;
      resizeScene();
    }
  }

  function startJourney() {
    resetJourney();
    drawGame();
  }

  function chooseOption(event) {
    const button = event.target.closest("[data-choice]");
    if (!button || state.animation) return;
    const value = Number(button.dataset.choice);
    state.answers[state.step] = value;
    drawGame();
  }

  function nextStep() {
    if (state.animation) return;
    if (state.answers[state.step] === null) {
      $("error").textContent = "یکی از گزینه‌ها رو انتخاب کن.";
      return;
    }
    $("error").textContent = "";
    const target = progressTargets[state.step];
    hidePanel();
    if (state.step < 2) {
      walkTo(target, () => {
        state.step += 1;
        drawGame();
      });
    } else {
      walkTo(target, beginHug);
    }
  }

  function previousStep() {
    if (state.animation) return;
    if (state.step === 0) {
      showView("welcome");
      return;
    }
    const destination = state.step === 1 ? 0.025 : progressTargets[state.step - 2];
    hidePanel();
    moveBack(destination, () => {
      state.step -= 1;
      drawGame();
    });
  }

  function finishAndReset() {
    resetJourney();
    showView("welcome");
  }

  function playTone(frequency, startTime, duration, volume, type) {
    if (!audioContext || !musicMaster) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(type === "triangle" ? 2450 : 2100, startTime);
    filter.Q.setValueAtTime(0.72, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), startTime + 0.075);
    gain.gain.setValueAtTime(Math.max(volume, 0.0002) * 0.72, startTime + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(musicMaster);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.08);
  }

  function playChord(notes, time) {
    notes.forEach((frequency, index) => {
      playTone(frequency, time + index * 0.025, 2.9, 0.024, "sine");
      playTone(frequency * 2, time + 0.055 + index * 0.02, 2.2, 0.0065, "triangle");
    });
  }

  function updateMusicButton() {
    const button = $("musicToggle");
    button.setAttribute("aria-pressed", state.musicOn ? "true" : "false");
    button.setAttribute("aria-label", state.musicOn ? "خاموش کردن موسیقی" : "پخش موسیقی");
    $("musicLabel").textContent = state.musicOn ? "روشن" : "موسیقی";
  }

  function startMusic() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      $("musicLabel").textContent = "در دسترس نیست";
      return;
    }
    if (!audioContext) {
      audioContext = new AudioContextClass({ latencyHint: "interactive" });
      musicMaster = audioContext.createGain();
      musicMaster.gain.value = 0.0001;
      musicCompressor = audioContext.createDynamicsCompressor();
      musicCompressor.threshold.setValueAtTime(-19, audioContext.currentTime);
      musicCompressor.knee.setValueAtTime(18, audioContext.currentTime);
      musicCompressor.ratio.setValueAtTime(3.2, audioContext.currentTime);
      musicCompressor.attack.setValueAtTime(0.008, audioContext.currentTime);
      musicCompressor.release.setValueAtTime(0.32, audioContext.currentTime);
      musicAnalyser = audioContext.createAnalyser();
      musicAnalyser.fftSize = 256;
      musicAnalyser.smoothingTimeConstant = 0.78;
      musicSpectrum = new Uint8Array(musicAnalyser.frequencyBinCount);
      musicReverb = audioContext.createConvolver();
      const impulseLength = Math.floor(audioContext.sampleRate * 2.6);
      const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const samples = impulse.getChannelData(channel);
        for (let i = 0; i < impulseLength; i += 1) {
          samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / impulseLength, 3.1) * 0.24;
        }
      }
      musicReverb.buffer = impulse;
      musicReverbGain = audioContext.createGain();
      musicReverbGain.gain.value = 0.19;
      musicMaster.connect(musicCompressor);
      musicCompressor.connect(musicAnalyser);
      musicAnalyser.connect(audioContext.destination);
      musicCompressor.connect(musicReverb);
      musicReverb.connect(musicReverbGain);
      musicReverbGain.connect(musicAnalyser);
    }
    audioContext.resume().then(() => {
      musicMaster.gain.cancelScheduledValues(audioContext.currentTime);
      musicMaster.gain.setTargetAtTime(0.38, audioContext.currentTime, 0.5);
      if (musicTimer) window.clearInterval(musicTimer);
      const melody = [
        523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25,
        440, 523.25, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25
      ];
      const chords = [
        [130.81, 164.81, 196, 246.94],
        [174.61, 220, 261.63, 329.63],
        [220, 261.63, 329.63, 392],
        [196, 246.94, 293.66, 349.23]
      ];
      musicIndex = 0;
      let beat = 0;
      musicTimer = window.setInterval(() => {
        if (!state.musicOn || !audioContext || audioContext.state !== "running") return;
        const now = audioContext.currentTime + 0.04;
        const note = melody[musicIndex];
        playTone(note, now, 0.92, 0.061, "triangle");
        playTone(note * 2, now + 0.035, 0.62, 0.012, "sine");
        if (beat % 4 === 0) {
          const chord = chords[(beat / 4) % chords.length];
          playChord(chord, now);
          playTone(chord[0] / 2, now, 2.4, 0.035, "sine");
        }
        musicIndex = (musicIndex + 1) % melody.length;
        beat += 1;
      }, 640);
    }).catch(() => {
      state.musicOn = false;
      updateMusicButton();
    });
  }

  function stopMusic() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (audioContext && musicMaster) {
      musicMaster.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.18);
    }
  }

  function playChime() {
    if (!state.musicOn || !audioContext || audioContext.state !== "running") return;
    const now = audioContext.currentTime + 0.04;
    playTone(783.99, now, 0.85, 0.035, "sine");
    playTone(987.77, now + 0.18, 1.15, 0.026, "sine");
    playTone(1174.66, now + 0.38, 1.35, 0.02, "sine");
  }


  function cameraPoseForProgress(progress) {
    const point = pathCurve.getPointAt(THREE.MathUtils.clamp(progress, 0.02, 0.98));
    const tangent = pathCurve.getTangentAt(THREE.MathUtils.clamp(progress, 0.02, 0.98)).normalize();
    const backward = tangent.clone().negate();
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const position = point.clone().addScaledVector(backward, mobile ? 11.8 : 10.1);
    position.y += mobile ? 8.8 : 7.1;
    const target = point.clone().addScaledVector(tangent, 0.9);
    target.y = 1.05;
    return { position, target };
  }

  function createStartFlower() {
    if (!scene || !pathCurve) return;
    startFlower = new THREE.Group();
    const point = pathCurve.getPointAt(0.025);
    const tangent = pathCurve.getTangentAt(0.025).normalize();
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    startFlower.position.copy(point).addScaledVector(tangent, -1.65).addScaledVector(side, 0.9);
    startFlower.userData.action = "start";
    const blossom = createFlower([0, 0.12, 0], 1.52, 0xf0a3ba);
    startFlower.add(blossom);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.025, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xf1c994, transparent: true, opacity: 0.68 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.09;
    startFlower.add(halo);
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 12, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, colorWrite: false, depthWrite: false })
    );
    hit.position.y = 0.66;
    startFlower.add(hit);
    scene.add(startFlower);
  }

  function addEnvelopeVisual(root, color) {
    const paper = material(color || 0xf0c7ca, 0.64);
    mesh(root, new THREE.BoxGeometry(0.88, 0.56, 0.075), paper, [0, 0.75, 0.02]);
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-0.43, 0.27);
    flapShape.lineTo(0.43, 0.27);
    flapShape.lineTo(0, -0.07);
    flapShape.closePath();
    const flap = mesh(root, new THREE.ShapeGeometry(flapShape), material(0xd98fa7, 0.65), [0, 0.91, 0.065]);
    flap.material.side = THREE.DoubleSide;
    const seal = mesh(root, new THREE.SphereGeometry(0.075, 12, 10),
      material(0xf0c98e, 0.45, { emissive: 0x9b593d, emissiveIntensity: 0.42 }), [0, 0.72, 0.12], [1, 0.9, 0.55]);
    return { flap, seal };
  }

  function addChoiceVisual(root, kind, color) {
    const darkMetal = material(0x465366, 0.52, { metalness: 0.38 });
    const warmGlass = material(color, 0.36, { emissive: color, emissiveIntensity: 0.85, transparent: true, opacity: 0.92 });
    const warmGold = material(0xf0c98e, 0.44, { emissive: 0x8e552b, emissiveIntensity: 0.24 });
    const green = material(0x64896d, 0.84);
    if (kind === "lantern") {
      mesh(root, new THREE.CylinderGeometry(0.13, 0.18, 0.11, 12), darkMetal, [0, 0.16, 0]);
      mesh(root, new THREE.CylinderGeometry(0.045, 0.065, 0.48, 8), darkMetal, [0, 0.43, 0]);
      mesh(root, new THREE.SphereGeometry(0.22, 16, 12), warmGlass, [0, 0.75, 0], [0.82, 1.08, 0.82]);
      mesh(root, new THREE.ConeGeometry(0.24, 0.15, 8), darkMetal, [0, 0.98, 0]);
      const lamp = new THREE.PointLight(color, 0.48, 2.2, 2);
      lamp.position.set(0, 0.78, 0);
      root.add(lamp);
    } else if (kind === "balloons") {
      const balloonColors = [0xf0a3ba, 0xf1cf99, 0xb9acd9];
      [-0.23, 0, 0.23].forEach((x, i) => {
        const y = i === 1 ? 1.26 : 1.08;
        mesh(root, new THREE.SphereGeometry(0.25, 16, 12),
          material(balloonColors[i], 0.34, { metalness: 0.04, emissive: balloonColors[i], emissiveIntensity: 0.1 }),
          [x, y, i === 1 ? -0.03 : 0.04], [0.82, 1.12, 0.78]);
        const stringCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(x, y - 0.22, 0.04),
          new THREE.Vector3(x + (i - 1) * 0.1, 0.55, 0.08),
          new THREE.Vector3((i - 1) * 0.07, 0.22, 0)
        );
        mesh(root, new THREE.TubeGeometry(stringCurve, 10, 0.008, 5, false), material(0xe4cbb4, 0.82));
      });
    } else if (kind === "compass") {
      mesh(root, new THREE.CylinderGeometry(0.39, 0.42, 0.14, 32), darkMetal, [0, 0.42, 0]);
      const rim = mesh(root, new THREE.TorusGeometry(0.37, 0.035, 8, 40), warmGold, [0, 0.51, 0]);
      rim.rotation.x = Math.PI / 2;
      mesh(root, new THREE.ConeGeometry(0.095, 0.44, 4), material(0xe5a0ae, 0.45, { emissive: 0x6a344b, emissiveIntensity: 0.3 }), [0, 0.75, 0.01]);
      mesh(root, new THREE.SphereGeometry(0.065, 10, 8), warmGold, [0, 0.72, 0.08]);
    } else if (kind === "flower" || kind === "blossom") {
      root.add(createFlower([0, 0.02, 0], kind === "flower" ? 1.45 : 1.22, color));
    } else if (kind === "map") {
      const mapPaper = material(0xe7d5b9, 0.9);
      const sheet = mesh(root, new THREE.PlaneGeometry(0.98, 0.72), mapPaper, [0, 0.55, 0]);
      sheet.rotation.x = -Math.PI / 2 + 0.08;
      const mapRoute = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 0.59, 0.2),
        new THREE.Vector3(-0.14, 0.6, 0.04),
        new THREE.Vector3(0.13, 0.6, 0.1),
        new THREE.Vector3(0.28, 0.6, -0.2)
      ]);
      mesh(root, new THREE.TubeGeometry(mapRoute, 24, 0.014, 5, false), material(0x8f6570, 0.8));
      mesh(root, new THREE.SphereGeometry(0.07, 10, 8), material(0xc87883, 0.5, { emissive: 0x8e414d, emissiveIntensity: 0.22 }), [0.28, 0.62, -0.2]);
      mesh(root, new THREE.CylinderGeometry(0.035, 0.045, 0.28, 7), green, [-0.26, 0.28, 0.22]);
    } else if (kind === "dessert") {
      mesh(root, new THREE.CylinderGeometry(0.36, 0.39, 0.3, 24), material(0xc88b7d, 0.62), [0, 0.34, 0]);
      mesh(root, new THREE.CylinderGeometry(0.37, 0.37, 0.09, 24), material(0xf3d9d0, 0.48), [0, 0.52, 0]);
      mesh(root, new THREE.SphereGeometry(0.09, 12, 10), material(0xd96d83, 0.4), [0.1, 0.62, -0.05]);
      mesh(root, new THREE.CylinderGeometry(0.025, 0.025, 0.19, 8), warmGold, [-0.1, 0.68, 0]);
      mesh(root, new THREE.SphereGeometry(0.04, 8, 7), material(0xf1a56f, 0.4, { emissive: 0xf18a46, emissiveIntensity: 0.8 }), [-0.1, 0.79, 0]);
    } else if (kind === "ticket") {
      mesh(root, new THREE.BoxGeometry(0.92, 0.085, 0.58), material(0xe9c9ad, 0.74), [0, 0.47, 0]);
      mesh(root, new THREE.BoxGeometry(0.055, 0.09, 0.42), material(0xc77d8d, 0.7), [-0.29, 0.52, 0]);
      mesh(root, new THREE.BoxGeometry(0.055, 0.09, 0.42), material(0xc77d8d, 0.7), [0.29, 0.52, 0]);
      [-0.12, 0, 0.12].forEach((x) => mesh(root, new THREE.SphereGeometry(0.025, 8, 6), material(0x8b5963, 0.8), [x, 0.525, 0.12]));
    } else if (kind === "gift") {
      mesh(root, new THREE.BoxGeometry(0.64, 0.62, 0.64), material(0x9b6077, 0.62), [0, 0.48, 0]);
      mesh(root, new THREE.BoxGeometry(0.13, 0.68, 0.68), warmGold, [0, 0.5, 0]);
      mesh(root, new THREE.BoxGeometry(0.68, 0.68, 0.13), warmGold, [0, 0.5, 0]);
      mesh(root, new THREE.TorusGeometry(0.15, 0.035, 8, 18), material(0xf2d5a5, 0.42), [-0.13, 0.86, 0]);
      mesh(root, new THREE.TorusGeometry(0.15, 0.035, 8, 18), material(0xf2d5a5, 0.42), [0.13, 0.86, 0]);
    } else if (kind === "envelope") {
      addEnvelopeVisual(root, 0xe7c2ce);
    } else if (kind === "leaf") {
      mesh(root, new THREE.SphereGeometry(0.36, 16, 12), material(0x769a79, 0.84), [0, 0.6, 0], [0.62, 0.16, 1.34]);
      mesh(root, new THREE.CylinderGeometry(0.014, 0.022, 0.8, 6), material(0xb2bd88, 0.85), [0, 0.6, 0], [1, 1, 0.8]);
      mesh(root, new THREE.SphereGeometry(0.045, 8, 6), warmGold, [0, 0.63, 0.26], [0.7, 0.7, 0.6]);
    } else if (kind === "teddy") {
      const teddy = material(0xb98c79, 0.92);
      mesh(root, new THREE.SphereGeometry(0.34, 16, 12), teddy, [0, 0.48, 0], [1, 1.12, 0.86]);
      mesh(root, new THREE.SphereGeometry(0.27, 16, 12), teddy, [0, 0.94, 0], [1, 1.03, 0.9]);
      mesh(root, new THREE.SphereGeometry(0.12, 12, 10), teddy, [-0.2, 1.15, 0], [1, 1, 0.72]);
      mesh(root, new THREE.SphereGeometry(0.12, 12, 10), teddy, [0.2, 1.15, 0], [1, 1, 0.72]);
      mesh(root, new THREE.SphereGeometry(0.04, 8, 7), material(0x302a34, 0.42), [-0.09, 0.98, 0.235]);
      mesh(root, new THREE.SphereGeometry(0.04, 8, 7), material(0x302a34, 0.42), [0.09, 0.98, 0.235]);
      mesh(root, new THREE.SphereGeometry(0.07, 9, 8), material(0xe8c5b7, 0.8), [0, 0.86, 0.24]);
    }
  }

  function makeChoiceObject(stageIndex, choiceIndex, position) {
    const colors = [0xf0b77e, 0xe99eb4, 0xb5acd8, 0x9fc4b0];
    const root = new THREE.Group();
    root.position.copy(position);
    const base = mesh(root, new THREE.CylinderGeometry(0.57, 0.64, 0.065, 32),
      material(0x26364a, 0.86, { emissive: 0x253448, emissiveIntensity: 0.12 }), [0, 0.055, 0]);
    base.castShadow = false;
    const ring = mesh(root, new THREE.TorusGeometry(0.48, 0.018, 6, 36),
      new THREE.MeshBasicMaterial({ color: 0xeecb99, transparent: true, opacity: 0.72 }), [0, 0.1, 0]);
    ring.rotation.x = Math.PI / 2;
    addChoiceVisual(root, choiceObjectTypes[stageIndex][choiceIndex], colors[choiceIndex]);
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 12, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, colorWrite: false, depthWrite: false })
    );
    hit.position.y = 0.72;
    root.add(hit);
    root.userData.action = "choice";
    root.userData.choiceIndex = choiceIndex;
    root.userData.stageIndex = stageIndex;
    root.userData.baseY = position.y;
    root.userData.phase = choiceIndex * 1.12 + stageIndex * 0.8;
    scene.add(root);
    return root;
  }

  function clearChoiceObjects() {
    choiceObjects.forEach((item) => {
      scene.remove(item.root);
      item.root.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => mat.dispose());
        }
      });
    });
    choiceObjects = [];
    if (choiceLabels) choiceLabels.innerHTML = "";
  }

  function activateStage(stageIndex) {
    state.step = stageIndex;
    state.flow = "playing";
    state.awaitingChoice = true;
    state.selectedChoice = null;
    clearChoiceObjects();
    $("storyIntro").hidden = true;
    $("storyEnding").hidden = true;
    $("storyPrompt").hidden = false;
    $("stageMarkers").hidden = false;
    const stageNames = ["اولین نشونه", "یه حدس کوچولو", "آخرین انتخاب"];
    $("stageKicker").textContent = stageNames[stageIndex];
    $("question").textContent = questions[stageIndex].title;
    $("storyHint").textContent = "یکی از نشونه‌های باغ رو لمس کن.";
    const fallback = !renderer;
    choiceLabels.classList.toggle("fallback-grid", fallback);
    choiceLabels.innerHTML = questions[stageIndex].choices.map((choice, index) =>
      '<span class="choice-label" role="button" tabindex="0" data-choice="' + index + '">' +
      escapeHTML(choice[1]) + '</span>'
    ).join("");
    if (renderer && pathCurve) {
      const point = pathCurve.getPointAt(progressTargets[stageIndex]);
      const tangent = pathCurve.getTangentAt(progressTargets[stageIndex]).normalize();
      const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
      const offsets = [
        { side: -1.35, forward: -1.3 },
        { side: 1.35, forward: -1.3 },
        { side: -1.35, forward: -3.2 },
        { side: 1.35, forward: -3.2 }
      ];
      questions[stageIndex].choices.forEach((choice, index) => {
        const position = point.clone()
          .addScaledVector(side, offsets[index].side)
          .addScaledVector(tangent, offsets[index].forward);
        position.y = 0.07;
        const root = makeChoiceObject(stageIndex, index, position);
        const label = choiceLabels.querySelector('[data-choice="' + index + '"]');
        choiceObjects.push({ root, index, label });
      });
    }
    updateStageMarkers();
    updateChoiceLabelPositions();
    $("status").textContent = "مرحله " + (stageIndex + 1) + " از سه؛ یکی از نشانه‌ها را لمس کن.";
  }

  function updateChoiceObjects(time) {
    if (!choiceObjects.length) return;
    choiceObjects.forEach((item) => {
      const root = item.root;
      const phase = root.userData.phase;
      const selected = state.selectedChoice === item.index && !state.awaitingChoice;
      root.position.y = root.userData.baseY + (reducedMotion.matches ? 0 : Math.sin(time * 1.6 + phase) * 0.055);
      root.rotation.y = Math.sin(time * 0.72 + phase) * 0.075;
      const scale = selected ? 1.13 + Math.sin(time * 4.2) * 0.035 : 1 + Math.sin(time * 1.5 + phase) * 0.018;
      root.scale.setScalar(scale);
    });
  }

  function updateChoiceLabelPositions() {
    if (!renderer || !camera || !choiceObjects.length) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    choiceObjects.forEach((item) => {
      if (!item.label) return;
      const anchor = item.root.position.clone().add(new THREE.Vector3(0, 1.65, 0));
      anchor.project(camera);
      let x = (anchor.x * 0.5 + 0.5) * width;
      let y = (-anchor.y * 0.5 + 0.5) * height + 12;
      x = THREE.MathUtils.clamp(x, 74, width - 74);
      y = THREE.MathUtils.clamp(y, height * 0.48, height * 0.82);
      item.label.style.left = x + "px";
      item.label.style.top = y + "px";
    });
  }

  function updateStageMarkers() {
    stageMarkerElements.forEach((marker, index) => {
      const complete = state.answers[index] !== null;
      const active = state.step === index;
      marker.classList.toggle("is-active", active);
      marker.classList.toggle("is-complete", complete && !active);
      marker.setAttribute("aria-disabled", index < state.step ? "false" : "true");
      marker.tabIndex = index < state.step ? 0 : -1;
    });
  }

  function returnToStage(stageIndex) {
    if (state.flow !== "playing" || !state.awaitingChoice || state.animation || stageIndex >= state.step) return;
    if (selectionTimer) window.clearTimeout(selectionTimer);
    state.awaitingChoice = false;
    clearChoiceObjects();
    moveBack(progressTargets[stageIndex], () => activateStage(stageIndex));
  }

  function chooseWorldOption(choiceIndex) {
    if (state.flow !== "playing" || !state.awaitingChoice || state.animation) return;
    if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex > 3) return;
    state.answers[state.step] = choiceIndex;
    state.awaitingChoice = false;
    state.selectedChoice = choiceIndex;
    updateStageMarkers();
    const selectedLabel = choiceLabels.querySelector('[data-choice="' + choiceIndex + '"]');
    choiceLabels.querySelectorAll(".choice-label").forEach((label) => {
      label.classList.toggle("is-selected", label === selectedLabel);
      label.classList.toggle("is-muted", label !== selectedLabel);
      label.setAttribute("aria-disabled", "true");
      label.tabIndex = -1;
    });
    $("storyHint").textContent = "این انتخاب رو گرفتم؛ بقیه‌ش با من…";
    $("status").textContent = "انتخاب ثبت شد. آریا به مسیر ادامه می‌دهد.";
    selectionTimer = window.setTimeout(() => {
      clearChoiceObjects();
      if (state.step < 2) {
        const nextStepIndex = state.step + 1;
        walkTo(progressTargets[nextStepIndex], () => activateStage(nextStepIndex));
      } else {
        state.flow = "walking";
        walkTo(0.94, () => {
          state.flow = "hugging";
          beginHug();
        });
      }
    }, reducedMotion.matches ? 80 : 880);
  }

  function onScenePointerDown(event) {
    if (!renderer || !raycaster || !camera || !scene) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    let targets = [];
    if (state.flow === "intro" && startFlower) targets = [startFlower];
    if (state.flow === "playing" && state.awaitingChoice) targets = choiceObjects.map((item) => item.root);
    if (state.flow === "ending" && retryEnvelope) targets = [retryEnvelope];
    if (!targets.length) return;
    const intersections = raycaster.intersectObjects(targets, true);
    if (!intersections.length) return;
    event.preventDefault();
    let node = intersections[0].object;
    while (node && !node.userData.action) node = node.parent;
    if (!node) return;
    if (node.userData.action === "start") startJourney();
    else if (node.userData.action === "choice") chooseWorldOption(node.userData.choiceIndex);
    else if (node.userData.action === "retry-email") void sendSelectionEmail();
  }

  function setEmailStatus(message, failed) {
    $("emailStatus").textContent = message;
    $("emailRetryHint").hidden = !failed;
    $("emailRetryHint").tabIndex = failed ? 0 : -1;
    if (failed) createRetryEnvelope();
    else if (retryEnvelope) retryEnvelope.visible = false;
  }

  function createRetryEnvelope() {
    if (!scene || retryEnvelope) {
      if (retryEnvelope) retryEnvelope.visible = true;
      return;
    }
    retryEnvelope = new THREE.Group();
    retryEnvelope.position.set(1.05, 0.08, -3.6);
    retryEnvelope.userData.action = "retry-email";
    addEnvelopeVisual(retryEnvelope, 0xe8c6ce);
    const glow = new THREE.PointLight(0xf0bfd0, 0.7, 2.8, 2);
    glow.position.set(0, 1.1, 0.2);
    retryEnvelope.add(glow);
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 12, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, colorWrite: false, depthWrite: false })
    );
    hit.position.y = 0.72;
    retryEnvelope.add(hit);
    scene.add(retryEnvelope);
  }

  function showEnding() {
    const reveal = state.answers[2] === null ? 0 : state.answers[2];
    const titles = [
      "ملیکا، این گل برای توئه.",
      "فقط یه راهنمایی کوچولو…",
      "باشه، سورپرایز می‌مونه برای پنج‌شنبه.",
      "تو برای بازی اومدی، منم فرصت رو غنیمت شمردم!"
    ];
    const messages = [
      "پنج‌شنبه رو از صبح تا شب برای خودمون کنار گذاشتم. برنامه‌ش با منه؛ دلم می‌خواد باقی‌ش رو کنار هم کشف کنیم. ❤️",
      "یه راهنمایی: پنج‌شنبه از صبح تا شب کنار همیم. باقی‌ش رو وقتی رسیدیم به هم می‌فهمی.",
      "قبول، راز می‌مونه برای پنج‌شنبه. فقط بدون من با یه شاخه گل و کلی ذوق می‌رسم.",
      "یه خبر کوچیک از طرف من: پنج‌شنبه از صبح تا شب برای خودمونه. جزئیاتش رو حضوری می‌گم."
    ];
    state.flow = "ending";
    state.awaitingChoice = false;
    clearChoiceObjects();
    $("storyIntro").hidden = true;
    $("storyPrompt").hidden = true;
    $("storyEnding").hidden = false;
    $("stageMarkers").hidden = true;
    $("resultTitle").textContent = titles[reveal];
    $("resultSub").textContent = messages[reveal];
    $("emailStatus").textContent = "";
    $("emailRetryHint").hidden = true;
    $("status").textContent = "به پایان مسیر رسیدی؛ آغوش و جشن شروع شد.";
    void sendSelectionEmail();
  }

  function resetJourney() {
    state.step = 0;
    state.answers = [null, null, null];
    state.progress = 0.025;
    state.animation = null;
    state.celebrating = false;
    state.celebrationStarted = 0;
    state.flow = "intro";
    state.awaitingChoice = false;
    state.selectedChoice = null;
    state.submissionId = createSubmissionId();
    state.emailDelivery = "idle";
    if (selectionTimer) window.clearTimeout(selectionTimer);
    selectionTimer = null;
    clearChoiceObjects();
    if (retryEnvelope) retryEnvelope.visible = false;
    if ($("emailStatus")) $("emailStatus").textContent = "";
    if ($("emailRetryHint")) $("emailRetryHint").hidden = true;
    if (startFlower) startFlower.visible = true;
    if (boy && girl && pathCurve) {
      const start = pathCurve.getPointAt(0.025);
      const end = pathCurve.getPointAt(0.985);
      boy.position.set(start.x, 0.035, start.z);
      boy.rotation.set(0, Math.PI, 0);
      boy.userData.head.rotation.y = Math.PI;
      girl.position.set(end.x + 0.34, 0.035, end.z);
      girl.rotation.set(0, 0, 0);
      resetCharacterPose();
      confettiGroups.forEach((group) => {
        group.particles.forEach((p) => { p.active = false; p.position.set(0, -10, 0); });
        group.mesh.visible = false;
      });
      if (celebrationRing) celebrationRing.visible = false;
      if (celebrationLight) celebrationLight.intensity = 0;
      resizeScene();
    }
    $("storyIntro").hidden = false;
    $("storyPrompt").hidden = true;
    $("storyEnding").hidden = true;
    $("stageMarkers").hidden = true;
  }

  function walkTo(target, callback) {
    if (!renderer || !boy || !pathCurve) {
      window.setTimeout(callback, 180);
      return;
    }
    const pose = cameraPoseForProgress(target);
    state.flow = "walking";
    state.animation = {
      type: "walk",
      from: state.progress,
      to: target,
      fromYaw: boy.rotation.y,
      start: performance.now(),
      duration: reducedMotion.matches ? 220 : 1540,
      cameraFrom: camera.position.clone(),
      cameraTo: pose.position,
      targetFrom: cameraTarget.clone(),
      targetTo: pose.target,
      callback
    };
  }

  function moveBack(target, callback) {
    if (!renderer || !boy || !pathCurve) {
      window.setTimeout(callback, 180);
      return;
    }
    const pose = cameraPoseForProgress(target);
    state.flow = "walking";
    state.animation = {
      type: "walk",
      from: state.progress,
      to: target,
      fromYaw: boy.rotation.y,
      start: performance.now(),
      duration: reducedMotion.matches ? 220 : 1120,
      cameraFrom: camera.position.clone(),
      cameraTo: pose.position,
      targetFrom: cameraTarget.clone(),
      targetTo: pose.target,
      callback
    };
  }

  function startJourney() {
    if (state.flow !== "intro") return;
    resetJourney();
    state.flow = "walking";
    if (startFlower) startFlower.visible = false;
    if (!state.musicOn) {
      state.musicOn = true;
      updateMusicButton();
      startMusic();
    }
    $("storyIntro").hidden = true;
    $("stageMarkers").hidden = false;
    walkTo(progressTargets[0], () => activateStage(0));
  }

  choiceLabels = $("choiceLabels");
  stageMarkerElements = Array.from(document.querySelectorAll(".stage-marker"));
  choiceLabels.addEventListener("click", (event) => {
    const label = event.target.closest("[data-choice]");
    if (label) chooseWorldOption(Number(label.dataset.choice));
  });
  choiceLabels.addEventListener("keydown", (event) => {
    const label = event.target.closest("[data-choice]");
    if (label && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      chooseWorldOption(Number(label.dataset.choice));
    }
  });
  stageMarkerElements.forEach((marker) => {
    const activate = () => returnToStage(Number(marker.dataset.stage));
    marker.addEventListener("click", activate);
    marker.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
  $("musicToggle").addEventListener("click", () => {
    state.musicOn = !state.musicOn;
    updateMusicButton();
    if (state.musicOn) startMusic();
    else stopMusic();
  });
  $("musicToggle").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      state.musicOn = !state.musicOn;
      updateMusicButton();
      if (state.musicOn) startMusic();
      else stopMusic();
    }
  });
  $("scene").addEventListener("pointerdown", onScenePointerDown, { passive: false });
  $("emailRetryHint").addEventListener("click", () => {
    if (state.emailDelivery === "failed") void sendSelectionEmail();
  });
  $("emailRetryHint").addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && state.emailDelivery === "failed") {
      event.preventDefault();
      void sendSelectionEmail();
    }
  });
  $("fallbackFlower").addEventListener("click", startJourney);
  $("fallbackFlower").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      startJourney();
    }
  });

  window.addEventListener("resize", resizeScene, { passive: true });
  try {
    createScene();
  } catch (error) {
    document.documentElement.classList.add("no-webgl");
    $("sceneFallback").style.display = "block";
    $("status").textContent = "نمای سه‌بعدی روی این دستگاه در دسترس نیست؛ بازی همچنان قابل استفاده است.";
    console.error("Three.js scene could not start:", error);
  }
  updateMusicButton();
})();