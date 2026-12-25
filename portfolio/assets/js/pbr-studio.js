/* ============================================================
   PHOTOREALISTIC PBR STUDIO LIBRARY (pbr-studio.js)
   Zero-dependency procedural PBR texture synthesis, studio
   softbox HDRI environment lighting, and precision-engineered
   industrial 3D hardware builders for Three.js r160+.
   ============================================================ */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TOKENS = {
  ACCENT: 0xa3e635,
  ACCENT_HEX: '#A3E635',
  EMERALD: 0x34d399,
  EMERALD_HEX: '#34D399',
  CYAN: 0x38bdf8,
  CYAN_HEX: '#38BDF8',
  AMBER: 0xf59e0b,
  AMBER_HEX: '#F59E0B',
  ROSE: 0xf43f5e,
  ROSE_HEX: '#F43F5E',
  MIST: 0xf2f4f7,
  MIST_HEX: '#F2F4F7',
  FOG_COLOR: 0x050607,
};

/* ============================================================
   1. RENDERER & CUSTOM STUDIO SOFTBOX HDRI ENVIRONMENT
   ============================================================ */

export function configurePhotorealRenderer(renderer, width, height) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.physicallyCorrectLights = true;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('aria-hidden', 'true');
}

/**
 * Generates a rich photographic studio softbox environment map via PMREM.
 * Overhead diffusers, crisp cool/warm side strips, dark bounce floor, and
 * subtle cyan/emerald optical accents yield lifelike metallic & glass reflections.
 */
export function createStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x06080b);

  const addPanel = (w, h, color, intensity, pos, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Overhead wide photographic softbox (main specular highlight on curved barrels/hoods)
  addPanel(14, 7, 0xf8fbff, 3.4, [0, 9.5, 1.5], [0, 0, 0]);
  // Secondary overhead warm-neutral kicker strip
  addPanel(9, 2.2, 0xfff3e0, 2.5, [5.5, 6.5, 6.5], [0, 0, 0]);
  // Left vertical cool-white studio strip light (sculpts left edge of lenses & robots)
  addPanel(2.6, 10, 0xdbeafe, 2.8, [-9, 2.2, 4.5], [0, 0, 0]);
  // Right subtle rim strip with crisp cyan-emerald tint
  addPanel(2.2, 9, 0x99f6e4, 1.9, [9.5, 2.8, -2.5], [0, 0, 0]);
  // Back-left lime/volt optical accent strip (gives subtle brand specular kiss)
  addPanel(3.5, 5.5, 0xa3e635, 1.4, [-6.5, 3.8, -7.5], [0, 0, 0]);
  // Low front fill bounce card so dark undersides never crush to flat black
  addPanel(12, 4, 0x1f2937, 1.1, [0, -5.5, 6.5], [0, 0, 0]);
  // Back top hair light
  addPanel(10, 1.8, 0xe0f2fe, 2.4, [0, 7.5, -8.5], [0, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  // Clean up temp geometries/materials
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });

  return rt.texture;
}

/**
 * Adds balanced photographic 3-point + rim studio lighting with soft shadows
 * centered around stageX (e.g. -1.8).
 */
export function addStudioLighting(scene, stageX = -1.8) {
  // Subtle hemisphere fill (cool studio sky, dark charcoal floor bounce)
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0c1016, 0.72);
  scene.add(hemi);

  // Main Key Light with soft shadows focused on the 3D stage
  const key = new THREE.DirectionalLight(0xfffaf2, 2.45);
  key.position.set(stageX + 5.5, 8.8, 6.5);
  key.target.position.set(stageX, -0.3, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 24;
  const d = 5.2;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.00045;
  key.shadow.normalBias = 0.025;
  scene.add(key);
  scene.add(key.target);

  // Cool studio fill light from front-right
  const fill = new THREE.DirectionalLight(0x93c5fd, 0.95);
  fill.position.set(stageX + 6.0, 2.4, 5.5);
  scene.add(fill);

  // Crisp silhouette rim light from rear-left (subtle volt-emerald tint)
  const rim = new THREE.SpotLight(0xd9f99d, 4.5, 22, Math.PI / 3.4, 0.65, 1.2);
  rim.position.set(stageX - 5.2, 4.5, -4.8);
  rim.target.position.set(stageX, 0, 0);
  scene.add(rim);
  scene.add(rim.target);

  // Low cyan bounce kicker
  const kicker = new THREE.PointLight(0x38bdf8, 1.35, 16, 1.6);
  kicker.position.set(stageX + 3.2, -0.8, 3.2);
  scene.add(kicker);

  return { hemi, key, fill, rim, kicker };
}

/* ============================================================
   2. PROCEDURAL PBR TEXTURE SYNTHESIS (LAZILY CACHED)
   ============================================================ */

const _texCache = new Map();
function cached(key, factory) {
  if (!_texCache.has(key)) _texCache.set(key, factory());
  return _texCache.get(key);
}

// Deterministic pseudo-random so textures look crisp & consistent across reloads
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTex(cv, opts = {}) {
  const tex = new THREE.CanvasTexture(cv);
  if (opts.srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  tex.anisotropy = 4;
  return tex;
}

/** Soft optical bokeh / glow disc */
export function getSoftGlowTexture() {
  return cached('softGlow', () => {
    const s = 128;
    const cv = document.createElement('canvas');
    cv.width = s;
    cv.height = s;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(210,255,140,0.75)');
    g.addColorStop(0.6, 'rgba(163,230,53,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return finalizeTex(cv, { srgb: true });
  });
}

/** Soft rounded ground ambient-occlusion contact shadow */
export function getContactShadowTexture() {
  return cached('contactShadow', () => {
    const s = 256;
    const cv = document.createElement('canvas');
    cv.width = s;
    cv.height = s;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.08, s / 2, s / 2, s * 0.48);
    g.addColorStop(0, 'rgba(0,0,0,0.88)');
    g.addColorStop(0.45, 'rgba(0,0,0,0.52)');
    g.addColorStop(0.78, 'rgba(0,0,0,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return finalizeTex(cv, { srgb: false });
  });
}

/** Grounded contact shadow decal plane */
export function buildContactShadow(w, d, opacity = 0.72) {
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** Micro-bead-blasted dark anodized aluminum (camera housings, robot joints, brackets) */
export function getAnodizedMetalMaps() {
  return cached('anodizedMetal', () => {
    const s = 256;
    const rng = mulberry32(101);
    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    const imgB = bCtx.createImageData(s, s);

    const cvRough = document.createElement('canvas');
    cvRough.width = s;
    cvRough.height = s;
    const rCtx = cvRough.getContext('2d');
    const imgR = rCtx.createImageData(s, s);

    for (let i = 0; i < s * s; i++) {
      const n = rng();
      const b = Math.floor(110 + n * 45);
      const r = Math.floor(68 + n * 38);
      const k = i * 4;
      imgB.data[k] = imgB.data[k + 1] = imgB.data[k + 2] = b;
      imgB.data[k + 3] = 255;
      imgR.data[k] = imgR.data[k + 1] = imgR.data[k + 2] = r;
      imgR.data[k + 3] = 255;
    }
    bCtx.putImageData(imgB, 0, 0);
    rCtx.putImageData(imgR, 0, 0);
    return {
      bumpMap: finalizeTex(cvBump, { repeat: [3, 3] }),
      roughnessMap: finalizeTex(cvRough, { repeat: [3, 3] }),
    };
  });
}

/** Directional brushed aluminum (lens barrels, rollers, heatspreaders, clips) */
export function getBrushedMetalMaps() {
  return cached('brushedMetal', () => {
    const s = 256;
    const rng = mulberry32(202);
    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    const cvRough = document.createElement('canvas');
    cvRough.width = s;
    cvRough.height = s;
    const rCtx = cvRough.getContext('2d');
    rCtx.fillStyle = '#585858';
    rCtx.fillRect(0, 0, s, s);

    for (let y = 0; y < s; y++) {
      const v = Math.floor(105 + rng() * 55);
      bCtx.fillStyle = `rgb(${v},${v},${v})`;
      bCtx.fillRect(0, y, s, 1);

      const rv = Math.floor(55 + rng() * 50);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, s, 1);
    }
    // Fine lathe streaks
    for (let i = 0; i < 420; i++) {
      const y = rng() * s;
      const x = rng() * s;
      const len = 30 + rng() * 110;
      const lum = Math.floor(90 + rng() * 80);
      bCtx.fillStyle = `rgba(${lum},${lum},${lum},0.35)`;
      bCtx.fillRect(x, y, len, 1);
    }

    return {
      bumpMap: finalizeTex(cvBump, { repeat: [2, 2] }),
      roughnessMap: finalizeTex(cvRough, { repeat: [2, 2] }),
    };
  });
}

/** Machined precision knurling (focus & aperture rings on lenses) */
export function getKnurlMaps() {
  return cached('knurl', () => {
    const w = 512;
    const h = 128;
    const cvBump = document.createElement('canvas');
    cvBump.width = w;
    cvBump.height = h;
    const ctx = cvBump.getContext('2d');
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, w, h);

    // Fine vertical machined flutes with chamfered tops
    const ribs = 64;
    const step = w / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * step;
      const grad = ctx.createLinearGradient(x, 0, x + step, 0);
      grad.addColorStop(0.0, '#101010');
      grad.addColorStop(0.22, '#cfcfcf');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(0.78, '#cfcfcf');
      grad.addColorStop(1.0, '#101010');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 10, step, h - 20);
    }
    // Top & bottom beveled collar rims
    ctx.fillStyle = '#a0a0a0';
    ctx.fillRect(0, 0, w, 8);
    ctx.fillRect(0, h - 8, w, 8);

    return {
      bumpMap: finalizeTex(cvBump, { repeat: [2, 1] }),
    };
  });
}

/** Powder-coated industrial metal paint (subtle orange-peel texture for FANUC yellow & AGV) */
export function getPowderCoatMaps() {
  return cached('powderCoat', () => {
    const s = 256;
    const rng = mulberry32(303);
    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const ctx = cvBump.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3600; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const r = 1.2 + rng() * 2.4;
      const l = Math.floor(110 + rng() * 38);
      ctx.fillStyle = `rgba(${l},${l},${l},0.35)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return {
      bumpMap: finalizeTex(cvBump, { repeat: [4, 4] }),
    };
  });
}

/** Epoxy-sealed industrial concrete warehouse floor */
export function getConcreteFloorMaps() {
  return cached('concreteFloor', () => {
    const s = 512;
    const rng = mulberry32(404);
    const cvCol = document.createElement('canvas');
    cvCol.width = s;
    cvCol.height = s;
    const cCtx = cvCol.getContext('2d');
    cCtx.fillStyle = '#0e1116';
    cCtx.fillRect(0, 0, s, s);

    const cvRough = document.createElement('canvas');
    cvRough.width = s;
    cvRough.height = s;
    const rCtx = cvRough.getContext('2d');
    rCtx.fillStyle = '#7c7c7c';
    rCtx.fillRect(0, 0, s, s);

    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    // Subtle troweled epoxy clouds & micro-polish variation (low-contrast, realistic concrete)
    for (let i = 0; i < 220; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const rad = 28 + rng() * 110;
      const dark = rng() > 0.5;
      const g = cCtx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, dark ? 'rgba(6,8,12,0.07)' : 'rgba(30,37,48,0.065)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cCtx.fillStyle = g;
      cCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

      const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
      const rv = dark ? 95 : 138;
      rg.addColorStop(0, `rgba(${rv},${rv},${rv},0.20)`);
      rg.addColorStop(1, 'rgba(128,128,128,0)');
      rCtx.fillStyle = rg;
      rCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }

    // Fine concrete aggregate micro-speckle
    for (let i = 0; i < 6500; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const v = Math.floor(108 + rng() * 44);
      bCtx.fillStyle = `rgba(${v},${v},${v},0.3)`;
      bCtx.fillRect(x, y, 2, 2);
    }

    // Crisp hairline concrete slab expansion joints
    cCtx.strokeStyle = 'rgba(4,5,8,0.42)';
    cCtx.lineWidth = 1.5;
    cCtx.strokeRect(1, 1, s - 2, s - 2);
    bCtx.strokeStyle = '#525252';
    bCtx.lineWidth = 2;
    bCtx.strokeRect(1, 1, s - 2, s - 2);

    return {
      map: finalizeTex(cvCol, { srgb: true, repeat: [4, 4] }),
      roughnessMap: finalizeTex(cvRough, { repeat: [4, 4] }),
      bumpMap: finalizeTex(cvBump, { repeat: [4, 4] }),
    };
  });
}

/** Ribbed industrial PVC/rubber conveyor belt (tileable & scrollable along V) */
export function getRubberBeltMaps() {
  return cached('rubberBelt', () => {
    const w = 256;
    const h = 256;
    const rng = mulberry32(505);
    const cvCol = document.createElement('canvas');
    cvCol.width = w;
    cvCol.height = h;
    const cCtx = cvCol.getContext('2d');
    cCtx.fillStyle = '#15181e';
    cCtx.fillRect(0, 0, w, h);

    const cvBump = document.createElement('canvas');
    cvBump.width = w;
    cvBump.height = h;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#505050';
    bCtx.fillRect(0, 0, w, h);

    // Subtle rubber weave & transverse grip cleats
    for (let y = 0; y < h; y += 32) {
      cCtx.fillStyle = '#1d222a';
      cCtx.fillRect(0, y, w, 6);
      cCtx.fillStyle = '#0d1014';
      cCtx.fillRect(0, y + 6, w, 3);

      bCtx.fillStyle = '#d8d8d8';
      bCtx.fillRect(0, y, w, 5);
      bCtx.fillStyle = '#202020';
      bCtx.fillRect(0, y + 5, w, 3);
    }
    // Slight wear tracks along belt center from sliding parcels
    const wearGrad = cCtx.createLinearGradient(0, 0, w, 0);
    wearGrad.addColorStop(0, 'rgba(0,0,0,0.2)');
    wearGrad.addColorStop(0.25, 'rgba(42,48,58,0.18)');
    wearGrad.addColorStop(0.5, 'rgba(52,58,68,0.24)');
    wearGrad.addColorStop(0.75, 'rgba(42,48,58,0.18)');
    wearGrad.addColorStop(1, 'rgba(0,0,0,0.2)');
    cCtx.fillStyle = wearGrad;
    cCtx.fillRect(0, 0, w, h);

    // Rubber micro-grain
    for (let i = 0; i < 3200; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const v = Math.floor(70 + rng() * 80);
      bCtx.fillStyle = `rgba(${v},${v},${v},0.3)`;
      bCtx.fillRect(x, y, 2, 2);
    }

    return {
      map: finalizeTex(cvCol, { srgb: true, repeat: [1, 7] }),
      bumpMap: finalizeTex(cvBump, { repeat: [1, 7] }),
    };
  });
}

/** Realistic kraft corrugated cardboard (fiber streaks + subtle flute ridges) */
export function getCardboardMaps() {
  return cached('cardboard', () => {
    const s = 512;
    const rng = mulberry32(606);
    const cvCol = document.createElement('canvas');
    cvCol.width = s;
    cvCol.height = s;
    const cCtx = cvCol.getContext('2d');
    cCtx.fillStyle = '#b98b59';
    cCtx.fillRect(0, 0, s, s);

    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    // Subtle corrugation ribs
    for (let y = 0; y < s; y += 8) {
      cCtx.fillStyle = 'rgba(72,48,24,0.06)';
      cCtx.fillRect(0, y, s, 3);
      bCtx.fillStyle = '#989898';
      bCtx.fillRect(0, y, s, 4);
      bCtx.fillStyle = '#6c6c6c';
      bCtx.fillRect(0, y + 4, s, 4);
    }
    // Kraft paper fibers & organic tonal mottling
    for (let i = 0; i < 5000; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const len = 4 + rng() * 18;
      const dark = rng() > 0.45;
      cCtx.fillStyle = dark ? 'rgba(84,54,28,0.14)' : 'rgba(222,188,142,0.13)';
      cCtx.fillRect(x, y, len, 1.5);
    }
    // Subtle dark fold crease & handling marks near borders
    cCtx.strokeStyle = 'rgba(65,42,20,0.28)';
    cCtx.lineWidth = 8;
    cCtx.strokeRect(4, 4, s - 8, s - 8);

    // Crisp printed logistics handling icons in lower corner
    cCtx.fillStyle = 'rgba(42,28,16,0.58)';
    cCtx.font = '700 22px "JetBrains Mono", monospace';
    cCtx.fillText('HANDLE WITH CARE  ↑↑', 34, s - 40);
    cCtx.strokeStyle = 'rgba(42,28,16,0.45)';
    cCtx.lineWidth = 3;
    cCtx.strokeRect(30, s - 68, 285, 42);

    return {
      map: finalizeTex(cvCol, { srgb: true }),
      bumpMap: finalizeTex(cvBump, {}),
    };
  });
}

/** Crinkled glossy polyethylene logistics polybag */
export function getPolybagMaps() {
  return cached('polybag', () => {
    const s = 512;
    const rng = mulberry32(707);
    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    // Diagonal tension creases & soft folds like a stuffed mailer bag
    for (let i = 0; i < 65; i++) {
      const x1 = rng() * s;
      const y1 = rng() * s;
      const angle = (rng() - 0.5) * Math.PI;
      const len = 70 + rng() * 190;
      const x2 = x1 + Math.cos(angle) * len;
      const y2 = y1 + Math.sin(angle) * len;
      bCtx.strokeStyle = i % 2 === 0 ? 'rgba(235,235,235,0.24)' : 'rgba(25,25,25,0.24)';
      bCtx.lineWidth = 6 + rng() * 14;
      bCtx.lineCap = 'round';
      bCtx.beginPath();
      bCtx.moveTo(x1, y1);
      bCtx.quadraticCurveTo((x1 + x2) * 0.5 + (rng() - 0.5) * 40, (y1 + y2) * 0.5 + (rng() - 0.5) * 40, x2, y2);
      bCtx.stroke();
    }
    return {
      bumpMap: finalizeTex(cvBump, {}),
    };
  });
}

/** Crisp printed courier shipping barcode label */
export function getShippingLabelTexture(variant = 0) {
  return cached('shipLabel_' + variant, () => {
    const w = 256;
    const h = 160;
    const rng = mulberry32(800 + variant * 17);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');

    ctx.fillStyle = '#f4f2ec';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a1d22';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Top logistics header
    ctx.fillStyle = '#111418';
    ctx.fillRect(14, 14, w - 28, 28);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText(variant % 2 === 0 ? 'EXP · PRIORITY FR-69' : 'HUB · LYON-SUD 04', 22, 33);

    // Routing text
    ctx.fillStyle = '#111418';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(variant % 2 === 0 ? 'ZONE A-14  ·  4.2 kg' : 'SORT L-07  ·  1.1 kg', 20, 66);

    // Authentic variable-width barcode bars
    let bx = 22;
    while (bx < w - 26) {
      const bw = 2 + Math.floor(rng() * 5);
      const gap = 2 + Math.floor(rng() * 4);
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(bx, 80, bw, 52);
      bx += bw + gap;
    }
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('00384920194857210' + variant, 34, 145);

    return finalizeTex(cv, { srgb: true });
  });
}

/** Natural timber wood grain for Euro-pallets */
export function getWoodPalletMaps() {
  return cached('woodPallet', () => {
    const s = 512;
    const rng = mulberry32(909);
    const cvCol = document.createElement('canvas');
    cvCol.width = s;
    cvCol.height = s;
    const cCtx = cvCol.getContext('2d');
    cCtx.fillStyle = '#9c774c';
    cCtx.fillRect(0, 0, s, s);

    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    for (let y = 0; y < s; y += 2) {
      const wave = Math.sin(y * 0.06) * 14 + (rng() - 0.5) * 16;
      const r = Math.min(255, Math.max(0, Math.floor(150 + wave)));
      const g = Math.min(255, Math.max(0, Math.floor(114 + wave * 0.8)));
      const b = Math.min(255, Math.max(0, Math.floor(72 + wave * 0.6)));
      cCtx.fillStyle = `rgb(${r},${g},${b})`;
      cCtx.fillRect(0, y, s, 2);

      const bv = Math.floor(115 + (rng() - 0.5) * 45);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(0, y, s, 2);
    }
    // Wood knots & weathered grain lines
    for (let i = 0; i < 6; i++) {
      const kx = rng() * s;
      const ky = rng() * s;
      const kr = 8 + rng() * 14;
      const g = cCtx.createRadialGradient(kx, ky, 1, kx, ky, kr);
      g.addColorStop(0, 'rgba(62,40,18,0.65)');
      g.addColorStop(1, 'rgba(62,40,18,0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.ellipse(kx, ky, kr * 2.2, kr * 0.85, 0, 0, Math.PI * 2);
      cCtx.fill();
    }

    return {
      map: finalizeTex(cvCol, { srgb: true, repeat: [1, 1] }),
      bumpMap: finalizeTex(cvBump, {}),
    };
  });
}

/** High-density ENIG dark-emerald PCB with copper traces, gold vias & silkscreen */
export function getPcbMaps() {
  return cached('pcbMaps', () => {
    const s = 512;
    const rng = mulberry32(1010);
    const cvCol = document.createElement('canvas');
    cvCol.width = s;
    cvCol.height = s;
    const cCtx = cvCol.getContext('2d');
    cCtx.fillStyle = '#071b13';
    cCtx.fillRect(0, 0, s, s);

    const cvBump = document.createElement('canvas');
    cvBump.width = s;
    cvBump.height = s;
    const bCtx = cvBump.getContext('2d');
    bCtx.fillStyle = '#606060';
    bCtx.fillRect(0, 0, s, s);

    // Subtle ground-plane copper traces under soldermask
    cCtx.strokeStyle = '#0e3626';
    bCtx.strokeStyle = '#b0b0b0';
    cCtx.lineWidth = 3;
    bCtx.lineWidth = 3;
    for (let i = 0; i < 72; i++) {
      const x1 = Math.floor(rng() * 32) * 16;
      const y1 = Math.floor(rng() * 32) * 16;
      const dx = (Math.floor(rng() * 7) - 3) * 24;
      const dy = (Math.floor(rng() * 7) - 3) * 24;
      cCtx.beginPath();
      cCtx.moveTo(x1, y1);
      cCtx.lineTo(x1 + dx, y1);
      cCtx.lineTo(x1 + dx + dy * 0.5, y1 + dy);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x1, y1);
      bCtx.lineTo(x1 + dx, y1);
      bCtx.lineTo(x1 + dx + dy * 0.5, y1 + dy);
      bCtx.stroke();
    }

    // Gold ENIG via pads
    for (let i = 0; i < 140; i++) {
      const vx = 24 + rng() * (s - 48);
      const vy = 24 + rng() * (s - 48);
      cCtx.fillStyle = '#d4af37';
      cCtx.beginPath();
      cCtx.arc(vx, vy, 3.2, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.fillStyle = '#050807';
      cCtx.beginPath();
      cCtx.arc(vx, vy, 1.4, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = '#e0e0e0';
      bCtx.beginPath();
      bCtx.arc(vx, vy, 3.2, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Silkscreen perimeter markings
    cCtx.strokeStyle = 'rgba(220,235,225,0.28)';
    cCtx.lineWidth = 2;
    cCtx.strokeRect(12, 12, s - 24, s - 24);
    cCtx.fillStyle = 'rgba(220,235,225,0.45)';
    cCtx.font = '600 12px "JetBrains Mono", monospace';
    cCtx.fillText('REV 4.2 · EDGE-AI SOM · ENIG', 22, 32);

    return {
      map: finalizeTex(cvCol, { srgb: true }),
      bumpMap: finalizeTex(cvBump, {}),
    };
  });
}

/** Individual gold SO-DIMM / PCIe edge connector fingers */
export function getGoldPinsTexture() {
  return cached('goldPins', () => {
    const w = 512;
    const h = 64;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#091811';
    ctx.fillRect(0, 0, w, h);

    const pinCount = 64;
    const step = w / pinCount;
    for (let i = 0; i < pinCount; i++) {
      if (i === 24 || i === 25) continue; // alignment notch gap
      const grad = ctx.createLinearGradient(0, 6, 0, h - 6);
      grad.addColorStop(0, '#f3d46a');
      grad.addColorStop(0.5, '#d4af37');
      grad.addColorStop(1, '#9c781d');
      ctx.fillStyle = grad;
      ctx.fillRect(i * step + 1.5, 6, step - 3, h - 12);
    }
    return finalizeTex(cv, { srgb: true });
  });
}

/** Industrial black & amber diagonal hazard chevron stripe */
export function getHazardStripeTexture() {
  return cached('hazardStripe', () => {
    const w = 512;
    const h = 64;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111419';
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + 24, h);
      ctx.lineTo(x + 24 + h * 0.75, 0);
      ctx.lineTo(x + h * 0.75, 0);
      ctx.closePath();
      ctx.fill();
    }
    return finalizeTex(cv, { srgb: true, repeat: [2, 1] });
  });
}

/** Tactile cotton-paper fiber bump map (for IziFiller physical forms) */
export function getPaperFiberBumpTexture() {
  return cached('paperBump', () => {
    const s = 256;
    const rng = mulberry32(1111);
    const cv = document.createElement('canvas');
    cv.width = s;
    cv.height = s;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const v = Math.floor(110 + rng() * 38);
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.fillRect(x, y, 1 + rng() * 3, 1 + rng() * 2);
    }
    return finalizeTex(cv, { repeat: [3, 4] });
  });
}

/* ============================================================
   3. SHARED HUD TEXT SPRITE HELPER
   ============================================================ */

export function makeTextSprite(lines, opts = {}) {
  const scale = opts.scale || 0.22;
  const color = opts.color || TOKENS.ACCENT_HEX;
  const font = opts.font || '600 34px "JetBrains Mono", monospace';
  const bg = opts.bg || 'rgba(6, 9, 13, 0.86)';
  const border = opts.border || 'rgba(163, 230, 53, 0.55)';

  const cv = document.createElement('canvas');
  let ctx = cv.getContext('2d');
  ctx.font = font;
  let maxW = 0;
  lines.forEach((l) => {
    const w = ctx.measureText(l).width;
    if (w > maxW) maxW = w;
  });
  cv.width = Math.max(520, Math.ceil(maxW + 76));
  cv.height = 116 * lines.length + 18;
  ctx = cv.getContext('2d');

  // Frosted dark glass pill
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(8, 8, cv.width - 16, cv.height - 16, 16);
  ctx.fill();
  ctx.stroke();

  // Top 1px specular glass highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, 12);
  ctx.lineTo(cv.width - 26, 12);
  ctx.stroke();

  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  lines.forEach((line, idx) => {
    ctx.fillText(line, 34, 66 + idx * 100);
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: opts.depthTest !== undefined ? opts.depthTest : false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale * (cv.width / cv.height), scale, 1);
  return { sprite, mat };
}

/* ============================================================
   4. HIGH-FIDELITY PHOTOREALISTIC 3D HARDWARE BUILDERS
   ============================================================ */

/**
 * Helper to place a ring of precision hex socket cap bolts around a flange.
 */
export function addBoltRing(parent, radius, count, yOrZ, axis = 'y', boltR = 0.028, mat = null) {
  const boltMat =
    mat ||
    new THREE.MeshStandardMaterial({
      color: 0x8d97a5,
      metalness: 0.92,
      roughness: 0.24,
    });
  const boltGeo = new THREE.CylinderGeometry(boltR, boltR, boltR * 1.4, 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const b = new THREE.Mesh(boltGeo, boltMat);
    if (axis === 'y') {
      b.position.set(Math.cos(a) * radius, yOrZ, Math.sin(a) * radius);
    } else if (axis === 'z') {
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(a) * radius, Math.sin(a) * radius, yOrZ);
    } else {
      b.rotation.z = Math.PI / 2;
      b.position.set(yOrZ, Math.cos(a) * radius, Math.sin(a) * radius);
    }
    parent.add(b);
  }
}

/**
 * Builds an ultra-realistic, multi-element C-Mount Machine Vision Lens + CMOS Sensor.
 * Preserves the exact bounding volume & origin of the original Chapter 0 lens!
 */
export function buildPhotorealLensAssembly(opts = {}) {
  const ringLabel =
    opts.ringLabel || 'ATANDA VISION OPTICS · 16mm F/1.4 C-MOUNT · MULTI-COATED · ';
  const scale = opts.scale || 1.0;

  const assembly = new THREE.Group();
  assembly.scale.setScalar(scale);

  const anodized = getAnodizedMetalMaps();
  const brushed = getBrushedMetalMaps();
  const knurl = getKnurlMaps();
  const pcbMaps = getPcbMaps();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x101318,
    metalness: 0.88,
    roughness: 0.34,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.004,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
    transparent: true,
    opacity: 1,
  });

  const satinSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0xbac4d0,
    metalness: 0.95,
    roughness: 0.22,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
    transparent: true,
    opacity: 1,
  });

  const knurlMat = new THREE.MeshPhysicalMaterial({
    color: 0x181c24,
    metalness: 0.84,
    roughness: 0.42,
    bumpMap: knurl.bumpMap,
    bumpScale: 0.032,
    clearcoat: 0.18,
    transparent: true,
    opacity: 1,
  });

  const matteBaffleMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    metalness: 0.25,
    roughness: 0.92,
    transparent: true,
    opacity: 1,
  });

  const irisBladeMat = new THREE.MeshPhysicalMaterial({
    color: 0x222833,
    metalness: 0.82,
    roughness: 0.36,
    clearcoat: 0.2,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  // High-performance physical optical glass with iridescent AR multi-coating & studio reflections
  // (avoids expensive extra full-scene transmission render pass while revealing the inner 9-blade iris)
  const frontGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1f29,
    metalness: 0.16,
    roughness: 0.02,
    ior: 1.54,
    reflectivity: 1.0,
    envMapIntensity: 2.4,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 1.0,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: [230, 520],
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });

  const innerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f2d36,
    metalness: 0.18,
    roughness: 0.03,
    ior: 1.62,
    reflectivity: 0.95,
    envMapIntensity: 2.0,
    clearcoat: 1.0,
    iridescence: 1.0,
    iridescenceIOR: 1.44,
    iridescenceThicknessRange: [320, 580],
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });

  const accentTrimMat = new THREE.MeshStandardMaterial({
    color: TOKENS.ACCENT,
    emissive: TOKENS.ACCENT,
    emissiveIntensity: 0.85,
    metalness: 0.5,
    roughness: 0.25,
    transparent: true,
    opacity: 1,
  });

  const redIndexMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    transparent: true,
    opacity: 1,
  });

  const fadeMaterials = [
    bodyMat,
    satinSteelMat,
    knurlMat,
    matteBaffleMat,
    irisBladeMat,
    frontGlassMat,
    innerGlassMat,
    accentTrimMat,
    redIndexMat,
  ];

  // 1. Stepped precision-turned aluminum barrel profile (LatheGeometry around Y, rotated to Z)
  const profilePts = [
    new THREE.Vector2(0.76, -0.96), // Rear C-mount threaded flange
    new THREE.Vector2(0.82, -0.96),
    new THREE.Vector2(0.82, -0.82),
    new THREE.Vector2(1.06, -0.78), // Mounting shoulder
    new THREE.Vector2(1.22, -0.68),
    new THREE.Vector2(1.24, -0.45),
    new THREE.Vector2(1.22, -0.42),
    new THREE.Vector2(1.22, 0.08),
    new THREE.Vector2(1.25, 0.12),
    new THREE.Vector2(1.25, 0.62),
    new THREE.Vector2(1.28, 0.72), // Front stepped filter bezel
    new THREE.Vector2(1.28, 0.96),
    new THREE.Vector2(1.19, 0.98),
    new THREE.Vector2(1.08, 0.90), // Recessed inner lip
    new THREE.Vector2(1.02, 0.72),
    new THREE.Vector2(0.95, 0.25), // Internal optical tube
    new THREE.Vector2(0.82, -0.65),
  ];
  const barrelGeo = new THREE.LatheGeometry(profilePts, 64);
  const barrel = new THREE.Mesh(barrelGeo, bodyMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  assembly.add(barrel);

  // Machined stainless C-mount rear bayonet flange
  const cMountFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.86, 0.14, 48),
    satinSteelMat
  );
  cMountFlange.rotation.x = Math.PI / 2;
  cMountFlange.position.z = -0.86;
  assembly.add(cMountFlange);

  // Fine anodized chamfers (metallic silver rings catching studio highlights)
  for (const [rz, rr] of [
    [-0.44, 1.245],
    [0.10, 1.255],
    [0.68, 1.285],
    [0.96, 1.255],
  ]) {
    const chamfer = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.011, 10, 64), satinSteelMat);
    chamfer.position.z = rz;
    assembly.add(chamfer);
  }

  // 2. Knurled Focus Ring + Engraved Distance Scale Band
  const focusRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.30, 1.30, 0.42, 64, 1, true),
    knurlMat
  );
  focusRing.rotation.x = Math.PI / 2;
  focusRing.position.z = -0.18;
  focusRing.castShadow = true;
  assembly.add(focusRing);

  // Engraved distance / f-stop scale wrap texture
  const scaleCv = document.createElement('canvas');
  scaleCv.width = 1024;
  scaleCv.height = 128;
  const sCtx = scaleCv.getContext('2d');
  sCtx.fillStyle = '#0f1217';
  sCtx.fillRect(0, 0, 1024, 128);
  sCtx.strokeStyle = 'rgba(242,244,247,0.72)';
  sCtx.fillStyle = '#f2f4f7';
  sCtx.font = '600 26px "JetBrains Mono", monospace';
  sCtx.textAlign = 'center';
  const marks = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '0.3m', '0.5m', '1m', '2m', '5m', '∞'];
  for (let i = 0; i < marks.length; i++) {
    const x = 42 + i * 71;
    sCtx.fillStyle = i === 0 ? TOKENS.ACCENT_HEX : '#e5e7eb';
    sCtx.fillText(marks[i], x, 64);
    sCtx.lineWidth = 3;
    sCtx.beginPath();
    sCtx.moveTo(x, 82);
    sCtx.lineTo(x, 114);
    sCtx.stroke();
  }
  const scaleTex = finalizeTex(scaleCv, { srgb: true });
  const scaleRingMat = new THREE.MeshPhysicalMaterial({
    map: scaleTex,
    metalness: 0.72,
    roughness: 0.35,
    transparent: true,
    opacity: 1,
  });
  fadeMaterials.push(scaleRingMat);
  const scaleBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.265, 1.265, 0.2, 64, 1, true),
    scaleRingMat
  );
  scaleBand.rotation.x = Math.PI / 2;
  scaleBand.position.z = 0.16;
  assembly.add(scaleBand);

  // Knurled Aperture Ring
  const apertureRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.29, 1.29, 0.28, 64, 1, true),
    knurlMat
  );
  apertureRing.rotation.x = Math.PI / 2;
  apertureRing.position.z = 0.44;
  assembly.add(apertureRing);

  // Machined industrial locking thumbscrews on focus & aperture rings
  for (const [tz, angle] of [
    [-0.18, 0.85],
    [0.44, 0.55],
  ]) {
    const screwGrp = new THREE.Group();
    screwGrp.rotation.z = angle;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 16), satinSteelMat);
    stem.position.y = 1.36;
    screwGrp.add(stem);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 20), knurlMat);
    knob.position.y = 1.46;
    screwGrp.add(knob);
    screwGrp.position.z = tz;
    assembly.add(screwGrp);
  }

  // Volt-lime signature optical ring & red alignment dot
  const focusStripe = new THREE.Mesh(new THREE.TorusGeometry(1.275, 0.014, 10, 64), accentTrimMat);
  focusStripe.position.z = 0.05;
  assembly.add(focusStripe);

  const redDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), redIndexMat);
  redDot.position.set(0, 1.265, -0.56);
  assembly.add(redDot);

  // 3. Engraved Front Retaining Ring
  const ringCv = document.createElement('canvas');
  ringCv.width = 1024;
  ringCv.height = 1024;
  const rCtx = ringCv.getContext('2d');
  rCtx.translate(512, 512);
  rCtx.fillStyle = 'rgba(235, 240, 245, 0.85)';
  rCtx.font = '600 32px "JetBrains Mono", monospace';
  rCtx.textAlign = 'center';
  rCtx.textBaseline = 'middle';
  const step = (Math.PI * 2) / ringLabel.length;
  for (let i = 0; i < ringLabel.length; i++) {
    rCtx.save();
    rCtx.rotate(-Math.PI / 2 + i * step);
    rCtx.translate(0, -458);
    rCtx.fillText(ringLabel[i], 0, 0);
    rCtx.restore();
  }
  // Filter thread micro-grooves
  rCtx.strokeStyle = 'rgba(255,255,255,0.14)';
  rCtx.lineWidth = 2;
  for (let rad = 415; rad <= 495; rad += 14) {
    rCtx.beginPath();
    rCtx.arc(0, 0, rad, 0, Math.PI * 2);
    rCtx.stroke();
  }
  const textRingMat = new THREE.MeshBasicMaterial({
    map: finalizeTex(ringCv, { srgb: true }),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  fadeMaterials.push(textRingMat);
  const textRing = new THREE.Mesh(new THREE.RingGeometry(0.99, 1.20, 64), textRingMat);
  textRing.position.z = 0.935;
  assembly.add(textRing);

  // 4. Internal Matte Baffle Tube + 9-Blade Mechanical Iris Diaphragm
  const innerBaffle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.78, 1.5, 48, 1, true),
    matteBaffleMat
  );
  innerBaffle.rotation.x = Math.PI / 2;
  innerBaffle.position.z = 0.08;
  assembly.add(innerBaffle);

  // Stepped anti-reflection baffle rings inside barrel (subtle metallic edge catch)
  for (let i = 0; i < 4; i++) {
    const bRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92 - i * 0.05, 0.015, 8, 48),
      i === 0 ? satinSteelMat : irisBladeMat
    );
    bRing.position.z = 0.65 - i * 0.24;
    assembly.add(bRing);
  }

  // 9-blade overlapping iris diaphragm visible right behind the multi-coated front glass!
  const irisGroup = new THREE.Group();
  irisGroup.position.z = 0.32;
  assembly.add(irisGroup);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.32, -0.02);
  bladeShape.quadraticCurveTo(0.68, 0.16, 0.90, 0.45);
  bladeShape.lineTo(0.60, 0.64);
  bladeShape.quadraticCurveTo(0.36, 0.36, 0.20, 0.20);
  bladeShape.closePath();
  const bladeGeo = new THREE.ShapeGeometry(bladeShape, 12);
  const bladeOutlinePts = bladeShape.getPoints(16).map((p) => new THREE.Vector3(p.x, p.y, 0.001));
  bladeOutlinePts.push(bladeOutlinePts[0]);
  const bladeOutlineGeo = new THREE.BufferGeometry().setFromPoints(bladeOutlinePts);
  const bladeEdgeMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.28,
  });
  fadeMaterials.push(bladeEdgeMat);
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(bladeGeo, irisBladeMat);
    b.rotation.z = (i / 9) * Math.PI * 2;
    b.position.z = i * 0.0025;
    b.add(new THREE.Line(bladeOutlineGeo, bladeEdgeMat));
    irisGroup.add(b);
  }

  // 5. Multi-Element Transmissive Optical Glass (Front Convex + Inner Meniscus + Rear Element)
  const frontDomeGeo = new THREE.SphereGeometry(2.65, 64, 36, 0, Math.PI * 2, 0, 0.39);
  frontDomeGeo.translate(0, -2.44, 0);
  const frontGlass = new THREE.Mesh(frontDomeGeo, frontGlassMat);
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.z = 0.69;
  assembly.add(frontGlass);

  const midDomeGeo = new THREE.SphereGeometry(2.0, 48, 24, 0, Math.PI * 2, 0, 0.41);
  midDomeGeo.translate(0, -1.83, 0);
  const midGlass = new THREE.Mesh(midDomeGeo, innerGlassMat);
  midGlass.rotation.x = Math.PI / 2;
  midGlass.position.z = 0.44;
  assembly.add(midGlass);

  const rearGlass = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), innerGlassMat);
  rearGlass.position.z = -0.15;
  assembly.add(rearGlass);

  // Subtle internal deep cyan/emerald optical core glow behind iris
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: TOKENS.EMERALD,
    map: getSoftGlowTexture(),
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  fadeMaterials.push(coreGlowMat);
  const coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), coreGlowMat);
  coreGlow.position.z = 0.14;
  assembly.add(coreGlow);

  // 6. Photorealistic CMOS Sensor PCB Module Behind Lens
  const cmosGroup = new THREE.Group();
  cmosGroup.position.z = -1.24;
  assembly.add(cmosGroup);

  const cmosPcbMat = new THREE.MeshPhysicalMaterial({
    map: pcbMaps.map,
    bumpMap: pcbMaps.bumpMap,
    bumpScale: 0.008,
    roughness: 0.42,
    metalness: 0.28,
    clearcoat: 0.35,
    transparent: true,
    opacity: 1,
  });
  fadeMaterials.push(cmosPcbMat);
  const cmosPcb = new THREE.Mesh(new RoundedBoxGeometry(1.72, 1.50, 0.09, 3, 0.02), cmosPcbMat);
  cmosPcb.castShadow = true;
  cmosGroup.add(cmosPcb);

  // Ceramic LCC sensor carrier frame
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    metalness: 0.35,
    roughness: 0.48,
    transparent: true,
    opacity: 1,
  });
  fadeMaterials.push(ceramicMat);
  const carrier = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.96, 0.08, 3, 0.015), ceramicMat);
  carrier.position.z = 0.06;
  cmosGroup.add(carrier);

  // Iridescent micro-lens Bayer Silicon Sensor Die!
  const bayerCv = document.createElement('canvas');
  bayerCv.width = 256;
  bayerCv.height = 256;
  const bCtx = bayerCv.getContext('2d');
  bCtx.fillStyle = '#091114';
  bCtx.fillRect(0, 0, 256, 256);
  const sz = 12;
  for (let x = 0; x < 256; x += sz) {
    for (let y = 0; y < 256; y += sz) {
      const m = ((x / sz) % 2) * 2 + ((y / sz) % 2);
      bCtx.fillStyle =
        m === 0
          ? 'rgba(52,211,153,0.45)'
          : m === 3
          ? 'rgba(56,189,248,0.42)'
          : 'rgba(163,230,53,0.34)';
      bCtx.fillRect(x + 1, y + 1, sz - 2, sz - 2);
    }
  }
  const cmosDieMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1716,
    map: finalizeTex(bayerCv, { srgb: true }),
    metalness: 0.82,
    roughness: 0.08,
    clearcoat: 1.0,
    iridescence: 1.0,
    iridescenceIOR: 1.65,
    iridescenceThicknessRange: [260, 580],
    emissive: TOKENS.EMERALD,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 1,
  });
  fadeMaterials.push(cmosDieMat);
  const cmosDie = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.74), cmosDieMat);
  cmosDie.position.z = 0.105;
  cmosGroup.add(cmosDie);

  // Gold bond pads & SMD components around PCB perimeter
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b54a,
    metalness: 0.94,
    roughness: 0.2,
    transparent: true,
    opacity: 1,
  });
  fadeMaterials.push(goldMat);
  const smdGeo = new THREE.BoxGeometry(0.09, 0.05, 0.04);
  for (let i = -3; i <= 3; i++) {
    const cTop = new THREE.Mesh(smdGeo, i % 2 === 0 ? goldMat : ceramicMat);
    cTop.position.set(i * 0.2, 0.62, 0.06);
    cmosGroup.add(cTop);
    const cBot = new THREE.Mesh(smdGeo, i % 2 === 0 ? ceramicMat : goldMat);
    cBot.position.set(i * 0.2, -0.62, 0.06);
    cmosGroup.add(cBot);
  }
  // 4 Corner stainless mounting screws on PCB
  for (const sx of [-0.74, 0.74]) {
    for (const sy of [-0.63, 0.63]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), satinSteelMat);
      scr.rotation.x = Math.PI / 2;
      scr.position.set(sx, sy, 0.02);
      cmosGroup.add(scr);
    }
  }

  return {
    assembly,
    irisGroup,
    setOpacity(alpha) {
      for (const m of fadeMaterials) {
        if (m === frontGlassMat) m.opacity = 0.32 * alpha;
        else if (m === innerGlassMat) m.opacity = 0.26 * alpha;
        else if (m === coreGlowMat) m.opacity = 0.28 * alpha;
        else if (m === textRingMat) m.opacity = 0.92 * alpha;
        else if (m === bladeEdgeMat) m.opacity = 0.55 * alpha;
        else m.opacity = alpha;
      }
    },
  };
}

/**
 * Builds an authentic GigE PoE Industrial Machine Vision Camera (Basler/Hikrobot style)
 * with finned extruded aluminum body, C-mount lens, iridescent AR glass, mounting yoke & status LED.
 */
export function buildIndustrialCamera(labelStr) {
  const anodized = getAnodizedMetalMaps();
  const brushed = getBrushedMetalMaps();
  const knurl = getKnurlMaps();

  const unit = new THREE.Group();

  const housingMat = new THREE.MeshPhysicalMaterial({
    color: 0x181e26,
    metalness: 0.86,
    roughness: 0.34,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.004,
    clearcoat: 0.25,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: 0x262f3b,
    metalness: 0.88,
    roughness: 0.28,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.004,
  });
  const lensBarrelMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d1015,
    metalness: 0.9,
    roughness: 0.3,
    bumpMap: knurl.bumpMap,
    bumpScale: 0.02,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c26,
    metalness: 0.25,
    roughness: 0.03,
    envMapIntensity: 2.2,
    clearcoat: 1.0,
    iridescence: 1.0,
    iridescenceThicknessRange: [220, 480],
    transparent: true,
    opacity: 0.65,
  });

  // Main CNC body
  const housing = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.30, 0.52, 4, 0.03), housingMat);
  housing.castShadow = true;
  unit.add(housing);

  // Side passive cooling fins
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.36), finMat);
    fin.position.set(0, i * 0.055, -0.02);
    unit.add(fin);
  }

  // Front anodized mounting plate + 4 hex screws
  const frontPlate = new THREE.Mesh(new RoundedBoxGeometry(0.40, 0.28, 0.04, 2, 0.01), finMat);
  frontPlate.position.z = 0.26;
  unit.add(frontPlate);
  addBoltRing(unit, 0.15, 4, 0.285, 'z', 0.016);

  // C-Mount lens + knurled ring + iridescent glass element
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.24, 32), lensBarrelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.39;
  unit.add(barrel);

  const frontLens = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16, 0, Math.PI * 2, 0, 0.65), glassMat);
  frontLens.rotation.x = Math.PI / 2;
  frontLens.position.z = 0.44;
  unit.add(frontLens);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.118, 0.01, 10, 32),
    new THREE.MeshStandardMaterial({
      color: TOKENS.ACCENT,
      emissive: TOKENS.ACCENT,
      emissiveIntensity: 0.9,
    })
  );
  ring.position.z = 0.48;
  unit.add(ring);

  // Rear GigE PoE M12 connector & green link LED
  const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 16), finMat);
  connector.rotation.x = Math.PI / 2;
  connector.position.set(-0.08, -0.03, -0.30);
  unit.add(connector);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 10),
    new THREE.MeshBasicMaterial({ color: TOKENS.EMERALD })
  );
  led.position.set(0.12, 0.08, -0.265);
  unit.add(led);

  // Top L-bracket mount
  const bracket = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.08, 0.22, 2, 0.01), finMat);
  bracket.position.set(0, 0.18, -0.05);
  unit.add(bracket);

  const { sprite, mat } = makeTextSprite([labelStr], { scale: 0.16, color: TOKENS.MIST_HEX });
  sprite.position.set(0, 0.39, 0);
  unit.add(sprite);

  return { unit, labelMat: mat };
}

/**
 * Builds a photorealistic parcel (shipping carton or crinkled polybag) with tape,
 * barcode shipping label, and realistic PBR bump/roughness maps.
 */
export function buildPhotorealParcel(type, dims, variant = 0) {
  const g = new THREE.Group();
  const [w, h, d] = dims;

  if (type === 'carton') {
    const cbMaps = getCardboardMaps();
    const cartonMat = new THREE.MeshStandardMaterial({
      map: cbMaps.map,
      bumpMap: cbMaps.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.02,
    });
    const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.016), cartonMat);
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);

    // Top center flap seam
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x4b351e, roughness: 0.95 });
    const seam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.003, 0.004, 0.008), seamMat);
    seam.position.y = h / 2 + 0.001;
    g.add(seam);

    // Translucent glossy acrylic packing tape over top & wrapping down sides
    const tapeMat = new THREE.MeshPhysicalMaterial({
      color: 0x8d683b,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: 0.86,
    });
    const topTape = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, 0.008, 0.09), tapeMat);
    topTape.position.y = h / 2 + 0.003;
    g.add(topTape);
    for (const sx of [-w / 2 - 0.002, w / 2 + 0.002]) {
      const sideTape = new THREE.Mesh(new THREE.BoxGeometry(0.006, h * 0.34, 0.09), tapeMat);
      sideTape.position.set(sx, h * 0.33, 0);
      g.add(sideTape);
    }

    // Crisp thermal courier barcode shipping label on top face
    const labelMat = new THREE.MeshStandardMaterial({
      map: getShippingLabelTexture(variant),
      roughness: 0.55,
      metalness: 0.02,
    });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.44, d * 0.32), labelMat);
    lbl.rotation.x = -Math.PI / 2;
    lbl.rotation.z = variant % 2 === 0 ? 0.04 : -0.05;
    lbl.position.set(w * 0.16, h / 2 + 0.006, d * 0.22);
    g.add(lbl);
  } else {
    // Crinkled glossy dark-slate logistics polybag
    const polyMaps = getPolybagMaps();
    const polyMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c2430,
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.28,
      bumpMap: polyMaps.bumpMap,
      bumpScale: 0.026,
    });
    const bag = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(h * 0.42, 0.07)), polyMat);
    bag.scale.set(1.0, 0.96, 1.0);
    bag.castShadow = true;
    bag.receiveShadow = true;
    g.add(bag);

    // Heat-sealed flat lip along both ends of the polybag
    const lipGeo = new THREE.BoxGeometry(w * 0.96, 0.016, 0.055);
    for (const lz of [-d / 2 - 0.015, d / 2 + 0.015]) {
      const lip = new THREE.Mesh(lipGeo, polyMat);
      lip.position.set(0, -h * 0.12, lz);
      g.add(lip);
    }

    // White adhesive courier label on top
    const labelMat = new THREE.MeshStandardMaterial({
      map: getShippingLabelTexture(variant + 1),
      roughness: 0.48,
    });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.48, d * 0.34), labelMat);
    lbl.rotation.x = -Math.PI / 2;
    lbl.rotation.z = -0.08;
    lbl.position.set(0, h * 0.49, 0.03);
    g.add(lbl);
  }

  return g;
}

/**
 * Builds an authentic Euro-Pallet (5 slatted deck boards, 9 wood blocks, 3 runners)
 * with realistic stacked cartons, PET tension straps & barcode labels.
 */
export function buildPhotorealEuroPallet(opts = {}) {
  const g = new THREE.Group();
  const wood = getWoodPalletMaps();
  const woodMat = new THREE.MeshStandardMaterial({
    map: wood.map,
    bumpMap: wood.bumpMap,
    bumpScale: 0.015,
    roughness: 0.86,
    metalness: 0.02,
  });

  const W = 1.12;
  const D = 0.86;

  // 3 Bottom runner slats
  for (const rz of [-D * 0.41, 0, D * 0.41]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(W, 0.024, 0.11), woodMat);
    runner.position.set(0, 0.012, rz);
    runner.castShadow = true;
    runner.receiveShadow = true;
    g.add(runner);
  }
  // 9 Structural spacer blocks (3x3)
  for (const bx of [-W * 0.43, 0, W * 0.43]) {
    for (const bz of [-D * 0.41, 0, D * 0.41]) {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.11), woodMat);
      blk.position.set(bx, 0.06, bz);
      blk.castShadow = true;
      g.add(blk);
    }
  }
  // 5 Top deck planks with realistic air gaps
  for (let i = -2; i <= 2; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(W, 0.025, 0.135), woodMat);
    plank.position.set(0, 0.11, i * 0.175);
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);
  }

  // Stacked realistic shipping cartons on pallet
  if (opts.withCargo !== false) {
    const mainCargo = buildPhotorealParcel('carton', [0.96, 0.46, 0.72], 2);
    mainCargo.position.y = 0.125 + 0.23;
    g.add(mainCargo);

    // Black polypropylene tension straps + metal crimp seals
    const strapMat = new THREE.MeshStandardMaterial({
      color: 0x151b24,
      roughness: 0.42,
      metalness: 0.25,
    });
    for (const sx of [-0.28, 0.28]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.48, 0.74), strapMat);
      strap.position.set(sx, 0.125 + 0.23, 0);
      g.add(strap);
    }
  }

  // Contact shadow directly under pallet
  const shadow = buildContactShadow(W * 1.25, D * 1.28, 0.65);
  shadow.position.y = 0.004;
  g.add(shadow);

  return g;
}

/**
 * Builds a photorealistic Industrial AGV (Autonomous Guided Vehicle) with
 * powder-coated steel chassis, diagonal hazard chevron skirt, recessed LiDAR optical
 * scanner turret, treaded industrial wheels with bolted hubs, wooden Euro-pallet +
 * molded industrial tote container, rotating amber Fresnel strobe beacon & contact shadow.
 */
export function buildPhotorealAGV(opts = {}) {
  const AGV_L = opts.length || 1.95;
  const AGV_W = opts.width || 1.06;
  const AGV_H = opts.height || 0.43;

  const agvGroup = new THREE.Group();
  const powder = getPowderCoatMaps();
  const anodized = getAnodizedMetalMaps();
  const brushed = getBrushedMetalMaps();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.32,
    roughness: 0.36,
    bumpMap: powder.bumpMap,
    bumpScale: 0.005,
    clearcoat: 0.52,
    clearcoatRoughness: 0.24,
  });

  const darkChassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x14181f,
    metalness: 0.72,
    roughness: 0.44,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
  });

  const steelTrimMat = new THREE.MeshStandardMaterial({
    color: 0x8e99a8,
    metalness: 0.9,
    roughness: 0.26,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.004,
  });

  // Lower dark recessed chassis baseplate
  const lowerSkirt = new THREE.Mesh(
    new RoundedBoxGeometry(AGV_W * 0.96, 0.14, AGV_L * 0.96, 3, 0.03),
    darkChassisMat
  );
  lowerSkirt.position.y = 0.14;
  lowerSkirt.castShadow = true;
  agvGroup.add(lowerSkirt);

  // Main powder-coated yellow armored shell
  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(AGV_W, AGV_H * 0.76, AGV_L * 0.94, 4, 0.055),
    bodyMat
  );
  chassis.position.y = 0.34;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  agvGroup.add(chassis);

  // Top dark anti-slip aluminum lift deck plate
  const topDeck = new THREE.Mesh(
    new RoundedBoxGeometry(AGV_W * 0.92, 0.04, AGV_L * 0.88, 3, 0.015),
    darkChassisMat
  );
  topDeck.position.y = AGV_H + 0.095;
  topDeck.receiveShadow = true;
  agvGroup.add(topDeck);

  // Diagonal black/amber industrial safety hazard strips along both sides
  const hazardMat = new THREE.MeshStandardMaterial({
    map: getHazardStripeTexture(),
    roughness: 0.45,
    metalness: 0.1,
  });
  for (const sx of [-AGV_W / 2 - 0.003, AGV_W / 2 + 0.003]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(AGV_L * 0.82, 0.085), hazardMat);
    strip.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    strip.position.set(sx, 0.26, 0);
    agvGroup.add(strip);
  }

  // Front & rear heavy-duty shock bumpers with rubber corner guards
  for (const bz of [-AGV_L / 2 + 0.03, AGV_L / 2 - 0.03]) {
    const bumper = new THREE.Mesh(
      new RoundedBoxGeometry(AGV_W + 0.05, 0.14, 0.12, 3, 0.035),
      darkChassisMat
    );
    bumper.position.set(0, 0.21, bz);
    bumper.castShadow = true;
    agvGroup.add(bumper);
  }

  // Recessed 270° Front Safety SICK-style Optical LiDAR Scanner Window
  const lidarCavity = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.12, 0.12, 2, 0.02),
    darkChassisMat
  );
  lidarCavity.position.set(0, 0.36, AGV_L / 2 - 0.03);
  agvGroup.add(lidarCavity);

  const lidarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.09, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x050a0c,
      roughness: 0.05,
      metalness: 0.15,
      clearcoat: 1.0,
      iridescence: 0.8,
    })
  );
  lidarGlass.position.set(0, 0.36, AGV_L / 2 + 0.01);
  agvGroup.add(lidarGlass);

  // Glowing front LED status bar
  const lidarBar = new THREE.Mesh(
    new RoundedBoxGeometry(AGV_W * 0.72, 0.026, 0.04, 2, 0.008),
    new THREE.MeshStandardMaterial({
      color: TOKENS.ACCENT,
      emissive: TOKENS.ACCENT,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    })
  );
  lidarBar.position.set(0, 0.45, AGV_L / 2 - 0.02);
  agvGroup.add(lidarBar);

  // Emergency Stop mushroom button on rear-right corner
  const eStopBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.03, 16), bodyMat);
  eStopBase.position.set(AGV_W * 0.38, AGV_H + 0.12, -AGV_L * 0.40);
  agvGroup.add(eStopBase);
  const eStopBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.026, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  eStopBtn.position.set(AGV_W * 0.38, AGV_H + 0.145, -AGV_L * 0.40);
  agvGroup.add(eStopBtn);

  // 4 Heavy-Duty Treaded Polyurethane Drive Wheels with Bolted Steel Hubs
  const wheelR = 0.16;
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    roughness: 0.82,
    metalness: 0.08,
    bumpMap: getKnurlMaps().bumpMap,
    bumpScale: 0.018,
  });
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.125, 28);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.56, wheelR * 0.56, 0.132, 20);
  const hubCapGeo = new THREE.CylinderGeometry(wheelR * 0.24, wheelR * 0.24, 0.142, 16);

  const agvWheels = [];
  for (const wx of [-AGV_W / 2 + 0.015, AGV_W / 2 - 0.015]) {
    for (const wz of [-AGV_L / 2 + 0.38, AGV_L / 2 - 0.38]) {
      const whGroup = new THREE.Group();
      whGroup.position.set(wx, wheelR, wz);

      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      whGroup.add(tire);

      const rim = new THREE.Mesh(rimGeo, steelTrimMat);
      rim.rotation.z = Math.PI / 2;
      whGroup.add(rim);

      const cap = new THREE.Mesh(hubCapGeo, darkChassisMat);
      cap.rotation.z = Math.PI / 2;
      whGroup.add(cap);

      addBoltRing(whGroup, wheelR * 0.38, 5, wx > 0 ? 0.068 : -0.068, 'x', 0.012, darkChassisMat);

      agvGroup.add(whGroup);
      agvWheels.push(whGroup);
    }
  }

  // Top Deck Cargo: Slatted Euro-Pallet + Ribbed Industrial Logistics Tote + Amber Strobe Beacon
  const cargoGroup = new THREE.Group();
  cargoGroup.position.set(0, AGV_H + 0.11, 0);
  agvGroup.add(cargoGroup);

  const miniPallet = buildPhotorealEuroPallet({ withCargo: false });
  miniPallet.scale.set((AGV_W * 0.84) / 1.12, 0.72, (AGV_L * 0.74) / 0.86);
  cargoGroup.add(miniPallet);

  // Molded ribbed industrial KLT logistics container
  const toteW = AGV_W * 0.74;
  const toteH = 0.46;
  const toteD = AGV_L * 0.64;
  const toteMat = new THREE.MeshPhysicalMaterial({
    color: 0x223244,
    roughness: 0.44,
    metalness: 0.18,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.25,
  });
  const tote = new THREE.Mesh(new RoundedBoxGeometry(toteW, toteH, toteD, 4, 0.025), toteMat);
  tote.position.y = 0.09 + toteH / 2;
  tote.castShadow = true;
  tote.receiveShadow = true;
  cargoGroup.add(tote);

  // Structural reinforcement ribs on tote sides + shipping label
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(toteW + 0.018, toteH * 0.72, 0.028), toteMat);
    rib.position.set(0, 0.09 + toteH / 2, i * 0.22);
    cargoGroup.add(rib);
  }
  const topLip = new THREE.Mesh(new RoundedBoxGeometry(toteW + 0.03, 0.045, toteD + 0.03, 3, 0.01), darkChassisMat);
  topLip.position.y = 0.09 + toteH;
  cargoGroup.add(topLip);

  const sideLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.20),
    new THREE.MeshStandardMaterial({ map: getShippingLabelTexture(3), roughness: 0.5 })
  );
  sideLbl.rotation.y = Math.PI / 2;
  sideLbl.position.set(toteW / 2 + 0.012, 0.09 + toteH * 0.52, 0);
  cargoGroup.add(sideLbl);

  // Rotating Amber Fresnel Safety Beacon
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.03, 16), darkChassisMat);
  beaconBase.position.set(0, 0.09 + toteH + 0.035, 0);
  cargoGroup.add(beaconBase);

  const beaconMat = new THREE.MeshPhysicalMaterial({
    color: 0xffa000,
    emissive: 0xff8800,
    emissiveIntensity: 1.5,
    roughness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.08, 16), beaconMat);
  beaconDome.position.set(0, 0.09 + toteH + 0.085, 0);
  cargoGroup.add(beaconDome);

  // Ground contact shadow beneath AGV
  const shadow = buildContactShadow(AGV_W * 1.45, AGV_L * 1.28, 0.78);
  shadow.position.y = 0.006;
  agvGroup.add(shadow);

  return { agvGroup, agvWheels, lidarBar, beaconMat, wheelR, AGV_W, AGV_H, AGV_L };
}

/**
 * Builds a photorealistic Edge-AI Compute Module (NVIDIA Jetson Orin or Intel OpenVINO CPU):
 * Multi-layer ENIG PCB, 260-pin gold edge connector, SMD caps & ICs, CNC aluminum
 * finned heat-spreader with laser-etched markings, and stainless mounting screws.
 */
export function buildPhotorealComputeModule(opts = {}) {
  const title = opts.title || 'NVIDIA JETSON ORIN';
  const subtitle = opts.subtitle || 'INT8 TENSORRT ENGINE';
  const spec = opts.spec || 'QUANTIZED QDQ · 60 FPS';

  const group = new THREE.Group();
  const pcbMaps = getPcbMaps();
  const brushed = getBrushedMetalMaps();
  const anodized = getAnodizedMetalMaps();

  // Multi-layer dark green/emerald ENIG PCB
  const pcbMat = new THREE.MeshPhysicalMaterial({
    map: pcbMaps.map,
    bumpMap: pcbMaps.bumpMap,
    bumpScale: 0.01,
    roughness: 0.38,
    metalness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });
  const pcbBoard = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.10, 1.84, 4, 0.025), pcbMat);
  pcbBoard.castShadow = true;
  pcbBoard.receiveShadow = true;
  group.add(pcbBoard);

  // Authentic individual gold SO-DIMM edge connector pins
  const goldPinMat = new THREE.MeshStandardMaterial({
    map: getGoldPinsTexture(),
    metalness: 0.94,
    roughness: 0.2,
  });
  const pins = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.045, 0.16), goldPinMat);
  pins.position.set(0, -0.02, 0.89);
  group.add(pins);

  // Surrounding anodized CNC thermal baseframe & cooling fins
  const finMat = new THREE.MeshPhysicalMaterial({
    color: 0x181d25,
    metalness: 0.88,
    roughness: 0.32,
    roughnessMap: brushed.roughnessMap,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.006,
  });
  const heatsinkBase = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.08, 1.48, 3, 0.02), finMat);
  heatsinkBase.position.set(0, 0.08, -0.06);
  heatsinkBase.castShadow = true;
  group.add(heatsinkBase);

  // Side CNC cooling fins flanking the central laser-etched lid
  for (let i = -5; i <= 5; i++) {
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.045), finMat);
    fLeft.position.set(-0.76, 0.14, -0.06 + i * 0.12);
    group.add(fLeft);
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.045), finMat);
    fRight.position.set(0.76, 0.14, -0.06 + i * 0.12);
    group.add(fRight);
  }

  // Laser-etched brushed nickel-aluminum central IHS (Integrated Heat Spreader)
  const lidCv = document.createElement('canvas');
  lidCv.width = 512;
  lidCv.height = 512;
  const ctx = lidCv.getContext('2d');
  // Brushed dark nickel gradient
  const lg = ctx.createLinearGradient(0, 0, 512, 512);
  lg.addColorStop(0, '#2a313b');
  lg.addColorStop(0.5, '#1d232b');
  lg.addColorStop(1, '#272f39');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle horizontal brushed lines
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 456, 456);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 432, 432);

  // Corner pin-1 triangle mark
  ctx.fillStyle = TOKENS.ACCENT_HEX;
  ctx.beginPath();
  ctx.moveTo(52, 52);
  ctx.lineTo(82, 52);
  ctx.lineTo(52, 82);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = TOKENS.ACCENT_HEX;
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 195);

  ctx.fillStyle = '#f2f4f7';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 256, 252);

  ctx.fillStyle = '#98a2ae';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText(spec, 256, 306);

  // Subtle QR / serial data matrix in bottom right
  ctx.fillStyle = 'rgba(242,244,247,0.55)';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if ((r * 3 + c * 5) % 2 === 0) ctx.fillRect(390 + c * 11, 390 + r * 11, 8, 8);
    }
  }

  const lidMat = new THREE.MeshPhysicalMaterial({
    map: finalizeTex(lidCv, { srgb: true }),
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.32,
  });
  const heatSpreader = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.09, 1.24, 4, 0.025), lidMat);
  heatSpreader.position.set(0, 0.145, -0.06);
  heatSpreader.castShadow = true;
  group.add(heatSpreader);

  // SMD components (capacitors, inductors, power MOSFETs, DRAM chips) along PCB margins
  const smdDarkMat = new THREE.MeshStandardMaterial({
    color: 0x111419,
    roughness: 0.4,
    metalness: 0.3,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.004,
  });
  const smdCapMat = new THREE.MeshStandardMaterial({ color: 0x9e7c52, roughness: 0.32, metalness: 0.55 });
  const screwMat = new THREE.MeshStandardMaterial({ color: 0xc2ccd8, metalness: 0.94, roughness: 0.2 });

  // Power inductors on left edge
  for (let i = -2; i <= 2; i++) {
    const ind = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.075, 0.14, 2, 0.015), smdDarkMat);
    ind.position.set(-1.05, 0.08, i * 0.24 - 0.08);
    group.add(ind);
  }
  // Decoupling MLCC capacitors on right & front margins
  for (let i = -4; i <= 4; i++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.04), smdCapMat);
    cap.position.set(1.04, 0.065, i * 0.14 - 0.06);
    group.add(cap);
  }
  // 4 Corner precision stainless standoffs/screws
  for (const sx of [-1.08, 1.08]) {
    for (const sz of [-0.78, 0.66]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 16), screwMat);
      scr.position.set(sx, 0.05, sz);
      group.add(scr);
    }
  }

  return group;
}

/**
 * Builds a photorealistic epoxy-concrete industrial warehouse floor receiving real shadows.
 */
export function buildIndustrialFloor(size = 12, x = -1.8, y = -1.2, z = 0) {
  const floorMaps = getConcreteFloorMaps();
  const mat = new THREE.MeshPhysicalMaterial({
    map: floorMaps.map,
    roughnessMap: floorMaps.roughnessMap,
    bumpMap: floorMaps.bumpMap,
    bumpScale: 0.012,
    roughness: 0.62,
    metalness: 0.12,
    clearcoat: 0.22,
    clearcoatRoughness: 0.48,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(x, y, z);
  floor.receiveShadow = true;
  return floor;
}

/**
 * Builds a photorealistic industrial conveyor assembly (scrolling ribbed rubber belt,
 * brushed steel rollers, galvanized guide channels with bolted brackets, leveling feet,
 * and electric drive motor housing).
 */
export function buildPhotorealConveyor(opts = {}) {
  const beltY = opts.beltY !== undefined ? opts.beltY : -0.45;
  const floorY = opts.floorY !== undefined ? opts.floorY : -1.2;
  const beltLen = opts.beltLen || 7.4;
  const beltW = opts.beltW || 0.92;
  const railColor = opts.railColor || 0x262e3a;

  const group = new THREE.Group();
  const beltMaps = getRubberBeltMaps();
  const brushed = getBrushedMetalMaps();
  const anodized = getAnodizedMetalMaps();

  // Clone belt texture so each conveyor scrolls cleanly
  const beltColTex = beltMaps.map.clone();
  beltColTex.needsUpdate = true;
  const beltBumpTex = beltMaps.bumpMap.clone();
  beltBumpTex.needsUpdate = true;

  const beltMat = new THREE.MeshStandardMaterial({
    map: beltColTex,
    bumpMap: beltBumpTex,
    bumpScale: 0.018,
    roughness: 0.72,
    metalness: 0.12,
  });
  const belt = new THREE.Mesh(new RoundedBoxGeometry(beltW, 0.065, beltLen, 2, 0.015), beltMat);
  belt.position.set(0, beltY, 0);
  belt.castShadow = true;
  belt.receiveShadow = true;
  group.add(belt);

  // Machined industrial side frame C-channels + top guide rails
  const railMat = new THREE.MeshPhysicalMaterial({
    color: railColor,
    metalness: 0.68,
    roughness: 0.38,
    roughnessMap: anodized.roughnessMap,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.006,
    clearcoat: 0.2,
  });
  const stainlessMat = new THREE.MeshStandardMaterial({
    color: 0xa2aebc,
    metalness: 0.92,
    roughness: 0.22,
    bumpMap: brushed.bumpMap,
    bumpScale: 0.005,
  });

  for (const rx of [-beltW / 2 - 0.045, beltW / 2 + 0.045]) {
    const channel = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.16, beltLen + 0.08, 2, 0.008), railMat);
    channel.position.set(rx, beltY + 0.04, 0);
    channel.castShadow = true;
    channel.receiveShadow = true;
    group.add(channel);

    // Polished stainless guide bar along top edge
    const guideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, beltLen, 12), stainlessMat);
    guideBar.rotation.x = Math.PI / 2;
    guideBar.position.set(rx, beltY + 0.14, 0);
    group.add(guideBar);
  }

  // Brushed stainless steel rollers & end drive drums
  const rollerGeo = new THREE.CylinderGeometry(0.052, 0.052, beltW + 0.05, 18);
  const rollers = [];
  for (let z = -beltLen / 2 + 0.35; z <= beltLen / 2 - 0.35; z += 0.72) {
    const roller = new THREE.Mesh(rollerGeo, stainlessMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, beltY - 0.06, z);
    group.add(roller);
    rollers.push(roller);
  }
  // End tension drums
  for (const ez of [-beltLen / 2, beltLen / 2]) {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, beltW + 0.02, 20),
      stainlessMat
    );
    drum.rotation.z = Math.PI / 2;
    drum.position.set(0, beltY - 0.01, ez);
    group.add(drum);
    rollers.push(drum);
  }

  // Heavy structural H-frame support legs + crossbars + rubber leveling feet
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x1d232c,
    metalness: 0.75,
    roughness: 0.45,
    bumpMap: anodized.bumpMap,
    bumpScale: 0.005,
  });
  const legH = beltY - floorY;
  for (const lz of [-beltLen / 2 + 0.65, 0, beltLen / 2 - 0.65]) {
    for (const lx of [-beltW / 2 + 0.04, beltW / 2 - 0.04]) {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.075, legH, 0.075, 2, 0.01), legMat);
      leg.position.set(lx, floorY + legH / 2, lz);
      leg.castShadow = true;
      group.add(leg);

      // Machined steel leveling foot pad
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.03, 16), stainlessMat);
      foot.position.set(lx, floorY + 0.015, lz);
      group.add(foot);
    }
    // Horizontal cross-brace between legs
    const brace = new THREE.Mesh(new THREE.BoxGeometry(beltW - 0.08, 0.055, 0.055), legMat);
    brace.position.set(0, floorY + legH * 0.35, lz);
    group.add(brace);
  }

  // Side-mounted industrial AC geared drive motor (authentic SEW-Eurodrive silhouette)
  const motorGrp = new THREE.Group();
  motorGrp.position.set(beltW / 2 + 0.22, beltY - 0.08, beltLen / 2 - 0.55);
  const motorMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b3048,
    metalness: 0.65,
    roughness: 0.38,
    clearcoat: 0.25,
  });
  const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 20), motorMat);
  motorBody.rotation.z = Math.PI / 2;
  motorBody.castShadow = true;
  motorGrp.add(motorBody);
  const gearbox = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.18, 0.18, 2, 0.02), legMat);
  gearbox.position.x = -0.14;
  motorGrp.add(gearbox);
  group.add(motorGrp);

  // Soft floor contact shadow beneath entire conveyor
  const convShadow = buildContactShadow(beltW * 1.65, beltLen * 1.06, 0.62);
  convShadow.position.set(0, floorY + 0.005, 0);
  group.add(convShadow);

  return {
    group,
    rollers,
    scrollBelt(dt, speed) {
      beltColTex.offset.y -= dt * speed * 0.95;
      beltBumpTex.offset.y -= dt * speed * 0.95;
      for (const r of rollers) {
        r.rotation.y += dt * speed * 4.5;
      }
    },
  };
}
