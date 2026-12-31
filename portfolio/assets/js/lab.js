/* ============================================================
   EDGE VISION — Vision Lab engine (lab.html)
   Loaded as <script type="module"> with the three importmap.
   Auto-inits ONLY the parts whose target elements exist:
     (A) #lab-stage      → Photorealistic 3D Optical Metrology & LiDAR Scan Stage
     (B) [data-detect]   → 2D detection bounding-box overlay demo
     (C) #lab-webcam-btn → optional webcam getUserMedia detection
   Robust by design: try/catch no-op, resize, dpr cap 2,
   IntersectionObserver pause, prefers-reduced-motion static.
   ============================================================ */
import * as THREE from 'three';
import {
  createStudioEnvironment,
  getAnodizedMetalMaps,
  getBrushedMetalMaps,
  getSoftGlowTexture,
} from './pbr-studio.js';

/* ---------- Shared helpers / tokens ---------- */
const VOLT = 0xa3e635;
const EMERALD = 0x34d399;
const ACCENT_CSS = '#A3E635';
const VOLT_CSS = '#A3E635';
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LABELS = [
  ['robot', 0.98], ['person', 0.91], ['screen', 0.87],
  ['cable', 0.79], ['camera', 0.94], ['jetson', 0.96],
  ['arm', 0.88], ['box', 0.72], ['drone', 0.83],
];

function rnd(a, b) { return a + Math.random() * (b - a); }

/* ============================================================
   (A) Photorealistic 3D Optical Metrology & LiDAR Scan Stage → #lab-stage
   Retains exact container, camera framing (z=7), and mouse parallax.
   ============================================================ */
function initStage() {
  const host = document.getElementById('lab-stage');
  if (!host) return;

  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
    if (!gl) throw new Error('WebGL indisponible');

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const w0 = host.clientWidth || 600;
    const h0 = host.clientHeight || 420;
    renderer.setSize(w0, h0, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    Array.from(host.children).forEach((child) => {
      child.style.display = 'none';
    });
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(52, w0 / h0, 0.1, 100);
    camera.position.set(0, 0, 7);

    // Photographic 3-point + rim lighting for the physical scanned artifact
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0a0d12, 0.75));
    const key = new THREE.DirectionalLight(0xfffaf2, 2.2);
    key.position.set(5, 7, 6);
    scene.add(key);
    const rim = new THREE.PointLight(VOLT, 3.2, 18, 1.5);
    rim.position.set(-4.5, 3, -3.5);
    scene.add(rim);
    const fill = new THREE.PointLight(0x38bdf8, 1.8, 16, 1.5);
    fill.position.set(4.5, -2.5, 4);
    scene.add(fill);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Physical Precision-Machined Dark Titanium & Optical Iridescent TorusKnot Core
    const anodized = getAnodizedMetalMaps();
    const brushed = getBrushedMetalMaps();
    const srcGeo = new THREE.TorusKnotGeometry(1.95, 0.56, 260, 40, 2, 3);

    const artifactMat = new THREE.MeshPhysicalMaterial({
      color: 0x11161e,
      metalness: 0.90,
      roughness: 0.24,
      roughnessMap: anodized.roughnessMap,
      bumpMap: anodized.bumpMap,
      bumpScale: 0.006,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      iridescence: 0.65,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [200, 440],
    });
    const artifactMesh = new THREE.Mesh(srcGeo, artifactMat);
    rig.add(artifactMesh);

    // 2. High-Density Volumetric LiDAR Point Cloud Sampling the Artifact Surface
    const COUNT = Math.min(7200, Math.max(2600, Math.floor((w0 * h0) / 80)));
    const srcPos = srcGeo.attributes.position;
    const srcNorm = srcGeo.attributes.normal;
    const total = srcPos.count;

    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);
    const cVolt = new THREE.Color(VOLT);
    const cEmer = new THREE.Color(EMERALD);
    const tmp = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      const idx = Math.floor(Math.random() * total) * 3;
      // Offset points slightly outward along surface normal for clean LiDAR hover shell
      const lift = 0.055 + Math.random() * 0.045;
      positions[i * 3] = srcPos.array[idx] + srcNorm.array[idx] * lift;
      positions[i * 3 + 1] = srcPos.array[idx + 1] + srcNorm.array[idx + 1] * lift;
      positions[i * 3 + 2] = srcPos.array[idx + 2] + srcNorm.array[idx + 2] * lift;

      const t = (positions[i * 3 + 1] + 2.8) / 5.6;
      tmp.copy(cVolt).lerp(cEmer, Math.min(1, Math.max(0, t)));
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      seeds[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const basePos = positions.slice(0);

    const mat = new THREE.PointsMaterial({
      size: 0.058,
      map: getSoftGlowTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.78,
    });
    const points = new THREE.Points(geo, mat);
    rig.add(points);

    // 3. Precision Machined Metrology Calibration Gimbal Ring & Laser Scan Ring
    const outerGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.025, 16, 96),
      new THREE.MeshPhysicalMaterial({
        color: 0x8d99a8,
        metalness: 0.94,
        roughness: 0.22,
        bumpMap: brushed.bumpMap,
        bumpScale: 0.004,
      })
    );
    outerGimbal.rotation.x = Math.PI / 2.25;
    scene.add(outerGimbal);

    const scanRingMat = new THREE.MeshBasicMaterial({
      color: VOLT,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.014, 12, 96), scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    scene.add(scanRing);

    // Cursor parallax target (eased)
    let targetX = 0, targetY = 0, curX = 0, curY = 0;
    function onMove(e) {
      const r = host.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      targetY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }
    host.addEventListener('mousemove', onMove, { passive: true });
    host.addEventListener('mouseleave', () => { targetX = 0; targetY = 0; });

    function resize() {
      const w = host.clientWidth || w0;
      const h = host.clientHeight || h0;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const ro = ('ResizeObserver' in window) ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(host); else window.addEventListener('resize', resize);

    let visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.05 })
        .observe(host);
    }

    const posAttr = geo.attributes.position;
    const clock = new THREE.Clock();

    function renderOnce() {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      rig.rotation.y += 0.0022;
      rig.rotation.x = curY * 0.35;
      rig.rotation.z = curX * 0.12;
      camera.position.x = curX * 0.8;
      camera.position.y = -curY * 0.6;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    }

    function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      const t = clock.getElapsedTime();

      // Structured-light laser scan sweep along Y axis
      const sweepY = Math.sin(t * 0.85) * 2.15;
      scanRing.position.y = sweepY;
      scanRingMat.opacity = 0.35 + 0.3 * Math.cos(t * 1.7);
      outerGimbal.rotation.z = t * 0.08;

      // Subtle breathing depth ripple on LiDAR points, heightened near laser scan plane
      const arr = posAttr.array;
      for (let i = 0; i < COUNT; i++) {
        const k = i * 3;
        const s = seeds[i];
        const dy = Math.abs(basePos[k + 1] - sweepY);
        const scanBoost = dy < 0.45 ? (1 - dy / 0.45) * 0.075 : 0;
        const amp = 0.025 + scanBoost + 0.02 * Math.sin(t * 0.7 + s);
        arr[k] = basePos[k] + Math.sin(t * 0.9 + s) * amp * (0.4 + Math.abs(curX));
        arr[k + 1] = basePos[k + 1] + Math.cos(t * 0.8 + s) * amp;
        arr[k + 2] = basePos[k + 2] + Math.sin(t * 1.1 + s) * amp;
      }
      posAttr.needsUpdate = true;

      rig.rotation.y += 0.0022;
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      rig.rotation.x = curY * 0.35;
      rig.rotation.z = curX * 0.12;
      camera.position.x = curX * 0.8;
      camera.position.y = -curY * 0.6;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    }

    if (REDUCED) {
      resize();
      renderOnce();
    } else {
      frame();
    }
  } catch (err) {
    try { console.warn('[lab] scene 3D désactivée:', err && err.message); } catch (e) {}
  }
}

/* ============================================================
   (B) 2D detection overlay over every [data-detect]
   ============================================================ */
function initDetectOverlays() {
  const targets = document.querySelectorAll('[data-detect]');
  if (!targets.length) return;
  targets.forEach((el) => {
    try { attachOverlay(el); } catch (e) { /* per-target no-op */ }
  });
}

function makeBoxes(n) {
  const boxes = [];
  for (let i = 0; i < n; i++) {
    const lab = LABELS[Math.floor(Math.random() * LABELS.length)];
    boxes.push({
      x: rnd(0.04, 0.55), y: rnd(0.06, 0.55),
      w: rnd(0.18, 0.4), h: rnd(0.18, 0.4),
      vx: rnd(-0.0009, 0.0009), vy: rnd(-0.0009, 0.0009),
      label: lab[0], conf: lab[1], life: rnd(120, 320), age: 0,
    });
  }
  return boxes;
}

function attachOverlay(el) {
  const host = (el.tagName === 'IMG') ? el.parentElement || el : el;
  const cs = getComputedStyle(host);
  if (cs.position === 'static') host.style.position = 'relative';

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '5',
  });
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0;
  function size() {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  const ro = ('ResizeObserver' in window) ? new ResizeObserver(size) : null;
  if (ro) ro.observe(host); else window.addEventListener('resize', size);

  let boxes = makeBoxes(3);
  let scan = 0, visible = true;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.05 })
      .observe(host);
  }

  function drawBox(b) {
    const x = b.x * W, y = b.y * H, w = b.w * W, h = b.h * H;
    ctx.save();
    ctx.filter = 'blur(2px)';
    ctx.fillStyle = 'rgba(163,230,53,0.10)';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = ACCENT_CSS;
    ctx.lineWidth = 1;
    ctx.shadowColor = 'rgba(163,230,53,0.5)';
    ctx.shadowBlur = 6;
    ctx.strokeRect(x, y, w, h);
    ctx.shadowBlur = 0;
    const c = 10;
    ctx.strokeStyle = VOLT_CSS;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
    ctx.moveTo(x + w - c, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - c);
    ctx.stroke();
    const text = b.label + ' ' + Math.round(b.conf * 100) + '%';
    ctx.font = '11px "JetBrains Mono", monospace';
    const tw = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(163,230,53,0.88)';
    ctx.fillRect(x, y - 16, tw, 16);
    ctx.fillStyle = '#07140a';
    ctx.fillText(text, x + 6, y - 4);
  }

  function tick() {
    requestAnimationFrame(tick);
    if (!visible || W === 0) return;
    ctx.clearRect(0, 0, W, H);

    scan += REDUCED ? 0 : 0.006;
    if (scan > 1) scan = 0;
    const sy = scan * H;
    const grad = ctx.createLinearGradient(0, sy - 24, 0, sy + 24);
    grad.addColorStop(0, 'rgba(163,230,53,0)');
    grad.addColorStop(0.5, 'rgba(163,230,53,0.35)');
    grad.addColorStop(1, 'rgba(163,230,53,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sy - 24, W, 48);
    ctx.strokeStyle = 'rgba(163,230,53,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();

    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (!REDUCED) {
        b.x += b.vx; b.y += b.vy; b.age++;
        if (b.x < 0.02 || b.x + b.w > 0.98) b.vx *= -1;
        if (b.y < 0.04 || b.y + b.h > 0.98) b.vy *= -1;
        b.conf = Math.min(0.99, Math.max(0.6, b.conf + rnd(-0.01, 0.01)));
        if (b.age > b.life) { boxes.splice(i, 1); continue; }
      }
      drawBox(b);
    }
    if (!REDUCED && boxes.length < 3 && Math.random() < 0.03) {
      boxes.push(makeBoxes(1)[0]);
    }

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(163,230,53,0.85)';
    ctx.fillText('EDGE-VISION · ' + boxes.length + ' obj · ' + (REDUCED ? 'static' : 'live'), 8, H - 8);
  }

  tick();
}

/* ============================================================
   (C) Optional webcam detection → #lab-webcam-btn / #lab-webcam
   ============================================================ */
function initWebcam() {
  const btn = document.getElementById('lab-webcam-btn');
  if (!btn) return;
  const stage = document.getElementById('lab-webcam');
  let active = false, stream = null, raf = 0, canvas = null, ctx = null, video = null;
  let boxes = [], scan = 0;

  function msg(text, tone) {
    if (!stage) return;
    const cs = getComputedStyle(stage);
    if (cs.position === 'static') stage.style.position = 'relative';
    let m = stage.querySelector('[data-lab-msg]');
    if (!m) {
      m = document.createElement('div');
      m.setAttribute('data-lab-msg', '');
      Object.assign(m.style, {
        position: 'absolute', inset: '0', display: 'grid', placeItems: 'center',
        textAlign: 'center', padding: '1.5rem', zIndex: '6',
        font: '13px "JetBrains Mono", monospace', color: tone || '#9BA1A8',
      });
      stage.appendChild(m);
    }
    m.style.color = tone || '#9BA1A8';
    m.textContent = text;
  }
  function clearMsg() {
    const m = stage && stage.querySelector('[data-lab-msg]');
    if (m) m.remove();
  }

  async function start() {
    if (!stage) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      msg('Webcam non supportée par ce navigateur.', '#9BA1A8');
      return;
    }
    msg('Demande d\'accès à la caméra…', ACCENT_CSS);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    } catch (err) {
      const name = err && err.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        msg('Accès caméra refusé. Autorisez la caméra pour lancer la détection.', '#9BA1A8');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        msg('Aucune caméra détectée sur cet appareil.', '#9BA1A8');
      } else {
        msg('Caméra indisponible.', '#9BA1A8');
      }
      return;
    }

    try {
      clearMsg();
      const cs = getComputedStyle(stage);
      if (cs.position === 'static') stage.style.position = 'relative';
      stage.style.overflow = 'hidden';

      video = document.createElement('video');
      video.autoplay = true; video.muted = true; video.playsInline = true;
      Object.assign(video.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%',
        objectFit: 'cover', transform: 'scaleX(-1)', zIndex: '4',
      });
      video.srcObject = stream;
      stage.appendChild(video);
      await video.play().catch(() => {});

      canvas = document.createElement('canvas');
      Object.assign(canvas.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: '5',
      });
      stage.appendChild(canvas);
      ctx = canvas.getContext('2d');

      boxes = makeBoxes(2);
      active = true;
      btn.setAttribute('aria-pressed', 'true');
      const txt = btn.querySelector('[data-label]');
      if (txt) txt.textContent = 'Arrêter la caméra'; else btn.textContent = 'Arrêter la caméra';
      loop();
    } catch (err) {
      msg('Erreur lors de l\'initialisation de la caméra.', '#9BA1A8');
      stop();
    }
  }

  function sizeCanvas() {
    if (!canvas) return { W: 0, H: 0 };
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { W: r.width, H: r.height };
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    if (!active || !ctx) return;
    const { W, H } = sizeCanvas();
    if (!W) return;
    ctx.clearRect(0, 0, W, H);

    scan += 0.006; if (scan > 1) scan = 0;
    const sy = scan * H;
    const grad = ctx.createLinearGradient(0, sy - 24, 0, sy + 24);
    grad.addColorStop(0, 'rgba(163,230,53,0)');
    grad.addColorStop(0.5, 'rgba(163,230,53,0.3)');
    grad.addColorStop(1, 'rgba(163,230,53,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, sy - 24, W, 48);

    for (const b of boxes) {
      b.x += b.vx; b.y += b.vy;
      if (b.x < 0.02 || b.x + b.w > 0.98) b.vx *= -1;
      if (b.y < 0.04 || b.y + b.h > 0.98) b.vy *= -1;
      b.conf = Math.min(0.99, Math.max(0.6, b.conf + rnd(-0.01, 0.01)));
      const x = b.x * W, y = b.y * H, w = b.w * W, h = b.h * H;
      ctx.save();
      ctx.filter = 'blur(2px)';
      ctx.fillStyle = 'rgba(163,230,53,0.10)';
      ctx.fillRect(x, y, w, h);
      ctx.restore();
      ctx.strokeStyle = ACCENT_CSS; ctx.lineWidth = 1;
      ctx.shadowColor = 'rgba(163,230,53,0.5)'; ctx.shadowBlur = 6;
      ctx.strokeRect(x, y, w, h); ctx.shadowBlur = 0;
      const text = b.label + ' ' + Math.round(b.conf * 100) + '%';
      ctx.font = '11px "JetBrains Mono", monospace';
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = 'rgba(163,230,53,0.88)'; ctx.fillRect(x, y - 16, tw, 16);
      ctx.fillStyle = '#07140a'; ctx.fillText(text, x + 6, y - 4);
    }
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(163,230,53,0.85)';
    ctx.fillText('LIVE · cam · ' + boxes.length + ' obj', 8, H - 8);
  }

  function stop() {
    active = false;
    if (raf) cancelAnimationFrame(raf);
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    if (video) { video.srcObject = null; video.remove(); video = null; }
    if (canvas) { canvas.remove(); canvas = null; ctx = null; }
    btn.setAttribute('aria-pressed', 'false');
    const txt = btn.querySelector('[data-label]');
    if (txt) txt.textContent = 'Activer la webcam'; else btn.textContent = 'Activer la webcam';
  }

  btn.addEventListener('click', () => {
    if (active) stop(); else start();
  });
  window.addEventListener('pagehide', stop);
  window.labWebcam = { start, stop };
}

function boot() {
  initStage();
  initDetectOverlays();
  initWebcam();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}

export { initStage, initDetectOverlays, initWebcam };
