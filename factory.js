/* =========================================================
   WASTELAND ESTATE BACKDROP
   Run-down apartment blocks under a smoggy night sky,
   tangled power lines, broken flickering neon, drifting dust.
   Static scene is drawn once per resize into two parallax
   canvases; neon + dust animate on a third canvas.
   ========================================================= */
export function initFactory({ reduceMotion = false } = {}) {
  const root = document.getElementById('factory');
  if (!root) return;
  const cv = {}, cx = {};
  ['far', 'near', 'fx'].forEach((n) => { const c = document.createElement('canvas'); c.className = 'fx-' + n; root.appendChild(c); cv[n] = c; cx[n] = c.getContext('2d'); });
  const PAR = { far: 0.07, near: 0.18 };
  let W = 0, H = 0, LH = 0, dpr = 1, dust = [], signs = [];

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const R = (a, b) => a + rnd() * (b - a);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

  function size(c, h) { c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return g; }

  function build() {
    W = innerWidth; H = innerHeight; LH = Math.round(H * 1.3); dpr = Math.min(devicePixelRatio || 1, 1.25); seed = 11;
    signs = [];
    const gf = size(cv.far, LH);
    drawSky(gf); drawSkyline(gf); drawBlocks(gf); drawWires(gf);
    drawGround(size(cv.near, LH));
    size(cv.fx, H);
    prepSigns();
    makeDust();
    parallax();
  }

  /* ---------- sky, smog, distant city ---------- */
  function drawSky(g) {
    const s = g.createLinearGradient(0, 0, 0, LH);
    s.addColorStop(0, '#07070b'); s.addColorStop(0.35, '#120d16'); s.addColorStop(0.62, '#24141c'); s.addColorStop(0.8, '#1a1016'); s.addColorStop(1, '#0a0809');
    g.fillStyle = s; g.fillRect(0, 0, W, LH);
    const mx = W * 0.78, my = LH * 0.16, mg = g.createRadialGradient(mx, my, 0, mx, my, 160);
    mg.addColorStop(0, 'rgba(230,200,190,0.18)'); mg.addColorStop(0.12, 'rgba(230,200,190,0.10)'); mg.addColorStop(1, 'rgba(230,200,190,0)');
    g.fillStyle = mg; g.fillRect(mx - 160, my - 160, 320, 320);
    for (let i = 0; i < 5; i++) { const y = LH * R(0.3, 0.7), h = R(40, 120), b = g.createLinearGradient(0, y - h, 0, y + h); b.addColorStop(0, 'rgba(90,60,70,0)'); b.addColorStop(0.5, `rgba(90,60,70,${R(0.05, 0.1)})`); b.addColorStop(1, 'rgba(90,60,70,0)'); g.fillStyle = b; g.fillRect(0, y - h, W, h * 2); }
  }
  function drawSkyline(g) {
    const base = LH * 0.72;
    for (let layer = 0; layer < 2; layer++) {
      const col = layer ? '#150f16' : '#1b131a', maxH = layer ? LH * 0.32 : LH * 0.22;
      let x = -20;
      while (x < W + 20) {
        const w = R(30, 90), h = R(maxH * 0.35, maxH);
        g.fillStyle = col; g.fillRect(x, base - h, w, h + 40);
        if (rnd() < 0.4) g.fillRect(x + w * 0.4, base - h - R(10, 40), 2, 40);
        for (let i = 0; i < 6; i++) if (rnd() < 0.35) { g.fillStyle = `rgba(255,${pick([170, 120, 210])},${pick([110, 160, 230])},${R(0.15, 0.35)})`; g.fillRect(x + R(3, w - 5), base - R(8, h - 8), 2, 2); }
        x += w + R(-6, 10);
      }
    }
    const fog = g.createLinearGradient(0, base - LH * 0.2, 0, base + 30); fog.addColorStop(0, 'rgba(40,24,32,0)'); fog.addColorStop(1, 'rgba(40,24,32,0.75)');
    g.fillStyle = fog; g.fillRect(0, base - LH * 0.2, W, LH * 0.2 + 30);
  }

  /* ---------- run-down apartment blocks ---------- */
  function drawBlocks(g) {
    const ground = LH * 0.86;
    const n = Math.max(3, Math.round(W / 330)), slot = W / n, blocks = [];
    for (let i = 0; i < n; i++) { const w = slot * R(0.62, 0.9); blocks.push({ x: slot * i + (slot - w) * R(0.2, 0.8), w, top: LH * R(0.2, 0.42) }); }
    blocks.forEach((b, bi) => {
      const { x, w, top } = b;
      const body = g.createLinearGradient(x, 0, x + w, 0); body.addColorStop(0, '#121217'); body.addColorStop(1, '#0c0c10');
      g.fillStyle = body; g.fillRect(x, top, w, ground - top);
      g.fillStyle = 'rgba(255,255,255,0.025)'; g.fillRect(x, top, 2, ground - top);
      const fh = R(30, 36), cols = Math.max(3, Math.floor((w - 16) / 36)), cw = (w - 16) / cols;
      for (let y = top + 16, f = 0; y < ground - 60; y += fh, f++) {
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + fh - 3, w, 2);
        for (let c = 0; c < cols; c++) {
          const wx = x + 8 + c * cw + cw * 0.18, wy = y + 6, ww = cw * 0.64, wh = fh * 0.5, k = rnd();
          if (k < 0.07) { g.fillStyle = `rgba(255,${R(150, 190)},${R(90, 130)},${R(0.35, 0.6)})`; g.fillRect(wx, wy, ww, wh); }
          else if (k < 0.1) { g.fillStyle = `rgba(110,190,255,${R(0.25, 0.4)})`; g.fillRect(wx, wy, ww, wh); }
          else if (k < 0.2) { g.fillStyle = '#050506'; g.fillRect(wx, wy, ww, wh); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + ww * 0.6, wy + wh * 0.7); g.lineTo(wx + ww, wy + wh * 0.2); g.stroke(); }
          else if (k < 0.27) { g.fillStyle = '#1a1612'; g.fillRect(wx, wy, ww, wh); g.fillStyle = '#100d0a'; for (let p = 0; p < 3; p++) g.fillRect(wx, wy + p * wh / 3, ww, 1.5); }
          else { g.fillStyle = '#08080b'; g.fillRect(wx, wy, ww, wh); }
          if (f % 2 === 1 && rnd() < 0.6) { g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1; g.strokeRect(wx - 3, wy + wh + 2, ww + 6, fh * 0.32); for (let r = wx; r < wx + ww; r += 4) { g.beginPath(); g.moveTo(r, wy + wh + 2); g.lineTo(r, wy + wh + 2 + fh * 0.32); g.stroke(); } }
          if (rnd() < 0.18) { g.fillStyle = '#1b1b20'; g.fillRect(wx + ww + 1, wy + wh * 0.3, cw * 0.2, wh * 0.6); }
          if (rnd() < 0.08) { g.strokeStyle = '#26232a'; g.lineWidth = 1; g.beginPath(); g.moveTo(wx - 4, wy + wh); g.lineTo(wx + ww + 14, wy + wh - 4); g.stroke(); for (let l = 0; l < 3; l++) { g.fillStyle = pick(['#3a2a30', '#2a3340', '#3d3a2a']); g.fillRect(wx + l * ww * 0.35, wy + wh - 2, ww * 0.22, R(6, 10)); } }
          if (rnd() < 0.06) { const rs = g.createLinearGradient(0, wy + wh, 0, wy + wh + 90); rs.addColorStop(0, 'rgba(110,50,30,0.35)'); rs.addColorStop(1, 'rgba(110,50,30,0)'); g.fillStyle = rs; g.fillRect(wx + ww * 0.4, wy + wh, R(2, 5), 90); }
        }
      }
      const sy = ground - 58;
      g.fillStyle = '#0a0a0d'; g.fillRect(x, sy, w, 58);
      for (let s = x + 6; s < x + w - 40; s += 46) { g.fillStyle = '#16161b'; g.fillRect(s, sy + 14, 40, 44); g.fillStyle = 'rgba(0,0,0,0.5)'; for (let l = sy + 16; l < ground; l += 4) g.fillRect(s, l, 40, 1); }
      g.fillStyle = '#0d0d11';
      const tx = x + R(8, w - 50); g.fillRect(tx, top - 26, 34, 22); g.fillRect(tx + 4, top - 4, 3, 4); g.fillRect(tx + 27, top - 4, 3, 4);
      g.beginPath(); g.ellipse(tx + 17, top - 26, 17, 4, 0, 0, 7); g.fill();
      for (let a = 0; a < 3; a++) { const ax = x + R(6, w - 6), ah = R(20, 50); g.fillRect(ax, top - ah, 1.5, ah); g.fillRect(ax - 6, top - ah * 0.7, 12, 1.5); }
      if (rnd() < 0.7) { const dx = x + R(10, w - 30); g.beginPath(); g.ellipse(dx, top - 10, 9, 6, -0.6, 0, 7); g.fill(); }
      if (bi === 1) { const bx = x + w * 0.1, bw = w * 0.8, by = top - 70; g.strokeStyle = '#0f0f13'; g.lineWidth = 3; g.strokeRect(bx, by, bw, 46); g.lineWidth = 2; for (let s = bx; s < bx + bw; s += 18) { g.beginPath(); g.moveTo(s, by + 46); g.lineTo(s + 9, top); g.stroke(); } g.fillStyle = 'rgba(40,30,36,0.6)'; g.fillRect(bx + 4, by + 4, bw * 0.45, 38); }

      if (bi % 3 === 0) signs.push({ text: pick(['旅館', '旅社', '當舖']), vertical: true, x: x + w - 8, y: top + (ground - top) * 0.22, size: Math.min(34, w * 0.13), color: '#ff3fa4', mode: ['steady', 'flicker'] });
      if (bi % 3 === 1) signs.push({ text: '24H', x: x + w * 0.5, y: ground - 74, size: Math.min(30, w * 0.12), color: '#3ff0ff', mode: ['steady', 'dead', 'flicker'] });
      if (bi % 3 === 2) signs.push({ text: pick(['卡拉OK', '冷氣開放', 'HOTEL']), x: x + w * 0.5, y: top + (ground - top) * 0.55, size: Math.min(26, w * 0.09), color: pick(['#ffcf3f', '#b26bff']), mode: ['steady', 'flicker', 'steady', 'dead'] });
    });
    signs.push({ text: 'OPEN', x: Math.max(70, W * 0.12), y: ground - 22, size: Math.min(24, W * 0.03), color: '#ff2340', mode: ['steady', 'dead', 'flicker', 'steady'] });
    signs.forEach((s) => { g.save(); g.globalAlpha = 0.22; glyphs(g, s, s.color); g.restore(); });
  }

  /* ---------- power lines ---------- */
  function drawWires(g) {
    g.strokeStyle = 'rgba(6,6,8,0.9)';
    for (let i = 0; i < 9; i++) {
      const y0 = LH * R(0.3, 0.62), y1 = LH * R(0.3, 0.62), sag = R(20, 80);
      g.lineWidth = R(0.8, 1.8); g.beginPath(); g.moveTo(-10, y0); g.quadraticCurveTo(W / 2, Math.max(y0, y1) + sag, W + 10, y1); g.stroke();
    }
    const dx = W * R(0.3, 0.6), dy = LH * 0.4; g.lineWidth = 1.2; g.beginPath(); g.moveTo(dx, dy); g.bezierCurveTo(dx + 10, dy + 40, dx - 14, dy + 70, dx + 4, dy + 110); g.stroke();
  }

  /* ---------- ground: fence, rubble, wreck, pole, puddles ---------- */
  function drawGround(g) {
    const fy = LH * 0.86;
    const fl = g.createLinearGradient(0, fy, 0, LH); fl.addColorStop(0, '#0c0a0c'); fl.addColorStop(1, '#050405');
    g.fillStyle = fl; g.fillRect(0, fy, W, LH - fy);
    for (let i = 0; i < 7; i++) { const x = R(0, W), y = R(fy + 16, LH - 16), w = R(50, 170); const c = pick(['255,63,164', '63,240,255', '255,35,64', '255,207,63']); const p = g.createLinearGradient(x, 0, x + w, 0); p.addColorStop(0, `rgba(${c},0)`); p.addColorStop(0.5, `rgba(${c},0.14)`); p.addColorStop(1, `rgba(${c},0)`); g.fillStyle = p; g.fillRect(x, y, w, 2); g.fillRect(x + w * 0.2, y + 5, w * 0.6, 1); }
    const fx0 = W * R(0.35, 0.5), fx1 = fx0 + W * R(0.2, 0.3), fh = 70;
    g.strokeStyle = 'rgba(30,28,34,0.9)'; g.lineWidth = 1;
    for (let x = fx0; x < fx1; x += 10) { g.beginPath(); g.moveTo(x, fy - fh); g.lineTo(x + 10, fy); g.moveTo(x + 10, fy - fh); g.lineTo(x, fy); g.stroke(); }
    g.fillStyle = '#0d0c10'; for (let x = fx0; x <= fx1; x += 60) g.fillRect(x, fy - fh - 6, 3, fh + 6);
    g.fillRect(fx0, fy - fh - 6, fx1 - fx0, 2);
    g.strokeStyle = '#121116'; g.beginPath(); for (let x = fx0; x < fx1; x += 8) { g.moveTo(x, fy - fh - 10); g.lineTo(x + 4, fy - fh - 4); g.lineTo(x + 8, fy - fh - 10); } g.stroke();
    const cxp = W * R(0.66, 0.78), cw = Math.min(150, W * 0.1), ch = cw * 0.32;
    g.fillStyle = '#0b0a0d'; g.beginPath(); g.moveTo(cxp, fy); g.lineTo(cxp, fy - ch * 0.6); g.lineTo(cxp + cw * 0.22, fy - ch * 0.65); g.lineTo(cxp + cw * 0.34, fy - ch); g.lineTo(cxp + cw * 0.7, fy - ch); g.lineTo(cxp + cw * 0.82, fy - ch * 0.6); g.lineTo(cxp + cw, fy - ch * 0.5); g.lineTo(cxp + cw, fy); g.closePath(); g.fill();
    g.fillStyle = '#050506'; g.beginPath(); g.arc(cxp + cw * 0.22, fy, ch * 0.28, Math.PI, 0); g.arc(cxp + cw * 0.78, fy, ch * 0.28, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(63,240,255,0.06)'; g.fillRect(cxp + cw * 0.38, fy - ch * 0.92, cw * 0.28, ch * 0.3);
    g.fillStyle = '#08070a';
    for (let i = 0; i < 46; i++) { const x = R(0, W), r = R(3, 18); g.beginPath(); g.moveTo(x - r, fy + 6); g.lineTo(x - r * 0.3, fy + 6 - r * R(0.5, 1)); g.lineTo(x + r * 0.5, fy + 6 - r * R(0.3, 0.8)); g.lineTo(x + r, fy + 6); g.closePath(); g.fill(); }
    const tyx = R(W * 0.05, W * 0.3); g.strokeStyle = '#0e0d11'; g.lineWidth = 5;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(tyx + i * 3, fy - 4 - i * 9, 14, 5, 0, 0, 7); g.stroke(); }
    const px = W * 0.93;
    g.fillStyle = '#050405'; g.fillRect(px, 0, 12, LH);
    g.fillRect(px - 40, LH * 0.38, 92, 6); g.fillRect(px - 28, LH * 0.44, 68, 5);
    g.fillStyle = '#09080b'; g.fillRect(px + 14, LH * 0.47, 26, 40);
    g.strokeStyle = '#050405'; g.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(px - 38 + i * 13, LH * 0.38); g.quadraticCurveTo(px - W * R(0.2, 0.5), LH * R(0.45, 0.6), -20, LH * R(0.32, 0.5)); g.stroke(); }
    const hz = g.createLinearGradient(0, fy - 90, 0, fy + 40); hz.addColorStop(0, 'rgba(70,50,55,0)'); hz.addColorStop(0.6, 'rgba(70,50,55,0.12)'); hz.addColorStop(1, 'rgba(70,50,55,0)');
    g.fillStyle = hz; g.fillRect(0, fy - 90, W, 130);
  }

  /* ---------- neon signs ---------- */
  const FONT = (s, cjk) => `${cjk ? 700 : 400} ${s}px ${cjk ? '"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif' : 'Anton,Impact,sans-serif'}`;
  function letters(s) {
    const chars = [...s.text], out = [];
    const step = s.vertical ? s.size * 1.15 : s.size * 0.78;
    const total = step * chars.length;
    chars.forEach((ch, i) => { const cjk = /[一-鿿]/.test(ch); out.push({ ch, cjk, x: s.vertical ? s.x : s.x - total / 2 + step * i + step / 2, y: s.vertical ? s.y + step * i : s.y }); });
    // CJK glyphs are wider: re-space horizontal signs that contain them
    if (!s.vertical && out.some((l) => l.cjk)) { let acc = 0; const widths = out.map((l) => (l.cjk ? s.size * 1.08 : s.size * 0.66)); const tot = widths.reduce((a, b) => a + b, 0); out.forEach((l, i) => { l.x = s.x - tot / 2 + acc + widths[i] / 2; acc += widths[i]; }); }
    return out;
  }
  function glyphs(g, s, color) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    letters(s).forEach((l) => { g.font = FONT(s.size, l.cjk); g.lineWidth = Math.max(1.5, s.size / 14); g.strokeStyle = color; g.strokeText(l.ch, l.x, l.y); });
  }
  function prepSigns() {
    signs.forEach((s) => {
      s.letters = letters(s).map((l, i) => {
        const sz = Math.ceil(s.size * 3.6), c = document.createElement('canvas'); c.width = c.height = sz;
        const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = FONT(s.size, l.cjk); g.lineWidth = Math.max(1.5, s.size / 14);
        g.shadowColor = s.color; g.shadowBlur = s.size * 0.7; g.strokeStyle = s.color; g.strokeText(l.ch, sz / 2, sz / 2); g.strokeText(l.ch, sz / 2, sz / 2);
        g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = Math.max(0.6, s.size / 40); g.strokeText(l.ch, sz / 2, sz / 2);
        const mode = s.mode[i % s.mode.length];
        return { ...l, img: c, half: sz / 2, mode, on: mode !== 'dead', next: 0 };
      });
      const gs = Math.ceil(s.size * 7), glow = document.createElement('canvas'); glow.width = glow.height = gs; const gg = glow.getContext('2d');
      const rg = gg.createRadialGradient(gs / 2, gs / 2, 0, gs / 2, gs / 2, gs / 2); rg.addColorStop(0, s.color + '55'); rg.addColorStop(1, s.color + '00'); gg.fillStyle = rg; gg.fillRect(0, 0, gs, gs);
      s.glow = glow;
    });
  }
  function drawSigns(g, now) {
    const off = offset('far');
    signs.forEach((s) => {
      let lit = 0;
      s.letters.forEach((l) => {
        if (!reduceMotion) {
          if (l.mode === 'flicker' && now > l.next) { l.on = !l.on; l.next = now + (l.on ? 60 + Math.random() * 2200 : 40 + Math.random() * 220); }
          if (l.mode === 'dead' && now > l.next) { l.on = Math.random() < 0.05; l.next = now + (l.on ? 30 + Math.random() * 70 : 1500 + Math.random() * 4500); }
        }
        if (!l.on) return;
        lit++;
        const y = l.y - off; if (y < -80 || y > H + 80) return;
        g.globalAlpha = 0.88 + Math.random() * 0.12; g.drawImage(l.img, l.x - l.half, y - l.half);
      });
      if (lit) { const c = s.letters[Math.floor(s.letters.length / 2)], y = c.y - off; g.globalAlpha = (lit / s.letters.length) * 0.6; g.drawImage(s.glow, c.x - s.glow.width / 2, y - s.glow.height / 2); }
    });
    g.globalAlpha = 1;
  }

  /* ---------- dust / ash ---------- */
  function makeDust() {
    const n = Math.round(Math.min(220, (W * H) / 9000));
    dust = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() < 0.85 ? Math.random() * 0.9 + 0.3 : Math.random() * 1.2 + 1, vx: (Math.random() - 0.5) * 0.06, vy: Math.random() * 0.05 + 0.01, ph: Math.random() * 6.28, a: Math.random() * 0.3 + 0.18 }));
  }

  let scrollP = 0;
  const offset = (k) => scrollP * (LH - H) * (PAR[k] / 0.18);
  function parallax() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollP = Math.min(1, Math.max(0, scrollY / max));
    ['far', 'near'].forEach((k) => { cv[k].style.transform = `translate3d(0,${-offset(k)}px,0)`; });
    if (reduceMotion) render(performance.now());
  }

  function render(now) {
    const g = cx.fx; g.clearRect(0, 0, W, H);
    drawSigns(g, now);
    for (const p of dust) { g.fillStyle = `rgba(225,210,205,${p.a * (0.75 + Math.sin(t * 0.05 + p.ph) * 0.25)})`; g.fillRect(p.x, p.y, p.r, p.r); }
  }
  let last = 0, t = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || document.body.classList.contains('vid-open') || now - last < 33) return;
    const dt = Math.min(3, (now - last) / 16.7 || 1); last = now; t += dt;
    for (const p of dust) {
      p.x += (p.vx + Math.sin(t * 0.01 + p.ph) * 0.05) * dt; p.y += p.vy * dt;
      if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } if (p.x < -4) p.x = W + 4; if (p.x > W + 4) p.x = -4;
    }
    render(now);
  }

  build();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  addEventListener('scroll', parallax, { passive: true });
  if (document.fonts) document.fonts.ready.then(() => { const gf = cx.far; seed = 11; build(); });
  if (reduceMotion) render(performance.now()); else requestAnimationFrame(tick);
}
