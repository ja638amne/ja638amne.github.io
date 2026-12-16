import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { initFactory } from './factory.js?v=20261215b';

/* =========================================================
   EDIT HERE — projects shown in the "Selected Works" slider.
   Put a screenshot in photos/ with the same file name and it
   replaces the labelled placeholder automatically.
   ========================================================= */
const WORKS = [
  { title: 'Re:Play', year: '2026 · FINAL YEAR PROJECT', img: 'photos/work-replay.jpg',
    label: 'WORK 1 — Re:Play homepage screenshot',
    desc: 'A circular-economy marketplace for whole collectible toys and spare parts, with Want-to-Buy alerts for missing parts. Helps people repair instead of replace (SDG 12).',
    stack: 'FIGMA · REACT · TAILWIND · NODE.JS · EXPRESS · FIREBASE · RESEND', link: '', file: 'photos/replay-demo.mp4' },
  { title: 'Shadows Left Behind', year: '2026 · INTERACTIVE WEB', img: 'photos/work-shadows.jpg',
    label: 'WORK 2 — Shadows Left Behind screenshot',
    desc: 'A bilingual hand-gesture shadow-puppet story about NASA’s Opportunity rover. Move your hand in front of the camera to become the puppeteer.',
    stack: 'JAVASCRIPT · CANVAS · MEDIAPIPE HAND TRACKING · WEB AUDIO', link: 'https://ja638amne.github.io/shadows-left-behind/' },
  { title: 'RoadSense', year: '2026 · MOBILE APP COMPETITION 8.0', img: 'photos/work-roadsense.jpg',
    label: 'WORK — RoadSense app screen',
    desc: 'An AI co-pilot for new P-plate drivers: on-device traffic-light and road-sign detection, a brake countdown, drowsiness alerts, auto-lock Focus Mode and rewards for safe driving. Team of three; I led the UI/UX and React frontend.',
    stack: 'FIGMA · REACT · VITE · TAILWIND · FIREBASE · LEAFLET · PYTHON AI', link: 'https://github.com/ja638amne/road-sense' },
  { title: 'Elements Quest', year: '2025 · ONECHAIN GAMEFI HACKATHON', img: 'photos/work-elementsquest.jpg',
    label: 'WORK — Elements Quest gameplay',
    desc: '“Tomato’s Short Trip” — a 2D pixel-art platformer across five elemental realms. Collected Elemental Cards are tradable on a web marketplace through OneWallet, and purchases sync straight into the Godot game in real time.',
    stack: 'GODOT 4 · ONEWALLET · FIREBASE AUTH · WEB MARKETPLACE', link: 'https://youtu.be/I8SwDLkFvK8', video: 'I8SwDLkFvK8' },
  { title: 'AGRIONOT', year: '2025 · HACKWKND 1ST RUNNER-UP', img: 'photos/work-agrionot.jpg',
    label: 'WORK 3 — AGRIONOT plant-care app',
    desc: 'A smart plant-care IoT app: live pot sensors show Good / Mid / Bad, one tap sends water, fertilizer, LED, heater, fan or humidifier commands to the dispenser, plus daily reports, an AI helper and quizzes that grow your tree.',
    stack: 'FIGMA · JAVASCRIPT · IOT · ESP32 · MQTT · GAMIFICATION', link: 'https://ja638amne.github.io/agrionot/' },
  { title: 'Nest Watch', year: '2023 · CODE FUSION CHAMPION', img: 'photos/work-nestwatch.jpg?v=3',
    label: 'WORK 4 — Nest Watch ranger app',
    desc: 'An IoT guard for sea-turtle nests. Sensor posts beside each nest spot predators and instantly alert the ranger on duty; one tap on Speaker fires a deterrent sound wave to scare them off. Includes live nest cameras, a beach map, alert timelines and a hatchery tracker.',
    stack: 'FIGMA · JAVASCRIPT · IOT · ESP32 · MQTT · SENSORS', link: 'https://ja638amne.github.io/nestwatch/' },
  { title: 'AniDetect', year: '2025 · SHELL SSSVC FINALIST', img: 'photos/work-anidetect.jpg',
    label: 'WORK 5 — AniDetect prototype / poster',
    desc: 'IoT highway animal-movement detection linked to car systems to warn drivers and prevent wildlife accidents.',
    stack: 'IOT · DETECTION · ROAD SAFETY', link: 'https://youtu.be/rnpedQgGNm0', video: 'rnpedQgGNm0' },
  { title: 'MedTech', year: '2026 · TECHFRONTIER FINALIST', img: 'photos/work-medtech.jpg?v=2',
    label: 'WORK 6 — MedTech smart first-aid kit',
    desc: 'A start-up concept for a smart first-aid kit pairing an IoT ECG monitor with health-support software.',
    stack: 'IOT ECG · HEALTH SOFTWARE · START-UP PITCH', link: '', file: 'photos/medtech-demo.mp4' },
  { title: 'Sibu Deal', year: '2023 · FREELANCE CLIENT', img: 'photos/work-sibudeal.jpg?v=2',
    label: 'WORK 9 — Sibu Deal website home page',
    desc: 'Designed in Figma for a paying client in my first year: a local news, events and deals site for Sibu. The linked site is a showcase version rebuilt with sample content, not the actual website delivered to the client, which stays private under the client\'s privacy policy.',
    stack: 'FIGMA · HTML · CSS · JAVASCRIPT · RESPONSIVE DESIGN', link: 'https://ja638amne.github.io/sibudeal/' },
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
/* slideshow box: <figure class="ph slideshow" data-slides="photos/leader-##.jpg" data-max="10">
   loads 01..count in order, skips any file that is missing, then shows them one by one (crossfade),
   only while the box is on screen; hover pauses it, the dots jump to a photo */
function initSlideshow(fig) {
  const pattern = fig.dataset.slides, count = +fig.dataset.max || 10, label = fig.dataset.label || 'PHOTOS';
  const box = document.createElement('div');
  box.className = 'ph-label';
  box.innerHTML = `${label}<em>drop files → ${pattern.replace('##', '01')} … ${pattern.replace('##', String(count).padStart(2, '0'))}</em>`;
  fig.appendChild(box);
  const srcs = Array.from({ length: count }, (_, i) => pattern.replace('##', String(i + 1).padStart(2, '0')));
  Promise.all(srcs.map((src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; })))
    .then((imgs) => {
      imgs = imgs.filter(Boolean);
      if (!imgs.length) return;
      box.remove(); fig.classList.add('has-img');
      const bg = document.createElement('div'); bg.className = 'ss-bg'; bg.style.backgroundImage = `url("${imgs[0].src}")`; fig.appendChild(bg);
      imgs.forEach((im, i) => { im.alt = `${label.replace(/^PHOTO \d+ — /, '')} ${i + 1}`; im.className = 'slide' + (i ? '' : ' on'); im.decoding = 'async'; fig.appendChild(im); });
      if (imgs.length < 2) return;
      const bar = document.createElement('div'); bar.className = 'ss-bar mono';
      bar.innerHTML = `<span class="ss-n">01 / ${String(imgs.length).padStart(2, '0')}</span><span class="ss-dots">${imgs.map((_, i) => `<button aria-label="Photo ${i + 1}"${i ? '' : ' class="on"'}></button>`).join('')}</span>`;
      fig.appendChild(bar);
      const dots = $$('button', bar), num = $('.ss-n', bar);
      let cur = 0, timer = null, visible = false, hover = false;
      const show = (n) => {
        imgs[cur].classList.remove('on'); dots[cur].classList.remove('on');
        cur = (n + imgs.length) % imgs.length;
        imgs[cur].classList.add('on'); dots[cur].classList.add('on');
        bg.style.backgroundImage = `url("${imgs[cur].src}")`;
        num.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
      };
      const run = () => { clearInterval(timer); timer = visible && !hover ? setInterval(() => show(cur + 1), 2600) : null; };
      dots.forEach((d, i) => d.addEventListener('click', () => { show(i); run(); }));
      fig.addEventListener('mouseenter', () => { hover = true; run(); });
      fig.addEventListener('mouseleave', () => { hover = false; run(); });
      new IntersectionObserver(([e]) => {
        const was = visible; visible = e.isIntersecting;
        if (visible && !was) show(0); // start from the first photo every time you arrive
        run();
      }, { threshold: 0.35 }).observe(fig);
    });
}

function initPlaceholders() {
  $$('.ph.slideshow').forEach(initSlideshow);
  $$('.ph:not(.slideshow)').forEach((fig) => {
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
   SOUND — upbeat synth groove + UI ticks
   ========================================================= */
// Upbeat "creative-tech" groove: 96 BPM, C major I-vi-IV-V, soft drums, warm chords, sparkly arp.
const Sound = {
  ctx: null, on: false, filter: null, master: null, bus: null, echo: null, timer: null,
  BPM: 96,
  CHORDS: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]],   // Cmaj7 · Am7 · Fmaj7 · G
  ARP: [0, 1, 2, 3, 2, 1, 3, 2],                                                        // chord-tone pattern (8ths)
  LEAD: [76, null, 79, null, 81, 79, null, 76, 74, null, 76, null, 72, null, null, null], // little hook, 16 eighths = 2 bars
  hz: (m) => 440 * 2 ** ((m - 69) / 12),
  init() {
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    this.master.connect(comp).connect(c.destination);
    this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 9000; this.filter.Q.value = 0.4;
    this.filter.connect(this.master);
    this.bus = c.createGain(); this.bus.gain.value = 1; this.bus.connect(this.filter);
    // short dotted-8th echo for sparkle
    this.echo = c.createDelay(1); this.echo.delayTime.value = (60 / this.BPM) * 0.75;
    const fb = c.createGain(), wet = c.createGain(), hp = c.createBiquadFilter();
    fb.gain.value = 0.28; wet.gain.value = 0.35; hp.type = 'highpass'; hp.frequency.value = 500;
    this.echo.connect(hp).connect(fb).connect(this.echo); hp.connect(wet).connect(this.filter);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  // ---- instruments ----
  tone(m, t, dur, { type = 'triangle', gain = 0.03, attack = 0.01, echo = false } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = this.hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.bus); if (echo) g.connect(this.echo);
    o.start(t); o.stop(t + dur + 0.05);
  },
  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.32);
  },
  hiss(t, dur, freq, gain, type = 'highpass') {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  // ---- sequencer (16th-note steps, look-ahead scheduling) ----
  step: 0, next: 0,
  play(i, t) {
    const s16 = 60 / this.BPM / 4, bar = Math.floor(i / 16) % 4, pos = i % 16, ch = this.CHORDS[bar];
    if (pos === 0) ch.forEach((m) => this.tone(m + 12, t, s16 * 15, { gain: 0.018, attack: 0.08 }));           // chord stab-pad
    if (pos === 0 || pos === 8) this.kick(t);
    if (pos === 10 && bar % 2 === 1) this.kick(t);
    if (pos === 4 || pos === 12) this.hiss(t, 0.16, 1800, 0.07, 'bandpass');                                    // soft clap
    if (pos % 2 === 0) this.hiss(t + (pos % 4 === 2 ? s16 * 0.12 : 0), 0.035, 7000, pos % 4 === 2 ? 0.035 : 0.02); // swung hats
    if (pos === 0 || pos === 6 || pos === 8 || pos === 14) this.tone(ch[0] - 12, t, s16 * 1.8, { type: 'sine', gain: 0.16, attack: 0.005 }); // bass
    if (pos % 2 === 0) this.tone(ch[this.ARP[(pos / 2) % 8]] + 24, t, s16 * 1.5, { gain: 0.012, echo: true });  // arp
    const lead = this.LEAD[(Math.floor(i / 2)) % 16];
    if (pos % 2 === 0 && lead && Math.floor(i / 64) % 2 === 1) this.tone(lead, t, s16 * 3, { type: 'sine', gain: 0.03, echo: true }); // hook every other phrase
  },
  tick() {
    const s16 = 60 / this.BPM / 4;
    while (this.next < this.ctx.currentTime + 0.12) { this.play(this.step++, this.next); this.next += s16; }
  },
  toggle() {
    if (!this.ctx) this.init();
    this.on = !this.on;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(this.on ? 0.5 : 0, t + 0.8);
    clearInterval(this.timer);
    if (this.on) { this.next = t + 0.05; this.timer = setInterval(() => this.tick(), 25); }
    else setTimeout(() => { if (!this.on) clearInterval(this.timer); }, 900);
    return this.on;
  },
  dive() { // section change: quick filter dip, like turning a corner
    if (!this.on) return;
    const f = this.filter.frequency, t = this.ctx.currentTime;
    f.cancelScheduledValues(t); f.setValueAtTime(f.value, t);
    f.exponentialRampToValueAtTime(900, t + 0.2); f.exponentialRampToValueAtTime(9000, t + 1.2);
  },
  blip(freq = 1320) { // soft UI tick, kept in key
    if (!this.on) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(freq >= 1000 ? 1046.5 : freq >= 800 ? 880 : 659.3, t);
    g.gain.setValueAtTime(0.02, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.14);
  },
  tear() { // transitions: airy whoosh
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(600, t); bp.frequency.exponentialRampToValueAtTime(3500, t + 0.45);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    s.connect(bp).connect(g).connect(this.master); s.start(t); s.stop(t + 0.55);
  },
};

/* =========================================================
   HERO — procedural 3D signal mast (Three.js + bloom)
   ========================================================= */
const Mast = {};
function initMast() {
  const canvas = $('#mast');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5));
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

  /* ---------- floating CRT television (the camera flies into it on scroll) ---------- */
  const tv = new THREE.Group(); scene.add(tv);
  const SW = 2.7, SH = 1.7; // screen size (world units)
  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(3.25, 2.25, 1.5), new THREE.MeshStandardMaterial({ color: 0x18181c, metalness: 0.4, roughness: 0.45 }));
  tvBody.position.z = -0.72; tv.add(tvBody);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.1), dark); back.position.z = -1.9; tv.add(back);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.05, 2.05, 0.08), new THREE.MeshStandardMaterial({ color: 0x3a3a42, metalness: 0.5, roughness: 0.4 })); bezel.position.z = 0.02; tv.add(bezel);
  const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 645;
  const sctx = sc.getContext('2d');
  const screenTex = new THREE.CanvasTexture(sc); screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.z = 0.07; tv.add(screen);
  [[-0.35, 0.5], [0.35, -0.55]].forEach(([x, rz]) => { // rabbit-ear antennas
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 6), metal);
    ear.position.set(x, 1.75, -0.8); ear.rotation.z = rz; tv.add(ear);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), glow); tip.position.set(x - Math.sin(rz) * 0.75, 1.75 + Math.cos(rz) * 0.75, -0.8); tv.add(tip);
  });
  const knobs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.05), glow); knobs.position.set(1.1, -1.08, 0.05); tv.add(knobs);
  // static layer is painted once (after fonts load); per frame we only add jitter, rolling bar and a little snow
  let staticLayer = null;
  const tvPhoto = new Image(); tvPhoto.src = 'photos/portrait.jpg'; tvPhoto.onload = () => { staticLayer = null; };
  function buildStatic() {
    const c = document.createElement('canvas'); c.width = sc.width; c.height = sc.height;
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,35,64,.16)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#ff2340'; g.font = '600 22px "JetBrains Mono", monospace'; g.fillText('CH 01 ▸ ABOUT', 48, 64);
    g.fillStyle = '#d8d4d6'; g.font = '400 150px Anton, Impact, sans-serif'; g.fillText('ABOUT ME', 44, 250);
    g.fillStyle = '#ff2340'; g.font = '400 72px Anton, Impact, sans-serif'; g.fillText('JANE HO JING YING', 48, 340);
    g.fillStyle = '#9a96a0'; g.font = '400 24px "JetBrains Mono", monospace';
    g.fillText('COMPUTER SCIENCE · UTS · SIBU, SARAWAK', 50, 400); g.fillText('WEB · UI/UX · IOT · 3D', 50, 440);
    if (tvPhoto.complete && tvPhoto.naturalWidth) {
      const sw = tvPhoto.naturalWidth, sh = sw * 210 / 270;                 // landscape crop from the top of the portrait
      g.save(); g.filter = 'grayscale(.2) contrast(1.1)'; g.drawImage(tvPhoto, 0, tvPhoto.naturalHeight * 0.04, sw, sh, 700, 380, 270, 210); g.restore();
      g.fillStyle = 'rgba(255,35,64,.12)'; g.fillRect(700, 380, 270, 210);
      g.strokeStyle = '#ff2340'; g.lineWidth = 2; g.strokeRect(700, 380, 270, 210); g.lineWidth = 1;
    } else {
      g.strokeStyle = '#ff2340'; g.setLineDash([10, 8]); g.strokeRect(700, 380, 270, 210); g.setLineDash([]);
      g.fillStyle = '#9a96a0'; g.font = '400 16px "JetBrains Mono", monospace'; g.fillText('[ PHOTO 1 ]', 778, 490);
    }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
    staticLayer = c;
  }
  document.fonts.ready.then(buildStatic);
  function drawScreen(t) {
    if (!staticLayer) buildStatic();
    const g = sctx, W = sc.width, H = sc.height;
    const jit = Math.random() < 0.08 ? (Math.random() - 0.5) * 30 : 0;
    g.drawImage(staticLayer, jit, 0);
    if (Math.sin(t * 5) > 0) { g.fillStyle = '#ff2340'; g.font = '400 24px "JetBrains Mono", monospace'; g.fillText('▼ SCROLL TO TUNE IN', 50, 560); }
    const band = (t * 160) % (H + 120) - 60; g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, band, W, 60);
    g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 70; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    screenTex.needsUpdate = true;
  }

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
    if (wide) { tv.position.set(mast.position.x + 3.3, 2.3, -2.5); tv.rotation.set(0.04, -0.42, 0); tv.scale.setScalar(0.85); }
    else { tv.position.set(0.9, 5.9, -2); tv.rotation.set(0.1, -0.2, 0); tv.scale.setScalar(0.62); }
  }
  resize(); addEventListener('resize', resize);

  let visible = true, scrollP = 0, frameN = 0;
  const basePos = new THREE.Vector3(), baseLook = new THREE.Vector3(), tgtPos = new THREE.Vector3(), look = new THREE.Vector3(), sp = new THREE.Vector3(), nrm = new THREE.Vector3();
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || Mast.hidden) return;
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
    // TV idle float + live screen
    tv.position.y += Math.sin(t * 0.9) * 0.0016;
    if (frameN++ % 3 === 0) drawScreen(t);

    // camera path: phase 1 = small push toward mast, phase 2 = fly into the TV screen
    const s1 = smooth(0, 0.3, scrollP), s2 = easeInOut(smooth(0.26, 0.9, scrollP));
    basePos.set(0, 0.6 + s1 * 0.8, 14.5 - s1 * 2.2 * (P.scrollPush / 4.6));
    baseLook.set(mast.position.x * 0.45, 0.7 + s1 * 0.6, 0);
    screen.getWorldPosition(sp);
    nrm.set(0, 0, 1).applyQuaternion(tv.quaternion);
    const half = THREE.MathUtils.degToRad(camera.fov / 2), sw = SW * tv.scale.x, sh = SH * tv.scale.y;
    const dist = Math.min((sh / 2) / Math.tan(half), (sw / 2) / (Math.tan(half) * camera.aspect)) * 0.9;
    tgtPos.copy(sp).addScaledVector(nrm, dist);
    camera.position.lerpVectors(basePos, tgtPos, s2);
    camera.position.y += Math.sin(s2 * Math.PI) * 1.4;           // arc up while flying
    look.lerpVectors(baseLook, sp, s2);
    camera.lookAt(look);
    camera.rotation.z += Math.sin(s2 * Math.PI) * 0.12;            // slight banking roll
    bloom.strength = P.bloomStrength * (1 - smooth(0.2, 0.55, scrollP) * 0.85); // keep the screen readable up close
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
    const a = $('#w-link'); if (w.link) { a.href = w.link; a.style.display = ''; a.textContent = w.video ? 'OPEN ON YOUTUBE ↗' : 'VIEW PROJECT ↗'; } else a.style.display = 'none';
    const hasVid = !!(w.video || w.file);
    $('#w-play').style.display = hasVid ? '' : 'none';
    $('.works-view').classList.toggle('has-video', hasVid);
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
  addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (e.target === canvas) { if (WORKS[cur].video || WORKS[cur].file) openVideo(WORKS[cur]); else go(cur + 1, 1); } });

  // in-page TV player for projects that have a video
  const modal = $('#video-modal'), frame = $('#video-frame');
  let playing = false;
  function openVideo(w) {
    playing = true;
    // poster + spinner show instantly; the player fades in over them the moment it is ready
    frame.innerHTML = `<img class="vf-poster" src="${w.img}" alt=""><i class="vf-load"></i>` + (w.file
      ? `<video src="${w.file}" poster="${w.img}" controls autoplay playsinline preload="auto" title="${w.title} demo video"></video>`
      : `<iframe src="https://www.youtube-nocookie.com/embed/${w.video}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${w.title} video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
    const player = frame.querySelector('video, iframe');
    const show = () => { player.classList.add('ready'); frame.querySelector('.vf-load')?.remove(); };
    if (w.file) { player.addEventListener('canplay', show, { once: true }); player.play?.().catch(() => {}); }
    else player.addEventListener('load', show, { once: true });
    setTimeout(show, 1800);                                          // never leave the spinner up
    $('#video-title').textContent = w.title + ' — PROJECT VIDEO';
    modal.hidden = false; Sound.tear();
    gsap.fromTo('.vm-screen', { scaleY: 0.01, scaleX: 1.2, filter: 'brightness(5)' }, { scaleY: 1, scaleX: 1, filter: 'brightness(1)', duration: 0.6, ease: 'expo.out' });
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  }
  function closeVideo() {
    if (modal.hidden) return;
    gsap.to('.vm-screen', { scaleY: 0.01, scaleX: 1.2, filter: 'brightness(5)', duration: 0.35, ease: 'power3.in' });
    gsap.to(modal, { opacity: 0, duration: 0.3, delay: 0.15, onComplete: () => { modal.hidden = true; frame.innerHTML = ''; playing = false; } });
  }
  $('#w-play').onclick = () => openVideo(WORKS[cur]);
  // "PROOF ▸ project" buttons in the stations jump to that project in the slider
  $$('.st-proof button').forEach((b) => b.addEventListener('click', () => {
    const i = WORKS.findIndex((w) => w.title === b.dataset.work); if (i < 0) return;
    const nav = $('a[href="#works"]'); if (nav) nav.click(); else $('#works').scrollIntoView({ behavior: 'smooth' });   // nav link uses Lenis
    setTimeout(() => { if (i !== cur) go(i, i > cur ? 1 : -1); }, 900);
  }));
  $('#vm-close').onclick = closeVideo;
  modal.addEventListener('click', (e) => { if (e.target === modal) closeVideo(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(); });
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.3 }).observe(canvas);
  // Warm up players once the Works section is near, so PLAY opens in well under 2 s:
  // a hidden, muted YouTube embed caches the player scripts; self-hosted demos start buffering.
  let warmed = false, warmVids = [];
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || warmed) return; warmed = true;
    const yt = WORKS.find((w) => w.video);
    if (yt) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${yt.video}?rel=0&modestbranding=1`; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = 'preload';
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;border:0;opacity:0;pointer-events:none';
      f.onload = () => setTimeout(() => f.remove(), 4000); document.body.appendChild(f);
    }
    warmVids = WORKS.filter((w) => w.file).map((w) => { const v = document.createElement('video'); v.preload = 'auto'; v.muted = true; v.src = w.file; v.load(); return v; });
    WORKS.forEach((w) => { if (w.img) new Image().src = w.img; });
  }, { rootMargin: '100% 0px' }).observe(canvas);
  addEventListener('keydown', (e) => { if (!inView) return; if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1); });
  setInterval(() => { if (inView && !busy && !playing && !document.hidden && !WORKS[cur].video && !WORKS[cur].file) go(cur + 1, 1); }, 6500);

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
  // hero is pinned while the camera flies from the mast into the TV, then static, then About
  const heroCopy = $('.hero-copy'), outline = $('.outline-word'), flash = $('#tv-flash'), hudFrame = $('.hud-frame'), cue = $('.scroll-cue');
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let flashed = false;
  // The pin runs DIVE + OVER viewports: the dive plays first, then About slides up over the
  // still-pinned hero (About is pulled up by one viewport), so there is no dead black gap.
  const DIVE = 1.9, OVER = 1, heroEl = $('#hero'), aboutEl = $('#about'), backdrop = $('#factory');
  if (!reduceMotion) aboutEl.style.marginTop = '-100vh';
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: reduceMotion ? '+=1' : `+=${(DIVE + OVER) * 100}%`, pin: true, scrub: true, anticipatePin: 1,
    onUpdate: (s) => {
      const p = Math.min(1, s.progress * (DIVE + OVER) / DIVE);    // dive progress
      const q = sm(DIVE / (DIVE + OVER), 1, s.progress);            // About arriving
      Mast.setScroll && Mast.setScroll(reduceMotion ? 0 : p);
      const c = sm(0, 0.28, p);
      heroCopy.style.opacity = 1 - c; heroCopy.style.transform = `translateY(${-c * 80}px)`;
      outline.style.transform = `translateX(${-p * 30}%)`;
      hudFrame.style.opacity = 1 - sm(0.5, 0.8, p); cue.style.opacity = 1 - c;
      const f = sm(0.82, 0.9, p);                                  // static burst as we "enter" the screen...
      flash.style.opacity = f;
      flash.style.setProperty('--noise', 1 - sm(0.93, 1, p));
      flash.style.setProperty('--collapse', 1 - sm(0.9, 0.98, p));
      // ...the snow thins out and the TV world dissolves into the wasteland behind it
      const out = sm(0.92, 1, p) * 0.6 + q * 0.4;
      heroEl.style.opacity = 1 - out;
      Mast.hidden = out > 0.995;
      // camera "pulls out of the screen": the backdrop starts zoomed and blurred, then settles
      if (!reduceMotion) { const z = 1 - sm(0.88, 1, p) * 0.5 - q * 0.5; backdrop.style.transform = `scale(${1 + z * 0.25})`; backdrop.style.filter = z > 0.01 ? `blur(${z * 6}px) brightness(${1 + z * 0.6})` : ''; }
      if (f > 0.5 && !flashed) { flashed = true; Sound.tear(); Sound.dive(); }
      if (p < 0.8) flashed = false;
    } });
  // About tunes in as it rises over the fading TV (blur/over-exposure -> sharp)
  if (!reduceMotion) gsap.fromTo('#about > *', { filter: 'blur(10px) brightness(2.2)', scale: 0.94, opacity: 0 },
    { filter: 'blur(0px) brightness(1)', scale: 1, opacity: 1, ease: 'power2.out', stagger: 0.05,
      scrollTrigger: { trigger: '#about', start: 'top 95%', end: 'top 15%', scrub: 0.5 } });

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
  $$('.ph').filter((el) => !el.closest('#about') && !el.classList.contains('flip')).forEach((el) => gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  // counters
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = o.v.toFixed(dec) + suf; } }) });
  });

  // HUD section label + underwater sound + TV "channel change" on section change
  let lastSec = '';
  const chan = $('#channel'), chanLabel = $('#channel-label');
  function channelChange(label) {
    if (reduceMotion) return;
    chanLabel.textContent = 'CH ' + label;
    gsap.killTweensOf(chan);
    gsap.timeline()
      .set(chan, { opacity: 0, '--bands': 0 })
      .to(chan, { opacity: 0.85, '--bands': 1, duration: 0.09, ease: 'steps(3)' })
      .to(chan, { opacity: 0, '--bands': 0, duration: 0.32, ease: 'power2.in' });
  }
  $$('[data-sec]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: (st) => { if (st.isActive && s.dataset.sec !== lastSec) {
      const first = !lastSec; lastSec = s.dataset.sec;
      const h = $('#hud-sec'); h.dataset.final = 'SEC ' + lastSec; scramble(h, 0.5); Sound.dive();
      if (!first && s.id !== 'about') channelChange(lastSec);       // About already gets the TV dive
    } } }));

  // section headings switch on like a CRT (thin line -> full picture)
  initTransitions();
  $$('.sec-head h2').forEach((h) => gsap.fromTo(h, { scaleY: 0.02, scaleX: 1.15, filter: 'brightness(4)', opacity: 0.2 },
    { scaleY: 1, scaleX: 1, filter: 'brightness(1)', opacity: 1, duration: 0.55, ease: 'expo.out', transformOrigin: '50% 50%',
      scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none reverse' } }));
}

/* =========================================================
   PER-SECTION SCROLL TRANSITIONS
   ========================================================= */
function initTransitions() {
  if (reduceMotion) { $$('.flip, .timeline li').forEach((e) => e.classList.add('on')); return; }
  const desktop = matchMedia('(min-width: 901px)').matches;
  const rnd = gsap.utils.random;

  // 1. every section rises like a shutter; the one you leave sinks into the dark
  $$('main > .sec:not(.hero)').forEach((sec) => {
    if (sec.id !== 'about') gsap.fromTo(sec, { clipPath: 'inset(12% 5% 0% 5% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 12%', scrub: true } });
    if (sec.classList.contains('sec')) gsap.fromTo(sec, { '--dim': 0 }, { '--dim': 0.75, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'bottom 75%', end: 'bottom top', scrub: true } });
  });

  // 2. signal cable: About -> "What I do" stations, drawn by scroll
  initCable();
  // stations power on one by one (LED + bus line), cards rise in
  gsap.from('.station', { y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12,
    scrollTrigger: { trigger: '.st-grid', start: 'top 85%' },
    onComplete: () => $$('.station').forEach((s, i) => setTimeout(() => { s.classList.add('on'); Sound.blip(660 + i * 110); }, i * 180)) });

  // 3. about: photo boxes glitch in, stats pop in
  $$('#about .ph').forEach((ph) => gsap.timeline({ scrollTrigger: { trigger: ph, start: 'top 80%' } })
    .fromTo(ph, { clipPath: 'inset(0 100% 0 0)', x: -30 }, { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.5, ease: 'steps(6)' })
    .fromTo(ph, { filter: 'hue-rotate(90deg) saturate(4)' }, { filter: 'none', duration: 0.4 }, '<0.3'));
  gsap.from('.stat', { y: 60, opacity: 0, rotateX: -60, stagger: 0.08, duration: 0.8, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
  gsap.from('.skills > div', { x: 40, opacity: 0, stagger: 0.07, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.skills', start: 'top 85%' } });

  // 4. experience: pinned horizontal film-strip with a red progress line
  if (desktop) {
    const track = $('.timeline'), wrap = $('.h-wrap'), bar = $('.tl-progress span'), items = $$('.timeline li.t-item');
    let lit = -1;
    const dist = () => Math.max(0, track.scrollWidth - wrap.clientWidth + innerWidth * 0.06);
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.exp-pin', start: 'top top', end: () => '+=' + dist() * 1.2, pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})`; light(s.progress); } } });
    // each card owns an equal slice of the scroll (first card from the very start, last card at the end),
    // and the highlight walks one card at a time toward the target, so a fast scroll never skips a card
    let target = 0, stepT = null;
    const show = (i) => { lit = i; items.forEach((li, k) => li.classList.toggle('on', k === i)); Sound.blip(660 + i * 80); };
    const step = () => {
      if (lit === target) { stepT = null; return; }
      show(lit + Math.sign(target - lit));
      stepT = setTimeout(step, 260);
    };
    function light(p = 0) {
      target = Math.min(items.length - 1, Math.floor(p * items.length));
      if (lit < 0) { show(target); return; }
      if (!stepT && target !== lit) step();
    }
    light();
    void tween;
  } else {
    $$('.timeline li').forEach((li) => { li.classList.add('on'); gsap.from(li, { x: -40, opacity: 0, duration: 0.8, scrollTrigger: { trigger: li, start: 'top 85%' } }); });
  }

  // 5. flip cards (leadership + education)
  ScrollTrigger.batch('.flip', { start: 'top 88%', once: true,
    onEnter: (b) => gsap.fromTo(b, { rotateX: -85, opacity: 0, y: 40 }, { rotateX: 0, opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'expo.out' }) });
  gsap.set('.flip', { opacity: 0 });

  // 6. achievements: stacking deck — earlier cards shrink and dim as the next one lands on top
  const rows = $$('.ach-row');
  rows.forEach((row, i) => {
    gsap.from(row, { y: 120, rotateZ: i % 2 ? 2 : -2, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 95%' } });
    const next = rows[i + 1]; if (!next) return;
    gsap.to(row, { scale: 0.9 + i * 0.01, filter: 'brightness(.45)', ease: 'none',
      scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 20%', scrub: true } });
  });

  // 7. works: the viewer tilts up from lying flat, info slides in
  gsap.fromTo('.works-view', { rotateX: 58, scale: 0.78, y: 120, filter: 'brightness(.25)' },
    { rotateX: 0, scale: 1, y: 0, filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: '.works-stage', start: 'top bottom', end: 'top 25%', scrub: true } });
  gsap.fromTo('.works-info', { x: 160, opacity: 0 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.works-stage', start: 'top 85%', end: 'top 35%', scrub: true } });
  gsap.from('#works-list li', { y: 30, opacity: 0, stagger: 0.05, scrollTrigger: { trigger: '#works-list', start: 'top 92%' } });

  // 8. contact: scattered letters assemble as you scroll
  $$('.split').forEach((el) => {
    el.innerHTML = [...el.textContent].map((c) => (c === ' ' ? ' ' : `<span class="ch">${c}</span>`)).join('');
  });
  gsap.fromTo('.split .ch', { x: () => rnd(-500, 500), y: () => rnd(-350, 250), rotate: () => rnd(-120, 120), scale: () => rnd(0.3, 2), opacity: 0 },
    { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, ease: 'none', stagger: { each: 0.02, from: 'random' },
      scrollTrigger: { trigger: '#contact', start: 'top 90%', end: 'top 15%', scrub: 0.8 } });
  gsap.from('.contact-links .pill', { y: 50, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: '.contact-links', start: 'top 92%' } });
}

function initCable() {
  $$('.cable-link').forEach(wireCable);
}
// One scroll-drawn cable per .cable-link: data-target = where it plugs in, data-power = section that lights up,
// data-swing = how far across the screen the loop swings (0..1).
function wireCable(box) {
  const ghost = $('.cable-ghost', box), live = $('.cable-live', box), pulse = $('.cable-pulse', box);
  const tOut = $('.t-out', box), tIn = $('.t-in', box), power = box.dataset.power && $(box.dataset.power);
  const sels = box.dataset.target.split('|');
  const target = () => sels.map((s) => $(s)).find((el) => el && el.offsetParent) || $(sels[sels.length - 1]);
  const swing = +(box.dataset.swing || 0.72);
  let L = 1, p = 0;
  function build() {
    const w = box.clientWidth, h = box.clientHeight, x0 = innerWidth * 0.06 + 5, xn = w * (innerWidth < 900 ? Math.min(swing, 0.62) : swing), yn = h * 0.42;
    const tr = target().getBoundingClientRect(), br = box.getBoundingClientRect();
    const yEnd = Math.max(h, tr.top - br.top), xEnd = Math.max(8, tr.left - br.left + 1);
    const d = `M ${x0} 0 C ${x0} ${h * 0.24}, ${xn} ${h * 0.1}, ${xn} ${yn} S ${x0} ${h * 0.68}, ${x0} ${h * 0.9} L ${xEnd} ${yEnd}`;
    ghost.setAttribute('d', d); live.setAttribute('d', d);
    L = live.getTotalLength();
    live.style.strokeDasharray = L;
    draw();
  }
  function draw() {
    live.style.strokeDashoffset = L * (1 - p);
    const pt = live.getPointAtLength(L * p);
    pulse.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
    pulse.style.opacity = p > 0.002 && p < 0.998 ? 1 : 0;
    tOut.classList.toggle('lit', p > 0.02);
    const plugged = p > 0.97;
    if (plugged !== tIn.classList.contains('lit')) { tIn.classList.toggle('lit', plugged); if (power) power.classList.toggle('powered', plugged); if (plugged) Sound.blip(880); }
  }
  build();
  ScrollTrigger.addEventListener('refresh', build);
  if (reduceMotion) { p = 1; draw(); return; }
  ScrollTrigger.create({ trigger: box, start: 'top 75%', endTrigger: target(), end: 'top 62%', scrub: 0.4,
    onUpdate: (s) => { p = s.progress; draw(); } });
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
  try { initFactory({ reduceMotion }); } catch (e) { console.warn('factory backdrop unavailable', e); }
  const done = (async () => { initPlaceholders(); try { initMast(); } catch (e) { console.warn('WebGL hero unavailable', e); } try { initWorks(); } catch (e) { console.warn(e); } await document.fonts.ready; })();
  for (let i = 0; i < lines.length; i++) {
    pre.innerHTML += lines[i] + '<span class="ok">OK</span>\n';
    await new Promise((r) => gsap.to(prog, { v: (i + 1) / lines.length * 100, duration: reduceMotion ? 0.01 : 0.22, ease: 'none',
      onUpdate: () => { fill.style.width = prog.v + '%'; pct.textContent = String(Math.round(prog.v)).padStart(3, '0') + '%'; }, onComplete: r }));
  }
  await done;
  initScroll(); initHud(); bindScramble(); initDebug();
  gsap.to('#loader', { yPercent: -100, duration: reduceMotion ? 0.01 : 0.9, ease: 'power4.inOut', delay: 0.15,
    onComplete: () => { $('#loader').remove(); document.body.classList.remove('loading'); ScrollTrigger.sort(); ScrollTrigger.refresh(); } });
  $$('[data-scramble-auto]').forEach((el, i) => setTimeout(() => scramble(el, 1.3), 650 + i * 220));
  gsap.from('.hero-sub, .hero-tags, .kicker', { opacity: 0, y: 20, duration: 1, stagger: 0.1, delay: 0.9 });
}
window.addEventListener('load', boot);
