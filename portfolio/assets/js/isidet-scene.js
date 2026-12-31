/* ============================================================
   EDGE VISION — IsiDetector immersive case study (isidet-scene.js)
   Photorealistic studio-lit WebGL stage scrubbed by page scroll
   (exact split-screen positions at x = -1.8 preserved):
     0. HERO        — Conveyor, Zenithal Camera, Parcels & Automate (2 CPUs + Monitor)
     1. SEGMENTER   — Smooth Zoom into Automate Monitor (Live visionAI Interface)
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
     SHARED SORTING LINE CELL (Ch 0 HERO, Ch 1 SEGMENTER, Ch 3 COMPTER, Ch 4 DÉCLENCHER)
     Anchored at exact x = -1.8!
     ========================================================== */
  const cellGroup = new THREE.Group();
  cellGroup.visible = true;
  scene.add(cellGroup);

  cellGroup.add(buildIndustrialFloor(12, STAGE_X, -1.2, 0));

  const floorGrid = new THREE.GridHelper(9.5, 16, 0x222c38, 0x10151c);
  floorGrid.position.set(STAGE_X, -1.192, 0);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.26;
  cellGroup.add(floorGrid);

  // Elevated Photorealistic Sorting Conveyor (well left of automate cabinet)
  const CONV_X = STAGE_X - 0.95;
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
    ['LIGNE 0.71 · BORD AVANT'],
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
      labelText,
      baseZ,
      curZ: baseZ - BELT_LEN / 2,
      halfLen: dims[2] / 2,
      maskMat,
      boxMat,
      wire,
      labelMat,
      wasPast: false,
    };
  }

  const parcels = [
    buildParcelItem('carton', 'carton 97%', 0.0, 0),
    buildParcelItem('polybag', 'polybag 95%', 2.45, 1),
    buildParcelItem('carton', 'carton 98%', 4.9, 2),
  ];

  /* ----------------------------------------------------------
     INDUSTRIAL AUTOMATE CABINET (spaced well away from conveyor)
     Upper bay: built-in recessed visionAI monitor (uncovered).
     Lower bay: dark smoked transparent glass door revealing
     2 big industrial rack-mount PCs inside.
     ---------------------------------------------------------- */
  const PLC_X = STAGE_X + 1.25;
  const PLC_Z = 0.25;
  const plcGroup = new THREE.Group();
  plcGroup.position.set(PLC_X, -1.2, PLC_Z);
  cellGroup.add(plcGroup);

  const cabinetMat = new THREE.MeshPhysicalMaterial({
    color: 0x242c36,
    metalness: 0.58,
    roughness: 0.36,
    bumpMap: powder.bumpMap,
    bumpScale: 0.005,
    clearcoat: 0.35,
  });
  const cabinetInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f15,
    metalness: 0.45,
    roughness: 0.65,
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
  const ipcChassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b222c,
    metalness: 0.82,
    roughness: 0.30,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.28,
  });
  const ipcFaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4757,
    metalness: 0.88,
    roughness: 0.24,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });

  // Dimensions of the unified 2-bay industrial console cabinet
  const CAB_W = 1.24;
  const CAB_D = 0.68;
  const CAB_Y0 = 0.14;
  const LOWER_H = 1.24;                 // y: 0.14 → 1.38 (2 industrial PCs behind smoked glass door)
  const UPPER_H = 0.88;                 // y: 1.38 → 2.26 (built-in monitor bay, uncovered)
  const CAB_H = LOWER_H + UPPER_H;      // total shell height = 2.12 (y: 0.14 → 2.26)
  const CAB_CY = CAB_Y0 + CAB_H / 2;
  const LOWER_CY = CAB_Y0 + LOWER_H / 2;
  const DIVIDER_Y = CAB_Y0 + LOWER_H;   // y = 1.38
  const WALL_T = 0.048;

  // Heavy industrial floor plinth
  const plcPlinth = new THREE.Mesh(
    new RoundedBoxGeometry(CAB_W + 0.04, 0.14, CAB_D + 0.04, 2, 0.015),
    plinthMat
  );
  plcPlinth.position.y = 0.07;
  plcPlinth.castShadow = true;
  plcPlinth.receiveShadow = true;
  plcGroup.add(plcPlinth);

  // Outer full-height cabinet shell (back, left, right, bottom, divider shelf, roof)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(CAB_W, CAB_H, WALL_T), cabinetMat);
  backWall.position.set(0, CAB_CY, -CAB_D / 2 + WALL_T / 2);
  backWall.castShadow = true;
  plcGroup.add(backWall);

  const innerBack = new THREE.Mesh(new THREE.PlaneGeometry(CAB_W - 0.1, LOWER_H - 0.08), cabinetInteriorMat);
  innerBack.position.set(0, LOWER_CY, -CAB_D / 2 + WALL_T + 0.004);
  plcGroup.add(innerBack);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, CAB_H, CAB_D), cabinetMat);
    sideWall.position.set(sx * (CAB_W / 2 - WALL_T / 2), CAB_CY, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    plcGroup.add(sideWall);

    // 19-inch vertical steel rack rail inside lower CPU bay
    const rackRail = new THREE.Mesh(new THREE.BoxGeometry(0.032, LOWER_H - 0.10, 0.025), chromeMat);
    rackRail.position.set(sx * (CAB_W / 2 - WALL_T - 0.022), LOWER_CY, 0.24);
    plcGroup.add(rackRail);
  }

  const cabBottom = new THREE.Mesh(new THREE.BoxGeometry(CAB_W, WALL_T, CAB_D), cabinetMat);
  cabBottom.position.set(0, CAB_Y0 + WALL_T / 2, 0);
  plcGroup.add(cabBottom);

  // Solid steel divider shelf between lower CPU bay and upper monitor bay
  const dividerShelf = new THREE.Mesh(new THREE.BoxGeometry(CAB_W, 0.048, CAB_D), cabinetMat);
  dividerShelf.position.set(0, DIVIDER_Y, 0);
  plcGroup.add(dividerShelf);

  const cabRoof = new THREE.Mesh(
    new RoundedBoxGeometry(CAB_W + 0.03, 0.055, CAB_D + 0.03, 2, 0.012),
    cabinetMat
  );
  cabRoof.position.set(0, CAB_Y0 + CAB_H + 0.015, 0);
  cabRoof.castShadow = true;
  cabRoof.receiveShadow = true;
  plcGroup.add(cabRoof);

  // Upper bay front solid steel faceplate housing the recessed built-in monitor
  const upperFrontBack = new THREE.Mesh(
    new THREE.BoxGeometry(CAB_W - WALL_T * 2, UPPER_H - 0.04, 0.06),
    cabinetMat
  );
  upperFrontBack.position.set(0, DIVIDER_Y + UPPER_H / 2, CAB_D / 2 - 0.045);
  plcGroup.add(upperFrontBack);

  // Interior LED strip lighting inside the lower bay so both CPUs stand out clearly through smoked glass
  const cabInteriorLight = new THREE.PointLight(0xe4f7ec, 2.8, 2.8, 1.4);
  cabInteriorLight.position.set(0, DIVIDER_Y - 0.10, 0.16);
  plcGroup.add(cabInteriorLight);

  const interiorLedBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.02, 0.03),
    new THREE.MeshBasicMaterial({ color: 0xe6fff0 })
  );
  interiorLedBar.position.set(0, DIVIDER_Y - 0.036, 0.22);
  plcGroup.add(interiorLedBar);

  // Helper: Big Industrial Rack-Mount PC / CPU inside the lower bay
  const cpuActivityLeds = [];
  function buildIndustrialCpuUnit(yPos, tagLabel, accentCol) {
    const unit = new THREE.Group();
    unit.position.set(0, yPos, -0.02);

    // Steel rack shelf
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(CAB_W - 0.11, 0.022, CAB_D - 0.14), plinthMat);
    shelf.position.set(0, -0.235, 0);
    unit.add(shelf);

    // Big chunky 4U industrial PC chassis (1.00 × 0.42 × 0.50)
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.00, 0.42, 0.50, 3, 0.018), ipcChassisMat);
    body.castShadow = true;
    body.receiveShadow = true;
    unit.add(body);

    // Brushed aluminum front rack bezel
    const face = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.40, 0.035, 2, 0.01), ipcFaceMat);
    face.position.set(0, 0, 0.25);
    unit.add(face);

    // Dual machined industrial cooling fan intakes on left half
    for (let f = 0; f < 2; f++) {
      const fx = -0.32 + f * 0.24;
      const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 10, 24), plinthMat);
      fanRing.position.set(fx, -0.02, 0.272);
      unit.add(fanRing);

      const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 20), cabinetInteriorMat);
      fanCore.rotation.x = Math.PI / 2;
      fanCore.position.set(fx, -0.02, 0.268);
      unit.add(fanCore);

      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12), chromeMat);
      fanHub.rotation.x = Math.PI / 2;
      fanHub.position.set(fx, -0.02, 0.274);
      unit.add(fanHub);
    }

    // Heatsink cooling ribs along top front strip
    for (let r = 0; r < 14; r++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.055, 0.022), plinthMat);
      fin.position.set(-0.42 + r * 0.036, 0.135, 0.272);
      unit.add(fin);
    }

    // Hot-swap SSD bays & status LEDs on right side
    for (let b = 0; b < 3; b++) {
      const bay = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.068, 0.024, 2, 0.005), plinthMat);
      bay.position.set(0.28, 0.085 - b * 0.088, 0.27);
      unit.add(bay);

      const ledMat = new THREE.MeshBasicMaterial({
        color: b === 0 ? accentCol : b === 1 ? EMERALD : CYAN,
      });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), ledMat);
      led.position.set(0.39, 0.085 - b * 0.088, 0.285);
      unit.add(led);
      cpuActivityLeds.push({ mat: ledMat, phase: yPos * 3 + b * 2.1 });
    }

    // Crisp silkscreen label plate (CPU-01 / CPU-02)
    const tagCv = document.createElement('canvas');
    tagCv.width = 256;
    tagCv.height = 64;
    const tCtx = tagCv.getContext('2d');
    tCtx.fillStyle = '#0c1118';
    tCtx.fillRect(0, 0, 256, 64);
    tCtx.strokeStyle = ACCENT_HEX;
    tCtx.lineWidth = 3;
    tCtx.strokeRect(3, 3, 250, 58);
    tCtx.fillStyle = '#f2f4f7';
    tCtx.font = '700 24px "JetBrains Mono", monospace';
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillText(tagLabel, 128, 33);
    const tagTex = new THREE.CanvasTexture(tagCv);
    tagTex.colorSpace = THREE.SRGBColorSpace;
    const tagPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.062),
      new THREE.MeshBasicMaterial({ map: tagTex })
    );
    tagPlane.position.set(0.28, -0.148, 0.274);
    unit.add(tagPlane);

    // Subtle dark-anodized rack mounting ears
    for (const hx of [-0.495, 0.495]) {
      const ear = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.24, 0.03, 2, 0.006), plinthMat);
      ear.position.set(hx, 0, 0.272);
      unit.add(ear);
    }

    plcGroup.add(unit);
    return unit;
  }

  // 2 Big Industrial PCs stacked cleanly in the lower bay
  buildIndustrialCpuUnit(1.04, 'CPU-01 · EDGE AI', ACCENT);
  buildIndustrialCpuUnit(0.46, 'CPU-02 · PLC IO', CYAN);

  // Dark Smoked Transparent Glass Door covering ONLY the lower CPU bay (NOT the monitor)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0, LOWER_CY, CAB_D / 2 + 0.012);
  plcGroup.add(doorGroup);

  const FRAME_W = 0.056;
  const DOOR_W = CAB_W - 0.02;
  const DOOR_H = LOWER_H - 0.02;

  const topRail = new THREE.Mesh(new RoundedBoxGeometry(DOOR_W, FRAME_W, 0.028, 2, 0.006), cabinetMat);
  topRail.position.y = DOOR_H / 2 - FRAME_W / 2;
  doorGroup.add(topRail);

  const botRail = new THREE.Mesh(new RoundedBoxGeometry(DOOR_W, FRAME_W, 0.028, 2, 0.006), cabinetMat);
  botRail.position.y = -DOOR_H / 2 + FRAME_W / 2;
  doorGroup.add(botRail);

  for (const sx of [-1, 1]) {
    const vRail = new THREE.Mesh(new RoundedBoxGeometry(FRAME_W, DOOR_H - FRAME_W * 2, 0.028, 2, 0.006), cabinetMat);
    vRail.position.x = sx * (DOOR_W / 2 - FRAME_W / 2);
    doorGroup.add(vRail);
  }

  // Darker smoked tempered-glass pane revealing the 2 big PCs below
  const glassDoorMat = new THREE.MeshPhysicalMaterial({
    color: 0x090e15,
    metalness: 0.12,
    roughness: 0.07,
    envMapIntensity: 1.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(DOOR_W - FRAME_W * 2 + 0.01, DOOR_H - FRAME_W * 2 + 0.01),
    glassDoorMat
  );
  glassPane.position.z = 0.004;
  doorGroup.add(glassPane);

  doorGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(DOOR_W - FRAME_W * 2, DOOR_H - FRAME_W * 2)),
      new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.30 })
    )
  );

  // Subtle left hinges + minimal flush dark cam lock (no colorful or bulky door handle)
  for (const hy of [-0.38, 0.38]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 12), plinthMat);
    hinge.position.set(-DOOR_W / 2, hy, 0.014);
    doorGroup.add(hinge);
  }
  const camLock = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16), plinthMat);
  camLock.rotation.x = Math.PI / 2;
  camLock.position.set(DOOR_W / 2 - 0.028, 0, 0.018);
  doorGroup.add(camLock);

  /* ----------------------------------------------------------
     BUILT-IN UPPER MONITOR (Recessed inside upper cabinet bay,
     completely uncovered by the lower glass door)
     Chapter 1 ("01 · Segmenter") smoothly zooms straight into it!
     ---------------------------------------------------------- */
  const MON_LOCAL_Y = DIVIDER_Y + UPPER_H / 2; // 1.38 + 0.44 = 1.82 (World Y = 0.62)
  const MON_LOCAL_Z = CAB_D / 2 - 0.005;       // 0.335 (World Z = 0.585)
  const MON_W = 1.08;
  const MON_H = 0.66;

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, MON_LOCAL_Y, MON_LOCAL_Z);
  plcGroup.add(monitorGroup);

  // Recessed anodized monitor bezel inset cleanly into the upper cabinet face
  const monBezel = new THREE.Mesh(
    new RoundedBoxGeometry(MON_W + 0.07, MON_H + 0.07, 0.04, 3, 0.012),
    ipcChassisMat
  );
  monBezel.position.z = -0.01;
  monitorGroup.add(monBezel);

  const monBezelFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(MON_W + 0.02, MON_H + 0.02, 0.025)),
    new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.45 })
  );
  monBezelFrame.position.z = 0.004;
  monitorGroup.add(monBezelFrame);

  // Subtle power LED dot on lower-right corner of built-in monitor bezel
  const monPowerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.010, 10, 10),
    new THREE.MeshBasicMaterial({ color: EMERALD })
  );
  monPowerLed.position.set(MON_W / 2 - 0.03, -MON_H / 2 - 0.016, 0.014);
  monitorGroup.add(monPowerLed);

  // High-resolution live-animated CanvasTexture for the visionAI interface
  const monCv = document.createElement('canvas');
  monCv.width = 1024;
  monCv.height = 628;
  const mCtx = monCv.getContext('2d');
  const monTex = new THREE.CanvasTexture(monCv);
  monTex.colorSpace = THREE.SRGBColorSpace;
  monTex.anisotropy = 4;

  const monScreenMat = new THREE.MeshStandardMaterial({
    map: monTex,
    emissiveMap: monTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.94,
    roughness: 0.14,
    metalness: 0.05,
  });
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(MON_W, MON_H), monScreenMat);
  monScreen.position.z = 0.015;
  monitorGroup.add(monScreen);

  let flashTime = -10;
  let lastCrossingCls = 'carton';
  let lastMonDraw = -10;

  function redrawMonitor(tNow) {
    const W = monCv.width;
    const H = monCv.height;

    // App background
    mCtx.fillStyle = '#070a0f';
    mCtx.fillRect(0, 0, W, H);

    // Top Header Bar
    mCtx.fillStyle = '#0e131b';
    mCtx.fillRect(0, 0, W, 56);
    mCtx.fillStyle = 'rgba(255,255,255,0.08)';
    mCtx.fillRect(0, 55, W, 2);

    // Brand dot + title
    mCtx.fillStyle = ACCENT_HEX;
    mCtx.beginPath();
    mCtx.arc(28, 28, 7, 0, Math.PI * 2);
    mCtx.fill();

    mCtx.fillStyle = '#f2f4f7';
    mCtx.font = '700 22px "JetBrains Mono", monospace';
    mCtx.textAlign = 'left';
    mCtx.textBaseline = 'middle';
    mCtx.fillText('ISITEC visionAI', 46, 29);

    // LIVE pill
    mCtx.fillStyle = 'rgba(163, 230, 53, 0.16)';
    mCtx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    mCtx.roundRect(272, 13, 98, 30, 15);
    mCtx.fill();
    mCtx.stroke();
    mCtx.fillStyle = ACCENT_HEX;
    mCtx.font = '700 15px "JetBrains Mono", monospace';
    mCtx.fillText('● LIVE', 292, 29);

    // Hardware pill on top-right
    mCtx.fillStyle = '#98a2ae';
    mCtx.font = '600 15px "JetBrains Mono", monospace';
    mCtx.textAlign = 'right';
    mCtx.fillText('OpenVINO · CPU EDGE · 320px', W - 24, 29);
    mCtx.textAlign = 'left';

    // ---- LEFT VIEWPORT: Live Top-Down Conveyor Camera Feed ----
    const vx = 20;
    const vy = 74;
    const vw = 670;
    const vh = 534;

    mCtx.save();
    mCtx.beginPath();
    mCtx.roundRect(vx, vy, vw, vh, 14);
    mCtx.clip();

    // Dark industrial floor edges outside belt
    mCtx.fillStyle = '#0c1016';
    mCtx.fillRect(vx, vy, vw, vh);

    // Belt rails + scrolling ribbed conveyor surface
    const beltX = vx + 96;
    const beltW = vw - 192;
    mCtx.fillStyle = '#171c24';
    mCtx.fillRect(beltX, vy, beltW, vh);

    // Side rails (rust-orange steel matching 3D conveyor)
    mCtx.fillStyle = '#7c3420';
    mCtx.fillRect(beltX - 18, vy, 18, vh);
    mCtx.fillRect(beltX + beltW, vy, 18, vh);

    // Scrolling horizontal belt ribs synced with belt motion
    const ribOffset = ((tNow * 86) % 44);
    mCtx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let ry = vy - 44 + ribOffset; ry < vy + vh + 44; ry += 44) {
      mCtx.fillRect(beltX, ry, beltW, 4);
    }

    // ROI rectangle outline
    mCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    mCtx.lineWidth = 2;
    mCtx.setLineDash([8, 6]);
    mCtx.strokeRect(beltX + 12, vy + 18, beltW - 24, vh - 36);
    mCtx.setLineDash([]);

    // Trigger line at 0.71 of viewport height
    const lineY = vy + Math.round(vh * 0.71);
    const flashBoost = Math.max(0, 1 - (tNow - flashTime) * 3.0);
    mCtx.strokeStyle = flashBoost > 0.05 ? '#ffffff' : ACCENT_HEX;
    mCtx.lineWidth = flashBoost > 0.05 ? 5 : 3;
    mCtx.beginPath();
    mCtx.moveTo(beltX + 6, lineY);
    mCtx.lineTo(beltX + beltW - 6, lineY);
    mCtx.stroke();

    mCtx.fillStyle = ACCENT_HEX;
    mCtx.font = '700 13px "JetBrains Mono", monospace';
    mCtx.fillText('LIGNE 0.71', beltX + beltW - 96, lineY - 10);

    // Draw each live parcel synced with 3D conveyor curZ ∈ [-BELT_LEN/2, +BELT_LEN/2]
    parcels.forEach((pItem, idx) => {
      const normY = (pItem.curZ + BELT_LEN / 2) / BELT_LEN; // 0 (top) → 1 (bottom)
      const py = vy - 50 + normY * (vh + 100);
      const pw = pItem.cls === 'carton' ? 196 : 182;
      const ph = pItem.cls === 'carton' ? 142 : 118;
      const px = beltX + beltW / 2 - pw / 2 + (idx === 1 ? 26 : idx === 2 ? -24 : 0);

      // Physical parcel graphic
      if (pItem.cls === 'carton') {
        mCtx.fillStyle = '#a5794b';
        mCtx.beginPath();
        mCtx.roundRect(px, py - ph / 2, pw, ph, 6);
        mCtx.fill();
        // Packing tape strip & shipping label
        mCtx.fillStyle = 'rgba(225, 198, 155, 0.55)';
        mCtx.fillRect(px + pw / 2 - 14, py - ph / 2, 28, ph);
        mCtx.fillStyle = '#ece9e1';
        mCtx.fillRect(px + 18, py - ph / 2 + 16, 52, 34);
      } else {
        // Glossy polybag silhouette
        mCtx.fillStyle = '#252d3a';
        mCtx.beginPath();
        mCtx.roundRect(px, py - ph / 2, pw, ph, 24);
        mCtx.fill();
        // Subtle specular sheen + white shipping label
        mCtx.fillStyle = 'rgba(255,255,255,0.09)';
        mCtx.beginPath();
        mCtx.ellipse(px + pw * 0.62, py - 12, 42, 16, -0.35, 0, Math.PI * 2);
        mCtx.fill();
        mCtx.fillStyle = '#e5e7eb';
        mCtx.fillRect(px + 26, py - 14, 48, 30);
      }

      // Instance segmentation mask overlay
      const maskCol = pItem.cls === 'carton' ? 'rgba(163, 230, 53, 0.24)' : 'rgba(52, 211, 153, 0.26)';
      const strokeCol = pItem.cls === 'carton' ? ACCENT_HEX : '#34d399';
      mCtx.fillStyle = maskCol;
      mCtx.beginPath();
      mCtx.roundRect(px - 4, py - ph / 2 - 4, pw + 8, ph + 8, pItem.cls === 'carton' ? 8 : 26);
      mCtx.fill();

      // Bounding box
      mCtx.strokeStyle = strokeCol;
      mCtx.lineWidth = 3;
      mCtx.strokeRect(px - 6, py - ph / 2 - 6, pw + 12, ph + 12);

      // Leading-edge anchor dot at bottom center
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      mCtx.arc(px + pw / 2, py + ph / 2 + 6, 5, 0, Math.PI * 2);
      mCtx.fill();

      // Clean class + accuracy % pill (no FPS!)
      mCtx.font = '700 17px "JetBrains Mono", monospace';
      const tw = mCtx.measureText(pItem.labelText).width + 20;
      mCtx.fillStyle = strokeCol;
      mCtx.beginPath();
      mCtx.roundRect(px - 6, py - ph / 2 - 36, tw, 28, 6);
      mCtx.fill();
      mCtx.fillStyle = '#07110a';
      mCtx.fillText(pItem.labelText, px + 4, py - ph / 2 - 21);
    });

    // Subtle viewport corner label
    mCtx.fillStyle = 'rgba(7, 10, 15, 0.78)';
    mCtx.beginPath();
    mCtx.roundRect(vx + 12, vy + 12, 184, 28, 6);
    mCtx.fill();
    mCtx.fillStyle = '#cbd5e1';
    mCtx.font = '600 13px "JetBrains Mono", monospace';
    mCtx.fillText('CAM-01 · CONVOYEUR', vx + 22, vy + 27);

    mCtx.restore();

    // Viewport crisp border
    mCtx.strokeStyle = 'rgba(255,255,255,0.12)';
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    mCtx.roundRect(vx, vy, vw, vh, 14);
    mCtx.stroke();

    // ---- RIGHT SIDEBAR: Counters, Model Accuracy & PLC Trigger Status ----
    const sx = 708;
    const sw = W - sx - 20;

    function drawCard(cy, ch, title, value, valColor, sub) {
      mCtx.fillStyle = '#0e141d';
      mCtx.strokeStyle = 'rgba(255,255,255,0.10)';
      mCtx.lineWidth = 2;
      mCtx.beginPath();
      mCtx.roundRect(sx, cy, sw, ch, 12);
      mCtx.fill();
      mCtx.stroke();

      mCtx.fillStyle = '#94a3b8';
      mCtx.font = '600 13px "JetBrains Mono", monospace';
      mCtx.fillText(title, sx + 16, cy + 24);

      mCtx.fillStyle = valColor;
      mCtx.font = '700 36px "JetBrains Mono", monospace';
      mCtx.fillText(value, sx + 16, cy + 68);

      if (sub) {
        mCtx.fillStyle = '#64748b';
        mCtx.font = '500 13px "JetBrains Mono", monospace';
        mCtx.fillText(sub, sx + 16, cy + ch - 18);
      }
    }

    drawCard(vy, 118, 'CARTONS', String(counterState.carton), ACCENT_HEX, 'classe 0 · rigide');
    drawCard(vy + 132, 118, 'POLYBAGS', String(counterState.polybag), '#34d399', 'classe 1 · souple');
    drawCard(vy + 264, 118, 'PRÉCISION MODÈLE', '95.0%', '#f2f4f7', 'mAP@0.5 · YOLO26-seg');

    // Bottom PLC link & last event card
    const py4 = vy + 396;
    const ph4 = 138;
    mCtx.fillStyle = '#0e141d';
    mCtx.strokeStyle = flashBoost > 0.05 ? ACCENT_HEX : 'rgba(163, 230, 53, 0.35)';
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    mCtx.roundRect(sx, py4, sw, ph4, 12);
    mCtx.fill();
    mCtx.stroke();

    mCtx.fillStyle = '#94a3b8';
    mCtx.font = '600 13px "JetBrains Mono", monospace';
    mCtx.fillText('AUTOMATE · ISICOM', sx + 16, py4 + 24);

    mCtx.fillStyle = ACCENT_HEX;
    mCtx.font = '700 21px "JetBrains Mono", monospace';
    mCtx.fillText('LAST: ' + lastCrossingCls.toUpperCase(), sx + 16, py4 + 62);

    mCtx.fillStyle = '#34d399';
    mCtx.font = '600 14px "JetBrains Mono", monospace';
    mCtx.fillText('● UDP LINK OK · 78 µs', sx + 16, py4 + 94);

    mCtx.fillStyle = '#94a3b8';
    mCtx.font = '500 13px "JetBrains Mono", monospace';
    mCtx.fillText('2× IPC CPU · ACTIFS', sx + 16, py4 + 120);

    monTex.needsUpdate = true;
  }
  redrawMonitor(0);

  // Armored Overhead Cable Conduit linking Gantry Camera → Automate Roof
  const gantryCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(CONV_X + BELT_W / 2 + 0.13, BELT_Y + 1.46, -0.35),
    new THREE.Vector3((CONV_X + PLC_X) / 2, 1.48, -0.10),
    new THREE.Vector3(PLC_X - 0.44, -1.2 + CAB_Y0 + CAB_H + 0.04, PLC_Z - 0.12),
  ]);
  const gantryCable = new THREE.Mesh(
    new THREE.TubeGeometry(gantryCableCurve, 24, 0.022, 10, false),
    plinthMat
  );
  gantryCable.castShadow = true;
  cellGroup.add(gantryCable);

  // Industrial Andon Stack Light Tower on back-right roof corner
  const towerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.24, 14), chromeMat);
  towerPole.position.set(0.48, CAB_Y0 + CAB_H + 0.15, -0.20);
  plcGroup.add(towerPole);

  const plcLedMat = new THREE.MeshStandardMaterial({
    color: ACCENT,
    emissive: ACCENT,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.9,
    roughness: 0.15,
  });
  const plcLed = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.11, 20), plcLedMat);
  plcLed.position.set(0.48, CAB_Y0 + CAB_H + 0.31, -0.20);
  plcGroup.add(plcLed);

  const plcShadow = buildContactShadow(1.62, 1.12, 0.78);
  plcShadow.position.y = 0.006;
  plcGroup.add(plcShadow);

  const { sprite: plcHud, mat: plcHudMat } = makeTextSprite(
    ['PLC · UDP 78 µs'],
    { scale: 0.2 }
  );
  plcHud.position.set(0, CAB_Y0 + CAB_H + 0.44, 0);
  plcGroup.add(plcHud);

  const { sprite: winHud, mat: winHudMat } = makeTextSprite(
    ['FENÊTRE 600–1100 ms'],
    { scale: 0.17, color: MIST_HEX }
  );
  winHud.position.set(-0.36, 0.28, 0.68);
  plcGroup.add(winHud);

  const udpCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(CONV_X, BELT_Y + 0.15, TRIGGER_Z),
    new THREE.Vector3((CONV_X + PLC_X) / 2, 0.62, 0.62),
    new THREE.Vector3(PLC_X - 0.58, -0.30, PLC_Z)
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
    title: 'OPENVINO INT8',
    subtitle: 'NNCF · CPU EDGE',
    spec: '11 Mo → 2.8 Mo',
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
    ['FP32 · 11.0 Mo'],
    { scale: 0.2, color: MIST_HEX }
  );
  fp32Badge.position.set(-1.25, 0.9, 0);
  nnGroup.add(fp32Badge);

  const { sprite: int8Badge, mat: int8Mat } = makeTextSprite(
    ['INT8 · 2.8 Mo (÷4)'],
    { scale: 0.22, color: ACCENT_HEX }
  );
  int8Badge.position.set(1.25, 0.85, 0);
  cpuGroup.add(int8Badge);

  /* ==========================================================
     CAMERA RIG — Smooth zoom from full line (Ch 0) into Built-In Monitor (Ch 1)
     ========================================================== */
  const MON_WORLD_X = PLC_X;
  const MON_WORLD_Y = -1.2 + MON_LOCAL_Y;
  const MON_WORLD_Z = PLC_Z + MON_LOCAL_Z + 0.015;

  const CAMERA_KEYS = [
    // Ch 0: Full conveyor + gantry camera + parcels + spaced automate (built-in monitor + smoked lower door)
    {
      at: 0.00,
      posD: new THREE.Vector3(0.75, 1.58, 8.3),
      lookD: new THREE.Vector3(0.75, -0.05, 0.15),
      posM: new THREE.Vector3(-1.65, 1.65, 9.6),
      lookM: new THREE.Vector3(-1.65, -0.18, 0.15),
    },
    // Ch 1: Zoom directly into the built-in upper visionAI monitor
    {
      at: 0.25,
      posD: new THREE.Vector3(MON_WORLD_X + 0.52, MON_WORLD_Y, MON_WORLD_Z + 1.85),
      lookD: new THREE.Vector3(MON_WORLD_X + 0.52, MON_WORLD_Y - 0.01, MON_WORLD_Z),
      posM: new THREE.Vector3(MON_WORLD_X, MON_WORLD_Y - 0.12, MON_WORLD_Z + 2.55),
      lookM: new THREE.Vector3(MON_WORLD_X, MON_WORLD_Y - 0.16, MON_WORLD_Z),
    },
    // Ch 2: Compression — Neural Network + OpenVINO INT8 CPU
    {
      at: 0.46,
      posD: new THREE.Vector3(0.6, 0.9, 6.8),
      lookD: new THREE.Vector3(0.6, -0.05, 0),
      posM: new THREE.Vector3(STAGE_X, 0.9, 6.8),
      lookM: new THREE.Vector3(STAGE_X, -0.05, 0),
    },
    // Ch 3: Counting — 0.71 trigger line + live counter
    {
      at: 0.66,
      posD: new THREE.Vector3(0.45, 1.95, 7.2),
      lookD: new THREE.Vector3(0.45, -0.25, 0.35),
      posM: new THREE.Vector3(-2.1, 1.95, 8.2),
      lookM: new THREE.Vector3(-2.1, -0.30, 0.35),
    },
    // Ch 4: Triggering — UDP pulses arching from conveyor into automate
    {
      at: 0.92,
      posD: new THREE.Vector3(0.75, 1.55, 8.1),
      lookD: new THREE.Vector3(0.75, -0.10, 0.22),
      posM: new THREE.Vector3(-1.65, 1.60, 9.4),
      lookM: new THREE.Vector3(-1.65, -0.18, 0.22),
    },
    {
      at: 1.00,
      posD: new THREE.Vector3(0.75, 1.62, 8.3),
      lookD: new THREE.Vector3(0.75, -0.10, 0.22),
      posM: new THREE.Vector3(-1.65, 1.68, 9.6),
      lookM: new THREE.Vector3(-1.65, -0.18, 0.22),
    },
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
    const desk = mqMd.matches;
    camera.position.lerpVectors(desk ? kA.posD : kA.posM, desk ? kB.posD : kB.posM, t);
    _camLook.lerpVectors(desk ? kA.lookD : kA.lookM, desk ? kB.lookD : kB.lookM, t);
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

    // --- SORTING LINE CELL (Ch 0–1 [0.00..0.36] and Ch 3–4 [0.56..1.00]) ---
    const cellWin1 = 1 - smoothstep(0.32, 0.36, p);
    const cellWin2 = smoothstep(0.56, 0.60, p);
    const cellAlpha = Math.max(cellWin1, cellWin2);
    cellGroup.visible = cellAlpha > 0.001;

    if (cellGroup.visible) {
      const beltSpeed = 0.95;
      conv.scrollBelt(dt, beltSpeed);

      const kZoom = smoothstep(0.12, 0.22, p) * (1 - smoothstep(0.32, 0.36, p));
      const kLine = smoothstep(0.56, 0.62, p);
      const kPlc = smoothstep(0.78, 0.84, p);

      parcels.forEach((pItem) => {
        const curZ = ((pItem.baseZ + t * beltSpeed) % BELT_LEN) - BELT_LEN / 2;
        pItem.curZ = curZ;
        pItem.group.position.z = curZ;

        const distCam = Math.abs(curZ - -0.35);
        const lock = smoothstep(2.4, 0.4, distCam) * 0.7 + 0.3;
        pItem.maskMat.opacity = 0.20 * lock * cellAlpha;
        pItem.boxMat.opacity = 0.95 * lock * cellAlpha;
        pItem.labelMat.opacity = lock * cellAlpha * (1 - kZoom * 0.85);

        const past = curZ + pItem.halfLen >= TRIGGER_Z;
        if (past && !pItem.wasPast && curZ < TRIGGER_Z + 0.8) {
          counterState[pItem.cls] += 1;
          lastCrossingCls = pItem.cls;
          redrawCounter();
          flashTime = t;
        }
        pItem.wasPast = past;
      });

      // Live visionAI monitor screen (~20 Hz throttle)
      if (t - lastMonDraw >= 0.05) {
        redrawMonitor(t);
        lastMonDraw = t;
      }

      // Subtle activity blink on the 2 industrial CPUs inside the glass cabinet
      for (const led of cpuActivityLeds) {
        const blink = 0.45 + 0.55 * Math.sin(t * 7.5 + led.phase);
        led.mat.color.setHex(blink > 0.3 ? (led.phase % 2 > 1 ? ACCENT : CYAN) : 0x1e293b);
      }

      zenithMat.opacity = cellAlpha * (1 - kZoom * 0.95);

      // Chapter 3: Trigger line at 0.71 & live counter
      triggerLineMat.opacity = kLine * (0.75 + 0.25 * Math.sin(t * 4.0)) * cellAlpha;
      lineHudMat.opacity = kLine * cellAlpha;
      counterMat.opacity = kLine * (1 - kPlc * 0.4) * cellAlpha;
      const sinceFlash = t - flashTime;
      flashPadMat.opacity = kLine * Math.max(0, 1 - sinceFlash * 2.5) * 0.85 * cellAlpha;

      // Automate cabinet is always present alongside the conveyor; UDP pulses & PLC HUD activate in Ch 4
      plcGroup.visible = true;
      plcLedMat.opacity = (0.55 + 0.45 * Math.sin(t * 4.5)) * cellAlpha;
      plcHudMat.opacity = kPlc * cellAlpha;
      winHudMat.opacity = kPlc * cellAlpha;
      if (kPlc > 0.01) {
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
