/* ============================================================
   EDGE VISION — ISI Monitor 3D immersive case study (isi3d-scene.js)
   Photorealistic studio-lit WebGL stage scrubbed by page scroll
   (exact split-screen positions at x = -1.8 preserved):
     0. HERO        — Dual-Camera Stereo Rig & Machined Digital Twin Core
     1. CALIBRER    — Precision Aluminum ChArUco Calibration Stage (Z = 0)
     2. DÉTECTER    — Scrolling Conveyor, Euro-Pallet, Parcels & 3×3 Rack
     3. TRIANGULER  — DLT SVD Stereo Rays, Metric Zones & Pallet Trajectory
     4. PUBLIER     — High-Fidelity Industrial AGV & isiComms Gateway Mast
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
  addBoltRing,
  buildContactShadow,
  buildIndustrialCamera,
  buildPhotorealEuroPallet,
  buildPhotorealParcel,
  buildPhotorealAGV,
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

  const machinedTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0x9aa6b5,
    metalness: 0.92,
    roughness: 0.24,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });

  const darkAnodizedMat = new THREE.MeshPhysicalMaterial({
    color: 0x11151d,
    metalness: 0.82,
    roughness: 0.34,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.35,
  });

  /* ==========================================================
     CHAPTER 0: HERO — Dual-Camera Stereo Rig & Machined Digital Twin Core
     Anchored at exact x = -1.8, y = 0.1, z = 0.
     ========================================================== */
  const ch0Group = new THREE.Group();
  ch0Group.position.set(STAGE_X, 0.1, 0);
  scene.add(ch0Group);

  const twinCore = new THREE.Group();
  twinCore.rotation.set(0.12, 0.35, 0);
  ch0Group.add(twinCore);

  // CNC-machined Dark Anodized Optical Table Platform with Brushed Aluminum Bezel
  const platMesh = new THREE.Mesh(new RoundedBoxGeometry(3.62, 0.16, 2.82, 4, 0.035), darkAnodizedMat);
  platMesh.position.y = -0.95;
  platMesh.castShadow = true;
  platMesh.receiveShadow = true;
  twinCore.add(platMesh);

  const platBezel = new THREE.Mesh(new RoundedBoxGeometry(3.68, 0.04, 2.88, 3, 0.015), machinedTrimMat);
  platBezel.position.y = -1.01;
  twinCore.add(platBezel);

  // Corner mounting hex bolts on optical table
  for (const bx of [-1.65, 1.65]) {
    for (const bz of [-1.25, 1.25]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.05, 6), machinedTrimMat);
      bolt.position.set(bx, -0.86, bz);
      twinCore.add(bolt);
    }
  }

  const platGrid = new THREE.GridHelper(3.4, 12, ACCENT, 0x1e2836);
  platGrid.position.y = -0.865;
  platGrid.material.transparent = true;
  platGrid.material.opacity = 0.45;
  twinCore.add(platGrid);

  // Machined 3D Metric Origin Triad (X / Y / Z = 0) with directional arrow cones
  const originGroup = new THREE.Group();
  originGroup.position.set(0, -0.84, 0);
  twinCore.add(originGroup);

  const makeAxis = (color, rotAxis, rotAngle, offset) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.7,
      metalness: 0.4,
      roughness: 0.25,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 16), mat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.14, 16), mat);
    const g = new THREE.Group();
    shaft.position.y = 0.425;
    tip.position.y = 0.90;
    g.add(shaft, tip);
    if (rotAxis === 'z') g.rotation.z = rotAngle;
    if (rotAxis === 'x') g.rotation.x = rotAngle;
    return g;
  };
  originGroup.add(makeAxis(ACCENT, 'z', -Math.PI / 2));
  originGroup.add(makeAxis(CYAN, 'y', 0));
  originGroup.add(makeAxis(EMERALD, 'x', Math.PI / 2));

  const originSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 20, 20),
    machinedTrimMat
  );
  originGroup.add(originSphere);

  // Miniature Photorealistic Euro-Pallet on the Optical Slab
  const miniPallet = buildPhotorealEuroPallet();
  miniPallet.scale.setScalar(0.65);
  miniPallet.position.set(-0.6, -0.865, 0.3);
  twinCore.add(miniPallet);

  const miniPalletBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.82, 0.48, 0.65)),
    new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.85 })
  );
  miniPalletBox.position.set(-0.6, -0.625, 0.3);
  twinCore.add(miniPalletBox);

  // Twin Calibrated GigE PoE Cameras mounted above the Digital Twin Slab
  const ch0CamA = buildIndustrialCamera('cam_a · RTSP SYNC');
  ch0CamA.unit.position.set(-1.35, 1.05, 0.9);
  ch0CamA.unit.lookAt(0, -0.7, 0);
  twinCore.add(ch0CamA.unit);

  const ch0CamB = buildIndustrialCamera('cam_b · RTSP SYNC');
  ch0CamB.unit.position.set(1.35, 1.05, 0.9);
  ch0CamB.unit.lookAt(0, -0.7, 0);
  twinCore.add(ch0CamB.unit);

  // Converging Stereo Frustum Rays
  const stereoRayPts = [
    -1.35, 1.05, 0.9, -0.6, -0.63, 0.3,
    -1.35, 1.05, 0.9,  0.0, -0.84, 0.0,
    -1.35, 1.05, 0.9, -1.2, -0.84, -0.6,
     1.35, 1.05, 0.9, -0.6, -0.63, 0.3,
     1.35, 1.05, 0.9,  0.0, -0.84, 0.0,
     1.35, 1.05, 0.9,  1.2, -0.84, -0.6,
  ];
  const stereoRayGeo = new THREE.BufferGeometry();
  stereoRayGeo.setAttribute('position', new THREE.Float32BufferAttribute(stereoRayPts, 3));
  const stereoRayMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
  });
  twinCore.add(new THREE.LineSegments(stereoRayGeo, stereoRayMat));

  const { sprite: ch0Hud, mat: ch0HudMat } = makeTextSprite(
    ['JUMEAU NUMÉRIQUE 3D · 2 CAMÉRAS', 'REPÈRE MÉTRIQUE Z = 0 · 40.3 ms'],
    { scale: 0.22 }
  );
  ch0Hud.position.set(0.2, -1.35, 0.9);
  twinCore.add(ch0Hud);

  /* ==========================================================
     CHAPTER 1: CALIBRER — Precision Aluminum ChArUco Stage
     Anchored at exact x = -1.8, y = -0.1, z = 0.
     ========================================================== */
  const ch1Group = new THREE.Group();
  ch1Group.position.set(STAGE_X, -0.1, 0);
  ch1Group.visible = false;
  scene.add(ch1Group);

  function makeCharucoTex() {
    const cv = document.createElement('canvas');
    cv.width = 1120;
    cv.height = 800;
    const ctx = cv.getContext('2d');
    // Anodized white matte ceramic-aluminum target background
    ctx.fillStyle = '#eceae3';
    ctx.fillRect(0, 0, cv.width, cv.height);
    const cols = 7;
    const rows = 5;
    const margin = 40;
    const s = 148;
    const ox = (cv.width - cols * s) / 2;
    const oy = (cv.height - rows * s) / 2;

    // Printed calibration specification border
    ctx.strokeStyle = '#9aa2ad';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, cv.width - 36, cv.height - 36);
    ctx.fillStyle = '#475569';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('isiCal TARGET · CHARUCO 7×5 · DICT_5X5 · 120mm · AL-COMPOSITE', 36, cv.height - 12);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dark = (r + c) % 2 === 0;
        const x = ox + c * s;
        const y = oy + r * s;
        ctx.fillStyle = dark ? '#0d1015' : '#eceae3';
        ctx.fillRect(x, y, s, s);
        if (!dark) {
          ctx.fillStyle = '#0d1015';
          const m = 24;
          ctx.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
          ctx.fillStyle = '#eceae3';
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
              if ((i + j + r + c) % 2) {
                ctx.fillRect(x + m + 16 + i * 25, y + m + 16 + j * 25, 20, 20);
              }
            }
          }
        }
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // Calibration Epoxy-Concrete Slab (Z = 0)
  const calFloor = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.12, 3.4, 4, 0.03), darkAnodizedMat);
  calFloor.position.y = -1.05;
  calFloor.receiveShadow = true;
  ch1Group.add(calFloor);

  const calGrid = new THREE.GridHelper(4.2, 14, ACCENT, 0x19202a);
  calGrid.position.y = -0.985;
  calGrid.material.transparent = true;
  calGrid.material.opacity = 0.4;
  ch1Group.add(calGrid);

  // Aluminum-Composite ChArUco Calibration Target Plate with Machined Corner Clamps
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, -0.80, 0.1);
  boardGroup.rotation.x = 0.25;
  ch1Group.add(boardGroup);

  const boardPlate = new THREE.Mesh(
    new RoundedBoxGeometry(2.38, 0.065, 1.70, 3, 0.015),
    machinedTrimMat
  );
  boardPlate.castShadow = true;
  boardPlate.receiveShadow = true;
  boardGroup.add(boardPlate);

  const charucoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.26, 1.60),
    new THREE.MeshStandardMaterial({
      map: makeCharucoTex(),
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  charucoMesh.rotation.x = -Math.PI / 2;
  charucoMesh.position.y = 0.036;
  charucoMesh.receiveShadow = true;
  boardGroup.add(charucoMesh);

  // 4 Corner precision stainless clamping bolts on target plate
  for (const bx of [-1.08, 1.08]) {
    for (const bz of [-0.74, 0.74]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 6), machinedTrimMat);
      bolt.position.set(bx, 0.01, bz);
      boardGroup.add(bolt);
    }
  }

  // Detected sub-pixel saddle points
  const cornerPts = [];
  for (let r = -1.5; r <= 1.5; r += 1) {
    for (let c = -2.5; c <= 2.5; c += 1) {
      cornerPts.push(c * 0.30, 0.055, r * 0.30);
    }
  }
  const cornerGeo = new THREE.BufferGeometry();
  cornerGeo.setAttribute('position', new THREE.Float32BufferAttribute(cornerPts, 3));
  boardGroup.add(
    new THREE.Points(
      cornerGeo,
      new THREE.PointsMaterial({
        map: softGlowTexture,
        color: ACCENT,
        size: 0.15,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  // Two Photorealistic GigE Cameras projecting frustums onto the ChArUco board
  const calCamA = buildIndustrialCamera('cam_a · K, D, R, t');
  calCamA.unit.position.set(-1.55, 1.25, 0.6);
  calCamA.unit.lookAt(0, -0.82, 0.1);
  ch1Group.add(calCamA.unit);

  const calCamB = buildIndustrialCamera('cam_b · K, D, R, t');
  calCamB.unit.position.set(1.55, 1.25, 0.6);
  calCamB.unit.lookAt(0, -0.82, 0.1);
  ch1Group.add(calCamB.unit);

  const calFrustumPts = [
    -1.55, 1.25, 0.6, -1.1, -0.65, -0.6,
    -1.55, 1.25, 0.6,  1.1, -0.65, -0.6,
    -1.55, 1.25, 0.6,  1.1, -0.95,  0.85,
    -1.55, 1.25, 0.6, -1.1, -0.95,  0.85,
     1.55, 1.25, 0.6, -1.1, -0.65, -0.6,
     1.55, 1.25, 0.6,  1.1, -0.65, -0.6,
     1.55, 1.25, 0.6,  1.1, -0.95,  0.85,
     1.55, 1.25, 0.6, -1.1, -0.95,  0.85,
  ];
  const calFrustumGeo = new THREE.BufferGeometry();
  calFrustumGeo.setAttribute('position', new THREE.Float32BufferAttribute(calFrustumPts, 3));
  const calFrustumMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
  });
  ch1Group.add(new THREE.LineSegments(calFrustumGeo, calFrustumMat));

  const { sprite: resHud, mat: resHudMat } = makeTextSprite(
    ['isiCal · CHARUCO + APRILGRID', 'RÉSIDU 1.176 px · SOL Z = 0'],
    { scale: 0.22 }
  );
  resHud.position.set(0, 0.15, 1.15);
  ch1Group.add(resHud);

  /* ==========================================================
     CHAPTER 2: DÉTECTER — Scrolling Conveyor, Euro-Pallet,
     Photorealistic Parcels & Industrial 3×3 Warehouse Rack
     Exact positions preserved around x = -1.8.
     ========================================================== */
  const ch2Group = new THREE.Group();
  ch2Group.visible = false;
  scene.add(ch2Group);

  ch2Group.add(buildIndustrialFloor(11, STAGE_X, -1.2, 0));

  const ch2Grid = new THREE.GridHelper(9, 14, 0x222c38, 0x10151c);
  ch2Grid.position.set(STAGE_X, -1.192, 0);
  ch2Grid.material.transparent = true;
  ch2Grid.material.opacity = 0.26;
  ch2Group.add(ch2Grid);

  // 1. Elevated Photorealistic Conveyor on Left Side of Cell (x = -2.65)
  const BELT_Y = -0.48;
  const BELT_LEN = 6.6;
  const BELT_W = 0.85;
  const ch2Conv = buildPhotorealConveyor({
    beltY: BELT_Y,
    floorY: -1.2,
    beltLen: BELT_LEN,
    beltW: BELT_W,
    railColor: 0x242c38,
  });
  const convGroup = ch2Conv.group;
  convGroup.position.set(STAGE_X - 0.85, 0, 0);
  ch2Group.add(convGroup);

  // Photorealistic Flowing Carton & Crinkled Polybag
  const meshCarton = buildPhotorealParcel('carton', [0.52, 0.34, 0.60], 0);
  const meshPoly = buildPhotorealParcel('polybag', [0.48, 0.20, 0.56], 1);

  const ch2Parcels = [
    { mesh: meshCarton, baseZ: 0.0, label: 'carton 0.97 [YOLO26-seg]', dims: [0.58, 0.40, 0.66] },
    { mesh: meshPoly, baseZ: 3.3, label: 'polybag 0.95 [RF-DETR]', dims: [0.54, 0.26, 0.62] },
  ];
  ch2Parcels.forEach((pItem) => {
    pItem.mesh.position.y = BELT_Y + pItem.dims[1] / 2 - 0.01;
    convGroup.add(pItem.mesh);

    const bGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(...pItem.dims));
    const bMat = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 });
    pItem.box = new THREE.LineSegments(bGeo, bMat);
    pItem.boxMat = bMat;
    pItem.mesh.add(pItem.box);

    const { sprite, mat } = makeTextSprite([pItem.label], { scale: 0.16 });
    sprite.position.set(0, pItem.dims[1] / 2 + 0.18, 0);
    pItem.labelMat = mat;
    pItem.mesh.add(sprite);
  });

  // 2. Floor Slatted Euro-Pallet with 3D Detection Box (x = -1.05, z = 0.6)
  const ch2PalletGroup = new THREE.Group();
  ch2PalletGroup.position.set(STAGE_X + 0.75, -1.2, 0.6);
  ch2Group.add(ch2PalletGroup);
  ch2PalletGroup.add(buildPhotorealEuroPallet());

  const palBoxMat = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 });
  const palBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.22, 0.68, 0.96)),
    palBoxMat
  );
  palBox.position.y = 0.34;
  ch2PalletGroup.add(palBox);

  const { sprite: palHud, mat: palHudMat } = makeTextSprite(['palette 0.98 · mAP 0.977'], {
    scale: 0.17,
  });
  palHud.position.set(0, 0.86, 0);
  ch2PalletGroup.add(palHud);

  // 3. Photorealistic 3×3 Industrial Warehouse Rack (Étagère eta_1 · vide / plein)
  const etagere = new THREE.Group();
  etagere.position.set(STAGE_X + 0.75, -1.2, -1.4);
  etagere.rotation.y = -0.25;
  ch2Group.add(etagere);

  // Authentic powder-coated industrial blue-slate uprights & orange safety load beams!
  const rackUprightMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d344d,
    metalness: 0.62,
    roughness: 0.38,
    bumpMap: powder.bumpMap,
    bumpScale: 0.005,
    clearcoat: 0.25,
  });
  const rackBeamMat = new THREE.MeshPhysicalMaterial({
    color: 0xd96b27,
    metalness: 0.35,
    roughness: 0.42,
    bumpMap: powder.bumpMap,
    bumpScale: 0.005,
    clearcoat: 0.3,
  });
  const rackDeckMat = new THREE.MeshStandardMaterial({
    color: 0x5f6b7a,
    metalness: 0.85,
    roughness: 0.34,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });

  const rackPostGeo = new RoundedBoxGeometry(0.075, 2.02, 0.075, 2, 0.01);
  for (const ex of [-0.86, 0.86]) {
    for (const ez of [-0.28, 0.28]) {
      const post = new THREE.Mesh(rackPostGeo, rackUprightMat);
      post.position.set(ex, 1.01, ez);
      post.castShadow = true;
      etagere.add(post);

      // Welded steel baseplate bolted to floor
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.13), machinedTrimMat);
      foot.position.set(ex, 0.012, ez);
      etagere.add(foot);
    }
    // Diagonal side bracing struts
    for (const sy of [0.45, 1.25]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.56), rackUprightMat);
      strut.position.set(ex, sy, 0);
      etagere.add(strut);
    }
  }

  const CELL_X = [-0.52, 0, 0.52];
  const CELL_Y = [0.42, 0.98, 1.54];
  for (const cy of CELL_Y) {
    // Front & rear orange load beams
    for (const bz of [-0.28, 0.28]) {
      const beam = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.065, 0.045, 2, 0.008), rackBeamMat);
      beam.position.set(0, cy - 0.25, bz);
      beam.castShadow = true;
      etagere.add(beam);
    }
    // Galvanized steel shelf decking
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.024, 0.54), rackDeckMat);
    deck.position.set(0, cy - 0.22, 0);
    deck.receiveShadow = true;
    etagere.add(deck);
  }

  const CELL_FILLED = [1, 0, 1, 1, 1, 0, 0, 1, 0];
  const etaCells = [];
  const kltBinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c3c4f,
    roughness: 0.42,
    metalness: 0.14,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.25,
  });
  const kltLabelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
  const cellFillGeo = new THREE.PlaneGeometry(0.44, 0.44);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const cx = CELL_X[c];
      const cyy = CELL_Y[r];

      // Detailed molded KLT Euro-bin with top rim & white front SKU card
      const binGrp = new THREE.Group();
      binGrp.position.set(cx, cyy - 0.06, 0);
      const binBody = new THREE.Mesh(new RoundedBoxGeometry(0.37, 0.30, 0.38, 3, 0.02), kltBinMat);
      binBody.castShadow = true;
      binGrp.add(binBody);
      const binRim = new THREE.Mesh(new RoundedBoxGeometry(0.39, 0.035, 0.40, 2, 0.008), kltBinMat);
      binRim.position.y = 0.14;
      binGrp.add(binRim);
      const skuTag = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.08), kltLabelMat);
      skuTag.position.set(0, 0.02, 0.193);
      binGrp.add(skuTag);
      etagere.add(binGrp);

      const fillMat = new THREE.MeshBasicMaterial({
        color: ACCENT,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const fill = new THREE.Mesh(cellFillGeo, fillMat);
      fill.position.set(cx, cyy, 0.315);
      etagere.add(fill);
      etaCells.push({ idx, box: binGrp, fillMat, filled: CELL_FILLED[idx] === 1 });
    }
  }

  const rackShadow = buildContactShadow(2.1, 0.95, 0.72);
  rackShadow.position.y = 0.005;
  etagere.add(rackShadow);

  const { sprite: etaHud, mat: etaHudMat } = makeTextSprite(['eta_1 · 3×3 · VIDE / PLEIN'], {
    scale: 0.16,
  });
  etaHud.position.set(0, 2.22, 0);
  etagere.add(etaHud);

  /* ==========================================================
     CHAPTER 3: TRIANGULER & SUIVRE — Metric Zones, DLT SVD Rays
     & Tracked Euro-Pallet Trajectory anchored at x = -1.8.
     ========================================================== */
  const ch3Group = new THREE.Group();
  ch3Group.position.set(STAGE_X, -0.1, 0);
  ch3Group.visible = false;
  scene.add(ch3Group);

  ch3Group.add(buildIndustrialFloor(11, 0, -1.1, 0));

  const ch3Grid = new THREE.GridHelper(8, 16, ACCENT, 0x161e28);
  ch3Grid.position.y = -1.092;
  ch3Grid.material.transparent = true;
  ch3Grid.material.opacity = 0.32;
  ch3Group.add(ch3Grid);

  function buildMetricZone(x, z, w, d, title) {
    const pts = [
      new THREE.Vector3(x - w / 2, -1.072, z - d / 2),
      new THREE.Vector3(x + w / 2, -1.072, z - d / 2),
      new THREE.Vector3(x + w / 2, -1.072, z + d / 2),
      new THREE.Vector3(x - w / 2, -1.072, z + d / 2),
      new THREE.Vector3(x - w / 2, -1.072, z - d / 2),
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: ACCENT,
      dashSize: 0.2,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.85,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    ch3Group.add(line);

    // Subtle translucent floor zone pad
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        color: ACCENT,
        transparent: true,
        opacity: 0.045,
        depthWrite: false,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, -1.084, z);
    ch3Group.add(pad);

    const { sprite, mat: lMat } = makeTextSprite([title], { scale: 0.15, color: MIST_HEX });
    sprite.position.set(x, -0.85, z + d / 2 + 0.15);
    ch3Group.add(sprite);
    return { mat, lMat };
  }
  const zoneA = buildMetricZone(-1.05, 0.35, 1.75, 1.5, 'ZONE 1 · STOCK');
  const zoneB = buildMetricZone(1.05, -0.25, 1.75, 1.5, 'ZONE 2 · TRANSIT');

  // Stereo GigE PoE Cameras
  const triCamA = buildIndustrialCamera('cam_a · DLT SVD');
  triCamA.unit.position.set(-1.7, 1.45, -1.1);
  triCamA.unit.lookAt(0, -0.8, 0);
  ch3Group.add(triCamA.unit);

  const triCamB = buildIndustrialCamera('cam_b · DLT SVD');
  triCamB.unit.position.set(1.7, 1.45, -1.1);
  triCamB.unit.lookAt(0, -0.8, 0);
  ch3Group.add(triCamB.unit);

  // Metric Trajectory Curve & Moving Tracked Euro-Pallet
  const trackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, -1.08, 0.65),
    new THREE.Vector3(-0.35, -1.08, 0.25),
    new THREE.Vector3(0.45, -1.08, -0.10),
    new THREE.Vector3(1.15, -1.08, -0.35),
  ]);
  const curveGeo = new THREE.BufferGeometry().setFromPoints(trackCurve.getPoints(60));
  ch3Group.add(
    new THREE.Line(
      curveGeo,
      new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.8 })
    )
  );

  const trackedPallet = new THREE.Group();
  const palMesh = buildPhotorealEuroPallet();
  palMesh.scale.setScalar(0.8);
  trackedPallet.add(palMesh);

  const trBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.98, 0.56, 0.78)),
    new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.95 })
  );
  trBox.position.y = 0.28;
  trackedPallet.add(trBox);

  const { sprite: trHud, mat: trHudMat } = makeTextSprite(
    ['Track3D #7 · ByteTrack', 'X 2.62 m · Y 0.31 m · Z 0.00 m'],
    { scale: 0.2 }
  );
  trHud.position.set(0, 0.94, 0);
  trackedPallet.add(trHud);
  ch3Group.add(trackedPallet);

  // Dynamic DLT Triangulation Rays
  const dltRayGeo = new THREE.BufferGeometry();
  dltRayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  const dltRayMat = new THREE.LineBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  ch3Group.add(new THREE.LineSegments(dltRayGeo, dltRayMat));

  const triApex = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 16),
    new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 1.4,
    })
  );
  ch3Group.add(triApex);

  /* ==========================================================
     CHAPTER 4: PUBLIER — High-Fidelity Industrial AGV Fleet
     & isiComms Industrial Edge Gateway Mast at x = -1.8.
     ========================================================== */
  const ch4Group = new THREE.Group();
  ch4Group.position.set(STAGE_X, -0.1, 0);
  ch4Group.visible = false;
  scene.add(ch4Group);

  ch4Group.add(buildIndustrialFloor(11, 0, -1.1, 0));

  const ch4Grid = new THREE.GridHelper(8, 16, 0x222c38, 0x10151c);
  ch4Grid.position.y = -1.092;
  ch4Grid.material.transparent = true;
  ch4Grid.material.opacity = 0.26;
  ch4Group.add(ch4Grid);

  const agvLaneGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.4, -1.072, -3.2),
    new THREE.Vector3(-0.4, -1.072, 2.8),
  ]);
  const agvLane = new THREE.Line(
    agvLaneGeo,
    new THREE.LineDashedMaterial({
      color: ACCENT,
      dashSize: 0.25,
      gapSize: 0.15,
      transparent: true,
      opacity: 0.75,
    })
  );
  agvLane.computeLineDistances();
  ch4Group.add(agvLane);

  // Photorealistic Industrial AGV
  const agv4 = buildPhotorealAGV({ length: 1.95, width: 1.08, height: 0.42 });
  const agvGroup = agv4.agvGroup;
  agvGroup.position.set(-0.4, -1.1, 0);
  ch4Group.add(agvGroup);

  const agvBBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(
      new THREE.BoxGeometry(agv4.AGV_W + 0.14, agv4.AGV_H + 0.76, agv4.AGV_L + 0.14)
    ),
    new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.85 })
  );
  agvBBox.position.y = (agv4.AGV_H + 0.76) / 2;
  agvGroup.add(agvBBox);

  const { sprite: agvHud, mat: agvHudMat } = makeTextSprite(
    ['AGV FLEET #4 · UDP / MQTT', 'MÉDIANE 40.3 ms · QoS 1'],
    { scale: 0.2 }
  );
  agvHud.position.set(0, agv4.AGV_H + 0.98, 0);
  agvGroup.add(agvHud);

  // Industrial isiComms Edge Gateway Mast + IP65 Finned Enclosure + MIMO Antennas
  const gateway = new THREE.Group();
  gateway.position.set(1.25, -1.1, -0.9);
  ch4Group.add(gateway);

  // Heavy bolted floor flange
  const gwBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 24), darkAnodizedMat);
  gwBase.position.y = 0.04;
  gateway.add(gwBase);
  addBoltRing(gateway, 0.20, 6, 0.09, 'y', 0.018, machinedTrimMat);

  // Brushed stainless vertical mast column
  const gwPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.05, 24), machinedTrimMat);
  gwPole.position.y = 1.05;
  gwPole.castShadow = true;
  gateway.add(gwPole);

  // IP65 Industrial Edge Gateway Box mounted mid-mast
  const gwBox = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.54, 0.30, 4, 0.03), darkAnodizedMat);
  gwBox.position.set(0, 1.25, 0.12);
  gwBox.castShadow = true;
  gateway.add(gwBox);

  // Telemetry status LEDs on front face of gateway box
  for (let i = 0; i < 3; i++) {
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      new THREE.MeshBasicMaterial({ color: i === 0 ? ACCENT : i === 1 ? EMERALD : CYAN })
    );
    led.position.set(-0.09 + i * 0.09, 1.40, 0.275);
    gateway.add(led);
  }

  // Dual high-gain industrial RF/Wi-Fi MIMO antennas on top
  for (const ax of [-0.14, 0.14]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.42, 12), darkAnodizedMat);
    ant.position.set(ax, 2.22, 0);
    gateway.add(ant);
  }

  const gwBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 16),
    new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    })
  );
  gwBeacon.position.y = 2.15;
  gateway.add(gwBeacon);

  const gwShadow = buildContactShadow(0.75, 0.75, 0.65);
  gwShadow.position.y = 0.005;
  gateway.add(gwShadow);

  const { sprite: gwHud, mat: gwHudMat } = makeTextSprite(['isiComms · BROKER MQTT / UDP'], {
    scale: 0.17,
    color: MIST_HEX,
  });
  gwHud.position.set(0, 2.62, 0);
  gateway.add(gwHud);

  const pulseArc = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(1.25, 1.05, -0.9),
    new THREE.Vector3(0.4, 1.65, -0.3),
    new THREE.Vector3(-0.4, 0.1, 0.0)
  );
  const pulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.06, 14, 14);
  for (let i = 0; i < 4; i++) {
    const pMat = new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.92,
    });
    const pMesh = new THREE.Mesh(pulseGeo, pMat);
    ch4Group.add(pMesh);
    pulses.push({ mesh: pMesh, off: i / 4 });
  }

  /* ==========================================================
     CAMERA RIG — Exact keyframes preserved
     ========================================================== */
  const CAMERA_KEYS = [
    { at: 0.00, pos: new THREE.Vector3(0, 0.85, 7.6), look: new THREE.Vector3(0, -0.05, 0) },
    { at: 0.25, pos: new THREE.Vector3(0, 0.95, 6.8), look: new THREE.Vector3(0, -0.15, 0) },
    { at: 0.45, pos: new THREE.Vector3(0, 1.65, 7.4), look: new THREE.Vector3(0, -0.35, 0) },
    { at: 0.66, pos: new THREE.Vector3(0, 1.85, 6.9), look: new THREE.Vector3(0, -0.35, 0) },
    { at: 0.92, pos: new THREE.Vector3(0, 1.25, 7.2), look: new THREE.Vector3(0, -0.15, 0) },
    { at: 1.00, pos: new THREE.Vector3(0, 1.35, 7.5), look: new THREE.Vector3(0, -0.15, 0) },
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

    // --- CHAPTER 0: HERO ---
    const ch0Alpha = 1 - smoothstep(0.12, 0.16, p);
    ch0Group.visible = ch0Alpha > 0.001;
    if (ch0Group.visible) {
      ch0Group.position.y = 0.1 - (1 - ch0Alpha) * 0.3;
      twinCore.rotation.y = 0.32 + Math.sin(t * 0.45) * 0.08 + p * 0.4;
      ch0CamA.labelMat.opacity = ch0Alpha;
      ch0CamB.labelMat.opacity = ch0Alpha;
      ch0HudMat.opacity = ch0Alpha;
      stereoRayMat.opacity = (0.42 + 0.15 * Math.sin(t * 3.0)) * ch0Alpha;
    }

    // --- CHAPTER 1: CALIBRER ---
    const ch1Alpha = smoothstep(0.16, 0.20, p) * (1 - smoothstep(0.32, 0.36, p));
    ch1Group.visible = ch1Alpha > 0.001;
    if (ch1Group.visible) {
      ch1Group.position.y = -0.1 - (1 - ch1Alpha) * 0.3;
      boardGroup.rotation.y = Math.sin(t * 0.5) * 0.08;
      calCamA.labelMat.opacity = ch1Alpha;
      calCamB.labelMat.opacity = ch1Alpha;
      resHudMat.opacity = ch1Alpha;
      calFrustumMat.opacity = (0.38 + 0.15 * Math.sin(t * 2.6)) * ch1Alpha;
    }

    // --- CHAPTER 2: DÉTECTER ---
    const ch2Alpha = smoothstep(0.36, 0.40, p) * (1 - smoothstep(0.52, 0.56, p));
    ch2Group.visible = ch2Alpha > 0.001;
    if (ch2Group.visible) {
      ch2Group.position.y = -(1 - ch2Alpha) * 0.3;
      const beltSpeed = 0.85;
      ch2Conv.scrollBelt(dt, beltSpeed);
      ch2Parcels.forEach((pItem) => {
        const curZ = ((pItem.baseZ + t * beltSpeed) % BELT_LEN) - BELT_LEN / 2;
        pItem.mesh.position.z = curZ;
        const lock = smoothstep(2.2, 0.5, Math.abs(curZ));
        pItem.boxMat.opacity = lock * 0.95 * ch2Alpha;
        pItem.labelMat.opacity = lock * ch2Alpha;
      });
      palHudMat.opacity = ch2Alpha;
      etaHudMat.opacity = ch2Alpha;

      const flipPeriod = 4.5;
      const centreFilled = Math.floor(t / flipPeriod) % 2 === 0;
      for (const cell of etaCells) {
        const isFull = cell.idx === 4 ? centreFilled : cell.filled;
        cell.box.visible = isFull;
        cell.fillMat.opacity = (isFull ? 0.28 : 0.05) * ch2Alpha;
      }
    }

    // --- CHAPTER 3: TRIANGULER & SUIVRE ---
    const ch3Alpha = smoothstep(0.56, 0.60, p) * (1 - smoothstep(0.75, 0.79, p));
    ch3Group.visible = ch3Alpha > 0.001;
    if (ch3Group.visible) {
      ch3Group.position.y = -0.1 - (1 - ch3Alpha) * 0.3;
      const trackU = clamp(
        smoothstep(0.58, 0.76, p) * 0.75 + (0.5 + 0.5 * Math.sin(t * 0.8)) * 0.25,
        0,
        1
      );
      trackCurve.getPointAt(trackU, _pt);
      trackedPallet.position.copy(_pt);

      const posAttr = dltRayGeo.getAttribute('position');
      const tx = _pt.x;
      const ty = _pt.y + 0.45;
      const tz = _pt.z;
      posAttr.setXYZ(0, -1.7, 1.45, -1.1);
      posAttr.setXYZ(1, tx, ty, tz);
      posAttr.setXYZ(2, 1.7, 1.45, -1.1);
      posAttr.setXYZ(3, tx, ty, tz);
      posAttr.needsUpdate = true;

      triApex.position.set(tx, ty, tz);
      triCamA.labelMat.opacity = ch3Alpha;
      triCamB.labelMat.opacity = ch3Alpha;
      trHudMat.opacity = ch3Alpha;
      zoneA.lMat.opacity = ch3Alpha;
      zoneB.lMat.opacity = ch3Alpha;
    }

    // --- CHAPTER 4: PUBLIER ---
    const ch4Alpha = smoothstep(0.79, 0.83, p);
    ch4Group.visible = ch4Alpha > 0.001;
    if (ch4Group.visible) {
      ch4Group.position.y = -0.1 - (1 - ch4Alpha) * 0.3;
      const agvZ = -0.2 + Math.sin(t * 0.65) * 1.45;
      agvGroup.position.z = agvZ;
      const wheelRot = agvZ / agv4.wheelR;
      agv4.agvWheels.forEach((w) => {
        w.rotation.x = wheelRot;
      });
      agv4.beaconMat.emissiveIntensity = 1.1 + Math.sin(t * 9.0) * 0.65;
      agv4.lidarBar.scale.x = 1.0 + Math.sin(t * 6) * 0.06;
      agvHudMat.opacity = ch4Alpha;
      gwHudMat.opacity = ch4Alpha;

      pulseArc.v2.set(-0.4, 0.1, agvZ);
      for (const pu of pulses) {
        const u = (t * 0.45 + pu.off) % 1;
        pulseArc.getPoint(u, _pt);
        pu.mesh.position.copy(_pt);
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
  if (window.console && console.warn) console.warn('[isi3d-scene] fallback:', err);
}
