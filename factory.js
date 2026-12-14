/* =========================================================
   ABANDONED FACTORY BACKDROP
   Procedural 2D illustration drawn once per resize into
   layered canvases (parallax on scroll) + animated dust.
   ========================================================= */
export function initFactory({ reduceMotion = false } = {}) {
  const root = document.getElementById('factory');
  if (!root) return;
  const names = ['far', 'near', 'dust'];
  const cv = {}, cx = {};
  names.forEach((n) => { const c = document.createElement('canvas'); c.className = 'fx-' + n; root.appendChild(c); cv[n] = c; cx[n] = c.getContext('2d'); });
  const PAR = { far: 0.07, near: 0.18 };   // parallax strength (back wall+beams+steel, floor)
  let W = 0, H = 0, LH = 0, dpr = 1, shafts = [], dust = [];

  // seeded random so the scene is identical on every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const R = (a, b) => a + rnd() * (b - a);

  function size(c, h) { c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return g; }

  function build() {
    W = innerWidth; H = innerHeight; LH = Math.round(H * 1.3); dpr = Math.min(devicePixelRatio || 1, 1.25); seed = 7;
    const gf = size(cv.far, LH); drawFar(gf); drawShafts(gf); drawMid(gf);
    drawNear(size(cv.near, LH));
    size(cv.dust, H);
    makeDust();
    parallax();
  }

  /* ---------- back wall, windows ---------- */
  function drawFar(g) {
    const bg = g.createLinearGradient(0, 0, 0, LH);
    bg.addColorStop(0, '#15171c'); bg.addColorStop(0.55, '#0e0f13'); bg.addColorStop(1, '#09090b');
    g.fillStyle = bg; g.fillRect(0, 0, W, LH);
    // brick courses
    g.strokeStyle = 'rgba(255,255,255,0.018)'; g.lineWidth = 1;
    for (let y = 0; y < LH; y += 14) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    for (let y = 0; y < LH; y += 14) for (let x = (y / 14) % 2 ? 0 : 22; x < W; x += 44) { g.beginPath(); g.moveTo(x + 0.5, y); g.lineTo(x + 0.5, y + 14); g.stroke(); }
    // water stains
    for (let i = 0; i < 14; i++) { const x = R(0, W), w = R(20, 90), h = R(LH * 0.15, LH * 0.5); const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,0.35)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x, R(0, LH * 0.2), w, h); }

    // arched windows
    shafts = [];
    const n = Math.max(2, Math.round(W / 300)), slot = W / n, ww = slot * 0.56, top = LH * 0.1, wh = LH * 0.36;
    for (let i = 0; i < n; i++) {
      const x = slot * i + (slot - ww) / 2, cols = 4, rows = 6, pw = ww / cols, ph = wh / rows, archR = ww / 2;
      // frame recess
      g.fillStyle = '#060607'; g.beginPath(); g.moveTo(x - 6, top + wh + 6); g.lineTo(x - 6, top); g.arc(x + ww / 2, top, archR + 6, Math.PI, 0); g.lineTo(x + ww + 6, top + wh + 6); g.closePath(); g.fill();
      // panes
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = rnd(), broken = k < 0.13, boarded = k > 0.93;
        const a = broken ? R(0.2, 0.28) : boarded ? 0.02 : R(0.04, 0.12);
        g.fillStyle = `rgba(${broken ? '170,195,220' : '110,130,155'},${a})`;
        g.fillRect(x + c * pw + 2, top + r * ph + 2, pw - 4, ph - 4);
        if (broken && r < rows - 1) shafts.push({ x: x + c * pw + pw / 2, y: top + r * ph + ph, w: pw });
        if (!broken && !boarded && rnd() < 0.2) { g.strokeStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(x + c * pw + R(4, pw - 4), top + r * ph + 3); g.lineTo(x + c * pw + R(4, pw - 4), top + r * ph + ph - 3); g.stroke(); }
      }
      // arch panes
      g.save(); g.beginPath(); g.arc(x + ww / 2, top, archR - 2, Math.PI, 0); g.closePath(); g.clip();
      g.fillStyle = 'rgba(120,140,160,0.1)'; g.fillRect(x, top - archR, ww, archR);
      g.strokeStyle = '#060607'; g.lineWidth = 3;
      for (let s = 1; s < 4; s++) { const ang = Math.PI + (Math.PI * s) / 4; g.beginPath(); g.moveTo(x + ww / 2, top); g.lineTo(x + ww / 2 + Math.cos(ang) * archR, top + Math.sin(ang) * archR); g.stroke(); }
      g.restore();
      // sill + grime
      g.fillStyle = '#050506'; g.fillRect(x - 10, top + wh + 4, ww + 20, 8);
    }
    // haze over the wall
    const hz = g.createLinearGradient(0, 0, 0, LH); hz.addColorStop(0, 'rgba(10,11,14,0.1)'); hz.addColorStop(0.7, 'rgba(10,11,14,0.55)'); hz.addColorStop(1, 'rgba(8,8,10,0.9)');
    g.fillStyle = hz; g.fillRect(0, 0, W, LH);
  }

  /* ---------- god rays from broken panes ---------- */
  function drawShafts(g) {
    g.globalCompositeOperation = 'lighter';
    const slant = W * 0.18;
    shafts.forEach((s) => {
      const len = LH * R(0.55, 0.8), spread = s.w * 2.6;
      const grad = g.createLinearGradient(s.x, s.y, s.x + slant, s.y + len);
      grad.addColorStop(0, 'rgba(190,205,220,0.10)'); grad.addColorStop(0.6, 'rgba(190,205,220,0.035)'); grad.addColorStop(1, 'rgba(190,205,220,0)');
      g.fillStyle = grad; g.beginPath();
      g.moveTo(s.x - s.w / 2, s.y); g.lineTo(s.x + s.w / 2, s.y);
      g.lineTo(s.x + slant + spread / 2, s.y + len); g.lineTo(s.x + slant - spread / 2, s.y + len); g.closePath(); g.fill();
      s.len = len; s.slant = slant; s.spread = spread;
    });
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- trusses, columns, catwalk, chains ---------- */
  function drawMid(g) {
    const steel = '#0a0b0e';
    // roof truss
    const t0 = LH * 0.02, t1 = LH * 0.085; g.strokeStyle = steel; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, t0); g.lineTo(W, t0); g.moveTo(0, t1); g.lineTo(W, t1); g.stroke();
    g.lineWidth = 3; g.beginPath(); for (let x = 0, up = true; x < W + 60; x += 46, up = !up) { g.lineTo(x, up ? t0 : t1); } g.stroke();
    // columns between windows
    const n = Math.max(2, Math.round(W / 300)), slot = W / n;
    for (let i = 0; i <= n; i++) {
      const x = slot * i - 17, w = 34;
      g.fillStyle = steel; g.fillRect(x, 0, w, LH);
      g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(x + 3, 0, 2, LH);
      g.fillStyle = '#060608'; g.fillRect(x - 6, 0, w + 12, 10); g.fillRect(x - 6, LH * 0.6, w + 12, 8);
      for (let y = 40; y < LH; y += 60) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); g.arc(x + 8, y, 1.5, 0, 7); g.arc(x + w - 8, y, 1.5, 0, 7); g.fill(); }
    }
    // catwalk
    const cy = LH * 0.6;
    g.fillStyle = '#08090b'; g.fillRect(0, cy, W, 9);
    g.strokeStyle = '#0c0d10'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, cy - 34); g.lineTo(W, cy - 34); g.moveTo(0, cy - 17); g.lineTo(W, cy - 17); g.stroke();
    for (let x = 10; x < W; x += 42) { g.beginPath(); g.moveTo(x, cy - 34); g.lineTo(x, cy); g.stroke(); }
    g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x < W; x += 42) { g.moveTo(x, cy + 9); g.lineTo(x + 21, cy + 30); g.lineTo(x + 42, cy + 9); } g.stroke();
    // a sagging broken section
    const bx = W * R(0.55, 0.75); g.fillStyle = 'rgba(14,15,19,1)'; g.fillRect(bx, cy - 36, 70, 48); g.fillStyle = '#08090b'; g.save(); g.translate(bx + 70, cy); g.rotate(0.5); g.fillRect(-60, 0, 60, 8); g.restore();
    // chains + hook
    [W * R(0.12, 0.3), W * R(0.42, 0.52), W * R(0.82, 0.94)].forEach((x, i) => {
      const len = LH * R(0.18, 0.42); g.strokeStyle = '#0d0e11'; g.lineWidth = 2;
      for (let y = LH * 0.085; y < LH * 0.085 + len; y += 9) { g.beginPath(); g.ellipse(x, y, i % 2 ? 2.5 : 1.2, 4.5, 0, 0, 7); g.stroke(); }
      const hy = LH * 0.085 + len; g.lineWidth = 3; g.beginPath(); g.arc(x - 6, hy + 8, 7, -0.3, Math.PI * 1.1); g.stroke();
    });
    // dead lamp with faint red emergency glow
    const lx = W * R(0.28, 0.4), ly = LH * 0.3;
    g.strokeStyle = '#0d0e11'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx, LH * 0.085); g.lineTo(lx, ly); g.stroke();
    g.fillStyle = '#0b0c0f'; g.beginPath(); g.moveTo(lx - 22, ly + 16); g.lineTo(lx - 8, ly); g.lineTo(lx + 8, ly); g.lineTo(lx + 22, ly + 16); g.closePath(); g.fill();
    const glow = g.createRadialGradient(lx, ly + 18, 0, lx, ly + 18, 140); glow.addColorStop(0, 'rgba(255,35,64,0.22)'); glow.addColorStop(1, 'rgba(255,35,64,0)');
    g.fillStyle = glow; g.fillRect(lx - 140, ly - 120, 280, 280);
    g.fillStyle = 'rgba(255,60,80,0.8)'; g.beginPath(); g.arc(lx, ly + 17, 2.5, 0, 7); g.fill();
    // ductwork
    const dy = LH * 0.14; g.fillStyle = '#0b0c0f'; g.fillRect(0, dy, W * 0.38, 26); g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(0, dy + 3, W * 0.38, 2);
    for (let x = 30; x < W * 0.38; x += 90) { g.fillStyle = '#070709'; g.fillRect(x, dy - 2, 6, 30); }
  }

  /* ---------- floor clutter + fog ---------- */
  function drawNear(g) {
    const fy = LH * 0.82;
    const fl = g.createLinearGradient(0, fy, 0, LH); fl.addColorStop(0, '#0b0b0d'); fl.addColorStop(1, '#050506');
    g.fillStyle = fl; g.fillRect(0, fy, W, LH - fy);
    g.strokeStyle = 'rgba(255,255,255,0.03)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, fy + 0.5); g.lineTo(W, fy + 0.5); g.stroke();
    // puddle glints
    for (let i = 0; i < 6; i++) { const x = R(0, W), y = R(fy + 20, LH - 20), w = R(40, 140); g.strokeStyle = 'rgba(170,190,210,0.06)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
    // crates
    const crate = (x, s) => {
      const y = fy - s + 6; g.fillStyle = '#0a0a0c'; g.fillRect(x, y, s, s);
      g.strokeStyle = '#131317'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, s - 6, s - 6);
      g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + s - 3, y + s - 3); g.moveTo(x + s - 3, y + 3); g.lineTo(x + 3, y + s - 3); g.stroke();
      return y;
    };
    const cx0 = W * R(0.04, 0.14), s0 = Math.min(90, W * 0.07); const top0 = crate(cx0, s0); crate(cx0 + s0 + 4, s0 * 0.8);
    g.save(); g.translate(cx0 + s0 * 0.3, top0 + 2); g.rotate(-0.08); g.translate(-(cx0 + s0 * 0.3), -(top0 + 2)); crate(cx0 + s0 * 0.15, s0 * 0.7); g.restore();
    // barrels
    const barrel = (x, h, tilt) => { g.save(); g.translate(x, fy + 6); g.rotate(tilt); g.fillStyle = '#0c0c0f'; g.beginPath(); g.roundRect(-h * 0.33, -h, h * 0.66, h, 6); g.fill(); g.fillStyle = 'rgba(255,35,64,0.12)'; g.fillRect(-h * 0.33, -h * 0.7, h * 0.66, 4); g.fillRect(-h * 0.33, -h * 0.35, h * 0.66, 4); g.restore(); };
    barrel(W * R(0.7, 0.8), Math.min(80, W * 0.06), 0); barrel(W * R(0.83, 0.9), Math.min(70, W * 0.05), 1.45);
    // rubble
    g.fillStyle = '#08080a';
    for (let i = 0; i < 40; i++) { const x = R(0, W), r = R(3, 16); g.beginPath(); g.moveTo(x - r, fy + 8); g.lineTo(x - r * 0.4, fy + 8 - r * R(0.5, 1)); g.lineTo(x + r * 0.5, fy + 8 - r * R(0.3, 0.8)); g.lineTo(x + r, fy + 8); g.closePath(); g.fill(); }
    // floor pipes
    g.fillStyle = '#0a0a0d'; g.fillRect(0, fy + 30, W, 14); g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(0, fy + 32, W, 2);
    for (let x = 60; x < W; x += 180) { g.fillStyle = '#070708'; g.fillRect(x, fy + 26, 10, 22); }
    // ground fog bands
    for (let i = 0; i < 3; i++) { const y = fy - 60 + i * 40; const f = g.createLinearGradient(0, y - 60, 0, y + 60); f.addColorStop(0, 'rgba(120,130,145,0)'); f.addColorStop(0.5, `rgba(120,130,145,${0.05 - i * 0.012})`); f.addColorStop(1, 'rgba(120,130,145,0)'); g.fillStyle = f; g.fillRect(0, y - 60, W, 120); }
    // foreground column, very close
    const fx = W - Math.max(30, W * 0.035); g.fillStyle = '#040405'; g.fillRect(fx, 0, W - fx, LH);
  }

  /* ---------- dust ---------- */
  function makeDust() {
    const n = Math.round(Math.min(220, (W * H) / 9000));
    dust = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() < 0.85 ? Math.random() * 0.9 + 0.3 : Math.random() * 1.2 + 1, vx: (Math.random() - 0.5) * 0.06, vy: Math.random() * 0.05 + 0.01, ph: Math.random() * 6.28, a: Math.random() * 0.3 + 0.18 }));
  }
  function inShaft(x, y) { // y in viewport -> layer coords
    const ly = y + offset('far');
    for (const s of shafts) { if (ly < s.y || ly > s.y + s.len) continue; const t = (ly - s.y) / s.len, cx = s.x + s.slant * t, half = (s.w + (s.spread - s.w) * t) / 2; if (Math.abs(x - cx) < half) return 1 - t; }
    return 0;
  }

  let scrollP = 0;
  const offset = (k) => scrollP * (LH - H) * (PAR[k] / 0.18);
  function parallax() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollP = Math.min(1, Math.max(0, scrollY / max));
    ['far', 'near'].forEach((k) => { cv[k].style.transform = `translate3d(0,${-offset(k)}px,0)`; });
  }

  let last = 0, t = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || now - last < 33) return; // ~30 fps is plenty for dust
    const dt = Math.min(3, (now - last) / 16.7); last = now; t += dt;
    const g = cx.dust; g.clearRect(0, 0, W, H);
    for (const p of dust) {
      p.x += (p.vx + Math.sin(t * 0.01 + p.ph) * 0.05) * dt; p.y += p.vy * dt;
      if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } if (p.x < -4) p.x = W + 4; if (p.x > W + 4) p.x = -4;
      const lit = inShaft(p.x, p.y), a = p.a + lit * 0.6, tw = 0.75 + Math.sin(t * 0.05 + p.ph) * 0.25;
      g.fillStyle = lit > 0 ? `rgba(235,232,222,${a * tw})` : `rgba(200,196,190,${a * tw * 0.7})`;
      g.fillRect(p.x, p.y, p.r, p.r);
    }
  }

  build();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  addEventListener('scroll', parallax, { passive: true });
  if (reduceMotion) { tick(performance.now()); return; }
  requestAnimationFrame(tick);
}
