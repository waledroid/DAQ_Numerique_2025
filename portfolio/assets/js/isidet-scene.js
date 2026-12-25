/* ============================================================
   EDGE VISION — IsiDetector immersive case study (isidet-scene.js)
   Photorealistic studio-lit WebGL stage scrubbed by page scroll
   (exact split-screen positions at x = -1.8 preserved):
     0. HERO        — Zenithal Multi-Element C-Mount Optics & CMOS Sensor
     1. SEGMENTER   — Scrolling Conveyor with Realistic Parcels & Instance Masks
     2. COMPRESSER  — Neural Network Pruning & Intel OpenVINO INT8 CPU Module
     3. COMPTER     — ByteTrack & 0.71 ROI Trigger Line with Live Counter HUD
     4. DÉCLENCHER  — Industrial Sorter PLC Control Cabinet & UDP Pulses
   ============================================================ */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  TOKENS,
  configurePhotorealRenderer,
  createStudioEnvironment,
  addStudioLighting,
  getSoftGlowTexture,
  getAnodizedMetalMaps,
  getBrushedMetalMaps,
  getPowderCoatMaps,
  makeTextSprite,
  buildContactShadow,
  buildPhotorealLensAssembly,
  buildIndustrialCamera,
  buildPhotorealParcel,
  buildPhotorealComputeModule,
  buildIndustrialFloor,
  buildPhotorealConveyor,
} from './pbr-studio.js';

const { ACCENT, ACCENT_HEX, EMERALD, CYAN, MIST_HEX, FOG_COLOR } = TOKENS;

/* Card reveal windows over scroll progress (disjoint 5 chapters). */
const CARD_WINDOWS = [
  [0.00, 0.14],
  [0.18, 0.34],
  [0.38, 0.54],
  [0.58, 0.76],
  [0.82, 1.00],
];
const CARD_FADE = 0.04;
const CARD_RISE = 24;

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function init() {
  const container = document.getElementById('story-canvas');
  if (!container) return;
  const body = document.body;

  const reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    body.classList.add('story-static');
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    body.classList.add('story-static');
    return;
  }
  if (!renderer || !renderer.getContext()) {
    body.classList.add('story-static');
    return;
  }

  let width = container.clientWidth || window.innerWidth || 1;
  let height = container.clientHeight || window.innerHeight || 1;
  configurePhotorealRenderer(renderer, width, height);
  container.appendChild(renderer.domElement);

  const STAGE_X = -1.8;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG_COLOR, 0.032);
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 1.8, 8.2);
  camera.lookAt(0, 0, 0);
  scene.add(camera);

  addStudioLighting(scene, STAGE_X);

  const softGlowTexture = getSoftGlowTexture();
  const anodized = getAnodizedMetalMaps();
  const brushed = getBrushedMetalMaps();
  const powder = getPowderCoatMaps();

  /* ==========================================================
     BACKGROUND AMBIENCE — Soft Optical Dust
     ========================================================== */
  const DUST_COUNT = 650;
  const dustPos = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPos[i * 3 + 0] = (Math.random() - 0.5) * 24;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: softGlowTexture,
    color: ACCENT,
    size: 0.10,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  /* ==========================================================
     CHAPTER 0: HERO — Photorealistic Zenithal C-Mount Lens & CMOS
     Anchored at exact (-1.8, 0.2, 0).
     ========================================================== */
  const ch0Group = new THREE.Group();
  ch0Group.position.set(STAGE_X, 0.2, 0);
  scene.add(ch0Group);

  const lensRig = buildPhotorealLensAssembly({
    ringLabel: 'ISIDETECTOR VISION · ZENITHAL 320px · OPENVINO CPU · ',
    scale: 0.96,
  });
  const lensAssembly = lensRig.assembly;
  lensAssembly.rotation.set(0.22, 0.40, -0.02);
  ch0Group.add(lensAssembly);

  const reticleMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const reticleRing = new THREE.Mesh(new THREE.RingGeometry(1.38, 1.40, 64), reticleMat);
  reticleRing.position.z = 1.04;
  lensAssembly.add(reticleRing);

  // Subtle Converging Optical Light Rays
  const RAY_COUNT = 16;
  const rayGeo = new THREE.BufferGeometry();
  const rayPos = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const th = (i / RAY_COUNT) * Math.PI * 2;
    const rWide = 2.2;
    rayPos.push(Math.cos(th) * rWide, Math.sin(th) * rWide, 3.0);
    rayPos.push(Math.cos(th) * 0.9, Math.sin(th) * 0.9, 0.9);
    rayPos.push(Math.cos(th) * 0.9, Math.sin(th) * 0.9, 0.9);
    rayPos.push(0, 0, -0.2);
  }
  rayGeo.setAttribute('position', new THREE.Float32BufferAttribute(rayPos, 3));
  const rayMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  lensAssembly.add(new THREE.LineSegments(rayGeo, rayMat));

  const { sprite: ch0HudSprite, mat: ch0HudMat } = makeTextSprite(
    ['CAMÉRA ZÉNITHALE · ROI 320 PX', '1 DÉCISION / COLIS · CPU SEUL'],
    { scale: 0.23 }
  );
  ch0HudSprite.position.set(0.2, -1.28, 0.9);
  lensAssembly.add(ch0HudSprite);

  /* ==========================================================
     SHARED SORTING LINE CELL (Ch 1 SEGMENTER, Ch 3 COMPTER, Ch 4 DÉCLENCHER)
     Anchored at exact x = -1.8!
     ========================================================== */
  const cellGroup = new THREE.Group();
  cellGroup.visible = false;
  scene.add(cellGroup);

  cellGroup.add(buildIndustrialFloor(12, STAGE_X, -1.2, 0));

  const floorGrid = new THREE.GridHelper(9.5, 16, 0x222c38, 0x10151c);
  floorGrid.position.set(STAGE_X, -1.192, 0);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.26;
  cellGroup.add(floorGrid);

  // Elevated Photorealistic Sorting Conveyor (runs along Z at x = -2.35)
  const CONV_X = STAGE_X - 0.55;
  const BELT_Y = -0.42;
  const BELT_LEN = 7.4;
  const BELT_W = 0.94;
  const TRIGGER_Z = 0.85;

  const conv = buildPhotorealConveyor({
    beltY: BELT_Y,
    floorY: -1.2,
    beltLen: BELT_LEN,
    beltW: BELT_W,
    railColor: 0x8f3c26, // industrial safety rust-orange rails
  });
  const conveyorGroup = conv.group;
  conveyorGroup.position.set(CONV_X, 0, 0);
  cellGroup.add(conveyorGroup);

  // Overhead Extruded Aluminum Zenithal Inspection Gantry Arch (at z = -0.35)
  const gantryArch = new THREE.Group();
  gantryArch.position.set(0, BELT_Y, -0.35);
  conveyorGroup.add(gantryArch);

  const gantryMetal = new THREE.MeshPhysicalMaterial({
    color: 0x2a323e,
    metalness: 0.85,
    roughness: 0.3,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });
  for (const gx of [-BELT_W / 2 - 0.13, BELT_W / 2 + 0.13]) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.08, 1.46, 0.08, 2, 0.01), gantryMetal);
    p.position.set(gx, 0.73, 0);
    p.castShadow = true;
    gantryArch.add(p);
  }
  const gantryTop = new THREE.Mesh(
    new RoundedBoxGeometry(BELT_W + 0.36, 0.085, 0.14, 2, 0.01),
    gantryMetal
  );
  gantryTop.position.set(0, 1.46, 0);
  gantryTop.castShadow = true;
  gantryArch.add(gantryTop);

  // High-detail zenithal GigE camera pointing down + LED diffuser ring light
  const zenithCam = buildIndustrialCamera('');
  zenithCam.unit.scale.setScalar(0.62);
  zenithCam.unit.rotation.x = Math.PI / 2;
  zenithCam.unit.position.set(0, 1.24, 0);
  gantryArch.add(zenithCam.unit);

  const ringLed = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.016, 12, 32),
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xd9f99d,
      emissiveIntensity: 1.5,
    })
  );
  ringLed.rotation.x = Math.PI / 2;
  ringLed.position.set(0, 1.05, 0);
  gantryArch.add(ringLed);

  const camCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 1.15, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  camCone.position.set(0, 0.56, 0);
  gantryArch.add(camCone);

  const { sprite: zenithLabel, mat: zenithMat } = makeTextSprite(['CAMÉRA ZÉNITHALE · 320 px'], {
    scale: 0.16,
    color: MIST_HEX,
  });
  zenithLabel.position.set(0, 1.74, 0);
  gantryArch.add(zenithLabel);

  // Trigger Line at 0.71 of ROI (Chapter 3 COMPTER & Chapter 4 DÉCLENCHER)
  const triggerLineMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const triggerLineMesh = new THREE.Mesh(new THREE.PlaneGeometry(BELT_W + 0.12, 0.055), triggerLineMat);
  triggerLineMesh.rotation.x = -Math.PI / 2;
  triggerLineMesh.position.set(0, BELT_Y + 0.04, TRIGGER_Z);
  conveyorGroup.add(triggerLineMesh);

  const flashPadMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flashPad = new THREE.Mesh(new THREE.PlaneGeometry(BELT_W + 0.06, 0.38), flashPadMat);
  flashPad.rotation.x = -Math.PI / 2;
  flashPad.position.set(0, BELT_Y + 0.038, TRIGGER_Z);
  conveyorGroup.add(flashPad);

  const { sprite: lineHud, mat: lineHudMat } = makeTextSprite(
    ['LIGNE DE COMPTAGE · 0.71 ROI', 'BORD AVANT · BYTETRACK'],
    { scale: 0.19 }
  );
  lineHud.position.set(0.55, BELT_Y + 0.55, TRIGGER_Z + 0.25);
  conveyorGroup.add(lineHud);

  // Live Incrementing Counter Board above the Conveyor (Chapter 3)
  const counterState = { carton: 12, polybag: 8 };
  const counterCv = document.createElement('canvas');
  counterCv.width = 640;
  counterCv.height = 160;
  const counterCtx = counterCv.getContext('2d');
  const counterTex = new THREE.CanvasTexture(counterCv);
  counterTex.colorSpace = THREE.SRGBColorSpace;
  const counterMat = new THREE.SpriteMaterial({
    map: counterTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: false,
  });
  const counterSprite = new THREE.Sprite(counterMat);
  counterSprite.scale.set(0.24 * (counterCv.width / counterCv.height), 0.24, 1);
  counterSprite.position.set(0.85, BELT_Y + 1.15, TRIGGER_Z - 0.15);
  conveyorGroup.add(counterSprite);

  function redrawCounter() {
    counterCtx.clearRect(0, 0, counterCv.width, counterCv.height);
    counterCtx.fillStyle = 'rgba(5, 7, 10, 0.90)';
    counterCtx.strokeStyle = 'rgba(163, 230, 53, 0.75)';
    counterCtx.lineWidth = 5;
    counterCtx.beginPath();
    counterCtx.roundRect(8, 8, counterCv.width - 16, counterCv.height - 16, 18);
    counterCtx.fill();
    counterCtx.stroke();

    counterCtx.font = '700 38px "JetBrains Mono", monospace';
    counterCtx.fillStyle = ACCENT_HEX;
    counterCtx.textAlign = 'center';
    counterCtx.textBaseline = 'middle';
    counterCtx.fillText(
      'CARTONS ' + counterState.carton + '  ·  POLYBAGS ' + counterState.polybag,
      counterCv.width / 2,
      counterCv.height / 2
    );
    counterTex.needsUpdate = true;
  }
  redrawCounter();

  // Photorealistic Flowing Parcels with Translucent Segmentation Masks & Wireframe BBoxes
  function buildParcelItem(cls, labelText, baseZ, variant) {
    const g = new THREE.Group();
    const dims = cls === 'carton' ? [0.54, 0.35, 0.62] : [0.52, 0.24, 0.58];
    const physicalDims = cls === 'carton' ? [0.50, 0.32, 0.58] : [0.46, 0.20, 0.54];
    g.add(buildPhotorealParcel(cls, physicalDims, variant));

    const maskMat = new THREE.MeshBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    g.add(new THREE.Mesh(new RoundedBoxGeometry(dims[0], dims[1], dims[2], 3, 0.02), maskMat));

    const boxMat = new THREE.LineBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...dims)), boxMat);
    g.add(wire);

    const { sprite, mat: labelMat } = makeTextSprite([labelText], { scale: 0.16 });
    sprite.position.set(0, dims[1] / 2 + 0.18, 0);
    g.add(sprite);

    g.position.y = BELT_Y + dims[1] / 2 - 0.01;
    conveyorGroup.add(g);

    return {
      group: g,
      cls,
      baseZ,
      halfLen: dims[2] / 2,
      maskMat,
      boxMat,
      wire,
      labelMat,
      wasPast: false,
    };
  }

  const parcels = [
    buildParcelItem('carton', '#14 carton 0.97 [YOLO26-seg]', 0.0, 0),
    buildParcelItem('polybag', '#11 polybag 0.95 [RF-DETR]', 2.45, 1),
    buildParcelItem('carton', '#19 carton 0.98 [YOLO26-seg]', 4.9, 2),
  ];

  // Photorealistic Rittal-style Industrial Sorter PLC Control Cabinet (Chapter 4 DÉCLENCHER)
  const plcGroup = new THREE.Group();
  plcGroup.position.set(STAGE_X + 0.85, -1.2, 0.35);
  cellGroup.add(plcGroup);

  const cabinetMat = new THREE.MeshPhysicalMaterial({
    color: 0x242c36,
    metalness: 0.55,
    roughness: 0.38,
    bumpMap: powder.bumpMap,
    bumpScale: 0.005,
    clearcoat: 0.35,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x10141a,
    metalness: 0.65,
    roughness: 0.5,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.005,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xc2ccd8,
    metalness: 0.95,
    roughness: 0.18,
  });

  // Heavy industrial floor plinth
  const plcPlinth = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.14, 0.68, 2, 0.015), plinthMat);
  plcPlinth.position.y = 0.07;
  plcGroup.add(plcPlinth);

  // Main powder-coated steel cabinet enclosure + recessed front door panel
  const plcCabinet = new THREE.Mesh(new RoundedBoxGeometry(0.86, 1.44, 0.64, 4, 0.03), cabinetMat);
  plcCabinet.position.y = 0.86;
  plcCabinet.castShadow = true;
  plcCabinet.receiveShadow = true;
  plcGroup.add(plcCabinet);

  const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(0.78, 1.32, 0.03, 3, 0.01), cabinetMat);
  doorPanel.position.set(0, 0.86, 0.32);
  plcGroup.add(doorPanel);

  // Chrome quarter-turn cabinet lock latch
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.16, 0.04, 2, 0.01), chromeMat);
  latch.position.set(0.32, 0.86, 0.35);
  plcGroup.add(latch);

  // Illuminated Industrial HMI Touchscreen showing real-time UDP trigger telemetry
  const hmiCv = document.createElement('canvas');
  hmiCv.width = 256;
  hmiCv.height = 160;
  const hCtx = hmiCv.getContext('2d');
  hCtx.fillStyle = '#071018';
  hCtx.fillRect(0, 0, 256, 160);
  hCtx.strokeStyle = ACCENT_HEX;
  hCtx.lineWidth = 4;
  hCtx.strokeRect(6, 6, 244, 148);
  hCtx.fillStyle = ACCENT_HEX;
  hCtx.font = '700 18px "JetBrains Mono", monospace';
  hCtx.fillText('PLC · ISICOM UDP', 18, 34);
  hCtx.fillStyle = '#34d399';
  hCtx.font = '600 15px "JetBrains Mono", monospace';
  hCtx.fillText('LINK: OK   78 µs', 18, 64);
  hCtx.fillStyle = '#38bdf8';
  hCtx.fillText('TX: 70 B · 100%', 18, 90);
  // Pulse waveform graph
  hCtx.strokeStyle = ACCENT_HEX;
  hCtx.lineWidth = 3;
  hCtx.beginPath();
  hCtx.moveTo(18, 132);
  for (let x = 18; x < 238; x += 14) {
    const spike = (x / 14) % 4 === 0 ? 104 : 132;
    hCtx.lineTo(x, spike);
  }
  hCtx.stroke();
  const hmiTex = new THREE.CanvasTexture(hmiCv);
  hmiTex.colorSpace = THREE.SRGBColorSpace;
  const hmiScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.30),
    new THREE.MeshStandardMaterial({
      map: hmiTex,
      emissiveMap: hmiTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.75,
      roughness: 0.12,
    })
  );
  hmiScreen.position.set(-0.04, 1.15, 0.342);
  plcGroup.add(hmiScreen);

  // Lower cooling ventilation louvers
  for (let i = 0; i < 6; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.02), plinthMat);
    louver.position.set(-0.04, 0.36 + i * 0.055, 0.34);
    plcGroup.add(louver);
  }

  // Industrial Andon Stack Light Tower on cabinet roof
  const towerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.24, 14), chromeMat);
  towerPole.position.set(-0.24, 1.68, 0);
  plcGroup.add(towerPole);

  const plcLedMat = new THREE.MeshStandardMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 1.5,
    transparent: true,
    opacity: 0,
    roughness: 0.15,
  });
  const plcLed = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.12, 20), plcLedMat);
  plcLed.position.set(-0.24, 1.84, 0);
  plcGroup.add(plcLed);

  const plcShadow = buildContactShadow(1.25, 1.05, 0.76);
  plcShadow.position.y = 0.006;
  plcGroup.add(plcShadow);

  const { sprite: plcHud, mat: plcHudMat } = makeTextSprite(
    ['AUTOMATE DU TRIEUR · IsiCom', 'UDP ~70 OCTETS · 78 µs MÉD'],
    { scale: 0.2 }
  );
  plcHud.position.set(0, 2.08, 0);
  plcGroup.add(plcHud);

  const { sprite: winHud, mat: winHudMat } = makeTextSprite(
    ['FENÊTRE 600–1100 ms · 1 DÉCISION / COLIS'],
    { scale: 0.17, color: MIST_HEX }
  );
  winHud.position.set(-0.3, 0.35, 0.65);
  plcGroup.add(winHud);

  const udpCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(CONV_X, BELT_Y + 0.15, TRIGGER_Z),
    new THREE.Vector3(STAGE_X + 0.15, 0.65, 0.6),
    new THREE.Vector3(STAGE_X + 0.85, 0.12, 0.35)
  );
  const udpPulses = [];
  const udpSphereGeo = new THREE.SphereGeometry(0.06, 14, 14);
  for (let i = 0; i < 3; i++) {
    const pMat = new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0,
    });
    const pMesh = new THREE.Mesh(udpSphereGeo, pMat);
    cellGroup.add(pMesh);
    udpPulses.push({ mesh: pMesh, mat: pMat, off: i / 3 });
  }

  /* ==========================================================
     CHAPTER 2: COMPRESSER — 3D Neural Network Pruning & Intel
     OpenVINO INT8 CPU Module (anchored at x = -1.8, y = 0.1, z = 0)
     ========================================================== */
  const ch2Group = new THREE.Group();
  ch2Group.position.set(STAGE_X, 0.1, 0);
  ch2Group.visible = false;
  scene.add(ch2Group);

  const nnGroup = new THREE.Group();
  ch2Group.add(nnGroup);

  const NN_LAYERS = [
    { x: -2.1, count: 5, r: 0.85 },
    { x: -0.85, count: 8, r: 1.35 },
    { x: 0.4, count: 8, r: 1.35 },
    { x: 1.75, count: 4, r: 0.75 },
  ];
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 0.75,
    metalness: 0.35,
    roughness: 0.15,
    clearcoat: 1.0,
  });
  const nodeGeo = new THREE.SphereGeometry(0.065, 18, 18);
  const nodePositions = [];

  NN_LAYERS.forEach((l) => {
    for (let j = 0; j < l.count; j++) {
      const theta = (j / l.count) * Math.PI * 2;
      const y = Math.sin(theta) * l.r;
      const z = Math.cos(theta) * (l.r * 0.72);
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.set(l.x, y, z);
      nnGroup.add(m);
      nodePositions.push(new THREE.Vector3(l.x, y, z));
    }
  });

  const synapsePos = [];
  let layerOffset = 0;
  for (let l = 0; l < NN_LAYERS.length - 1; l++) {
    const curCount = NN_LAYERS[l].count;
    const nextCount = NN_LAYERS[l + 1].count;
    const nextOffset = layerOffset + curCount;
    for (let c = 0; c < curCount; c++) {
      for (let n = 0; n < nextCount; n++) {
        if ((c + n) % 2 === 0 || (c * n) % 3 === 0) {
          const p1 = nodePositions[layerOffset + c];
          const p2 = nodePositions[nextOffset + n];
          synapsePos.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
        }
      }
    }
    layerOffset += curCount;
  }
  const synapseGeo = new THREE.BufferGeometry();
  synapseGeo.setAttribute('position', new THREE.Float32BufferAttribute(synapsePos, 3));
  const synapseMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  nnGroup.add(new THREE.LineSegments(synapseGeo, synapseMat));

  // Photorealistic Intel OpenVINO INT8 Industrial CPU Compute Module
  const cpuGroup = buildPhotorealComputeModule({
    title: 'OPENVINO INT8 ENGINE',
    subtitle: 'NNCF QUANTIZED · VNNI',
    spec: '11 Mo → 2.8 Mo · 21–23 IM/S',
  });
  cpuGroup.position.set(0, -0.2, 0);
  cpuGroup.scale.setScalar(0.001);
  ch2Group.add(cpuGroup);

  cpuGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.46, 0.11, 1.86)),
      new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.6 })
    )
  );

  const { sprite: fp32Badge, mat: fp32Mat } = makeTextSprite(
    ['FP32 BASELINE · ONNX', '11.0 Mo · CPU SITE'],
    { scale: 0.2, color: MIST_HEX }
  );
  fp32Badge.position.set(-1.25, 0.9, 0);
  nnGroup.add(fp32Badge);

  const { sprite: int8Badge, mat: int8Mat } = makeTextSprite(
    ['INT8 NNCF · OPENVINO IR', '2.8 Mo (÷4) · 21–23 IM/S', '~3× PLUS RAPIDE SUR VNNI'],
    { scale: 0.22, color: ACCENT_HEX }
  );
  int8Badge.position.set(1.25, 0.85, 0);
  cpuGroup.add(int8Badge);

  /* ==========================================================
     CAMERA RIG — Exact keyframes preserved
     ========================================================== */
  const CAMERA_KEYS = [
    { at: 0.00, pos: new THREE.Vector3(0, 0.8, 7.8), look: new THREE.Vector3(0, 0.15, 0) },
    { at: 0.25, pos: new THREE.Vector3(0, 1.9, 7.2), look: new THREE.Vector3(0, -0.35, 0) },
    { at: 0.46, pos: new THREE.Vector3(0, 0.9, 6.8), look: new THREE.Vector3(0, -0.05, 0) },
    { at: 0.66, pos: new THREE.Vector3(0, 2.0, 6.8), look: new THREE.Vector3(0, -0.30, 0.35) },
    { at: 0.92, pos: new THREE.Vector3(0, 1.75, 7.4), look: new THREE.Vector3(0, -0.25, 0.2) },
    { at: 1.00, pos: new THREE.Vector3(0, 1.85, 7.6), look: new THREE.Vector3(0, -0.25, 0.2) },
  ];
  const _camLook = new THREE.Vector3();
  const mqSm = window.matchMedia('(min-width:640px)');
  const mqMd = window.matchMedia('(min-width:768px)');

  function setCamera(p) {
    let i = 0;
    while (i < CAMERA_KEYS.length - 2 && p > CAMERA_KEYS[i + 1].at) i++;
    const kA = CAMERA_KEYS[i];
    const kB = CAMERA_KEYS[i + 1];
    const t = smoothstep(kA.at, kB.at, p);
    camera.position.lerpVectors(kA.pos, kB.pos, t);
    _camLook.lerpVectors(kA.look, kB.look, t);

    const camX = mqMd.matches ? 0.6 : STAGE_X;
    camera.position.x = camX;
    _camLook.x = camX;
    camera.lookAt(_camLook);
  }

  /* ==========================================================
     CARD REVEAL ENGINE
     ========================================================== */
  const cardEls = Array.from(document.querySelectorAll('.story-card'));
  const cards = cardEls.map((el, idx) => {
    el.style.transition = 'none';
    const win = CARD_WINDOWS[idx] || CARD_WINDOWS[CARD_WINDOWS.length - 1];
    return {
      el,
      w0: win[0],
      w1: win[1],
      noLeadIn: win[0] === 0,
      noTrailOut: win[1] === 1,
      base: '',
      lastK: -1,
      live: false,
    };
  });

  function computeCardBases() {
    const wide = mqMd.matches || mqSm.matches;
    for (const c of cards) {
      const cl = c.el.classList;
      let t = '';
      if (
        cl.contains('-translate-x-1/2') ||
        (wide && (cl.contains('sm:-translate-x-1/2') || cl.contains('md:-translate-x-1/2')))
      ) {
        t += 'translateX(-50%) ';
      }
      if (
        cl.contains('-translate-y-1/2') ||
        (wide && (cl.contains('sm:-translate-y-1/2') || cl.contains('md:-translate-y-1/2')))
      ) {
        t += 'translateY(-50%) ';
      }
      c.base = t;
    }
  }
  computeCardBases();

  function updateCards(p) {
    for (const c of cards) {
      const lead = c.noLeadIn ? 1 : smoothstep(c.w0, c.w0 + CARD_FADE, p);
      const trail = c.noTrailOut ? 1 : 1 - smoothstep(c.w1 - CARD_FADE, c.w1, p);
      const k = lead * trail;
      if (k === 0 && c.lastK === 0) continue;
      c.lastK = k;
      c.el.style.opacity = k;
      c.el.style.transform = c.base + 'translateY(' + (1 - k) * CARD_RISE + 'px)';
      const live = k > 0.5;
      if (live !== c.live) {
        c.el.classList.toggle('is-live', live);
        c.live = live;
      }
    }
  }

  /* ==========================================================
     SCROLL MEASUREMENT & PROGRESS EASING
     ========================================================== */
  const story = document.getElementById('story');
  let storyTop = 0;
  let storyRange = 1;
  function measureStory() {
    if (!story) return;
    storyTop = story.offsetTop;
    storyRange = Math.max(1, story.offsetHeight - window.innerHeight);
  }
  measureStory();

  let pTarget = 0;
  let pCur = 0;
  function readScroll() {
    if (!story) return;
    pTarget = clamp((window.scrollY - storyTop) / storyRange, 0, 1);
  }
  readScroll();
  pCur = pTarget;

  /* ==========================================================
     UPDATE LOOP (Symmetric, 100% Reversible Scrub)
     ========================================================== */
  let flashTime = -10;
  const _pt = new THREE.Vector3();

  function update(dt) {
    readScroll();
    pCur += (pTarget - pCur) * (1 - Math.pow(0.001, dt));
    if (Math.abs(pTarget - pCur) < 0.0004) pCur = pTarget;
    const p = pCur;
    const t = performance.now() * 0.001;

    setCamera(p);
    updateCards(p);

    dustPoints.rotation.y = t * 0.016;
    dustPoints.rotation.x = t * 0.008;

    // --- CHAPTER 0: HERO (Zenithal Optics & CMOS Sensor) ---
    const ch0Alpha = 1 - smoothstep(0.12, 0.16, p);
    ch0Group.visible = ch0Alpha > 0.001;
    if (ch0Group.visible) {
      ch0Group.position.y = 0.2 - (1 - ch0Alpha) * 0.3;
      lensAssembly.rotation.y = 0.36 + p * 0.45 + Math.sin(t * 0.5) * 0.04;
      lensRig.irisGroup.rotation.z = Math.sin(t * 0.85) * 0.12;
      lensRig.setOpacity(ch0Alpha);
      rayMat.opacity = 0.30 * ch0Alpha;
      reticleMat.opacity = 0.42 * ch0Alpha;
      ch0HudMat.opacity = 0.9 * ch0Alpha;
    }

    // --- CHAPTER 2: COMPRESSER (Neural Network + OpenVINO INT8 CPU) ---
    const ch2Alpha = smoothstep(0.36, 0.40, p) * (1 - smoothstep(0.52, 0.56, p));
    ch2Group.visible = ch2Alpha > 0.001;
    if (ch2Group.visible) {
      ch2Group.position.y = 0.05 - (1 - ch2Alpha) * 0.3;
      const pruneT = smoothstep(0.38, 0.50, p);

      nnGroup.scale.setScalar(0.62 - pruneT * 0.12);
      nnGroup.position.set(0, 0.65, 0);
      synapseMat.opacity = (0.55 - pruneT * 0.25) * ch2Alpha;

      cpuGroup.scale.setScalar(0.95);
      cpuGroup.position.set(0, -0.62, 0.2);
      cpuGroup.rotation.x = 0.58;
      cpuGroup.rotation.y = Math.sin(t * 0.4) * 0.18;

      fp32Mat.opacity = ch2Alpha;
      int8Mat.opacity = ch2Alpha;
    }

    // --- SORTING LINE CELL (Ch 1 [0.16..0.36] and Ch 3–4 [0.56..1.00]) ---
    const cellWin1 = smoothstep(0.16, 0.20, p) * (1 - smoothstep(0.32, 0.36, p));
    const cellWin2 = smoothstep(0.56, 0.60, p);
    const cellAlpha = Math.max(cellWin1, cellWin2);
    cellGroup.visible = cellAlpha > 0.001;

    if (cellGroup.visible) {
      const beltSpeed = 0.95;
      conv.scrollBelt(dt, beltSpeed);

      const kLine = smoothstep(0.56, 0.62, p);
      const kPlc = smoothstep(0.78, 0.84, p);

      parcels.forEach((pItem) => {
        const curZ = ((pItem.baseZ + t * beltSpeed) % BELT_LEN) - BELT_LEN / 2;
        pItem.group.position.z = curZ;

        const distCam = Math.abs(curZ - -0.35);
        const lock = smoothstep(2.4, 0.4, distCam) * 0.7 + 0.3;
        pItem.maskMat.opacity = 0.20 * lock * cellAlpha;
        pItem.boxMat.opacity = 0.95 * lock * cellAlpha;
        pItem.labelMat.opacity = lock * cellAlpha;

        const past = curZ + pItem.halfLen >= TRIGGER_Z;
        if (past && !pItem.wasPast && curZ < TRIGGER_Z + 0.8) {
          if (kLine > 0.3) {
            counterState[pItem.cls] += 1;
            redrawCounter();
            flashTime = t;
          }
        }
        pItem.wasPast = past;
      });

      zenithMat.opacity = cellAlpha;

      // Chapter 3: Trigger line at 0.71 & live counter
      triggerLineMat.opacity = kLine * (0.75 + 0.25 * Math.sin(t * 4.0)) * cellAlpha;
      lineHudMat.opacity = kLine * cellAlpha;
      counterMat.opacity = kLine * (1 - kPlc * 0.4) * cellAlpha;
      const sinceFlash = t - flashTime;
      flashPadMat.opacity = kLine * Math.max(0, 1 - sinceFlash * 2.5) * 0.85 * cellAlpha;

      // Chapter 4: PLC Cabinet & UDP Pulses
      plcGroup.visible = kPlc > 0.01;
      if (plcGroup.visible) {
        plcLedMat.opacity = kPlc * (0.65 + 0.35 * Math.sin(t * 5.0));
        plcHudMat.opacity = kPlc;
        winHudMat.opacity = kPlc;
        for (const pu of udpPulses) {
          const u = (t * 0.55 + pu.off) % 1;
          udpCurve.getPoint(u, _pt);
          pu.mesh.position.copy(_pt);
          pu.mat.opacity = kPlc * Math.sin(Math.PI * u) * 0.95;
        }
      } else {
        for (const pu of udpPulses) pu.mat.opacity = 0;
      }
    }
  }

  /* ==========================================================
     LOOP & LIFECYCLE
     ========================================================== */
  const clock = new THREE.Clock();
  let isTabVisible = true;

  function loop() {
    requestAnimationFrame(loop);
    if (!isTabVisible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt);
    renderer.render(scene, camera);
  }

  function onResize() {
    width = container.clientWidth || window.innerWidth || 1;
    height = container.clientHeight || window.innerHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    measureStory();
    readScroll();
    computeCardBases();
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(onResize).observe(container);
  } else {
    window.addEventListener('resize', onResize, { passive: true });
  }

  const stickyHost = document.querySelector('.story-sticky') || container;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isTabVisible = entries[0].isIntersecting;
        if (isTabVisible) clock.getDelta();
      },
      { threshold: 0.0 }
    ).observe(stickyHost);
  }

  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) clock.getDelta();
  });

  loop();
}

try {
  init();
} catch (err) {
  document.body.classList.add('story-static');
  if (window.console && console.warn) console.warn('[isidet-scene] fallback:', err);
}
