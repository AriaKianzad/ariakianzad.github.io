import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";

(function () {
  "use strict";
  var canvas = document.getElementById("world");
  var fallback = document.getElementById("sceneFallback");
  if (!canvas) return;

  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = reducedQuery.matches;
  var renderer;
  var scene;
  var camera;
  var timer = new THREE.Timer();
  var targetProgress = 0;
  var actualProgress = 0;
  var walkPhase = 0;
  var hugProgress = 0;
  var celebrationStarted = false;
  var celebrationActive = false;
  var celebrationTime = 0;
  var musicEnabled = false;
  var musicContext = null;
  var musicMaster = null;
  var musicTimer = null;
  var musicBeat = 0;
  var musicPulse = 0;
  var confettiSystems = [];
  var floaters = [];
  var lanterns = [];
  var fairyLights = [];
  var boy;
  var girl;
  var heartHalo;
  var cameraTarget = new THREE.Vector3(0, 0.85, -0.65);
  var tempObject = new THREE.Object3D();
  var stageStops = [0.12, 0.39, 0.7];

  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: false, antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    document.body.classList.add("scene-fallback");
    if (fallback) fallback.hidden = false;
    window.melikaSceneReady = true;
    window.dispatchEvent(new CustomEvent("melika:scene-ready"));
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x171a31);
  scene.fog = new THREE.Fog(0x171a31, 10, 28);
  camera = new THREE.PerspectiveCamera(39, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0.1, 7.8, 14.2);
  camera.lookAt(cameraTarget);

  var mat = {
    ground: new THREE.MeshStandardMaterial({ color: 0x20243a, roughness: 1 }),
    path: new THREE.MeshStandardMaterial({ color: 0x34364e, roughness: 0.92 }),
    edge: new THREE.MeshStandardMaterial({ color: 0xe7a6a7, roughness: 0.42, emissive: 0x6f3449, emissiveIntensity: 0.6 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x283d43, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x526d61, roughness: 0.92 }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x314d4d, roughness: 1 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xffa4b7, roughness: 0.66, emissive: 0x5d1f3a, emissiveIntensity: 0.12 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf2cc91, roughness: 0.68, emissive: 0x63411f, emissiveIntensity: 0.12 }),
    stem: new THREE.MeshStandardMaterial({ color: 0x66866a, roughness: 1 }),
    lantern: new THREE.MeshStandardMaterial({ color: 0xc98d72, roughness: 0.38, metalness: 0.3 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffd69a }),
    skin: new THREE.MeshStandardMaterial({ color: 0xe8b99e, roughness: 0.88 }),
    hairBoy: new THREE.MeshStandardMaterial({ color: 0x282638, roughness: 0.9 }),
    hairGirl: new THREE.MeshStandardMaterial({ color: 0x352438, roughness: 0.86 }),
    boyShirt: new THREE.MeshStandardMaterial({ color: 0x547b7a, roughness: 0.86 }),
    boyPants: new THREE.MeshStandardMaterial({ color: 0x33394c, roughness: 0.9 }),
    girlDress: new THREE.MeshStandardMaterial({ color: 0xb85f7d, roughness: 0.8 }),
    girlTop: new THREE.MeshStandardMaterial({ color: 0xe6a2a9, roughness: 0.82 }),
    shoes: new THREE.MeshStandardMaterial({ color: 0x292a3c, roughness: 0.8 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffe6dc, roughness: 0.65 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x382c3b, roughness: 0.7 }),
    rose: new THREE.MeshStandardMaterial({ color: 0xd95173, roughness: 0.58 }),
    roseLight: new THREE.MeshStandardMaterial({ color: 0xffa0b0, roughness: 0.56 }),
    roseCenter: new THREE.MeshStandardMaterial({ color: 0xf6d38e, roughness: 0.6 })
  };

  function mesh(parent, geometry, material, position, scale, rotation) {
    var object = new THREE.Mesh(geometry, material);
    if (position) object.position.set(position[0], position[1], position[2]);
    if (scale) object.scale.set(scale[0], scale[1], scale[2]);
    if (rotation) object.rotation.set(rotation[0], rotation[1], rotation[2]);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function tube(points, radius, material) {
    var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var object = mesh(scene, new THREE.TubeGeometry(curve, 56, radius, 8, false), material);
    object.castShadow = false;
    return object;
  }
  function addFlower(parent, position, scale, petalMaterial) {
    var flower = new THREE.Group();
    flower.position.set(position[0], position[1], position[2]);
    flower.scale.setScalar(scale || 1);
    parent.add(flower);
    mesh(flower, new THREE.CylinderGeometry(0.012, 0.018, 0.32, 6), mat.stem, [0, -0.15, 0]);
    mesh(flower, new THREE.SphereGeometry(0.075, 12, 10), petalMaterial || mat.pink, [0, 0.03, 0], [1, 0.75, 0.65]);
    for (var i = 0; i < 5; i += 1) {
      var a = Math.PI * 2 * i / 5;
      mesh(flower, new THREE.SphereGeometry(0.064, 10, 8), petalMaterial || mat.pink,
        [Math.cos(a) * 0.085, 0.045 + Math.sin(a) * 0.025, Math.sin(a) * 0.085], [1, 0.72, 0.78]);
    }
    return flower;
  }
  function makeBouquet(parent) {
    var bouquet = new THREE.Group();
    bouquet.position.set(-0.08, -0.63, -0.18);
    bouquet.rotation.set(0.18, 0.12, -0.45);
    parent.add(bouquet);
    for (var s = 0; s < 5; s += 1) {
      var offset = (s - 2) * 0.045;
      mesh(bouquet, new THREE.CylinderGeometry(0.009, 0.012, 0.44, 5), mat.stem,
        [offset, -0.12, 0], null, [0.18 + offset, 0, offset * 3]);
    }
    for (var r = 0; r < 5; r += 1) {
      var a = Math.PI * 2 * r / 5;
      var group = new THREE.Group();
      group.position.set(Math.cos(a) * 0.105, 0.17 + (r % 2) * 0.035, Math.sin(a) * 0.075);
      bouquet.add(group);
      var petalMat = r % 2 ? mat.roseLight : mat.rose;
      mesh(group, new THREE.SphereGeometry(0.09, 14, 12), petalMat, [0, 0, 0], [1, 0.82, 0.8]);
      for (var p = 0; p < 5; p += 1) {
        var pa = Math.PI * 2 * p / 5;
        mesh(group, new THREE.SphereGeometry(0.057, 10, 8), petalMat,
          [Math.cos(pa) * 0.072, 0.018, Math.sin(pa) * 0.072], [1, 0.7, 0.75]);
      }
      mesh(group, new THREE.SphereGeometry(0.028, 8, 8), mat.roseCenter, [0, 0.035, -0.006]);
    }
    mesh(bouquet, new THREE.ConeGeometry(0.25, 0.38, 9, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe8c6a9, roughness: 0.95, side: THREE.DoubleSide }),
      [0, -0.04, 0], [1, 1, 0.85], [0.18, 0, 0]);
  }

  function makeCharacter(kind) {
    var isBoy = kind === "boy";
    var root = new THREE.Group();
    var body = new THREE.Group();
    root.add(body);
    var shirt = isBoy ? mat.boyShirt : mat.girlTop;
    var hair = isBoy ? mat.hairBoy : mat.hairGirl;
    var head = new THREE.Group();
    head.position.set(0, 1.88, 0);
    body.add(head);

    mesh(head, new THREE.SphereGeometry(0.285, 24, 18), mat.skin, [0, 0, 0], [0.93, 1.04, 0.9]);
    mesh(head, new THREE.SphereGeometry(0.292, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.64), hair,
      [0, 0.085, 0.035], [1.01, 0.96, 1.01]);
    mesh(head, new THREE.SphereGeometry(0.11, 14, 10), hair, [-0.2, 0.13, -0.1], [1.05, 0.55, 1.2]);
    if (!isBoy) {
      mesh(head, new THREE.CapsuleGeometry(0.09, 0.38, 3, 10), hair, [-0.235, -0.24, 0.07], [1, 1.12, 0.86], [0.05, 0, -0.08]);
      mesh(head, new THREE.CapsuleGeometry(0.09, 0.38, 3, 10), hair, [0.235, -0.24, 0.07], [1, 1.12, 0.86], [-0.05, 0, 0.08]);
      mesh(head, new THREE.SphereGeometry(0.14, 14, 10), hair, [0.02, 0.17, -0.12], [1.45, 0.56, 1]);
    } else {
      mesh(head, new THREE.SphereGeometry(0.12, 14, 10), hair, [0.11, 0.2, -0.07], [1.35, 0.48, 1]);
    }
    mesh(head, new THREE.SphereGeometry(0.025, 10, 8), mat.eye, [-0.092, -0.005, -0.255], [0.8, 1.15, 0.7]);
    mesh(head, new THREE.SphereGeometry(0.025, 10, 8), mat.eye, [0.092, -0.005, -0.255], [0.8, 1.15, 0.7]);
    mesh(head, new THREE.SphereGeometry(0.025, 10, 8), mat.roseLight, [-0.18, -0.11, -0.22], [1.3, 0.7, 0.5]);
    mesh(head, new THREE.SphereGeometry(0.025, 10, 8), mat.roseLight, [0.18, -0.11, -0.22], [1.3, 0.7, 0.5]);
    var smile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.055, -0.105, -0.26),
      new THREE.Vector3(0, -0.132, -0.272),
      new THREE.Vector3(0.055, -0.105, -0.26)
    ]);
    mesh(head, new THREE.TubeGeometry(smile, 10, 0.009, 6, false), mat.rose);

    mesh(body, new THREE.CapsuleGeometry(0.265, 0.55, 5, 16), shirt, [0, 1.18, 0], [1, 1, 0.77]);
    mesh(body, new THREE.CylinderGeometry(0.18, 0.2, 0.2, 16), isBoy ? mat.boyPants : mat.girlDress, [0, 0.79, 0], [1, 1, 0.83]);
    if (!isBoy) {
      mesh(body, new THREE.CylinderGeometry(0.16, 0.48, 0.88, 22, 1), mat.girlDress, [0, 0.62, 0], [1, 1, 0.84]);
      mesh(body, new THREE.TorusGeometry(0.27, 0.025, 7, 24), mat.roseCenter, [0, 1.03, -0.005], [1, 1, 0.8], [Math.PI / 2, 0, 0]);
    }

    var leftLeg = new THREE.Group();
    var rightLeg = new THREE.Group();
    leftLeg.position.set(-0.135, 0.68, 0);
    rightLeg.position.set(0.135, 0.68, 0);
    body.add(leftLeg, rightLeg);
    [leftLeg, rightLeg].forEach(function (leg) {
      mesh(leg, new THREE.CapsuleGeometry(0.105, 0.43, 4, 10), isBoy ? mat.boyPants : mat.skin, [0, -0.29, 0], [1, 1, 0.92]);
      mesh(leg, new THREE.SphereGeometry(0.12, 12, 10), mat.shoes, [0, -0.61, -0.075], [1, 0.62, 1.55]);
    });

    var leftArm = new THREE.Group();
    var rightArm = new THREE.Group();
    leftArm.position.set(-0.34, 1.47, 0);
    rightArm.position.set(0.34, 1.47, 0);
    body.add(leftArm, rightArm);
    [leftArm, rightArm].forEach(function (arm, index) {
      mesh(arm, new THREE.CapsuleGeometry(0.083, 0.29, 4, 10), shirt, [0, -0.19, 0], [1, 1, 0.96]);
      mesh(arm, new THREE.SphereGeometry(0.087, 10, 8), mat.skin, [0, -0.39, -0.008]);
      mesh(arm, new THREE.CapsuleGeometry(0.073, 0.24, 4, 10), mat.skin, [0, -0.54, -0.008], [1, 1, 0.94]);
      mesh(arm, new THREE.SphereGeometry(0.08, 10, 8), mat.skin, [0, -0.69, -0.025]);
      if (isBoy && index === 0) makeBouquet(arm);
    });
    if (isBoy) {
      mesh(body, new THREE.CapsuleGeometry(0.035, 0.25, 3, 8), mat.white, [0.12, 1.27, -0.22], [1, 1, 0.7], [0, 0, -0.3]);
    } else {
      mesh(body, new THREE.SphereGeometry(0.1, 12, 8), mat.roseCenter, [0, 1.51, -0.03], [1, 0.65, 0.55]);
    }
    return { root: root, body: body, head: head, leftArm: leftArm, rightArm: rightArm, leftLeg: leftLeg, rightLeg: rightLeg };
  }

  function addLantern(x, z, tint) {
    var group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);
    mesh(group, new THREE.CylinderGeometry(0.06, 0.085, 0.12, 8), mat.lantern, [0, 0.07, 0]);
    mesh(group, new THREE.CylinderGeometry(0.025, 0.03, 0.58, 7), mat.lantern, [0, 0.4, 0]);
    mesh(group, new THREE.CylinderGeometry(0.13, 0.11, 0.25, 8), mat.lantern, [0, 0.8, 0]);
    var glass = mesh(group, new THREE.SphereGeometry(0.105, 12, 10), new THREE.MeshBasicMaterial({ color: tint }), [0, 0.81, 0], [1, 1.2, 1]);
    var light = new THREE.PointLight(tint, 1.35, 4.4, 2);
    light.position.set(0, 0.84, 0);
    group.add(light);
    lanterns.push({ light: light, glass: glass, phase: Math.random() * Math.PI * 2 });
  }
  function addBush(x, z, scale) {
    var bush = new THREE.Group();
    bush.position.set(x, 0, z);
    bush.scale.setScalar(scale || 1);
    scene.add(bush);
    mesh(bush, new THREE.SphereGeometry(0.42, 12, 10), mat.grass, [0, 0.3, 0], [1.2, 0.8, 0.85]);
    mesh(bush, new THREE.SphereGeometry(0.3, 12, 10), mat.leaf, [-0.28, 0.46, 0.02], [1, 0.9, 0.92]);
    mesh(bush, new THREE.SphereGeometry(0.31, 12, 10), mat.leafDark, [0.25, 0.48, -0.06], [1, 0.86, 0.9]);
    addFlower(bush, [-0.22, 0.71, -0.08], 0.8, mat.pink);
    addFlower(bush, [0.24, 0.7, 0.08], 0.72, mat.gold);
  }
  function buildEnvironment() {
    scene.add(new THREE.HemisphereLight(0xffe9e5, 0x263244, 1.45));
    var key = new THREE.DirectionalLight(0xffd6c1, 2.15);
    key.position.set(-4.5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.00025;
    scene.add(key);
    var fill = new THREE.DirectionalLight(0x9ea9e8, 0.78);
    fill.position.set(5, 5, -6);
    scene.add(fill);

    var ground = mesh(scene, new THREE.PlaneGeometry(90, 90), mat.ground, [0, -0.08, -1.5], null, [-Math.PI / 2, 0, 0]);
    ground.receiveShadow = true;
    ground.castShadow = false;
    var path = mesh(scene, new THREE.PlaneGeometry(3.2, 15), mat.path, [-0.9, -0.035, -0.35], null, [-Math.PI / 2, 0, 0]);
    path.receiveShadow = true;
    path.castShadow = false;
    tube([[-2.5,0.035,5.1],[-2.35,0.035,2.1],[-2.02,0.035,-0.8],[-1.9,0.035,-4.9]], 0.025, mat.edge);
    tube([[0.7,0.035,5.1],[0.55,0.035,2.1],[0.22,0.035,-0.8],[0.1,0.035,-4.9]], 0.025, mat.edge);

    for (var i = 0; i < 5; i += 1) {
      var z = 4.2 - i * 1.95;
      addLantern(-2.95 + (i % 2) * 0.12, z, 0xffcf9a);
      addLantern(1.15 - (i % 2) * 0.12, z - 0.48, 0xffb5c2);
      if (i < 4) {
        addBush(-3.55 - (i % 2) * 0.22, z - 0.45, 0.8 + (i % 3) * 0.08);
        addBush(1.8 + (i % 2) * 0.18, z + 0.28, 0.85 + (i % 2) * 0.1);
      }
    }

    var archZ = -4.15;
    tube([[-2.15,0.03,archZ],[-2.15,2.2,archZ],[-1.88,2.8,archZ],[-0.95,3.12,archZ],[-0.02,2.8,archZ],[0.25,2.2,archZ],[0.25,0.03,archZ]], 0.055, mat.edge);
    mesh(scene, new THREE.CylinderGeometry(0.075,0.09,2.1,10), mat.lantern, [-2.15,1.05,archZ]);
    mesh(scene, new THREE.CylinderGeometry(0.075,0.09,2.1,10), mat.lantern, [0.25,1.05,archZ]);
    for (var j = 0; j < 9; j += 1) {
      var angle = Math.PI - Math.PI * j / 8;
      var lx = -0.95 + Math.cos(angle) * 1.2;
      var ly = 2.35 + Math.sin(angle) * 0.65;
      var bulb = mesh(scene, new THREE.SphereGeometry(0.045,10,8), mat.glow, [lx,ly,archZ-0.04]);
      var bulbLight = new THREE.PointLight(0xffc98d,0.55,2.3,2);
      bulbLight.position.set(lx,ly,archZ-0.08);
      scene.add(bulbLight);
      fairyLights.push({ mesh: bulb, light: bulbLight, phase: j * 0.7 });
    }

    mesh(scene, new THREE.SphereGeometry(0.82,28,20), new THREE.MeshBasicMaterial({ color: 0xf8dfc7 }), [3.4,7.2,-8.6]);
    var moonGlow = new THREE.PointLight(0x9e9aca,1.2,10,2);
    moonGlow.position.set(3.2,6.8,-7.8);
    scene.add(moonGlow);

    var stars = [];
    for (var s = 0; s < 180; s += 1) stars.push((Math.random()-0.5)*23,3.4+Math.random()*9.5,-11-Math.random()*12);
    var starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position",new THREE.Float32BufferAttribute(stars,3));
    scene.add(new THREE.Points(starGeometry,new THREE.PointsMaterial({ color:0xf5dfd0,size:0.055,transparent:true,opacity:0.78,sizeAttenuation:true })));

    var flyPositions = [];
    for (var f = 0; f < 52; f += 1) {
      var base = new THREE.Vector3(-4.1+Math.random()*6.4,0.65+Math.random()*3.5,-6.5+Math.random()*11);
      flyPositions.push(base.x,base.y,base.z);
      floaters.push({ base:base,phase:Math.random()*Math.PI*2,amplitude:0.1+Math.random()*0.28 });
    }
    var flyGeometry = new THREE.BufferGeometry();
    flyGeometry.setAttribute("position",new THREE.Float32BufferAttribute(flyPositions,3));
    var flyMaterial = new THREE.PointsMaterial({ color:0xffd3a4,size:0.085,transparent:true,opacity:0.78,sizeAttenuation:true,blending:THREE.AdditiveBlending,depthWrite:false });
    scene.add(new THREE.Points(flyGeometry,flyMaterial));
    floaters.geometry = flyGeometry;
  }

  function makeHeart() {
    var shape = new THREE.Shape();
    shape.moveTo(0,0.32);
    shape.bezierCurveTo(-0.05,0.92,-0.82,0.82,-0.83,0.19);
    shape.bezierCurveTo(-0.84,-0.3,-0.28,-0.72,0,-0.96);
    shape.bezierCurveTo(0.28,-0.72,0.84,-0.3,0.83,0.19);
    shape.bezierCurveTo(0.82,0.82,0.05,0.92,0,0.32);
    var geometry = new THREE.ExtrudeGeometry(shape,{depth:0.1,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:0.035,bevelThickness:0.035,curveSegments:12});
    var heart = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xff96aa,transparent:true,opacity:0,side:THREE.DoubleSide}));
    heart.scale.setScalar(0.01);
    heart.position.set(-0.7,3.1,-3.8);
    heart.rotation.z = Math.PI;
    scene.add(heart);
    return heart;
  }

  var pathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.48,0,4.55),
    new THREE.Vector3(-1.42,0,2.2),
    new THREE.Vector3(-1.05,0,-0.55),
    new THREE.Vector3(-0.72,0,-3.45)
  ]);

  function setStage(stage) {
    celebrationActive = false;
    celebrationStarted = false;
    hugProgress = 0;
    document.body.classList.remove("is-celebrating");
    targetProgress = stage === null || typeof stage !== "number" ? 0 : stageStops[Math.max(0,Math.min(2,stage))];
    if (boy) {
      boy.leftArm.rotation.x = 0.18;
      boy.rightArm.rotation.x = 0.06;
    }
    if (girl) {
      girl.leftArm.rotation.x = 0.08;
      girl.rightArm.rotation.x = 0.08;
    }
    confettiSystems.forEach(function (system) { system.mesh.visible = false; });
  }
  function spawnConfetti() {
    confettiSystems.forEach(function (system) {
      scene.remove(system.mesh);
      system.mesh.geometry.dispose();
      system.mesh.material.dispose();
    });
    confettiSystems = [];
    var colors = [0xff9aae,0xf4cb8b,0xffe6d9,0xb5b7e9,0xc97f9b];
    var perColor = 28;
    var geometry = new THREE.BoxGeometry(0.065,0.13,0.026);
    colors.forEach(function (color) {
      var instance = new THREE.InstancedMesh(geometry,new THREE.MeshBasicMaterial({color:color,side:THREE.DoubleSide}),perColor);
      instance.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      instance.frustumCulled = false;
      scene.add(instance);
      var items = [];
      for (var i = 0; i < perColor; i += 1) {
        items.push({
          position:new THREE.Vector3(-0.7+(Math.random()-0.5)*3.6,1.8+Math.random()*3.6,-3.65+(Math.random()-0.5)*2.1),
          velocity:new THREE.Vector3((Math.random()-0.5)*1.8,1.4+Math.random()*2.3,(Math.random()-0.5)*1.5),
          rotation:new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6),
          spin:new THREE.Vector3((Math.random()-0.5)*5,(Math.random()-0.5)*5,(Math.random()-0.5)*7),
          life:3.2+Math.random()*2.2
        });
      }
      confettiSystems.push({mesh:instance,items:items});
    });
  }
  function updateConfetti(delta) {
    var anyAlive = false;
    confettiSystems.forEach(function (system) {
      if (!system.mesh.visible) return;
      system.items.forEach(function (item,index) {
        if (item.life > 0) {
          anyAlive = true;
          item.life -= delta;
          item.position.addScaledVector(item.velocity,delta);
          item.velocity.y -= 2.1*delta;
          item.rotation.x += item.spin.x*delta;
          item.rotation.y += item.spin.y*delta;
          item.rotation.z += item.spin.z*delta;
          tempObject.position.copy(item.position);
          tempObject.rotation.copy(item.rotation);
          tempObject.scale.setScalar(Math.max(0.04,Math.min(1,item.life)));
        } else {
          tempObject.position.set(0,-100,0);
          tempObject.scale.setScalar(0);
        }
        tempObject.updateMatrix();
        system.mesh.setMatrixAt(index,tempObject.matrix);
      });
      system.mesh.instanceMatrix.needsUpdate = true;
    });
    if (!anyAlive && celebrationTime > 5.5) confettiSystems.forEach(function (system) { system.mesh.visible = false; });
  }

  function startCelebration() {
    celebrationActive = true;
    targetProgress = 1;
    celebrationStarted = false;
    celebrationTime = 0;
  }
  function resetScene() {
    targetProgress = 0;
    if (reducedMotion) actualProgress = 0;
    celebrationActive = false;
    celebrationStarted = false;
    hugProgress = 0;
    document.body.classList.remove("is-celebrating");
    confettiSystems.forEach(function (system) { system.mesh.visible = false; });
    if (boy) {
      boy.root.rotation.y = 0;
      boy.body.rotation.z = 0;
      boy.leftArm.rotation.set(0.18,0,0);
      boy.rightArm.rotation.set(0.06,0,0);
    }
    if (girl) {
      girl.root.rotation.y = Math.PI;
      girl.body.rotation.z = 0;
      girl.leftArm.rotation.set(0.08,0,0);
      girl.rightArm.rotation.set(0.08,0,0);
    }
    if (heartHalo) {
      heartHalo.material.opacity = 0;
      heartHalo.scale.setScalar(0.01);
    }
  }

  function makeNote(frequency,startTime,duration,volume,waveType) {
    if (!musicContext || !musicMaster) return;
    var oscillator = musicContext.createOscillator();
    var envelope = musicContext.createGain();
    var filter = musicContext.createBiquadFilter();
    oscillator.type = waveType || "sine";
    oscillator.frequency.setValueAtTime(frequency,startTime);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1900,startTime);
    envelope.gain.setValueAtTime(0.0001,startTime);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002,volume),startTime+0.045);
    envelope.gain.exponentialRampToValueAtTime(0.0001,startTime+duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(musicMaster);
    oscillator.start(startTime);
    oscillator.stop(startTime+duration+0.06);
  }
  function playMusicBeat() {
    if (!musicContext || !musicEnabled) return;
    var now = musicContext.currentTime+0.035;
    var melody = [659.25,783.99,880,783.99,659.25,587.33,523.25,587.33,659.25,783.99,987.77,880,783.99,659.25,587.33,523.25];
    var chords = [[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
    makeNote(melody[musicBeat%melody.length],now,0.47,0.065,"triangle");
    if (musicBeat%4===0) {
      var chord = chords[Math.floor(musicBeat/4)%chords.length];
      chord.forEach(function (frequency,index) { makeNote(frequency,now,1.55,index===0?0.024:0.018,"sine"); });
      makeNote(chord[0]/2,now,1.4,0.038,"sine");
    }
    musicBeat += 1;
    musicPulse = 1;
  }
  async function setMusic(enabled) {
    musicEnabled = enabled;
    if (!enabled) {
      if (musicTimer) { window.clearInterval(musicTimer); musicTimer = null; }
      if (musicMaster && musicContext) {
        musicMaster.gain.cancelScheduledValues(musicContext.currentTime);
        musicMaster.gain.setTargetAtTime(0.0001,musicContext.currentTime,0.12);
      }
      return;
    }
    try {
      var AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("AudioContext unavailable");
      if (!musicContext) {
        musicContext = new AudioContextClass({latencyHint:"interactive"});
        musicMaster = musicContext.createGain();
        musicMaster.gain.value = 0.0001;
        musicMaster.connect(musicContext.destination);
      }
      await musicContext.resume();
      musicMaster.gain.cancelScheduledValues(musicContext.currentTime);
      musicMaster.gain.setTargetAtTime(0.15,musicContext.currentTime,0.2);
      musicBeat = 0;
      playMusicBeat();
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = window.setInterval(playMusicBeat,520);
    } catch (error) {
      musicEnabled = false;
      var button = document.getElementById("musicToggle");
      if (button) {
        button.classList.remove("is-playing");
        button.setAttribute("aria-pressed","false");
        button.setAttribute("aria-label","موسیقی در دسترس نیست");
      }
    }
  }

  function updateCharacters(delta,elapsed) {
    if (!boy || !girl) return;
    var previous = actualProgress;
    var ease = reducedMotion ? 1 : 1-Math.exp(-delta*(celebrationActive?2:2.8));
    actualProgress += (targetProgress-actualProgress)*ease;
    var progress = THREE.MathUtils.clamp(actualProgress,0,1);
    var position = pathCurve.getPointAt(progress);
    var tangent = pathCurve.getTangentAt(progress);
    boy.root.position.copy(position);
    var walking = Math.abs(targetProgress-actualProgress)>0.002;
    var directionYaw = Math.atan2(-tangent.x,-tangent.z);
    var yawBlend = THREE.MathUtils.smoothstep(actualProgress,0.76,1);
    boy.root.rotation.y = directionYaw*(1-yawBlend)+(Math.PI/2)*yawBlend;
    if (!reducedMotion && walking) walkPhase += delta*(5.5+Math.abs(targetProgress-actualProgress)*30);
    var stride = walking && !reducedMotion ? Math.sin(walkPhase)*0.48 : 0;
    boy.leftLeg.rotation.x = stride;
    boy.rightLeg.rotation.x = -stride;
    boy.leftArm.rotation.x = 0.18-stride*0.45;
    boy.rightArm.rotation.x = 0.06+stride*0.5;
    boy.body.position.y = walking && !reducedMotion ? Math.abs(Math.sin(walkPhase*2))*0.035 : 0;
    boy.body.rotation.z = walking && !reducedMotion ? Math.sin(walkPhase)*0.025 : 0;
    boy.head.rotation.z = walking && !reducedMotion ? Math.sin(elapsed*2.2)*0.025 : 0;
    girl.body.position.y = reducedMotion ? 0 : Math.sin(elapsed*1.7)*0.018;
    girl.body.rotation.z = reducedMotion ? 0 : Math.sin(elapsed*0.8)*0.018;

    if (actualProgress>0.985 && celebrationActive && !celebrationStarted) {
      celebrationStarted = true;
      celebrationTime = 0;
      if (!reducedMotion) spawnConfetti();
      document.body.classList.add("is-celebrating");
    }
    if (celebrationActive && celebrationStarted) {
      celebrationTime += delta;
      hugProgress = reducedMotion ? 1 : THREE.MathUtils.damp(hugProgress,1,2.3,delta);
      boy.root.position.lerp(new THREE.Vector3(-0.78,0,-3.75),reducedMotion?1:1-Math.exp(-delta*2.8));
      boy.root.rotation.y = THREE.MathUtils.damp(boy.root.rotation.y,-Math.PI/2,3.4,delta);
      girl.root.rotation.y = THREE.MathUtils.damp(girl.root.rotation.y,Math.PI/2,3.4,delta);
      var reach = 0.1+hugProgress*1.16;
      boy.leftArm.rotation.x = THREE.MathUtils.damp(boy.leftArm.rotation.x,reach,3.2,delta);
      boy.rightArm.rotation.x = THREE.MathUtils.damp(boy.rightArm.rotation.x,reach,3.2,delta);
      girl.leftArm.rotation.x = THREE.MathUtils.damp(girl.leftArm.rotation.x,reach,3.2,delta);
      girl.rightArm.rotation.x = THREE.MathUtils.damp(girl.rightArm.rotation.x,reach,3.2,delta);
      boy.body.rotation.z = THREE.MathUtils.damp(boy.body.rotation.z,-0.045,2,delta);
      girl.body.rotation.z = THREE.MathUtils.damp(girl.body.rotation.z,0.045,2,delta);
      if (heartHalo) {
        var heartScale = Math.min(1,hugProgress)*0.68;
        heartHalo.scale.set(heartScale,heartScale,heartScale);
        heartHalo.material.opacity = Math.min(0.82,hugProgress*0.88);
        heartHalo.position.y = 2.85+(reducedMotion?0:Math.sin(elapsed*1.5)*0.08);
      }
    } else {
      hugProgress = 0;
      if (heartHalo) { heartHalo.material.opacity = 0; heartHalo.scale.setScalar(0.01); }
      girl.root.rotation.y = THREE.MathUtils.damp(girl.root.rotation.y,Math.PI,1.5,delta);
      if (actualProgress>0.58 && actualProgress<0.88 && !reducedMotion) girl.leftArm.rotation.x = Math.sin(elapsed*3.1)*0.2;
    }
    if (previous<0.7 && actualProgress>=0.7) girl.head.rotation.z = -0.08;
  }

  function updateWorld(delta,elapsed) {
    if (floaters.geometry) {
      var positions = floaters.geometry.attributes.position;
      for (var i = 0; i < floaters.length; i += 1) {
        var item = floaters[i];
        var offset = i*3;
        positions.array[offset] = item.base.x+Math.sin(elapsed*0.55+item.phase)*item.amplitude;
        positions.array[offset+1] = item.base.y+Math.sin(elapsed*0.85+item.phase)*item.amplitude*0.72;
        positions.array[offset+2] = item.base.z+Math.cos(elapsed*0.45+item.phase)*item.amplitude;
      }
      positions.needsUpdate = true;
    }
    lanterns.forEach(function (item) {
      var pulse = reducedMotion?0:Math.sin(elapsed*1.6+item.phase)*0.09;
      item.light.intensity = 1.28+pulse+musicPulse*0.24;
      item.glass.scale.y = 1.2+pulse*0.12;
    });
    fairyLights.forEach(function (item) {
      var pulse = reducedMotion?0:Math.sin(elapsed*2.2+item.phase)*0.18;
      item.light.intensity = 0.5+pulse+musicPulse*0.45;
      item.mesh.scale.setScalar(1+pulse*0.12+musicPulse*0.08);
    });
    musicPulse = Math.max(0,musicPulse-delta*2.6);
    updateCharacters(delta,elapsed);
    updateConfetti(delta);
    var target = celebrationActive && celebrationStarted ? new THREE.Vector3(-0.9,1.05,-1.9) : new THREE.Vector3(0,0.85,-0.65);
    cameraTarget.lerp(target,reducedMotion?1:1-Math.exp(-delta*0.8));
    camera.lookAt(cameraTarget);
  }

  window.addEventListener("melika:start",function () { setStage(0); });
  window.addEventListener("melika:state",function (event) {
    if (event.detail && event.detail.screen==="game") setStage(event.detail.step);
  });
  window.addEventListener("melika:celebrate",startCelebration);
  window.addEventListener("melika:reset",resetScene);
  window.addEventListener("melika:music",function (event) { setMusic(Boolean(event.detail && event.detail.enabled)); });
  reducedQuery.addEventListener("change",function (event) { reducedMotion = event.matches; });
  window.addEventListener("resize",function () {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.fov = window.innerWidth<760?44:39;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setSize(window.innerWidth,window.innerHeight,false);
  });
  document.addEventListener("visibilitychange",function () {
    if (document.hidden) {
      renderer.setAnimationLoop(null);
      if (musicContext && musicEnabled) musicContext.suspend();
    } else {
      timer.reset();
      renderer.setAnimationLoop(renderFrame);
      if (musicContext && musicEnabled) musicContext.resume();
    }
  });
  canvas.addEventListener("webglcontextlost",function (event) {
    event.preventDefault();
    document.body.classList.add("scene-fallback");
    if (fallback) fallback.hidden = false;
  });

  function renderFrame() {
    timer.update();
    var delta = Math.min(timer.getDelta(),0.035);
    var elapsed = timer.getElapsed();
    updateWorld(delta,elapsed);
    renderer.render(scene,camera);
  }

  buildEnvironment();
  boy = makeCharacter("boy");
  boy.root.position.set(-1.48,0,4.55);
  scene.add(boy.root);
  girl = makeCharacter("girl");
  girl.root.position.set(-0.08,0,-3.68);
  girl.root.rotation.y = Math.PI;
  scene.add(girl.root);
  heartHalo = makeHeart();
  var state = window.melikaGameState;
  if (state && state.screen==="game" && typeof state.step==="number") setStage(state.step);
  else setStage(null);
  timer.connect(document);
  renderer.setAnimationLoop(renderFrame);
  window.melikaSceneReady = true;
  window.dispatchEvent(new CustomEvent("melika:scene-ready"));
})();