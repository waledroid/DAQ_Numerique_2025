/* ============================================================
   EDGE VISION — Home scroll-story 3D scene (story-scene.js)
   Photorealistic studio-lit WebGL stage scrubbed by page scroll
   across four industrial Edge-AI chapters (exact positions preserved):
     0. VOIR        — Multi-Element C-Mount Precision Optics & CMOS Sensor
     1. DÉTECTER    — Logistics Vision Cell (Scrolling Conveyor, Parcels & AGV)
     2. COMPRESSER  — Neural Network Distillation & NVIDIA Jetson Orin SoC
     3. DÉPLOYER    — Sculpted 6-Axis Industrial Robot Arm & Stereo Head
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
  getHazardStripeTexture,
  makeTextSprite,
  addBoltRing,
  buildContactShadow,
  buildPhotorealLensAssembly,
  buildIndustrialCamera,
  buildPhotorealParcel,
  buildPhotorealAGV,
  buildPhotorealComputeModule,
  buildIndustrialFloor,
  buildPhotorealConveyor,
} from './pbr-studio.js';

const { ACCENT, ACCENT_HEX, EMERALD, CYAN, FOG_COLOR } = TOKENS;

// Card reveal windows across scroll progress [0, 1]
const CARD_WINDOWS = [
  [0.00, 0.22],
  [0.26, 0.48],
  [0.52, 0.74],
  [0.78, 1.00],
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

  // Scene + Atmospheric Depth Fog + Custom Photographic Softbox Studio HDRI
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG_COLOR, 0.032);
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 1.8, 11);
  camera.lookAt(0, 0, 0);
  scene.add(camera);

  // Studio 3-point + rim lighting with soft shadow map centered on x = -1.8
  addStudioLighting(scene, -1.8);

  const softGlowTexture = getSoftGlowTexture();

  /* ==========================================================
     BACKGROUND AMBIENCE — Soft Optical Bokeh Motes
     ========================================================== */
  const DUST_COUNT = 680;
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
     CHAPTER 0: VOIR — Photorealistic C-Mount Machine Vision Lens
     Anchored at exact same position (-1.8, 0.2, 0).
     ========================================================== */
  const ch0Group = new THREE.Group();
  ch0Group.position.set(-1.8, 0.2, 0);
  scene.add(ch0Group);

  const lensRig = buildPhotorealLensAssembly({
    ringLabel: 'ATANDA VISION OPTICS · 16mm F/1.4 C-MOUNT · MULTI-COATED · ',
  });
  const lensAssembly = lensRig.assembly;
  lensAssembly.rotation.set(0.14, 0.42, -0.02);
  ch0Group.add(lensAssembly);

  // Subtle converging optical light rays entering the front element
  const RAY_COUNT = 16;
  const rayGeo = new THREE.BufferGeometry();
  const rayPos = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const th = (i / RAY_COUNT) * Math.PI * 2;
    const rWide = 2.35;
    rayPos.push(Math.cos(th) * rWide, Math.sin(th) * rWide, 3.15);
    rayPos.push(Math.cos(th) * 0.92, Math.sin(th) * 0.92, 0.92);
    rayPos.push(Math.cos(th) * 0.92, Math.sin(th) * 0.92, 0.92);
    rayPos.push(0, 0, -0.15);
  }
  rayGeo.setAttribute('position', new THREE.Float32BufferAttribute(rayPos, 3));
  const rayMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  lensAssembly.add(new THREE.LineSegments(rayGeo, rayMat));

  // Floating Optics HUD Reticle
  const hudGroup = new THREE.Group();
  hudGroup.position.set(0, 0, 1.12);
  lensAssembly.add(hudGroup);

  const reticleMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  hudGroup.add(new THREE.Mesh(new THREE.RingGeometry(1.42, 1.438, 72), reticleMat));

  const { sprite: ch0HudSprite, mat: ch0HudMat } = makeTextSprite(
    ['FOV 62.4° · f=16mm · F/1.4', 'EXPOSURE 1/250s · ISO 100'],
    { scale: 0.24 }
  );
  ch0HudSprite.position.set(1.4, -0.92, 0);
  ch0HudMat.opacity = 0.88;
  hudGroup.add(ch0HudSprite);

  /* ==========================================================
     CHAPTER 1: DÉTECTER — Photorealistic Industrial Conveyor & AGV
     Exact same layout & positions (conveyor x = -2.5, AGV x = -1.1).
     ========================================================== */
  const ch1Group = new THREE.Group();
  ch1Group.visible = false;
  scene.add(ch1Group);

  // 1. Epoxy Concrete Warehouse Floor (receives real soft shadows)
  ch1Group.add(buildIndustrialFloor(13, -1.8, -1.2, 0));

  const floorGrid = new THREE.GridHelper(10, 16, 0x222c38, 0x121821);
  floorGrid.position.set(-1.8, -1.192, 0);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.28;
  ch1Group.add(floorGrid);

  // Painted industrial AGV guide lane line
  const agvTrackGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1.1, -1.186, -4.5),
    new THREE.Vector3(-1.1, -1.186, 3.5),
  ]);
  const agvTrack = new THREE.Line(
    agvTrackGeo,
    new THREE.LineDashedMaterial({
      color: ACCENT,
      dashSize: 0.32,
      gapSize: 0.20,
      transparent: true,
      opacity: 0.65,
    })
  );
  agvTrack.computeLineDistances();
  ch1Group.add(agvTrack);

  // 2. Photorealistic Industrial Sorting Conveyor (x = -2.5)
  const CONVEYOR_X = -2.5;
  const BELT_Y = -0.45;
  const BELT_LEN = 7.5;
  const BELT_W = 0.90;

  const conv = buildPhotorealConveyor({
    beltY: BELT_Y,
    floorY: -1.2,
    beltLen: BELT_LEN,
    beltW: BELT_W,
    railColor: 0x242c38,
  });
  const conveyorGroup = conv.group;
  conveyorGroup.position.set(CONVEYOR_X, 0, 0);
  ch1Group.add(conveyorGroup);

  // 3. Extruded Aluminum Overhead Vision Inspection Gantry Arch
  const anodized = getAnodizedMetalMaps();
  const brushed = getBrushedMetalMaps();
  const gantryArch = new THREE.Group();
  gantryArch.position.set(0, BELT_Y, -0.2);
  conveyorGroup.add(gantryArch);

  const extrudeMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c3440,
    metalness: 0.85,
    roughness: 0.3,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });
  const cornerMat = new THREE.MeshStandardMaterial({
    color: 0x151920,
    metalness: 0.78,
    roughness: 0.42,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.005,
  });
  for (const gx of [-BELT_W / 2 - 0.13, BELT_W / 2 + 0.13]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.08, 1.44, 0.08, 2, 0.01), extrudeMat);
    post.position.set(gx, 0.72, 0);
    post.castShadow = true;
    gantryArch.add(post);

    // Gusset corner bracket
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.09), cornerMat);
    gusset.position.set(gx * 0.88, 1.36, 0);
    gantryArch.add(gusset);
  }
  const gantryTop = new THREE.Mesh(
    new RoundedBoxGeometry(BELT_W + 0.38, 0.085, 0.12, 2, 0.01),
    extrudeMat
  );
  gantryTop.position.set(0, 1.44, 0);
  gantryTop.castShadow = true;
  gantryArch.add(gantryTop);

  // Industrial Machine-Vision Ring Light & GigE Camera pointing straight down
  const overheadCam = buildIndustrialCamera('');
  overheadCam.unit.scale.setScalar(0.58);
  overheadCam.unit.rotation.x = Math.PI / 2;
  overheadCam.unit.position.set(0, 1.24, 0);
  gantryArch.add(overheadCam.unit);

  const ringLightBar = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.016, 12, 32),
    new THREE.MeshStandardMaterial({
      color: 0xf0fdf4,
      emissive: 0xd9f99d,
      emissiveIntensity: 1.6,
    })
  );
  ringLightBar.rotation.x = Math.PI / 2;
  ringLightBar.position.set(0, 1.06, 0);
  gantryArch.add(ringLightBar);

  // Laser Inspection Scan Line across belt
  const laserBeamMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const laserLine = new THREE.Mesh(new THREE.PlaneGeometry(BELT_W, 0.035), laserBeamMat);
  laserLine.rotation.x = -Math.PI / 2;
  laserLine.position.set(0, 0.038, 0);
  gantryArch.add(laserLine);

  const gantryLight = new THREE.PointLight(0xeefdf3, 3.0, 5.5, 1.5);
  gantryLight.position.set(0, 1.05, 0);
  gantryArch.add(gantryLight);

  // 4. Photorealistic Parcels on the Conveyor (kraft cartons + crinkled glossy polybag)
  const parcelCarton = buildPhotorealParcel('carton', [0.55, 0.36, 0.65], 0);
  const parcelPolybag = buildPhotorealParcel('polybag', [0.48, 0.22, 0.58], 1);
  const parcelMini = buildPhotorealParcel('carton', [0.42, 0.30, 0.44], 2);

  const parcels = [
    { mesh: parcelCarton, baseZ: 0.0, label: 'carton 0.98 [YOLO11]', dims: [0.60, 0.42, 0.70] },
    { mesh: parcelPolybag, baseZ: 2.5, label: 'polybag 0.94 [RF-DETR]', dims: [0.52, 0.28, 0.62] },
    { mesh: parcelMini, baseZ: 5.0, label: 'colis 0.96 [60 FPS]', dims: [0.46, 0.36, 0.48] },
  ];

  parcels.forEach((p) => {
    p.mesh.position.y = BELT_Y + p.dims[1] / 2 - 0.01;
    conveyorGroup.add(p.mesh);

    const boxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(...p.dims));
    const boxMat = new THREE.LineBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    p.box = new THREE.LineSegments(boxGeo, boxMat);
    p.boxMat = boxMat;
    p.mesh.add(p.box);

    const { sprite: lbl, mat: lblMat } = makeTextSprite([p.label], { scale: 0.16 });
    lbl.position.set(0, p.dims[1] / 2 + 0.16, 0);
    p.label = lbl;
    p.labelMat = lblMat;
    p.mesh.add(lbl);
  });

  // 5. Photorealistic Industrial AGV on Floor Plane (x = -1.1, y = -1.2)
  const agv = buildPhotorealAGV({ length: 1.95, width: 1.05, height: 0.44 });
  const agvGroup = agv.agvGroup;
  agvGroup.position.set(-1.1, -1.2, 0);
  ch1Group.add(agvGroup);

  const agvBoxMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const agvBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(
      new THREE.BoxGeometry(agv.AGV_W + 0.15, agv.AGV_H + 0.75, agv.AGV_L + 0.15)
    ),
    agvBoxMat
  );
  agvBox.position.y = (agv.AGV_H + 0.75) / 2;
  agvGroup.add(agvBox);

  const { sprite: agvLabel, mat: agvLabelMat } = makeTextSprite(['AGV FLEET 0.95 [60 FPS]'], {
    scale: 0.16,
  });
  agvLabel.position.set(0, agv.AGV_H + 0.86, 0);
  agvGroup.add(agvLabel);

  /* ==========================================================
     CHAPTER 2: COMPRESSER — Photorealistic Neural Network &
     NVIDIA Jetson Orin SoC Compute Module (anchored at -1.8, 0.1, 0)
     ========================================================== */
  const ch2Group = new THREE.Group();
  ch2Group.position.set(-1.8, 0.1, 0);
  ch2Group.visible = false;
  scene.add(ch2Group);

  // 1. Glassy/Metallic Volumetric 3D Neural Network Graph
  const nnGroup = new THREE.Group();
  ch2Group.add(nnGroup);

  const NN_LAYERS = [
    { x: -2.2, count: 5, r: 0.9 },
    { x: -0.9, count: 8, r: 1.4 },
    { x: 0.4, count: 8, r: 1.4 },
    { x: 1.8, count: 4, r: 0.8 },
  ];

  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 0.75,
    metalness: 0.35,
    roughness: 0.15,
    clearcoat: 1.0,
  });
  const nodeGeo = new THREE.SphereGeometry(0.068, 20, 20);
  const nodePositions = [];

  NN_LAYERS.forEach((l, li) => {
    for (let j = 0; j < l.count; j++) {
      const theta = (j / l.count) * Math.PI * 2;
      const y = Math.sin(theta) * l.r + Math.sin(li * 3.1 + j) * 0.12;
      const z = Math.cos(theta) * (l.r * 0.75);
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

  // 2. Photorealistic NVIDIA Jetson Orin SoC Compute Module
  const jetsonGroup = buildPhotorealComputeModule({
    title: 'NVIDIA JETSON ORIN',
    subtitle: 'INT8 TENSORRT ENGINE',
    spec: 'QUANTIZED QDQ · 60 FPS',
  });
  jetsonGroup.position.set(0, -0.2, 0);
  jetsonGroup.scale.setScalar(0.001);
  ch2Group.add(jetsonGroup);

  const traceMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  });
  jetsonGroup.add(
    new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.46, 0.11, 1.86)), traceMat)
  );

  // Floating Benchmark Badges
  const { sprite: fp32Badge, mat: fp32Mat } = makeTextSprite(
    ['FP32 BASELINE', '48.2 MB · 28.4 ms'],
    { scale: 0.2, color: '#f2f4f7' }
  );
  fp32Badge.position.set(-1.4, 0.9, 0);
  nnGroup.add(fp32Badge);

  const { sprite: int8Badge, mat: int8Mat } = makeTextSprite(
    ['INT8 QUANTIZED', '7.1 MB · 6.2 ms', '−40% LATENCY · 4.2× FPS'],
    { scale: 0.22, color: ACCENT_HEX }
  );
  int8Badge.position.set(1.4, 0.85, 0);
  jetsonGroup.add(int8Badge);

  /* ==========================================================
     CHAPTER 3: DÉPLOYER — Sculpted Photorealistic 6-Axis Robot Arm
     Exact same anchor (-1.8, -1.2, -0.4), scale 0.56, and cursor IK!
     ========================================================== */
  const ARM_BASE_X = -1.8;
  const ARM_BASE_Z = -0.4;
  const ARM_BASE_Y = -1.2;

  const ch3Group = new THREE.Group();
  ch3Group.visible = false;
  scene.add(ch3Group);

  // Epoxy-coated Workcell Concrete Floor with Painted Hazard Safety Perimeter
  ch3Group.add(buildIndustrialFloor(14, ARM_BASE_X, ARM_BASE_Y, ARM_BASE_Z));

  const cellGrid = new THREE.GridHelper(12, 24, ACCENT, 0x18202a);
  cellGrid.position.set(ARM_BASE_X, ARM_BASE_Y + 0.008, ARM_BASE_Z);
  cellGrid.material.transparent = true;
  cellGrid.material.opacity = 0.24;
  ch3Group.add(cellGrid);

  // Painted diagonal hazard safety tape perimeter on floor (crisp non-stretched chevrons)
  const safetyTex = getHazardStripeTexture().clone();
  safetyTex.needsUpdate = true;
  safetyTex.repeat.set(14, 1);
  const safetyTapeMat = new THREE.MeshStandardMaterial({
    map: safetyTex,
    roughness: 0.52,
    metalness: 0.08,
  });
  const sHalf = 3.1;
  const sW = 0.12;
  for (const [px, pz, rotZ] of [
    [0, -sHalf, 0],
    [0, sHalf, 0],
    [-sHalf, 0, Math.PI / 2],
    [sHalf, 0, Math.PI / 2],
  ]) {
    const tape = new THREE.Mesh(new THREE.PlaneGeometry(sHalf * 2 + sW, sW), safetyTapeMat);
    tape.rotation.x = -Math.PI / 2;
    tape.rotation.z = rotZ;
    tape.position.set(ARM_BASE_X + px, ARM_BASE_Y + 0.012, ARM_BASE_Z + pz);
    ch3Group.add(tape);
  }

  // Contact shadow under robot base pedestal
  const armBaseShadow = buildContactShadow(2.4, 2.4, 0.82);
  armBaseShadow.position.set(ARM_BASE_X, ARM_BASE_Y + 0.01, ARM_BASE_Z);
  ch3Group.add(armBaseShadow);

  // Robotic Arm Hierarchy
  const armGroup = new THREE.Group();
  armGroup.position.set(ARM_BASE_X, ARM_BASE_Y, ARM_BASE_Z);
  armGroup.scale.setScalar(0.56);
  ch3Group.add(armGroup);

  const powder = getPowderCoatMaps();
  const armYellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.28,
    roughness: 0.34,
    bumpMap: powder.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
  });
  const armCastDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x161a21,
    metalness: 0.78,
    roughness: 0.38,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.008,
    clearcoat: 0.25,
  });
  const machinedSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x9aa6b5,
    metalness: 0.94,
    roughness: 0.22,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.72,
    metalness: 0.15,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.02,
  });
  const armGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x06141a,
    metalness: 0.25,
    roughness: 0.03,
    envMapIntensity: 2.2,
    clearcoat: 1.0,
    iridescence: 1.0,
    iridescenceThicknessRange: [210, 490],
    transparent: true,
    opacity: 0.58,
  });
  const armIrisMat = new THREE.MeshStandardMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 0,
    roughness: 0.2,
  });

  // Base Anchoring Pedestal + Bolt Ring (12 stainless anchor bolts)
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.50, 0.20, 48), armCastDarkMat);
  basePlate.position.y = 0.10;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  armGroup.add(basePlate);
  addBoltRing(armGroup, 1.24, 12, 0.21, 'y', 0.048, machinedSteelMat);

  const slewingRing = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.12, 48), machinedSteelMat);
  slewingRing.position.y = 0.24;
  armGroup.add(slewingRing);

  // J1 Turret (cast waist housing + rear cable junction box)
  const j1Turret = new THREE.Group();
  j1Turret.position.y = 0.28;
  armGroup.add(j1Turret);

  const turretMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.48, 40), armYellowMat);
  turretMesh.position.y = 0.24;
  turretMesh.castShadow = true;
  j1Turret.add(turretMesh);

  const j1Junction = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.42, 0.46, 3, 0.04), armCastDarkMat);
  j1Junction.position.set(0, 0.28, -0.82);
  j1Junction.castShadow = true;
  j1Turret.add(j1Junction);

  // J2 Shoulder Cast Housing + Harmonic Drive Servo Motors
  const j2Shoulder = new THREE.Group();
  j2Shoulder.position.y = 0.62;
  j1Turret.add(j2Shoulder);

  const shoulderBody = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.82, 0.72, 4, 0.09), armYellowMat);
  shoulderBody.castShadow = true;
  j2Shoulder.add(shoulderBody);

  // Side harmonic drive drum + bolt ring + servo motor housing
  for (const sx of [-0.52, 0.52]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 36), armCastDarkMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(sx, 0, 0);
    drum.castShadow = true;
    j2Shoulder.add(drum);
    addBoltRing(j2Shoulder, 0.32, 8, sx + (sx > 0 ? 0.08 : -0.08), 'x', 0.025, machinedSteelMat);
  }
  const j2Motor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 24), armCastDarkMat);
  j2Motor.rotation.z = Math.PI / 2;
  j2Motor.position.set(-0.74, 0, 0);
  j2Shoulder.add(j2Motor);

  // Sculpted Upper Arm (Tapered cast-aluminum box girder + reinforcement flange + cable conduit)
  const UPPER_LEN = 1.92;
  const upperArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, UPPER_LEN, 0.38, 4, 0.07),
    armYellowMat
  );
  upperArm.position.set(0.08, UPPER_LEN / 2, 0);
  upperArm.castShadow = true;
  j2Shoulder.add(upperArm);

  // Recessed side pocket panel on upper arm (signature FANUC look)
  for (const px of [-0.17, 0.33]) {
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.04, UPPER_LEN * 0.68, 0.22, 2, 0.02), armCastDarkMat);
    pocket.position.set(px, UPPER_LEN * 0.5, 0);
    j2Shoulder.add(pocket);
  }

  // Flexible corrugated dress-pack cable conduit running along the back of upper arm
  const upperCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.05, -0.35),
    new THREE.Vector3(-0.26, 0.65, -0.44),
    new THREE.Vector3(-0.22, 1.35, -0.38),
    new THREE.Vector3(-0.12, 1.90, -0.26),
  ]);
  const upperCable = new THREE.Mesh(new THREE.TubeGeometry(upperCableCurve, 24, 0.068, 12, false), conduitMat);
  upperCable.castShadow = true;
  j2Shoulder.add(upperCable);

  // J3 Elbow Cast Housing + Rear Counterweight Servo Drive
  const j3Elbow = new THREE.Group();
  j3Elbow.position.y = UPPER_LEN;
  j2Shoulder.add(j3Elbow);

  const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.64, 32), armCastDarkMat);
  elbowDrum.rotation.z = Math.PI / 2;
  elbowDrum.castShadow = true;
  j3Elbow.add(elbowDrum);
  addBoltRing(j3Elbow, 0.25, 8, 0.33, 'x', 0.022, machinedSteelMat);
  addBoltRing(j3Elbow, 0.25, 8, -0.33, 'x', 0.022, machinedSteelMat);

  const elbowHousing = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.56, 0.66, 4, 0.08), armYellowMat);
  elbowHousing.position.set(0, 0.08, -0.18);
  elbowHousing.castShadow = true;
  j3Elbow.add(elbowHousing);

  const elbowMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.36, 20), armCastDarkMat);
  elbowMotor.rotation.x = Math.PI / 2;
  elbowMotor.position.set(0, 0.12, -0.58);
  j3Elbow.add(elbowMotor);

  // Sculpted Cylindrical-Tapered Forearm
  const FORE_LEN = 1.6;
  const foreArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.26, FORE_LEN, 28),
    armYellowMat
  );
  foreArm.position.y = FORE_LEN / 2;
  foreArm.castShadow = true;
  j3Elbow.add(foreArm);

  // Forearm cable clamp collar & conduit loop
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.028, 10, 28), armCastDarkMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = FORE_LEN * 0.45;
  j3Elbow.add(collar);

  const foreCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.16, 0.05, -0.32),
    new THREE.Vector3(-0.28, 0.72, -0.30),
    new THREE.Vector3(-0.18, 1.48, -0.18),
  ]);
  const foreCable = new THREE.Mesh(new THREE.TubeGeometry(foreCableCurve, 20, 0.048, 10, false), conduitMat);
  j3Elbow.add(foreCable);

  // J4 / J5 / J6 Precision Wrist & ISO Tool Flange
  const wrist = new THREE.Group();
  wrist.position.y = FORE_LEN;
  j3Elbow.add(wrist);

  const wristYoke = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.26, 28), armCastDarkMat);
  wristYoke.castShadow = true;
  wrist.add(wristYoke);
  const isoFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 28), machinedSteelMat);
  isoFlange.position.y = 0.16;
  wrist.add(isoFlange);
  addBoltRing(wrist, 0.15, 6, 0.195, 'y', 0.018, armCastDarkMat);

  // End-Effector: Precision CNC Machined Stereo Machine-Vision Camera Head
  const stereoHead = new THREE.Group();
  stereoHead.position.y = 0.22;
  wrist.add(stereoHead);

  const headHousing = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.28, 0.40, 4, 0.045),
    armCastDarkMat
  );
  headHousing.position.y = 0.16;
  headHousing.castShadow = true;
  stereoHead.add(headHousing);

  // Machined aluminum cooling rib accent & volt telemetry strip on head
  const headStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.025, 0.415),
    new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 0.75,
    })
  );
  headStrip.position.y = 0.16;
  stereoHead.add(headStrip);

  function makeStereoEye(x) {
    const eyeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.26, 32), armCastDarkMat);
    eyeBarrel.position.set(x, 0.36, 0);
    eyeBarrel.castShadow = true;
    stereoHead.add(eyeBarrel);

    const silverRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 10, 32), machinedSteelMat);
    silverRing.rotation.x = Math.PI / 2;
    silverRing.position.set(x, 0.47, 0);
    stereoHead.add(silverRing);

    const glassLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 24, 16, 0, Math.PI * 2, 0, 0.55),
      armGlassMat
    );
    glassLens.position.set(x, 0.39, 0);
    stereoHead.add(glassLens);

    const eyeIris = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 10, 24), armIrisMat);
    eyeIris.rotation.x = Math.PI / 2;
    eyeIris.position.set(x, 0.45, 0);
    stereoHead.add(eyeIris);
  }
  makeStereoEye(-0.25);
  makeStereoEye(0.25);

  // Laser Crosshair Target Reticle
  const reticleGeo = new THREE.BufferGeometry();
  const rz = 0.4;
  reticleGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-rz, 0, 0, rz, 0, 0, 0, -rz, 0, 0, rz, 0], 3)
  );
  const laserCrosshair = new THREE.LineSegments(
    reticleGeo,
    new THREE.LineBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    })
  );
  ch3Group.add(laserCrosshair);

  // Cursor Tracking Raycaster & Targets
  const pointer = { x: 0, y: 0 };
  let lastMoveTime = performance.now() - 5000;
  const aimTarget = new THREE.Vector3(0, 1.2, 2.0);
  const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.0);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function onPointerMove(e) {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    lastMoveTime = performance.now();
  }
  window.addEventListener('mousemove', onPointerMove, { passive: true });

  const armPose = { yaw: 0, shoulder: 0.3, elbow: -0.65, wrist: 0.85 };

  /* ==========================================================
     CAMERA RIG — Exact 5 Keyframes preserved
     ========================================================== */
  const CAMERA_KEYS = [
    { at: 0.00, pos: new THREE.Vector3(0, 0.8, 8.2), look: new THREE.Vector3(0, 0.15, 0) },
    { at: 0.25, pos: new THREE.Vector3(0, 0.6, 5.6), look: new THREE.Vector3(0, 0.15, 0) },
    { at: 0.50, pos: new THREE.Vector3(0, 2.1, 7.4), look: new THREE.Vector3(0, -0.35, 0.1) },
    { at: 0.75, pos: new THREE.Vector3(0, 0.9, 5.2), look: new THREE.Vector3(0, 0.0, 0) },
    { at: 1.00, pos: new THREE.Vector3(0, 1.1, 7.6), look: new THREE.Vector3(0, 0.3, -0.3) },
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

    const ch0Blend = 1 - smoothstep(0.20, 0.28, p);
    const camX = mqMd.matches ? THREE.MathUtils.lerp(0.6, -4.2, ch0Blend) : -1.8;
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
    const win = CARD_WINDOWS[idx] || [0.8, 1.0];
    return { el, w0: win[0], w1: win[1], noLead: win[0] === 0, base: '', lastK: -1 };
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
      const lead = c.noLead ? 1 : smoothstep(c.w0, c.w0 + CARD_FADE, p);
      const tail = 1 - smoothstep(c.w1 - CARD_FADE, c.w1, p);
      const k = lead * tail;

      if (k === 0 && c.lastK === 0) continue;
      c.lastK = k;

      c.el.style.opacity = k;
      c.el.style.transform = c.base + 'translateY(' + (1 - k) * CARD_RISE + 'px)';
      c.el.classList.toggle('is-live', k > 0.5);
    }
  }

  /* ==========================================================
     SCROLL MEASUREMENT & PROGRESS EASING
     ========================================================== */
  const storySection = document.getElementById('story');
  let storyTop = 0;
  let storyRange = 1;
  function measureStory() {
    if (!storySection) return;
    storyTop = storySection.offsetTop;
    storyRange = Math.max(1, storySection.offsetHeight - window.innerHeight);
  }
  measureStory();

  let pTarget = 0;
  let pCur = 0;
  function readScroll() {
    if (!storySection) return;
    pTarget = clamp((window.scrollY - storyTop) / storyRange, 0, 1);
  }
  readScroll();
  pCur = pTarget;

  /* ==========================================================
     UPDATE LOOP (Symmetric, 100% Reversible Scrub)
     ========================================================== */
  function update(dt) {
    readScroll();
    pCur += (pTarget - pCur) * (1 - Math.pow(0.001, dt));
    const p = pCur;
    const t = performance.now() * 0.001;

    setCamera(p);
    updateCards(p);

    dustPoints.rotation.y = t * 0.016;
    dustPoints.rotation.x = t * 0.008;

    // --- CHAPTER 0: VOIR (Photorealistic C-Mount Lens & Iris) ---
    const ch0Fade = 1 - smoothstep(0.20, 0.28, p);
    ch0Group.visible = ch0Fade > 0.001;
    if (ch0Group.visible) {
      const baseYaw = mqMd.matches ? -1.02 : -0.45;
      lensAssembly.rotation.y = baseYaw + p * 0.4 + Math.sin(t * 0.42) * 0.03;
      lensAssembly.rotation.z = Math.sin(t * 0.5) * 0.02;
      // Subtle mechanical iris breathing
      lensRig.irisGroup.rotation.z = Math.sin(t * 0.8) * 0.12;
      lensRig.setOpacity(ch0Fade);
      rayMat.opacity = 0.28 * ch0Fade;
      reticleMat.opacity = 0.38 * ch0Fade;
      ch0HudMat.opacity = 0.88 * ch0Fade;
    }

    // --- CHAPTER 1: DÉTECTER (Logistics Vision Cell) ---
    const ch1In = smoothstep(0.22, 0.28, p);
    const ch1Out = 1 - smoothstep(0.48, 0.54, p);
    const ch1Alpha = ch1In * ch1Out;
    ch1Group.visible = ch1Alpha > 0.001;

    if (ch1Group.visible) {
      const beltSpeed = 0.9;
      conv.scrollBelt(dt, beltSpeed);

      const span = BELT_LEN;
      parcels.forEach((pItem) => {
        const curZ = ((pItem.baseZ + t * beltSpeed) % span) - span / 2;
        pItem.mesh.position.z = curZ;

        const distToCam = Math.abs(curZ - -0.2);
        const lock = smoothstep(1.3, 0.3, distToCam);
        pItem.boxMat.opacity = lock * 0.95 * ch1Alpha;
        pItem.labelMat.opacity = lock * ch1Alpha;

        const pop = Math.exp(-Math.pow(distToCam / 0.4, 2)) * 0.1;
        pItem.box.scale.setScalar(1 + pop);
      });

      laserBeamMat.opacity = (0.68 + Math.sin(t * 7) * 0.22) * ch1Alpha;

      const agvZ = -0.3 + Math.sin(t * 0.6) * 1.8;
      agvGroup.position.z = agvZ;
      agvGroup.position.x = -1.1;

      const wheelRot = agvZ / agv.wheelR;
      agv.agvWheels.forEach((w) => {
        w.rotation.x = wheelRot;
      });

      agv.beaconMat.emissiveIntensity = 1.1 + Math.sin(t * 9.0) * 0.65;
      agvBoxMat.opacity = 0.85 * ch1Alpha;
      agvLabelMat.opacity = ch1Alpha;
      agv.lidarBar.scale.x = 1.0 + Math.sin(t * 5) * 0.05;
    }

    // --- CHAPTER 2: COMPRESSER (Neural Network & Jetson Orin SoC) ---
    const ch2In = smoothstep(0.48, 0.54, p);
    const ch2Out = 1 - smoothstep(0.72, 0.78, p);
    const ch2Alpha = ch2In * ch2Out;
    ch2Group.visible = ch2Alpha > 0.001;

    if (ch2Group.visible) {
      const pruneT = smoothstep(0.54, 0.68, p);

      nnGroup.scale.setScalar(Math.max(0.001, 1 - pruneT * 0.85));
      nnGroup.position.y = pruneT * -0.4;
      synapseMat.opacity = (1 - pruneT * 0.8) * 0.45 * ch2Alpha;

      const chipScale = smoothstep(0.58, 0.68, p);
      jetsonGroup.scale.setScalar(chipScale * 1.0);
      jetsonGroup.rotation.x = 0.52;
      jetsonGroup.rotation.y = t * 0.24 + p * 1.2;
      traceMat.opacity = 0.55 * chipScale * ch2Alpha;

      fp32Mat.opacity = (1 - pruneT) * ch2Alpha;
      int8Mat.opacity = chipScale * ch2Alpha;
    }

    // --- CHAPTER 3: DÉPLOYER (6-Axis Robotic Arm & Interactive Tracking) ---
    const ch3Alpha = smoothstep(0.74, 0.82, p);
    ch3Group.visible = ch3Alpha > 0.001;

    if (ch3Group.visible) {
      armGroup.position.y = ARM_BASE_Y + (1 - ch3Alpha) * -2.0;

      const wake = smoothstep(0.82, 0.92, p);
      armIrisMat.emissiveIntensity = wake * (1.35 + Math.sin(t * 3.5) * 0.3);

      const isIdle = performance.now() - lastMoveTime > 1600;
      if (isIdle) {
        aimTarget.set(
          ARM_BASE_X + Math.sin(t * 0.8) * 1.5,
          0.8 + Math.sin(t * 1.4) * 0.5,
          1.8 + Math.cos(t * 0.8) * 0.6
        );
      } else {
        ndc.set(pointer.x, -pointer.y);
        raycaster.setFromCamera(ndc, camera);
        if (!raycaster.ray.intersectPlane(aimPlane, aimTarget)) {
          aimTarget.set(ARM_BASE_X, 1.2, 2.0);
        }
        aimTarget.x = clamp(aimTarget.x, -3.8, 0.6);
        aimTarget.y = clamp(aimTarget.y, -0.6, 2.8);
      }

      laserCrosshair.position.copy(aimTarget);

      const dx = aimTarget.x - ARM_BASE_X;
      const dz = aimTarget.z - ARM_BASE_Z;
      const targetYaw = Math.atan2(dx, dz);
      const targetH = clamp((aimTarget.y - ARM_BASE_Y) / 3.0, 0, 1);

      const targetShoulder = 0.5 - targetH * 0.4;
      const targetElbow = -0.9 + targetH * 0.5;

      const easeK = 1 - Math.pow(0.001, dt);
      armPose.yaw += (targetYaw - armPose.yaw) * easeK;
      armPose.shoulder += (targetShoulder - armPose.shoulder) * easeK;
      armPose.elbow += (targetElbow - armPose.elbow) * easeK;

      j1Turret.rotation.y = armPose.yaw;
      j2Shoulder.rotation.x = armPose.shoulder;
      j3Elbow.rotation.x = armPose.elbow;

      const headPitch = clamp(0.9 - (armPose.shoulder + armPose.elbow), -0.4, 1.8);
      armPose.wrist += (headPitch - armPose.wrist) * easeK;
      wrist.rotation.x = armPose.wrist;
    }
  }

  /* ---- Animation Loop --------------------------------------- */
  const clock = new THREE.Clock();
  let isTabVisible = true;

  function loop() {
    requestAnimationFrame(loop);
    if (!isTabVisible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt);
    renderer.render(scene, camera);
  }

  /* ---- Resize & Breakpoints --------------------------------- */
  function onResize() {
    width = container.clientWidth || window.innerWidth || 1;
    height = container.clientHeight || window.innerHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    measureStory();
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

function boot() {
  try {
    init();
  } catch (err) {
    document.body.classList.add('story-static');
    if (window.console && console.warn) {
      console.warn('[story-scene] disabled:', err);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
