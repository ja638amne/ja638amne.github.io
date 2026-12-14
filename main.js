import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* =========================================================
   EDIT HERE — projects shown in the "Selected Works" slider.
   Put a screenshot in photos/ with the same file name and it
   replaces the labelled placeholder automatically.
   ========================================================= */
const WORKS = [
  { title: 'Re:Play', year: '2026 · FINAL YEAR PROJECT', img: 'photos/work-replay.jpg',
    label: 'WORK 1 — Re:Play homepage screenshot',
    desc: 'A circular-economy marketplace for whole collectible toys and spare parts, with Want-to-Buy alerts for missing parts. Helps people repair instead of replace (SDG 12).',
    stack: 'FIGMA · REACT · TAILWIND · NODE.JS · EXPRESS · FIREBASE · RESEND', link: '' },
  { title: 'Shadows Left Behind', year: '2026 · INTERACTIVE WEB', img: 'photos/work-shadows.jpg',
    label: 'WORK 2 — Shadows Left Behind screenshot',
    desc: 'A bilingual hand-gesture shadow-puppet story about NASA’s Opportunity rover. Move your hand in front of the camera to become the puppeteer.',
    stack: 'JAVASCRIPT · CANVAS · MEDIAPIPE HAND TRACKING · WEB AUDIO', link: 'https://ja638amne.github.io/shadows-left-behind/' },
  { title: 'AgriQuest', year: '2025 · HACKWKND 1ST RUNNER-UP', img: 'photos/work-agriquest.jpg',
    label: 'WORK 3 — AgriQuest kit / app',
    desc: 'A gamified IoT farming kit and companion app that makes learning STEM fun for students through agriculture.',
    stack: 'IOT · ARDUINO · MOBILE APP · GAMIFICATION', link: '' },
  { title: 'Turtle Nest Guard', year: '2023 · CODE FUSION CHAMPION', img: 'photos/work-turtle.jpg',
    label: 'WORK 4 — Sea turtle IoT prototype',
    desc: 'An IoT conservation system that detects sea-turtle nesting and sends real-time predator alerts to protect the eggs.',
    stack: 'IOT SENSORS · REAL-TIME ALERTS · CONSERVATION', link: '' },
  { title: 'AniDetect', year: '2025 · SHELL SSSVC FINALIST', img: 'photos/work-anidetect.jpg',
    label: 'WORK 5 — AniDetect prototype / poster',
    desc: 'IoT highway animal-movement detection linked to car systems to warn drivers and prevent wildlife accidents.',
    stack: 'IOT · DETECTION · ROAD SAFETY', link: '' },
  { title: 'MedTech', year: '2026 · TECHFRONTIER FINALIST', img: 'photos/work-medtech.jpg',
    label: 'WORK 6 — MedTech smart first-aid kit',
    desc: 'A start-up concept for a smart first-aid kit pairing an IoT ECG monitor with health-support software.',
    stack: 'IOT ECG · HEALTH SOFTWARE · START-UP PITCH', link: '' },
  { title: 'Sibu Deal', year: '2023 · FREELANCE CLIENT', img: 'photos/work-sibudeal.jpg',
    label: 'WORK 7 — Sibu Deal website screenshot',
    desc: 'Designed, built and delivered a company website for a paying client during my first year of degree.',
    stack: 'HTML · CSS · JAVASCRIPT · RESPONSIVE DESIGN', link: '' },
];

const LINKEDIN_URL = ''; // paste your LinkedIn profile link here

/* ---------- tunable params (open the site with ?debug to get sliders) ---------- */
const P = {
  fov: 38, autoRotate: 0.12, mouseTilt: 0.35, podTracking: 0.6,
  bloomStrength: 0.9, bloomRadius: 0.55, bloomThreshold: 0.15,
  ringSpeed: 0.55, fog: 0.065, exposure: 1.05, accent: '#ff2340',
  scrollPush: 4.6, parallax: 1,
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 900px)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =========================================================
   TEXT SCRAMBLE
   ========================================================= */
const GLYPHS = '!<>-_\\/[]{}—=+*^?#%&$@01';
function scramble(el, duration = 0.9) {
  if (el._scr) cancelAnimationFrame(el._scr);
  const final = el.dataset.final ?? (el.dataset.final = el.textContent);
  const len = final.length, start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / (duration * 1000));
    let out = '';
    for (let i = 0; i < len; i++) {
      const ch = final[i];
      if (ch === ' ' || t * len * 1.2 > i + Math.random() * 3) out += ch;
      else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) el._scr = requestAnimationFrame(step); else el.textContent = final;
  };
  el._scr = requestAnimationFrame(step);
}
function bindScramble() {
  $$('[data-scramble], [data-scramble-hover]').forEach((el) => {
    el.addEventListener('mouseenter', () => { scramble(el, 0.5); Sound.blip(); });
  });
}

/* =========================================================
   PHOTO PLACEHOLDERS ("kotak")
   ========================================================= */
function initPlaceholders() {
  $$('.ph').forEach((fig) => {
    const src = fig.dataset.src, label = fig.dataset.label || 'PHOTO';
    const box = document.createElement('div');
    box.className = 'ph-label';
    box.innerHTML = `${label}<em>drop file → ${src}</em>`;
    fig.appendChild(box);
    const img = new Image();
    img.alt = label.replace(/^PHOTO \d+ — /, '');
    img.onload = () => { fig.classList.add('has-img'); box.remove(); fig.appendChild(img); };
    img.src = src;
  });
  if (LINKEDIN_URL) $('[data-todo="linkedin"]').href = LINKEDIN_URL;
  else $('[data-todo="linkedin"]').style.display = 'none';
}

/* =========================================================
   SOUND — ambient drone + "underwater" low-pass sweep
   ========================================================= */
const Sound = {
  ctx: null, on: false, filter: null, master: null,
  init() {
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
    this.filter = ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 900; this.filter.Q.value = 6;
    this.filter.connect(this.master);
    [[55, 'sawtooth', 0.05], [55.6, 'sawtooth', 0.05], [27.5, 'sine', 0.2], [110.3, 'triangle', 0.025]].forEach(([f, type, g]) => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = type; o.frequency.value = f; gn.gain.value = g; o.connect(gn).connect(this.filter); o.start();
    });
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260;
    lfo.connect(lg).connect(this.filter.frequency); lfo.start();
  },
  toggle() {
    if (!this.ctx) this.init();
    this.on = !this.on;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.linearRampToValueAtTime(this.on ? 0.55 : 0, t + 0.6);
    return this.on;
  },
  dive() { // section change: sink under water, then resurface
    if (!this.on) return;
    const f = this.filter.frequency, t = this.ctx.currentTime;
    f.cancelScheduledValues(t); f.setValueAtTime(f.value, t);
    f.exponentialRampToValueAtTime(160, t + 0.25); f.exponentialRampToValueAtTime(900, t + 1.6);
  },
  blip(freq = 1320) {
    if (!this.on) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq / 3, t + 0.08);
    g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.1);
  },
  tear() { // works transition: filtered noise burst
    if (!this.on) return;
    const c = this.ctx, len = c.sampleRate * 0.35, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.8; g.gain.value = 0.12;
    s.buffer = buf; s.connect(bp).connect(g).connect(c.destination); s.start();
  },
};

/* =========================================================
   HERO — procedural 3D signal mast (Three.js + bloom)
   ========================================================= */
const Mast = {};
function initMast() {
  const canvas = $('#mast');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = P.exposure;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x08080a, P.fog);
  const camera = new THREE.PerspectiveCamera(P.fov, 1, 0.1, 100);
  camera.position.set(0, 1.4, 10);

  const accent = new THREE.Color(P.accent);
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d8f96, metalness: 0.85, roughness: 0.38 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1b20, metalness: 0.6, roughness: 0.5 });
  const shell = new THREE.MeshStandardMaterial({ color: 0xd9d9de, metalness: 0.2, roughness: 0.35 });
  const glow = new THREE.MeshBasicMaterial({ color: accent });
  const glass = new THREE.MeshStandardMaterial({ color: 0x050507, metalness: 1, roughness: 0.05, emissive: accent, emissiveIntensity: 0.25 });

  const mast = new THREE.Group(); scene.add(mast);
  // pole + base
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 9, 20), metal); pole.position.y = -0.5; mast.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.35, 8), dark); base.position.y = -5; mast.add(base);
  for (let i = 0; i < 5; i++) { // bolted rings
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 24), dark);
    r.rotation.x = Math.PI / 2; r.position.y = -3.5 + i * 1.6; mast.add(r);
  }

  // sensor pods on cross-arms
  const pods = [];
  function makePod() {
    const g = new THREE.Group();
    const house = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.8), shell); g.add(house);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.95), dark); hood.position.set(0, 0.18, 0.06); g.add(hood);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 20), glass); lens.rotation.x = Math.PI / 2; lens.position.z = 0.42; g.add(lens);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), glow.clone()); led.position.set(0.15, -0.09, 0.41); g.add(led);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), dark); neck.position.set(0, 0.28, -0.15); g.add(neck);
    g.userData.led = led;
    return g;
  }
  const arms = [
    { y: 1.4, len: 2.6, rot: 0.3, pods: [-1.15, 1.15] },
    { y: 2.55, len: 2.0, rot: -0.9, pods: [-0.85, 0.85] },
    { y: 3.45, len: 1.4, rot: 1.6, pods: [0.6] },
  ];
  arms.forEach((a) => {
    const arm = new THREE.Group(); arm.position.y = a.y; arm.rotation.y = a.rot; mast.add(arm);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(a.len, 0.09, 0.09), metal); arm.add(bar);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), metal); brace.position.set(0, -0.3, 0); arm.add(brace);
    a.pods.forEach((x) => {
      const mount = new THREE.Group(); mount.position.set(x, -0.42, 0); arm.add(mount);
      const pod = makePod(); pod.rotation.y = x > 0 ? -0.4 : 0.4; mount.add(pod);
      pod.userData.base = { y: pod.rotation.y, phase: Math.random() * 6.28 };
      pods.push(pod);
    });
  });
  // top: antennas + dish
  const topG = new THREE.Group(); topG.position.y = 4.05; mast.add(topG);
  [[0, 1.4, 0.025], [0.18, 0.9, 0.018], [-0.16, 1.1, 0.018]].forEach(([x, h, r]) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), metal); rod.position.set(x, h / 2, 0); topG.add(rod);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), glow.clone()); tip.position.set(x, h, 0); topG.add(tip);
    tip.userData.blink = Math.random() * 6;
  });
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3.2), shell);
  dish.material = shell.clone(); dish.material.side = THREE.DoubleSide; dish.rotation.x = -Math.PI / 2.4; dish.position.set(0, 0.2, 0.35); topG.add(dish);
  // hanging cables
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.8 });
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Vector3(0.1, 3.2 - i * 0.5, 0), b = new THREE.Vector3(Math.cos(i) * 1.1, 1.3 - i * 0.2, Math.sin(i) * 0.7);
    const mid = a.clone().lerp(b, 0.5); mid.y -= 0.6;
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 20, 0.012, 5), cableMat);
    mast.add(tube);
  }
  // signal rings
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 64), m); ring.rotation.x = -Math.PI / 2; ring.position.y = 5.2;
    ring.userData.offset = i / 3; mast.add(ring); rings.push(ring);
  }
  // data particles
  const N = isMobile ? 260 : 600, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2 + Math.random() * 7, a = Math.random() * 6.28; pos.set([Math.cos(a) * r, -5 + Math.random() * 13, Math.sin(a) * r], i * 3); }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: accent, size: 0.035, transparent: true, opacity: 0.8 }));
  scene.add(points);

  // lights
  scene.add(new THREE.HemisphereLight(0x332233, 0x050505, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 6, 5); scene.add(key);
  const rim = new THREE.PointLight(accent, 60, 30, 1.6); rim.position.set(3, 3, -3); scene.add(rim);
  const under = new THREE.PointLight(accent, 25, 20, 1.8); under.position.set(-2, -2, 3); scene.add(under);

  // post-processing
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), P.bloomStrength, P.bloomRadius, P.bloomThreshold);
  composer.addPass(bloom); composer.addPass(new OutputPass());

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const wide = w > 900;
    mast.position.x = wide ? 3.6 * Math.min(1.25, (w / h) / 1.9) : 0.4; mast.position.y = wide ? 0 : 1.2;
  }
  resize(); addEventListener('resize', resize);

  let visible = true, scrollP = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    mast.rotation.y = (reduceMotion ? 0 : t * P.autoRotate) + mouse.sx * P.mouseTilt;
    mast.rotation.x = mouse.sy * P.mouseTilt * 0.25;
    pods.forEach((p, i) => { // scanning + look toward cursor
      const b = p.userData.base;
      p.rotation.y = b.y + Math.sin(t * 0.5 + b.phase) * 0.35 + mouse.sx * P.podTracking;
      p.rotation.x = 0.25 + mouse.sy * P.podTracking * 0.5;
      p.userData.led.material.color.copy(accent).multiplyScalar((Math.sin(t * 4 + i) > 0.6) ? 3 : 0.4);
    });
    topG.children.forEach((c) => { if (c.userData.blink !== undefined) c.material.color.copy(accent).multiplyScalar(Math.sin(t * 2.4 + c.userData.blink) > 0 ? 4 : 0.3); });
    rings.forEach((r) => {
      const k = (t * P.ringSpeed + r.userData.offset) % 1;
      r.scale.setScalar(0.3 + k * 4.5); r.material.opacity = (1 - k) * 0.75;
    });
    points.rotation.y = t * 0.03;
    camera.position.z = 14.5 - scrollP * P.scrollPush * 1.6; camera.position.y = 0.6 + scrollP * 2.6;
    camera.lookAt(mast.position.x * 0.45, 0.7 + scrollP * 2.2, 0);
    composer.render();
  }
  frame();

  Object.assign(Mast, {
    setScroll(p) { scrollP = p; },
    apply() {
      camera.fov = P.fov; camera.updateProjectionMatrix();
      bloom.strength = P.bloomStrength; bloom.radius = P.bloomRadius; bloom.threshold = P.bloomThreshold;
      scene.fog.density = P.fog; renderer.toneMappingExposure = P.exposure;
      accent.set(P.accent); glow.color.set(P.accent); glass.emissive.set(P.accent);
      rim.color.set(P.accent); under.color.set(P.accent); points.material.color.set(P.accent);
      rings.forEach((r) => r.material.color.set(P.accent));
    },
  });
}

/* =========================================================
   WORKS — WebGL slice-tear + RGB-split transition
   ========================================================= */
function placeholderTexture(text, idx) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1000;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 1600, 1000); grd.addColorStop(0, '#16070b'); grd.addColorStop(1, '#050507');
  g.fillStyle = grd; g.fillRect(0, 0, 1600, 1000);
  g.strokeStyle = 'rgba(255,35,64,.18)'; g.lineWidth = 2;
  for (let x = 0; x < 1600; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); }
  for (let y = 0; y < 1000; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
  g.strokeStyle = '#ff2340'; g.setLineDash([18, 12]); g.lineWidth = 4; g.strokeRect(60, 60, 1480, 880);
  g.fillStyle = 'rgba(255,35,64,.9)'; g.font = '700 300px Anton, Impact, sans-serif'; g.textAlign = 'right';
  g.fillText(String(idx + 1).padStart(2, '0'), 1500, 360);
  g.fillStyle = '#ece9e4'; g.textAlign = 'left'; g.font = '600 40px "JetBrains Mono", monospace';
  g.fillText(text, 110, 780);
  g.fillStyle = '#ff2340'; g.font = '400 30px "JetBrains Mono", monospace';
  g.fillText('PICTURE PLACEHOLDER — send me this image', 110, 840);
  return c;
}

function initWorks() {
  const canvas = $('#works-gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const loader = new THREE.TextureLoader();
  const texs = WORKS.map((w, i) => {
    const ph = new THREE.CanvasTexture(placeholderTexture(w.label, i)); ph.colorSpace = THREE.SRGBColorSpace;
    const slot = { tex: ph, aspect: 1.6 };
    loader.load(w.img, (t) => { t.colorSpace = THREE.SRGBColorSpace; slot.tex = t; slot.aspect = t.image.width / t.image.height; if (i === cur) mat.uniforms.t0.value = t, mat.uniforms.a0.value = slot.aspect; }, undefined, () => {});
    return slot;
  });
  const mat = new THREE.ShaderMaterial({
    uniforms: { t0: { value: texs[0].tex }, t1: { value: texs[0].tex }, a0: { value: 1.6 }, a1: { value: 1.6 },
      prog: { value: 0 }, dir: { value: 1 }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      precision highp float;
      uniform sampler2D t0, t1; uniform float a0, a1, prog, dir, time; uniform vec2 res; varying vec2 vUv;
      float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
      vec2 cover(vec2 uv, float ta){ float ca = res.x/res.y; vec2 s = ca > ta ? vec2(1., ta/ca) : vec2(ca/ta, 1.); return (uv-.5)*s+.5; }
      vec3 samp(sampler2D t, float a, vec2 uv, float split){
        vec2 u = cover(uv, a);
        return vec3(texture2D(t, u + vec2(split,0.)).r, texture2D(t, u).g, texture2D(t, u - vec2(split,0.)).b);
      }
      void main(){
        float bands = 26.;
        float band = floor(vUv.y * bands);
        float r = hash(band + floor(time*8.)*.0);
        float wave = sin(prog * 3.14159);
        float local = smoothstep(r*.55, r*.55 + .45, prog);       // each slice flips at its own moment
        vec2 off = vec2(dir * (r - .5) * .55 * wave + dir*(1.-local)*.08*wave, 0.);
        float split = .018 * wave * (.4 + r);
        vec3 c0 = samp(t0, a0, vUv + off, split);
        vec3 c1 = samp(t1, a1, vUv + off - vec2(dir*(1.-local)*.25, 0.)*wave, split);
        vec3 col = mix(c0, c1, local);
        col += vec3(1.,.08,.18) * step(.985, fract(vUv.y*bands)) * wave * .9;   // red seam lines
        col *= .92 + .08*sin(vUv.y*res.y*1.4 + time*20.);                       // scanline shimmer
        float vig = smoothstep(1.2, .35, length(vUv-.5)*1.3);
        gl_FragColor = vec4(col*vig, 1.);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  let cur = 0, busy = false;
  const list = $('#works-list');
  WORKS.forEach((w, i) => { const li = document.createElement('li'); li.textContent = `${String(i + 1).padStart(2, '0')} ${w.title}`; li.onclick = () => go(i); list.appendChild(li); });
  function setInfo(i) {
    const w = WORKS[i];
    $('#w-idx').textContent = `${String(i + 1).padStart(2, '0')} / ${String(WORKS.length).padStart(2, '0')}`;
    $('#w-year').textContent = w.year; $('#w-desc').textContent = w.desc; $('#w-stack').textContent = w.stack;
    const t = $('#w-title'); t.dataset.final = w.title; t.textContent = w.title; scramble(t, 0.6);
    const a = $('#w-link'); if (w.link) { a.href = w.link; a.style.display = ''; } else a.style.display = 'none';
    $$('li', list).forEach((li, k) => li.classList.toggle('on', k === i));
  }
  function go(i, d) {
    i = (i + WORKS.length) % WORKS.length;
    if (busy || i === cur) return;
    busy = true;
    mat.uniforms.t0.value = texs[cur].tex; mat.uniforms.a0.value = texs[cur].aspect;
    mat.uniforms.t1.value = texs[i].tex; mat.uniforms.a1.value = texs[i].aspect;
    mat.uniforms.dir.value = d ?? (i > cur ? 1 : -1);
    Sound.tear();
    gsap.fromTo(mat.uniforms.prog, { value: 0 }, { value: 1, duration: reduceMotion ? 0.01 : 1.15, ease: 'power3.inOut',
      onComplete: () => { mat.uniforms.t0.value = texs[i].tex; mat.uniforms.a0.value = texs[i].aspect; mat.uniforms.prog.value = 0; busy = false; } });
    cur = i; setInfo(i);
  }
  $('#w-next').onclick = () => go(cur + 1, 1);
  $('#w-prev').onclick = () => go(cur - 1, -1);
  let sx = null;
  canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else if (e.target === canvas) go(cur + 1, 1); });
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.3 }).observe(canvas);
  addEventListener('keydown', (e) => { if (!inView) return; if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1); });
  setInterval(() => { if (inView && !busy && !document.hidden) go(cur + 1, 1); }, 6500);

  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); mat.uniforms.res.value.set(w, h); }
  resize(); addEventListener('resize', resize);
  const clock = new THREE.Clock();
  (function loop() { requestAnimationFrame(loop); if (!inView) return; mat.uniforms.time.value = clock.getElapsedTime(); renderer.render(scene, cam); })();
  setInfo(0);
}

/* =========================================================
   SCROLL, PARALLAX, REVEALS, COUNTERS, HUD
   ========================================================= */
function initScroll() {
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const el = $(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0 }); } }));
  }
  // hero camera push-in + layers drift on scroll
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: (s) => Mast.setScroll && Mast.setScroll(s.progress) });
  gsap.to('.hero-copy', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.outline-word', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  // mouse parallax (4 layers, each with its own depth)
  const layers = $$('#hero [data-depth]');
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  gsap.ticker.add(() => {
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    layers.forEach((l) => { const d = +l.dataset.depth * 100 * P.parallax; l.style.translate = `${-cx * d}px ${-cy * d}px`; });
  });

  // reveals
  $$('.reveal').forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('[data-scramble-view]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => scramble(el, 1.1) }));
  $$('.ph').forEach((el) => gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  // counters
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = o.v.toFixed(dec) + suf; } }) });
  });

  // HUD section label + underwater sound on section change
  let lastSec = '';
  $$('[data-sec]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: (st) => { if (st.isActive && s.dataset.sec !== lastSec) { lastSec = s.dataset.sec; const h = $('#hud-sec'); h.dataset.final = 'SEC ' + lastSec; scramble(h, 0.5); Sound.dive(); } } }));
}

function initHud() {
  let frames = 0, last = performance.now();
  (function tick(now) {
    frames++;
    if (now - last > 1000) { $('#hud-fps').textContent = 'FPS ' + frames; frames = 0; last = now;
      $('#hud-time').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kuching' }) + ' MYT'; }
    requestAnimationFrame(tick);
  })(performance.now());
  const btn = $('#sound');
  btn.addEventListener('click', () => { const on = Sound.toggle(); btn.setAttribute('aria-pressed', on); btn.querySelector('b').textContent = on ? 'ON' : 'OFF'; if (on) Sound.blip(880); });
}

/* =========================================================
   DEBUG PANEL  (open the site with  ?debug  at the end of the URL)
   ========================================================= */
async function initDebug() {
  if (!new URLSearchParams(location.search).has('debug')) return;
  const { default: GUI } = await import('https://cdn.jsdelivr.net/npm/lil-gui@0.19/+esm');
  const gui = new GUI({ title: 'DEBUG // MAST' });
  const ap = () => Mast.apply && Mast.apply();
  const cam = gui.addFolder('Camera');
  cam.add(P, 'fov', 20, 70, 1).onChange(ap); cam.add(P, 'scrollPush', 0, 8, 0.1); cam.add(P, 'parallax', 0, 3, 0.05);
  const mo = gui.addFolder('Motion');
  mo.add(P, 'autoRotate', 0, 1, 0.01); mo.add(P, 'mouseTilt', 0, 1.5, 0.01); mo.add(P, 'podTracking', 0, 1.5, 0.01); mo.add(P, 'ringSpeed', 0, 2, 0.01);
  const lk = gui.addFolder('Look');
  lk.add(P, 'bloomStrength', 0, 3, 0.01).onChange(ap); lk.add(P, 'bloomRadius', 0, 1.5, 0.01).onChange(ap);
  lk.add(P, 'bloomThreshold', 0, 1, 0.01).onChange(ap); lk.add(P, 'fog', 0, 0.2, 0.001).onChange(ap);
  lk.add(P, 'exposure', 0.3, 2.5, 0.01).onChange(ap); lk.addColor(P, 'accent').onChange((v) => { ap(); document.documentElement.style.setProperty('--red', v); });
  gui.add({ copy: () => navigator.clipboard.writeText(JSON.stringify(P, null, 2)) }, 'copy').name('Copy values (send to Claude)');
}

/* =========================================================
   BOOT
   ========================================================= */
async function boot() {
  document.body.classList.add('loading');
  const lines = ['> boot node_jho ............ ', '> load profile.json ........ ', '> mount three.js scene ..... ', '> calibrate sensor pods .... ', '> sync works archive ....... ', '> signal established ....... '];
  const pre = $('#boot'), fill = $('#load-fill'), pct = $('#load-pct');
  const prog = { v: 0 };
  const done = (async () => { initPlaceholders(); try { initMast(); } catch (e) { console.warn('WebGL hero unavailable', e); } try { initWorks(); } catch (e) { console.warn(e); } await document.fonts.ready; })();
  for (let i = 0; i < lines.length; i++) {
    pre.innerHTML += lines[i] + '<span class="ok">OK</span>\n';
    await new Promise((r) => gsap.to(prog, { v: (i + 1) / lines.length * 100, duration: reduceMotion ? 0.01 : 0.22, ease: 'none',
      onUpdate: () => { fill.style.width = prog.v + '%'; pct.textContent = String(Math.round(prog.v)).padStart(3, '0') + '%'; }, onComplete: r }));
  }
  await done;
  initScroll(); initHud(); bindScramble(); initDebug();
  gsap.to('#loader', { yPercent: -100, duration: reduceMotion ? 0.01 : 0.9, ease: 'power4.inOut', delay: 0.15,
    onComplete: () => { $('#loader').remove(); document.body.classList.remove('loading'); ScrollTrigger.refresh(); } });
  $$('[data-scramble-auto]').forEach((el, i) => setTimeout(() => scramble(el, 1.3), 650 + i * 220));
  gsap.from('.hero-sub, .hero-tags, .kicker', { opacity: 0, y: 20, duration: 1, stagger: 0.1, delay: 0.9 });
}
window.addEventListener('load', boot);
