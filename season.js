/* Seasons: snow (default) and autumn leaves. Snow settles on top of the panels.
   One light canvas per effect, no clicks blocked, pauses on hidden tab. */
(function () {
  var body = document.body, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = innerWidth < 700;
  var dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  function mk(z) {
    var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + z;
    document.body.appendChild(c); return c;
  }
  var W = innerWidth, H = innerHeight;
  var snowCv = mk(3), leafCv = mk(0), sctx = snowCv.getContext('2d'), lctx = leafCv.getContext('2d');
  function size() {
    W = innerWidth; H = innerHeight;
    [snowCv, leafCv].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (typeof buildCap === 'function' && season === 'snow') buildCap();
  }
  size(); addEventListener('resize', size);

  var season = null, running = false, last = 0;
  var STEP = 4;

  /* ---------- snow ---------- */
  var flakes = [], targets = [], cap = null;
  /* snow drape along the top edge: irregular lumps, thin translucent icicles, shading, sparkle. Drawn once per resize. */
  function buildCap() {
    var h = 128, c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(h * dpr);
    var x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var ph1 = rnd() * 6, ph2 = rnd() * 6, ph3 = rnd() * 6;
    function edge(px) { return 15 + Math.sin(px * .021 + ph1) * 4.5 + Math.sin(px * .067 + ph2) * 3 + Math.sin(px * .19 + ph3) * 1.4; }
    /* lumps: soft bumps hanging below the edge */
    var lumps = [], px = -10;
    while (px < W + 20) { px += (small ? 14 : 22) + rnd() * (small ? 40 : 70); lumps.push({ x: px, r: small ? 6 + rnd() * 9 : 9 + rnd() * 16, d: small ? 3 + rnd() * 7 : 5 + rnd() * 12 }); }
    function lumpY(px2) { var d = 0; for (var i = 0; i < lumps.length; i++) { var l = lumps[i], k = (px2 - l.x) / l.r; if (k > -1 && k < 1) d = Math.max(d, l.d * Math.cos(k * 1.5708) * Math.cos(k * 1.5708)); } return d; }
    function ey(px2) { return edge(px2) + lumpY(px2); }
    /* icicles: many thin ones, varied length, some clusters */
    var ic = [], ix = -6;
    while (ix < W + 10) {
      ix += (small ? 3 : 3.5) + rnd() * (small ? 11 : 15) * (rnd() < .25 ? .25 : 1);
      var len = rnd() < .08 ? 52 + rnd() * 34 : rnd() < .35 ? 22 + rnd() * 26 : 6 + rnd() * 16;
      ic.push({ x: ix, l: len, w: (small ? 1.6 : 2.2) + rnd() * (small ? 3.4 : 5.5) * (len > 40 ? 1 : .8), sk: (rnd() - .5) * 3.2 });
    }
    var spk = [];
    /* 1) soft shadow under everything */
    x.save(); x.shadowColor = 'rgba(5,15,40,.32)'; x.shadowBlur = 7; x.shadowOffsetY = 4; x.fillStyle = '#dfeaff';
    x.beginPath(); x.moveTo(-4, -4);
    for (var a1 = -4; a1 <= W + 4; a1 += 3) x.lineTo(a1, ey(a1)); x.lineTo(W + 4, -4); x.closePath(); x.fill();
    ic.forEach(function (d) { x.beginPath(); x.moveTo(d.x - d.w / 2, ey(d.x) - 3); x.quadraticCurveTo(d.x - d.w * .3, ey(d.x) + d.l * .55, d.x + d.sk, ey(d.x) + d.l); x.quadraticCurveTo(d.x + d.w * .3, ey(d.x) + d.l * .55, d.x + d.w / 2, ey(d.x) - 3); x.closePath(); x.fill(); });
    x.restore();
    /* 2) body gradient: bright top, cool blue near the melting edge */
    var g = x.createLinearGradient(0, 0, 0, 36); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f1f6ff'); g.addColorStop(1, '#bfd6f2');
    x.fillStyle = g; x.beginPath(); x.moveTo(-4, -4);
    for (var a2 = -4; a2 <= W + 4; a2 += 3) x.lineTo(a2, ey(a2)); x.lineTo(W + 4, -4); x.closePath(); x.fill();
    /* grain and soft shade bands inside the snow */
    for (var n = 0; n < W / 2.2; n++) { var gx = rnd() * W, gy = rnd() * 22; if (gy > ey(gx) - 3) continue; x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.7)' : 'rgba(150,180,225,.22)'; x.beginPath(); x.arc(gx, gy, .5 + rnd() * 1.3, 0, 6.3); x.fill(); }
    lumps.forEach(function (l) { var yy = edge(l.x) + l.d; var rg = x.createRadialGradient(l.x - l.r * .25, yy - l.d * .6, 1, l.x, yy - l.d * .3, l.r * 1.1); rg.addColorStop(0, 'rgba(255,255,255,.85)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.beginPath(); x.ellipse(l.x, yy - l.d * .35, l.r, l.d * .75 + 2, 0, 0, 6.3); x.fill(); });
    /* 3) icicles: translucent ice with a bright left rim, cooler right edge and a glint at the tip */
    ic.forEach(function (d) {
      var y0 = ey(d.x) - 3, tx = d.x + d.sk, ty = ey(d.x) + d.l, w = d.w;
      var gr = x.createLinearGradient(d.x - w / 2, 0, d.x + w / 2, 0);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(210,230,255,.78)'); gr.addColorStop(1, 'rgba(140,175,225,.7)');
      x.fillStyle = gr; x.beginPath(); x.moveTo(d.x - w / 2, y0); x.quadraticCurveTo(d.x - w * .3, y0 + d.l * .6, tx, ty);
      x.quadraticCurveTo(d.x + w * .3, y0 + d.l * .6, d.x + w / 2, y0); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = .8; x.beginPath(); x.moveTo(d.x - w * .28, y0 + 2); x.quadraticCurveTo(d.x - w * .2, y0 + d.l * .55, tx - .3, ty - 1); x.stroke();
      if (d.l > 20) { x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(tx, ty - 1, .9 + w * .08, 0, 6.3); x.fill(); }
      if (d.l > 34 && spk.length < (small ? 7 : 16)) spk.push({ x: tx, y: ty, s: 3 + rnd() * 3, p: rnd() * 6, f: .8 + rnd() * 1.4 });
    });
    /* 4) wet highlight along the melting edge */
    x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1.4; x.beginPath();
    for (var a3 = -4; a3 <= W + 4; a3 += 3) { var yy2 = ey(a3) - 1; if (a3 === -4) x.moveTo(a3, yy2); else x.lineTo(a3, yy2); } x.stroke();
    for (var s2 = 0; s2 < (small ? 6 : 14); s2++) { var sx = rnd() * W; spk.push({ x: sx, y: ey(sx) - 4 - rnd() * 6, s: 2.5 + rnd() * 3, p: rnd() * 6, f: .6 + rnd() * 1.2 }); }
    cap = c; cap.hh = h; cap.sp = spk;
  }
  function drawSparkles(now) {
    var t = now / 1000, sp = cap.sp; sctx.save(); sctx.fillStyle = '#fff'; sctx.shadowColor = 'rgba(190,225,255,.9)'; sctx.shadowBlur = 5;
    for (var i = 0; i < sp.length; i++) {
      var s = sp[i], a = Math.max(0, Math.sin(t * s.f + s.p)); if (a < .55) continue; var r = s.s * a;
      sctx.globalAlpha = a; sctx.beginPath(); sctx.moveTo(s.x, s.y - r); sctx.quadraticCurveTo(s.x, s.y, s.x + r, s.y); sctx.quadraticCurveTo(s.x, s.y, s.x, s.y + r);
      sctx.quadraticCurveTo(s.x, s.y, s.x - r, s.y); sctx.quadraticCurveTo(s.x, s.y, s.x, s.y - r); sctx.fill();
    }
    sctx.restore();
  }
  var FL = small ? 45 : 90;
  function newFlake(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : -8 - Math.random() * 60, r: .9 + Math.random() * 2.3,
      vy: 28 + Math.random() * 42, ph: Math.random() * 6.28, sw: 10 + Math.random() * 22, o: .55 + Math.random() * .4 };
  }
  function collectTargets() {
    targets = [].slice.call(document.querySelectorAll('.link,.nav-in,.chip,.pill')).map(function (el) {
      var cs = getComputedStyle(el), R = parseFloat(cs.borderTopLeftRadius) || 0, small2 = el.classList.contains('chip') || el.classList.contains('pill');
      return { el: el, R: R, cap: small2 ? 4.5 : 10, h: null, w: 0, r: null, vis: false };
    });
  }
  function seed(t, w) {
    var n = Math.ceil(w / STEP) + 1; t.h = new Float32Array(n); t.w = w;
    for (var i = 0; i < n; i++) t.h[i] = Math.min(t.cap, (t.cap * .3) + Math.random() * 1.2);
  }
  function off(t, x) { // corner curve of the rounded top edge
    var r = t.r, R = Math.min(t.R, r.height / 2, r.width / 2), dx = Math.min(x - r.left, r.right - x);
    if (dx >= R) return 0; var k = R - dx; return R - Math.sqrt(Math.max(0, R * R - k * k));
  }
  function taper(t, x) {
    var r = t.r, R = Math.min(t.R, r.height / 2, r.width / 2), dx = Math.min(x - r.left, r.right - x), e = R * .9 + 5;
    return dx >= e ? 1 : Math.max(0, dx / e);
  }
  function surf(t, x) {
    var i = Math.max(0, Math.min(t.h.length - 1, ((x - t.r.left) / STEP) | 0));
    return t.r.top + off(t, x) - t.h[i] * taper(t, x);
  }
  function land(t, x, a) {
    var c = Math.round((x - t.r.left) / STEP), n = t.h.length, K = 5;
    for (var k = -K; k <= K; k++) { var j = c + k; if (j < 0 || j >= n) continue; t.h[j] = Math.min(t.cap, t.h[j] + a * (1 - Math.abs(k) / (K + 1))); }
  }
  function drawPile(t) {
    var r = t.r, n = t.h.length, pts = [], base = [], i, x;
    for (i = 0; i < n; i++) {
      x = Math.min(r.right, r.left + i * STEP);
      pts.push([x, r.top + off(t, x) - t.h[i] * taper(t, x)]); base.push([x, r.top + off(t, x) + 1.5]);
    }
    sctx.beginPath(); sctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < n - 1; i++) { var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; sctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    sctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
    for (i = n - 1; i >= 0; i--) sctx.lineTo(base[i][0], base[i][1]);
    sctx.closePath(); sctx.fillStyle = '#eef4ff'; sctx.fill();
    sctx.strokeStyle = 'rgba(255,255,255,.95)'; sctx.lineWidth = 1.2; sctx.stroke();
  }
  function snowTick(dt, now) {
    sctx.clearRect(0, 0, W, H);
    var i, j, t;
    for (j = 0; j < targets.length; j++) {
      t = targets[j]; t.r = t.el.getBoundingClientRect();
      t.vis = t.r.width > 8 && t.r.bottom > 0 && t.r.top < H;
      if (t.vis && (!t.h || Math.abs(t.w - t.r.width) > 1)) seed(t, t.r.width);
    }
    sctx.fillStyle = '#fff';
    for (i = 0; i < flakes.length; i++) {
      var f = flakes[i], oy = f.y;
      f.y += f.vy * dt; f.x += Math.sin(now / 1000 * .8 + f.ph) * f.sw * dt;
      var landed = false;
      for (j = 0; j < targets.length; j++) {
        t = targets[j]; if (!t.vis || f.x < t.r.left + 3 || f.x > t.r.right - 3) continue;
        var s = surf(t, f.x); if (oy <= s + .5 && f.y >= s) { land(t, f.x, 2.2); landed = true; break; }
      }
      if (landed || f.y > H + 8) { flakes[i] = newFlake(false); continue; }
      sctx.globalAlpha = f.o; sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.2832); sctx.fill();
    }
    sctx.globalAlpha = 1;
    for (j = 0; j < targets.length; j++) if (targets[j].vis && targets[j].h) drawPile(targets[j]);
    if (cap) { sctx.drawImage(cap, 0, 0, W, cap.hh); drawSparkles(now); }
  }
  /* ---------- leaves ---------- */
  var leaves = [], PAL = ['#e0661f', '#f08a24', '#c8381f', '#f2b134', '#a8421c', '#d9531e'], LC = small ? 14 : 30;
  function newLeaf(init) {
    var s = 9 + Math.random() * 15;
    return { x: Math.random() * W, y: init ? Math.random() * H : -30 - Math.random() * 120, s: s, vy: 26 + Math.random() * 34 + s * .6,
      sw: 20 + Math.random() * 40, ph: Math.random() * 6.28, fr: .5 + Math.random() * .9, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 1.6,
      c: PAL[(Math.random() * PAL.length) | 0], o: .55 + Math.random() * .4, t: Math.random() * 6 };
  }
  function leafShape(s) {
    lctx.beginPath(); lctx.moveTo(0, -s);
    lctx.bezierCurveTo(s * .55, -s * .7, s * .8, -s * .1, s * .35, s * .35);
    lctx.bezierCurveTo(s * .2, s * .55, s * .08, s * .62, 0, s);
    lctx.bezierCurveTo(-s * .08, s * .62, -s * .2, s * .55, -s * .35, s * .35);
    lctx.bezierCurveTo(-s * .8, -s * .1, -s * .55, -s * .7, 0, -s); lctx.closePath(); lctx.fill();
    lctx.strokeStyle = 'rgba(60,20,5,.45)'; lctx.lineWidth = Math.max(.8, s * .06);
    lctx.beginPath(); lctx.moveTo(0, -s * .85); lctx.lineTo(0, s * 1.1); lctx.stroke();
  }
  function leafTick(dt) {
    lctx.clearRect(0, 0, W, H);
    for (var i = 0; i < leaves.length; i++) {
      var p = leaves[i]; p.t += dt; p.y += p.vy * dt; p.x += Math.sin(p.t * p.fr + p.ph) * p.sw * dt; p.rot += p.vr * dt;
      if (p.y > H + 30 || p.x < -60 || p.x > W + 60) { leaves[i] = newLeaf(false); continue; }
      lctx.save(); lctx.translate(p.x, p.y); lctx.rotate(p.rot); lctx.scale(1, .55 + .45 * Math.abs(Math.cos(p.t * p.fr * 1.3 + p.ph)));
      lctx.globalAlpha = p.o; lctx.fillStyle = p.c; lctx.shadowColor = 'rgba(0,0,0,.35)'; lctx.shadowBlur = 6; leafShape(p.s); lctx.restore();
    }
  }
  /* ---------- loop and switch ---------- */
  function tick(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, .05); last = now;
    if (season === 'snow') snowTick(dt, now); else leafTick(dt);
    requestAnimationFrame(tick);
  }
  function start() { if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', function () { running = false; start(); });
  function set(s, save) {
    season = s; body.setAttribute('data-season', s);
    if (save) { try { localStorage.setItem('tcSeason', s); } catch (e) {} }
    sctx.clearRect(0, 0, W, H); lctx.clearRect(0, 0, W, H);
    cap = null;
    if (reduce) { if (s === 'snow') { buildCap(); sctx.drawImage(cap, 0, 0, W, cap.hh); } return; }
    if (s === 'snow') {
      buildCap(); collectTargets(); flakes = []; for (var i = 0; i < FL; i++) flakes.push(newFlake(true));
    } else { leaves = []; for (var k = 0; k < LC; k++) leaves.push(newLeaf(true)); }
    start();
  }
  var saved = null; try { saved = localStorage.getItem('tcSeason'); } catch (e) {}
  set(saved === 'leaf' ? 'leaf' : 'snow', false);
  var btn = document.getElementById('season');
  if (btn) btn.addEventListener('click', function () { set(season === 'snow' ? 'leaf' : 'snow', true); });
})();
