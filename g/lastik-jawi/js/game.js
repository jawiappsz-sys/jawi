(function () {
  'use strict';
  var paperEl = document.getElementById('paper'), sheet = document.getElementById('sheet');
  if (!window.Matter) {
    paperEl.innerHTML = '<h2>Enjin fizik tidak dapat dimuat</h2><p>Semak sambungan, kemudian muat semula halaman.</p>';
    paperEl.classList.add('err'); sheet.hidden = false; return;
  }
  var M = Matter, Engine = M.Engine, Composite = M.Composite, Bodies = M.Bodies, Body = M.Body, Events = M.Events, Sleeping = M.Sleeping;
  var INK = '#2e2620', PAPER = '#efebe2', PAPER2 = '#faf8f2', GOLD = '#e2a93b';
  var W = 1000, H = 560, GY = 500, SL = { x: 165, y: 392 }, MAXD = 105, KV = 0.165;
  var QS = new URLSearchParams(location.search);

  /* ---------- jenis Rimau ---------- */
  var BIRDS = {
    biasa: { nama: 'Rimau Biasa', r: 18, col: '#d8714f', colH: '#a94c33', dens: 0.004, kuasa: 'Tiada kuasa istimewa. Jawab betul untuk dapat <b>+500 mata</b> (Rimau lain +200).', ikon: 'Seimbang & setia' },
    laju: { nama: 'Rimau Laju', r: 17, col: '#f2c14e', colH: '#b8861c', dens: 0.004, kuasa: 'Ketuk semasa terbang: <b>pecut 2× lebih laju</b> menembusi kadbod.', ikon: 'Ketuk = pecut' },
    bom: { nama: 'Rimau Bom', r: 20, col: '#3d3632', colH: '#1a1513', dens: 0.005, eye: '#fff', kuasa: 'Ketuk (atau tunggu selepas hentaman): <b>BOOM!</b> letupan besar.', ikon: 'Ketuk = meletup' },
    pecah: { nama: 'Rimau Pecah Tiga', r: 14, col: '#6fa8dc', colH: '#3d6f9e', dens: 0.004, kuasa: 'Ketuk semasa terbang: <b>pecah jadi tiga</b> Rimau kecil.', ikon: 'Ketuk = jadi tiga' },
    berat: { nama: 'Rimau Berat', r: 25, col: '#c0473a', colH: '#7e2a21', dens: 0.006, kuasa: 'Ketuk semasa terbang: <b>hempas ke bawah</b>, 4× lebih berat.', ikon: 'Ketuk = hempas' }
  };
  var BORDER = ['biasa', 'laju', 'bom', 'pecah', 'berat'];

  /* ---------- tahap ---------- */
  function post(cx, base, h, mat, w) { w = w || 18; return { x: cx, y: base - h / 2, w: w, h: h, m: mat }; }
  function beam(cx, y, w, mat) { return { x: cx, y: y + 9, w: w, h: 18, m: mat }; }
  function kerangka(out, cx, base, w, h, mat, beamMat) {
    out.push(post(cx - w / 2 + 9, base, h, mat), post(cx + w / 2 - 9, base, h, mat), beam(cx, base - h - 18, w + 10, beamMat || mat));
    return base - h - 18;
  }
  var LEVELS = [
    { nama: 'Kubu Kadbod', op: 'ا', topik: 'tambah', birds: ['biasa', 'laju', 'bom'], build: function (b, c) {
      var t1 = kerangka(b, 640, GY, 110, 90, 'kertas'); c.push({ x: 640, y: GY - 22 }, { x: 640, y: t1 - 21 });
      var t2 = kerangka(b, 830, GY, 120, 80, 'kertas'); var t3 = kerangka(b, 830, t2, 96, 70, 'kertas', 'kayu'); c.push({ x: 830, y: t3 - 21 });
      b.push({ x: 930, y: GY - 30, w: 40, h: 60, m: 'kaca' });
    } },
    { nama: 'Kubu Kayu', op: 'ب', topik: 'tolak', birds: ['biasa', 'pecah', 'laju', 'bom'], build: function (b, c) {
      var t = kerangka(b, 700, GY, 120, 80, 'kayu'); c.push({ x: 700, y: GY - 22 });
      t = kerangka(b, 700, t, 100, 70, 'kaca', 'kayu'); c.push({ x: 700, y: t - 21 });
      b.push({ x: 600, y: GY - 50, w: 24, h: 100, m: 'kayu' }, { x: 860, y: GY - 45, w: 24, h: 90, m: 'kertas' });
      var t2 = kerangka(b, 900, GY - 90, 90, 60, 'kertas'); c.push({ x: 900, y: t2 - 21 });
      b.push({ x: 940, y: GY - 45, w: 24, h: 90, m: 'kertas' });
    } },
    { nama: 'Kubu Batu', op: 'ج', topik: 'darab', birds: ['laju', 'pecah', 'berat', 'bom'], build: function (b, c, s) {
      s.push({ x: 800, y: GY - 55, w: 320, h: 110 });
      var base = GY - 110;
      var t = kerangka(b, 700, base, 100, 80, 'kayu'); c.push({ x: 700, y: base - 22 }, { x: 700, y: t - 21 });
      var t2 = kerangka(b, 880, base, 110, 70, 'kaca', 'kayu'); t2 = kerangka(b, 880, t2, 90, 60, 'kayu'); c.push({ x: 880, y: base - 22 }, { x: 880, y: t2 - 21 });
    } },
    { nama: 'Kubu Tinggi', op: 'د', topik: 'bahagi', birds: ['biasa', 'berat', 'bom', 'pecah', 'laju'], build: function (b, c) {
      b.push({ x: 560, y: GY - 40, w: 50, h: 80, m: 'batu' });
      var t = kerangka(b, 700, GY, 130, 90, 'batu', 'kayu'); c.push({ x: 700, y: GY - 22 });
      t = kerangka(b, 700, t, 110, 70, 'kaca', 'batu'); c.push({ x: 700, y: t - 21 });
      var u = kerangka(b, 860, GY, 120, 110, 'kayu', 'batu'); c.push({ x: 860, y: GY - 22 });
      u = kerangka(b, 860, u, 100, 60, 'kertas', 'kayu'); c.push({ x: 860, y: u - 21 });
      b.push({ x: 960, y: GY - 60, w: 30, h: 120, m: 'batu' });
    } },
    { nama: 'Raja Comot', op: 'ڽ', topik: 'campur', birds: ['pecah', 'bom', 'berat', 'laju', 'bom'], build: function (b, c, s) {
      s.push({ x: 600, y: GY - 35, w: 90, h: 70 });
      var a = kerangka(b, 600, GY - 70, 80, 60, 'kaca', 'kayu'); c.push({ x: 600, y: a - 21 });
      var t = kerangka(b, 790, GY, 170, 100, 'batu', 'batu'); c.push({ x: 790, y: GY - 34, king: true });
      t = kerangka(b, 790, t, 130, 70, 'kayu'); t = kerangka(b, 790, t, 90, 50, 'kaca', 'kayu'); c.push({ x: 790, y: t - 21 });
      var u = kerangka(b, 940, GY, 70, 120, 'kayu'); c.push({ x: 940, y: GY - 22 }, { x: 940, y: u - 21 });
    } }
  ];
  var MAT = {
    kertas: { nama: 'kadbod', dens: 0.0008, hp: 9, fill: '#d9b98a', dark: '#9c7a48', pts: 50 },
    kayu: { nama: 'pensel kayu', dens: 0.0016, hp: 16, fill: '#e3a857', dark: '#8f5a1f', pts: 100 },
    kaca: { nama: 'kaca', dens: 0.001, hp: 5, fill: '#cfe6ef', dark: '#7aa6b8', pts: 80 },
    batu: { nama: 'batu', dens: 0.004, hp: 30, fill: '#b9b4ab', dark: '#6b665e', pts: 200 }
  };

  /* ---------- soalan matematik ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var EMO = ['🍎', '⭐', '🐟', '🍬', '🌼', '🎈'];
  function mkQ(topik, diff) {
    return JAWI.soal(diff, diff === 'mudah' ? 3 : 4);
  }
  function rep(e, n) { return Array(n + 1).join(e); }

  /* ---------- kanvas ---------- */
  var cv = document.getElementById('cv'), DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * DPR; cv.height = H * DPR;
  var mainCtx = cv.getContext('2d'), ctx = mainCtx;

  /* ---------- bunyi ---------- */
  var ac = null, muted = false, noiseBuf = null;
  try { muted = localStorage.getItem('lastik-jawi-mute') === '1'; } catch (e) {}
  function audioInit() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); var len = ac.sampleRate * 0.6; noiseBuf = ac.createBuffer(1, len, ac.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function toneAt(f1, f2, t, dur, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  function tone(f1, f2, dur, type, vol, delay) { if (!ac || muted) return; toneAt(f1, f2, ac.currentTime + (delay || 0), dur, type, vol); }
  function noise(dur, vol, freq) {
    if (!ac || muted || !noiseBuf) return;
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq || 900; g.gain.value = vol || 0.2;
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); s.stop(ac.currentTime + dur);
  }
  var lastHit = 0;
  var SFX = {
    stretch: function () { tone(180, 420, 0.25, 'triangle', 0.035); },
    launch: function () { tone(500, 120, 0.3, 'sawtooth', 0.04); noise(0.25, 0.12, 2400); },
    wood: function () { tone(160, 90, 0.08, 'triangle', 0.09); noise(0.06, 0.08, 700); },
    glass: function () { [1800, 2400, 3100].forEach(function (f, i) { tone(f, f * 0.8, 0.15, 'sine', 0.03, i * 0.03); }); noise(0.15, 0.06, 5000); },
    brk: function () { noise(0.3, 0.18, 1200); tone(120, 60, 0.2, 'square', 0.04); },
    pop: function () { tone(700, 160, 0.18, 'square', 0.05); tone(300, 900, 0.12, 'sine', 0.05, 0.08); },
    boom: function () { noise(0.6, 0.45, 500); tone(90, 30, 0.6, 'sine', 0.2); },
    dash: function () { tone(400, 1600, 0.2, 'sawtooth', 0.04); noise(0.2, 0.1, 3000); },
    split: function () { [880, 1100, 1320].forEach(function (f, i) { tone(f, 0, 0.1, 'square', 0.035, i * 0.04); }); },
    slam: function () { tone(900, 120, 0.35, 'sawtooth', 0.05); },
    correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.07); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.07); }); },
    wrong: function () { tone(220, 90, 0.35, 'sawtooth', 0.05); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.075, i * 0.09); }); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
    tap: function () { tone(700, 900, 0.05, 'sine', 0.05); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }
  var mus = { timer: null, next: 0, step: 0 };
  var PROG = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]];
  function musTick() {
    if (!ac || muted) return;
    var spb = 60 / 112 / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, bar = Math.floor(st / 8) % 4, ch = PROG[bar], k = st % 8, base = 293.66;
      if (k % 2 === 0) toneAt(base * Math.pow(2, ch[[0, 1, 2, 1][k / 2]] / 12), 0, mus.next, 0.16, 'triangle', 0.018);
      if (k === 0 || k === 4) toneAt(base / 2 * Math.pow(2, ch[0] / 12), 0, mus.next, 0.35, 'sine', 0.045);
      if (k === 3 || k === 7) toneAt(base * 2 * Math.pow(2, ch[2] / 12), 0, mus.next, 0.08, 'square', 0.006);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart() { if (JAWI.muzikLuar || !ac || muted || mus.timer) return; mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50); }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }

  /* ---------- alat tinta ---------- */
  var seed = 0;
  function hsh(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function jt(i, u) { return hsh(i * 7.13 + u * 3.71 + seed * 5.17) - 0.5; }
  function trace(pts, close) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } if (close) ctx.closePath(); }
  function stroke(w, col) { ctx.lineWidth = w || 1.5; ctx.strokeStyle = col || INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function inkLine(x1, y1, x2, y2, u, amp, w, col) {
    var len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 9)), pts = [];
    for (var i = 0; i <= n; i++) { var t = i / n, e = (i === 0 || i === n) ? 0.4 : 1; pts.push([x1 + (x2 - x1) * t + jt(i, u) * amp * e, y1 + (y2 - y1) * t + jt(i, u + 50) * amp * e]); }
    trace(pts); stroke(w, col);
  }
  function wobRect(x, y, w, h, u, amp) {
    var pts = [], i, n;
    function edge(ax, ay, bx, by, uu) { n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 8)); for (i = 0; i < n; i++) { var t = i / n; pts.push([ax + (bx - ax) * t + jt(i, uu) * amp, ay + (by - ay) * t + jt(i, uu + 40) * amp]); } }
    edge(x, y, x + w, y, u); edge(x + w, y, x + w, y + h, u + 1); edge(x + w, y + h, x, y + h, u + 2); edge(x, y + h, x, y, u + 3);
    trace(pts, true);
  }
  function inkCircle(cx, cy, r, u, amp, lw, col, fill) {
    var n = Math.max(10, Math.round(r * 1.2)), pts = [];
    for (var i = 0; i <= n; i++) { var a = (i / n) * 6.2832 + u, rr = r + jt(i % n, u) * amp; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    trace(pts, true); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) stroke(lw, col);
  }
  function scratch(x, y, w, h, n, col, alpha, ang, u) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.lineCap = 'round'; ctx.beginPath();
    for (var i = 0; i < n; i++) { var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 4.5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); }
    ctx.stroke(); ctx.restore();
  }
  function star4(x, y, r, rot, col, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke(); ctx.restore();
  }
  var grain = (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) { var v = 80 + Math.random() * 80; d.data[i] = v; d.data[i + 1] = v - 6; d.data[i + 2] = v - 14; d.data[i + 3] = Math.random() < 0.55 ? 0 : 8 + Math.random() * 16; }
    g.putImageData(d, 0, 0); return c;
  })();

  /* ---------- Rimau (lima warna) ---------- */
  function drawClawd(cx, fy, o) {
    var s = o.s || 1, sq = o.sq || 0, face = o.face || 0, t = o.t || 0, B = BIRDS[o.bt || 'biasa'], col = B.col, colH = B.colH, eye = B.eye || INK;
    ctx.save(); ctx.translate(cx, fy); if (o.rot) { ctx.translate(0, -19 * s); ctx.rotate(o.rot); ctx.translate(0, 19 * s); }
    ctx.scale(s * (1 + sq * 0.55), s * (1 - sq));
    if (o.shadow) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); for (var k = -20; k < 20; k += 2.4) { ctx.moveTo(k, 2.2); ctx.lineTo(k + 2, 0.6); } ctx.stroke(); ctx.restore(); }
    var lx = [-14, -8.6, 5, 10.4], ph = o.run ? Math.sin(t * 22) : 0;
    ctx.lineWidth = 1.1; ctx.strokeStyle = INK;
    for (var i = 0; i < 4; i++) { var lift = o.fly ? 3 : (o.run ? Math.max(0, (i % 2 ? ph : -ph)) * 3 : 0); ctx.fillStyle = col; ctx.fillRect(lx[i], -10, 3.6, 10 - lift); ctx.strokeRect(lx[i], -10, 3.6, 10 - lift); }
    var armUp = o.fly ? -5 : (o.wave ? Math.sin(t * 14) * 2.5 : 0);
    ctx.fillStyle = col; ctx.fillRect(-21.5, -21 - armUp, 5, 6.5); ctx.strokeRect(-21.5, -21 - armUp, 5, 6.5);
    ctx.fillRect(16.5, -21 - armUp, 5, 6.5); ctx.strokeRect(16.5, -21 - armUp, 5, 6.5);
    wobRect(-17, -29, 34, 20, 7, 0.45); ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.clip(); scratch(-17, -29, 34, 20, 34, colH, 0.55, -0.9, 3); ctx.restore();
    wobRect(-17, -29, 34, 20, 7, 0.45); stroke(1.5, INK);
    var e1 = -6.5 + face * 2, e2 = 6.5 + face * 2;
    ctx.fillStyle = eye; ctx.strokeStyle = eye; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    if (o.mood === 'happy') {
      ctx.beginPath(); ctx.moveTo(e1 - 2.6, -19); ctx.lineTo(e1, -22.4); ctx.lineTo(e1 + 2.6, -19); ctx.moveTo(e2 - 2.6, -19); ctx.lineTo(e2, -22.4); ctx.lineTo(e2 + 2.6, -19); ctx.stroke();
    } else if (o.mood === 'dizzy') {
      ctx.beginPath(); ctx.arc(e1, -21, 2.2, 0, 5); ctx.moveTo(e2 + 2.2, -21); ctx.arc(e2, -21, 2.2, 0, 5); ctx.stroke();
    } else if (o.blink) {
      ctx.fillRect(e1 - 1.5, -20.5, 3, 1.3); ctx.fillRect(e2 - 1.5, -20.5, 3, 1.3);
    } else {
      ctx.fillRect(e1 - 1.4, -24, 2.9, 6.2); ctx.fillRect(e2 - 1.4, -24, 2.9, 6.2);
    }
    JAWI.rimau(ctx, -17, -29, 34, 20, INK);
    if (o.angry || o.bt === 'berat') { ctx.beginPath(); ctx.moveTo(e1 - 4, -28); ctx.lineTo(e1 + 2.5, -25.5); ctx.moveTo(e2 + 4, -28); ctx.lineTo(e2 - 2.5, -25.5); ctx.lineWidth = o.bt === 'berat' ? 2.6 : 1.8; ctx.strokeStyle = eye; ctx.stroke(); }
    /* aksesori ikut jenis */
    if (o.bt === 'laju') { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-17, -26.5); ctx.lineTo(17, -26.5); ctx.stroke(); ctx.strokeStyle = '#d9534a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-17, -26.5); ctx.quadraticCurveTo(-24, -30 + Math.sin(t * 18) * 2, -29, -25 + Math.sin(t * 18 + 1) * 3); ctx.moveTo(-17, -26.5); ctx.quadraticCurveTo(-23, -24, -28, -20 + Math.sin(t * 18) * 2); ctx.stroke(); }
    if (o.bt === 'bom') { ctx.beginPath(); ctx.moveTo(2, -29); ctx.quadraticCurveTo(4, -37, 10, -38); stroke(1.6, '#8f5a1f'); star4(11, -39, 3.2 + Math.sin(t * 30) * 1.2, t * 9, GOLD, 1.4); }
    if (o.bt === 'pecah') { ctx.beginPath(); ctx.moveTo(-3, -29); ctx.lineTo(-1, -35); ctx.moveTo(1, -29); ctx.lineTo(3, -36); ctx.moveTo(5, -29); ctx.lineTo(7, -34); stroke(1.4, INK); }
    if (o.dim) { ctx.globalAlpha = 0.5; ctx.fillStyle = PAPER; ctx.fillRect(-23, -40, 46, 42); }
    ctx.restore();
  }
  /* ---------- Si Comot ---------- */
  function drawComot(x, y, r, o) {
    var tt = o.t || 0, k = r / 15;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-15, 2);
    for (var a = Math.PI; a <= Math.PI * 2 + 0.01; a += 0.25) { var rr = 15 + Math.sin(a * 5 + tt * 7 + (o.i || 0)) * 1.2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 1.05 + 2); }
    for (var q = 0; q <= 6; q++) { ctx.lineTo(15 - q * 5, 15 + ((q % 2) ? -3.5 : 0) + Math.sin(tt * 12 + q) * 1.2); }
    ctx.closePath(); ctx.fillStyle = o.hurt ? '#6b4a62' : (o.king ? '#3a2f50' : '#2c3e6b'); ctx.fill(); stroke(1.4 / k * 1.2, INK);
    ctx.save(); ctx.clip(); scratch(-15, -15, 30, 30, 26, '#fff', 0.18, -0.8, (o.i || 0) * 3); ctx.restore();
    var lx = (o.lx || 0) * 1.8, ly = (o.ly || 0) * 1.8;
    [-5.5, 5.5].forEach(function (sx) {
      ctx.beginPath(); ctx.ellipse(sx, -3, 4.3, 5.3, 0, 0, 6.3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke();
      if (o.hurt) { ctx.beginPath(); ctx.moveTo(sx - 2, -5); ctx.lineTo(sx + 2, -1); ctx.moveTo(sx + 2, -5); ctx.lineTo(sx - 2, -1); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(sx + lx, -3 + ly, 2.1, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); }
    });
    ctx.beginPath(); ctx.moveTo(-5, 6); ctx.quadraticCurveTo(0, o.hurt ? 3 : 9, 5, 6); ctx.lineWidth = 1.3; ctx.strokeStyle = '#fff'; ctx.stroke();
    if (o.king) { ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, -22); ctx.lineTo(-4, -17); ctx.lineTo(0, -24); ctx.lineTo(4, -17); ctx.lineTo(8, -22); ctx.lineTo(8, -14); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  }

  /* ---------- latar (dilukis sekali, 3 bingkai getar) ---------- */
  function buildBg() {
    var out = [];
    for (var f = 0; f < 3; f++) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var keep = ctx; ctx = c.getContext('2d'); seed = f * 3 + 1;
      var g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#d7e6ee'); g.addColorStop(1, '#f6efe0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
      /* matahari */
      inkCircle(880, 86, 34, 1, 0.8, 1.4, '#c9781f', '#f6c35a');
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; inkLine(880 + Math.cos(a) * 42, 86 + Math.sin(a) * 42, 880 + Math.cos(a) * (52 + (i % 2) * 6), 86 + Math.sin(a) * (52 + (i % 2) * 6), i + 9, 0.5, 1.3, '#e08a2c'); }
      /* awan */
      [[260, 90, 1], [520, 60, 0.8], [700, 130, 0.65]].forEach(function (cl, j) {
        ctx.save(); ctx.translate(cl[0], cl[1]); ctx.scale(cl[2], cl[2]);
        ctx.beginPath(); ctx.arc(0, 0, 26, 3.1, 6.3); ctx.arc(34, -10, 30, 3.4, 6.1); ctx.arc(70, 0, 24, 3.6, 6.3); ctx.closePath();
        ctx.fillStyle = PAPER2; ctx.fill(); stroke(1.4 / cl[2], INK); ctx.restore();
      });
      /* bukit jauh */
      ctx.beginPath(); ctx.moveTo(0, GY);
      for (var x = 0; x <= W; x += 10) ctx.lineTo(x, GY - 70 - Math.sin(x / 140) * 34 - Math.sin(x / 57) * 10);
      ctx.lineTo(W, GY); ctx.closePath(); ctx.fillStyle = '#c9dcae'; ctx.fill();
      ctx.save(); ctx.clip(); scratch(0, GY - 130, W, 130, 900, '#7fa25a', 0.45, -1.1, 4 + f); ctx.restore();
      ctx.beginPath(); for (x = 0; x <= W; x += 10) { var yy = GY - 70 - Math.sin(x / 140) * 34 - Math.sin(x / 57) * 10 + jt(x, 3) * 1.2; if (x) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); } stroke(1.3, INK);
      /* tanah */
      ctx.fillStyle = '#b8d38a'; ctx.fillRect(0, GY, W, 16); ctx.fillStyle = '#c99f6b'; ctx.fillRect(0, GY + 16, W, H - GY - 16);
      ctx.save(); ctx.beginPath(); ctx.rect(0, GY + 16, W, H); ctx.clip(); scratch(0, GY + 16, W, H - GY, 900, '#8a6537', 0.5, -0.8, 11 + f); ctx.restore();
      inkLine(0, GY, W, GY, 77, 1.1, 1.8); inkLine(0, GY + 16, W, GY + 16, 78, 1, 1.1, '#5f7d3a');
      for (x = 6; x < W; x += 13) inkLine(x, GY + 1, x + 3 + jt(x, 1) * 4, GY - 6 - hsh(x) * 5, x, 0.3, 1, '#4f7a2a');
      /* tulisan tangan */
      ctx.font = '700 22px Caveat, cursive'; ctx.fillStyle = '#8a6537'; ctx.textAlign = 'right'; ctx.fillText('kubu Si Comot →', W - 20, H - 18);
      out.push(c); ctx = keep;
    }
    return out;
  }
  var BG = buildBg();
  try { document.fonts.ready.then(function () { BG = buildBg(); }); } catch (e) {}

  /* ---------- keadaan ---------- */
  var diff = 'mudah', starsSaved = {};
  try { starsSaved = JSON.parse(localStorage.getItem('lastik-jawi-stars') || '{}') || {}; } catch (e) { starsSaved = {}; }
  var S = null, engine = null, time = 0, shake = 0, parts = [], floats = [], rings = [], toastT = 0;

  function loadLevel(li) {
    var L = LEVELS[li];
    engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    engine.gravity.y = 1;
    var world = engine.world;
    var ground = Bodies.rectangle(W / 2 + 200, GY + 50, W + 1200, 100, { isStatic: true, friction: 0.9, label: 'ground' });
    ground.k = { type: 'tanah' };
    Composite.add(world, ground);
    var blocks = [], comots = [], statics = [];
    L.build(blocks, comots, statics);
    statics.forEach(function (s) { var b = Bodies.rectangle(s.x, s.y, s.w, s.h, { isStatic: true, friction: 0.9 }); b.k = { type: 'meja', w: s.w, h: s.h }; Composite.add(world, b); });
    blocks.forEach(function (d, i) {
      var m = MAT[d.m], b = Bodies.rectangle(d.x, d.y, d.w, d.h, { density: m.dens, friction: 0.85, frictionStatic: 1.2, restitution: 0.04, sleepThreshold: 40 });
      b.k = { type: 'blok', m: d.m, hp: m.hp, max: m.hp, w: d.w, h: d.h, i: i }; Composite.add(world, b);
    });
    comots.forEach(function (d, i) {
      var r = d.king ? 32 : 19, b = Bodies.circle(d.x, d.y, r, { density: 0.0012, friction: 0.7, restitution: 0.15, sleepThreshold: 40 });
      b.k = { type: 'comot', hp: d.king ? 22 : 6, max: d.king ? 22 : 6, r: r, king: !!d.king, i: i, hurtT: 0 }; Composite.add(world, b);
    });
    Composite.allBodies(world).forEach(function (b) { if (!b.isStatic) Sleeping.set(b, true); });
    Events.on(engine, 'collisionStart', onCollide);
    S = { li: li, queue: L.birds.slice(), score: S && S.li === li - 1 && S.keepScore ? S.score : 0, state: 'soalan', active: [], cur: null, trail: [], oldTrails: [], loadT: 0, flightT: 0, waitT: 0,
      correct: 0, wrong: 0, aim: null, pick: null, simT: 0, total: comots.length };
    parts = []; floats = []; rings = []; killQ = [];
    hud(); setHint('');
    setTimeout(function () { if (S && S.li === li) startTurn(); }, 450);
  }
  function bodies() { return Composite.allBodies(engine.world); }
  function comotsLeft() { return bodies().filter(function (b) { return b.k && b.k.type === 'comot'; }).length; }

  function onCollide(ev) {
    if (!S || S.simT < 1.2) return;
    ev.pairs.forEach(function (p) {
      var a = p.bodyA, b = p.bodyB, rv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
      [[a, b], [b, a]].forEach(function (x) {
        var me = x[0], other = x[1]; if (!me.k) return;
        if (me.k.type === 'burung') { if (!me.k.hitT) me.k.hitT = S.simT; if (rv > 4) me.k.dizzy = 1; return; }
        if (me.k.type !== 'blok' && me.k.type !== 'comot') return;
        var f = 1;
        if (other.k && other.k.type === 'burung') f = 1.7 * (other.k.heavy ? 3 : 1) * (other.k.dash ? 1.6 : 1);
        else if (!other.isStatic) f = Math.max(0.5, Math.min(2, other.mass / me.mass));
        var dmg = Math.max(0, rv - (me.k.type === 'comot' ? 1.6 : 2.4)) * f;
        if (dmg > 0.3) damage(me, dmg);
      });
      if (rv > 3 && S.simT - lastHit > 0.06) { lastHit = S.simT; var mm = (a.k && a.k.m) || (b.k && b.k.m); sfx(mm === 'kaca' ? 'glass' : 'wood'); }
    });
  }
  function damage(b, dmg) {
    if (!b.k || b.k.dead) return;
    b.k.hp -= dmg; if (b.k.type === 'comot') b.k.hurtT = 0.4;
    if (b.k.hp <= 0 && killQ.indexOf(b) < 0) killQ.push(b);
  }
  var killQ = [];
  function flushKills() { var q = killQ; killQ = []; q.forEach(kill); }
  function kill(b) {
    if (b.k.dead) return; b.k.dead = true;
    var x = b.position.x, y = b.position.y;
    if (b.k.type === 'comot') {
      var pts = b.k.king ? 2000 : 500; addScore(pts, x, y - 30, '#2c3e6b'); sfx('pop'); burst(x, y, b.k.king ? 40 : 22, 'ink'); burst(x, y, 10, 'star');
      shake = Math.max(shake, 0.3);
    } else {
      var m = MAT[b.k.m]; addScore(m.pts, x, y - 14, m.dark); sfx(b.k.m === 'kaca' ? 'glass' : 'brk');
      for (var i = 0; i < 9; i++) parts.push({ x: x + (Math.random() - 0.5) * b.k.w, y: y + (Math.random() - 0.5) * b.k.h, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, g: 600, life: 0.9 + Math.random() * 0.5, max: 1.3, type: 'chip', col: m.fill, r: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
    }
    Composite.remove(engine.world, b);
    hud();
  }

  /* ---------- giliran ---------- */
  function startTurn() {
    if (!S) return;
    if (comotsLeft() === 0) return win();
    if (!S.queue.length) return lose();
    S.state = 'soalan'; S.cur = null;
    showQuestion();
  }
  var curQ = null;
  function showQuestion() {
    var avail = []; S.queue.forEach(function (t) { if (avail.indexOf(t) < 0) avail.push(t); });
    S.pick = S.pick && avail.indexOf(S.pick) >= 0 ? S.pick : avail[0];
    curQ = mkQ(LEVELS[S.li].topik, diff); curQ.done = false;
    var h = '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span class="tag">Lontaran ' + (LEVELS[S.li].birds.length - S.queue.length + 1) + ' / ' + LEVELS[S.li].birds.length + ' · Pilih Rimau</span><span class="tag">' + LEVELS[S.li].nama + '</span></div>';
    h += '<div class="pick" id="pick">' + avail.map(function (t) { var n = S.queue.filter(function (x) { return x === t; }).length; return '<button data-t="' + t + '" data-uji="pilih-' + t + '" aria-pressed="' + (t === S.pick) + '"><canvas width="100" height="100" data-ic="' + t + '"></canvas>' + BIRDS[t].nama.replace('Rimau ', '') + (n > 1 ? ' ×' + n : '') + '</button>'; }).join('') + '</div>';
    h += '<p class="pow" id="pow"></p>';
    if (curQ.gambar) h += '<img class="gbr" src="' + curQ.gambar + '" alt="">';
    h += '<p class="q">' + JAWI.tanya(curQ) + '</p>';
    h += '<div class="opts ' + (curQ.opts.length === 3 ? 'n3' : '') + '" id="opts">' + curQ.opts.map(function (v) { return '<button data-uji="opt" data-v="' + v + '">' + JAWI.html(v) + '</button>'; }).join('') + '</div>';
    h += '<p class="fb" id="fb" aria-live="polite"></p><div class="confetti" id="conf"></div>';
    paperEl.innerHTML = h; paperEl.classList.remove('err'); sheet.hidden = false;
    drawIcons(paperEl);
    powText();
    paperEl.querySelectorAll('#pick button').forEach(function (b) { b.onclick = function () { if (curQ.done) return; S.pick = b.getAttribute('data-t'); sfx('tap'); paperEl.querySelectorAll('#pick button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); powText(); }; });
    paperEl.querySelectorAll('#opts button').forEach(function (b) { b.onclick = function () { answer(b); }; });
  }
  function powText() { var B = BIRDS[S.pick]; document.getElementById('pow').innerHTML = '<b>' + B.nama + '</b>: ' + B.kuasa + (S.pick === 'biasa' ? '' : ' Jawab betul untuk buka kuasa.'); }
  function answer(b) {
    if (curQ.done) return; curQ.done = true;
    var v = b.getAttribute('data-v'), ok = v === curQ.ans, fb = document.getElementById('fb');
    JAWI.jawab(curQ, ok); document.getElementById('opts').classList.add('done');
    if (ok) {
      b.classList.add('ok'); sfx('correct'); confetti(); S.correct++;
      fb.className = 'fb ok'; fb.textContent = S.pick === 'biasa' ? 'Betul! +500 mata untuk Rimau Biasa.' : 'Betul! Kuasa ' + BIRDS[S.pick].nama.replace('Rimau ', '') + ' dibuka.';
      addScore(S.pick === 'biasa' ? 500 : 200);
    } else {
      b.classList.add('no'); sfx('wrong'); S.wrong++;
      paperEl.querySelectorAll('#opts button').forEach(function (x) { if (x.getAttribute('data-v') === curQ.ans) x.classList.add('ok'); });
      fb.className = 'fb no'; fb.innerHTML = JAWI.html(curQ.rumi) + ' = ' + JAWI.html(curQ.jawi) + '. Rimau tetap dilontar, tapi tanpa kuasa.';
    }
    setTimeout(function () { sheet.hidden = true; if (!S) return; loadBird(S.pick, ok); }, ok ? 1300 : 2200);
  }
  function loadBird(t, power) {
    S.queue.splice(S.queue.indexOf(t), 1);
    S.cur = { bt: t, power: power, used: false };
    S.state = 'sedia'; S.aim = null; hud();
    setHint(power && t !== 'biasa' ? 'Tarik & lepas. Ketuk skrin semasa terbang untuk kuasa!' : 'Tarik Rimau ke belakang, kemudian lepas.');
    toast(BIRDS[t].nama + (power && t !== 'biasa' ? ' · kuasa aktif' : power ? '' : ' · tanpa kuasa'));
  }
  function launch(ox, oy) {
    var B = BIRDS[S.cur.bt], x = SL.x + ox, y = SL.y + oy;
    var b = Bodies.circle(x, y, B.r, { density: B.dens, restitution: 0.3, friction: 0.6, frictionAir: 0.004 });
    b.k = { type: 'burung', bt: S.cur.bt, hitT: 0, slowT: 0 };
    Composite.add(engine.world, b);
    Body.setVelocity(b, { x: -ox * KV, y: -oy * KV });
    Body.setAngularVelocity(b, 0.12);
    S.active = [b]; if (S.trail.length) S.oldTrails = [S.trail]; S.trail = [];
    S.state = 'terbang'; S.flightT = 0; S.aim = null; sfx('launch'); hud();
    document.getElementById('bPow').disabled = !(S.cur.power && S.cur.bt !== 'biasa');
    setHint(S.cur.power && S.cur.bt !== 'biasa' ? 'Ketuk sekarang untuk kuasa!' : '');
  }
  function usePower() {
    if (!S || S.state !== 'terbang' || !S.cur || !S.cur.power || S.cur.used || S.cur.bt === 'biasa') return;
    var b = S.active[0]; if (!b || b.k.gone) return;
    S.cur.used = true; document.getElementById('bPow').disabled = true; setHint('');
    var v = b.velocity, sp = Math.hypot(v.x, v.y) || 1;
    if (S.cur.bt === 'laju') { var ns = Math.min(30, sp * 2.1 + 4); Body.setVelocity(b, { x: v.x / sp * ns, y: v.y / sp * ns }); b.k.dash = true; sfx('dash'); burst(b.position.x, b.position.y, 10, 'star'); floatText(b.position.x, b.position.y - 30, 'ZOOM!', '#b8861c'); }
    else if (S.cur.bt === 'bom') explode(b);
    else if (S.cur.bt === 'pecah') {
      sfx('split'); burst(b.position.x, b.position.y, 12, 'star');
      [-0.28, 0.28].forEach(function (da) {
        var a = Math.atan2(v.y, v.x) + da, c = Bodies.circle(b.position.x, b.position.y, BIRDS.pecah.r, { density: BIRDS.pecah.dens, restitution: 0.3, friction: 0.6, frictionAir: 0.004 });
        c.k = { type: 'burung', bt: 'pecah', hitT: 0, slowT: 0, mini: true };
        Composite.add(engine.world, c); Body.setVelocity(c, { x: Math.cos(a) * sp, y: Math.sin(a) * sp }); S.active.push(c);
      });
      floatText(b.position.x, b.position.y - 30, '×3!', '#3d6f9e');
    } else if (S.cur.bt === 'berat') {
      Body.setDensity(b, BIRDS.berat.dens * 4); Body.setVelocity(b, { x: v.x * 0.35, y: Math.max(16, v.y + 14) }); b.k.heavy = true; sfx('slam'); floatText(b.position.x, b.position.y - 34, 'HEMPAS!', '#7e2a21');
    }
  }
  function explode(b) {
    var x = b.position.x, y = b.position.y, R = 165;
    sfx('boom'); shake = 1; rings.push({ x: x, y: y, t: 0 }); burst(x, y, 30, 'smoke'); burst(x, y, 20, 'star');
    bodies().forEach(function (o) {
      if (o.isStatic || o === b) return;
      var dx = o.position.x - x, dy = o.position.y - y, d = Math.hypot(dx, dy);
      if (d > R) return;
      var k = 1 - d / R; Sleeping.set(o, false);
      Body.setVelocity(o, { x: o.velocity.x + dx / (d || 1) * 15 * k, y: o.velocity.y + dy / (d || 1) * 15 * k - 4 * k });
      if (o.k && (o.k.type === 'blok' || o.k.type === 'comot')) damage(o, 34 * k);
    });
    flushKills();
    removeBird(b, true);
  }
  function removeBird(b, silent) {
    if (b.k.gone) return; b.k.gone = true;
    if (!silent) burst(b.position.x, b.position.y, 12, 'puff');
    Composite.remove(engine.world, b);
  }
  function endFlight() {
    S.active.forEach(function (b) { removeBird(b); });
    S.active = []; S.state = 'tunggu'; S.waitT = 0; document.getElementById('bPow').disabled = true; setHint('');
  }

  function win() {
    S.state = 'menang'; musicStop();
    var bonus = S.queue.length * 1000; S.score += bonus;
    var stars = 1 + (S.queue.length >= 1 ? 1 : 0) + (S.wrong === 0 ? 1 : 0);
    var key = diff, arr = starsSaved[key] || []; if ((arr[S.li] || 0) < stars) { arr[S.li] = stars; starsSaved[key] = arr; try { localStorage.setItem('lastik-jawi-stars', JSON.stringify(starsSaved)); } catch (e) {} }
    sfx('win'); JAWI.tamat(stars);
    var last = S.li === LEVELS.length - 1;
    paperEl.innerHTML = '<span class="stamp">MENANG!</span><div class="stars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < stars ? '' : 'off') + '">★</span>'; }).join('') + '</div>' +
      '<h2>' + (last ? 'Raja Comot tumbang! Semua tahap selesai.' : 'Kubu ' + LEVELS[S.li].nama + ' runtuh!') + '</h2>' +
      '<div class="stats"><div><b>' + S.score + '</b><span>Skor</span></div><div><b>' + S.correct + '/' + (S.correct + S.wrong) + '</b><span>Soalan betul</span></div><div><b>+' + bonus + '</b><span>Bonus Rimau baki</span></div></div>' +
      '<p class="muted">' + (stars === 3 ? 'Tiga bintang! Semua soalan betul dan masih ada Rimau berbaki.' : S.wrong ? 'Jawab semua soalan betul untuk bintang ketiga.' : 'Simpan sekurang-kurangnya satu Rimau untuk bintang tambahan.') + '</p>' +
      '<div class="row">' + (last ? '<button class="primary" id="wMenu" data-uji="menu">Kembali ke menu</button>' : '<button class="primary" id="wNext" data-uji="seterusnya" style="background:var(--accent);color:#fff">Tahap seterusnya ▸</button>') + '<button id="wAgain">Ulang tahap</button></div><div class="confetti" id="conf"></div>';
    sheet.hidden = false; confetti();
    if (last) document.getElementById('wMenu').onclick = function () { sheet.hidden = true; toMenu(); };
    else document.getElementById('wNext').onclick = function () { sheet.hidden = true; start(S.li + 1); };
    document.getElementById('wAgain').onclick = function () { sheet.hidden = true; start(S.li); };
    renderLevels();
  }
  function lose() {
    S.state = 'kalah'; musicStop(); sfx('over'); JAWI.tamat(1);
    paperEl.innerHTML = '<span class="stamp bad">ALAMAK!</span><h2>Rimau sudah habis</h2><p>Masih ada ' + comotsLeft() + ' Si Comot dalam kubu. Petua: bidik tiang bawah supaya kubu runtuh, dan jawab soalan betul untuk guna kuasa.</p>' +
      '<div class="row"><button class="primary" id="lAgain" data-uji="ulang" style="background:var(--accent);color:#fff">Cuba lagi</button><button id="lMenu">Menu</button></div>';
    sheet.hidden = false;
    document.getElementById('lAgain').onclick = function () { sheet.hidden = true; start(S.li); };
    document.getElementById('lMenu').onclick = function () { sheet.hidden = true; toMenu(); };
  }

  /* ---------- kemas kini ---------- */
  var acc = 0, STEP = 1000 / 60;
  function update(dt) {
    time += dt; seed = Math.floor(time * 7);
    if (shake > 0) shake = Math.max(0, shake - dt * 2.4);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) document.getElementById('toast').hidden = true; }
    parts = parts.filter(function (q) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; q.vx *= 0.97; if (q.vr) q.rot += q.vr * dt; return q.life > 0; });
    floats = floats.filter(function (f) { f.life -= dt; f.y -= 34 * dt; return f.life > 0; });
    rings = rings.filter(function (r) { r.t += dt; return r.t < 0.5; });
    if (!S || !engine || S.state === 'jeda') return;
    acc += dt * 1000; var n = 0;
    while (acc >= STEP && n++ < 4) { Engine.update(engine, STEP); S.simT += STEP / 1000; acc -= STEP; flushKills(); }
    if (acc > STEP * 4) acc = 0;
    bodies().forEach(function (b) {
      if (!b.k) return;
      if (b.k.type === 'comot') { if (b.k.hurtT > 0) b.k.hurtT -= dt; if (b.position.y > H + 60 || b.position.x > W + 120 || b.position.x < -120) kill(b); }
      if (b.k.type === 'blok' && (b.position.y > H + 80 || b.position.x > W + 200)) { b.k.dead = true; Composite.remove(engine.world, b); }
    });
    if (S.state === 'terbang') {
      S.flightT += dt;
      var allDone = true;
      S.active.forEach(function (b) {
        if (b.k.gone) return;
        var p = b.position;
        if (S.trail.length === 0 || Math.hypot(p.x - S.trail[S.trail.length - 1].x, p.y - S.trail[S.trail.length - 1].y) > 16) { if (!b.k.hitT && S.trail.length < 90) S.trail.push({ x: p.x, y: p.y, big: S.trail.length % 4 === 0 }); }
        if (b.k.dash && Math.random() < 0.8) parts.push({ x: p.x, y: p.y, vx: -b.velocity.x * 6, vy: -b.velocity.y * 6, life: 0.25, max: 0.25, type: 'streak', col: '#f2c14e' });
        if (b.k.type === 'burung' && S.cur && S.cur.bt === 'bom' && S.cur.power && !S.cur.used && b.k.hitT && S.simT - b.k.hitT > 1.4) { S.cur.used = true; explode(b); return; }
        if (b.speed < 0.35) b.k.slowT += dt; else b.k.slowT = 0;
        if (p.x > W + 80 || p.x < -80 || p.y > H + 80 || b.k.slowT > 0.9 || b.isSleeping) removeBird(b);
        else allDone = false;
      });
      if (allDone || S.flightT > 9) endFlight();
    } else if (S.state === 'tunggu') {
      S.waitT += dt;
      var moving = bodies().some(function (b) { return !b.isStatic && !b.isSleeping && b.speed > 0.4; });
      if ((S.waitT > 1 && !moving) || S.waitT > 3.5) { S.state = 'soalan-tunggu'; startTurn(); }
    }
  }

  /* ---------- lukisan ---------- */
  function draw() {
    ctx = mainCtx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!S || !engine) return;
    var sx = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0;
    ctx.save(); ctx.translate(sx, sy);
    ctx.drawImage(BG[Math.floor(time * 4) % 3], 0, 0, W, H);
    /* jejak lama & baru */
    S.oldTrails.forEach(function (tr) { drawTrail(tr, 0.35); });
    drawTrail(S.trail, 0.8);
    drawSling(true);
    var all = bodies(), bird = S.active[0];
    var look = bird && !bird.k.gone ? bird.position : (S.state === 'sedia' ? { x: SL.x, y: SL.y } : null);
    all.forEach(function (b) {
      if (!b.k) return;
      if (b.k.type === 'meja') drawTable(b);
      else if (b.k.type === 'blok') drawBlock(b);
    });
    all.forEach(function (b) {
      if (!b.k || b.k.type !== 'comot') return;
      var lx = 0, ly = 0; if (look) { var d = Math.hypot(look.x - b.position.x, look.y - b.position.y) || 1; lx = (look.x - b.position.x) / d; ly = (look.y - b.position.y) / d; }
      drawComot(b.position.x, b.position.y, b.k.r, { t: time, i: b.k.i, rot: b.angle * 0.5, hurt: b.k.hurtT > 0, king: b.k.king, lx: lx, ly: ly });
      if (b.k.hp < b.k.max * 0.6) { ctx.save(); ctx.globalAlpha = 0.6; star4(b.position.x + b.k.r * 0.6, b.position.y - b.k.r, 3, time * 4, GOLD, 1.2); ctx.restore(); }
    });
    /* Rimau menunggu di tanah */
    S.queue.forEach(function (t, i) { var B = BIRDS[t]; drawClawd(112 - i * 30, GY + 1 + Math.abs(Math.sin(time * 4 + i)) * -3, { bt: t, s: B.r / 22, t: time, blink: Math.sin(time * 1.7 + i) > 0.98, shadow: true }); });
    /* Rimau dalam lastik / terbang */
    if (S.state === 'sedia' && S.cur) {
      var o = S.aim || { x: 0, y: 0 }, B = BIRDS[S.cur.bt];
      if (S.aim && Math.hypot(o.x, o.y) > 12) drawPreview(o);
      drawClawd(SL.x + o.x, SL.y + o.y + 19 * B.r / 20, { bt: S.cur.bt, s: B.r / 20, t: time, angry: !!S.aim, face: 1, blink: !S.aim && Math.sin(time * 1.7) > 0.98 });
      if (S.cur.power && S.cur.bt !== 'biasa') { ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(time * 6) * 0.3; star4(SL.x + o.x + B.r + 4, SL.y + o.y - B.r, 4, time * 3, GOLD, 1.5); ctx.restore(); }
    }
    drawSling(false, S.state === 'sedia' && S.cur ? S.aim || { x: 0, y: 0 } : null);
    S.active.forEach(function (b) {
      if (b.k.gone) return; var B = BIRDS[b.k.bt], sc = B.r / 20 * (b.k.heavy ? 1.15 : 1);
      if (S.cur && S.cur.power && !S.cur.used && S.cur.bt !== 'biasa') { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, B.r + 7 + Math.sin(time * 12) * 2, 0, 6.3); ctx.fill(); ctx.restore(); }
      drawClawd(b.position.x, b.position.y + 19 * sc, { bt: b.k.bt, s: sc, t: time, fly: true, angry: !b.k.dizzy, mood: b.k.dizzy ? 'dizzy' : '', rot: b.angle * 0.6, face: 1 });
    });
    rings.forEach(function (r) { var k = r.t / 0.5; ctx.save(); ctx.globalAlpha = 1 - k; inkCircle(r.x, r.y, 20 + k * 150, 3, 4, 4 * (1 - k) + 1, INK, null); inkCircle(r.x, r.y, 10 + k * 110, 5, 3, 0, null, 'rgba(242,176,74,' + (0.5 * (1 - k)) + ')'); ctx.restore(); });
    ctx.restore();
    drawFx();
  }
  function drawTrail(tr, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = PAPER2; ctx.strokeStyle = INK; ctx.lineWidth = 1; tr.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, p.big ? 4.5 : 2.6, 0, 6.3); ctx.fill(); ctx.stroke(); }); ctx.restore(); }
  function drawPreview(o) {
    var vx = -o.x * KV, vy = -o.y * KV, x = SL.x + o.x, y = SL.y + o.y, g = engine.gravity.y * engine.gravity.scale * STEP * STEP, n = diff === 'mudah' ? 34 : 16;
    ctx.save(); ctx.fillStyle = INK;
    for (var i = 1; i <= n * 3; i++) { vy += g; vx *= 0.996; vy *= 0.996; x += vx; y += vy; if (y > GY) break; if (i % 3 === 0) { ctx.globalAlpha = 0.7 * (1 - i / (n * 3)); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.3); ctx.fill(); } }
    ctx.restore();
  }
  function drawSling(back, aim) {
    var lx = SL.x - 16, rx = SL.x + 16, top = SL.y - 4;
    if (back) {
      /* dua batang pensel bentuk Y */
      ctx.save();
      [[SL.x, GY, SL.x, SL.y + 40], [SL.x, SL.y + 42, lx, top], [SL.x, SL.y + 42, rx, top]].forEach(function (s, i) {
        ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
        ctx.lineWidth = 10; ctx.strokeStyle = i ? '#f2c14e' : '#e3a857'; ctx.stroke();
      });
      ctx.fillStyle = '#f19bb4'; ctx.beginPath(); ctx.arc(lx, top, 6, 0, 6.3); ctx.arc(rx, top, 6, 0, 6.3); ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(lx, top, 6, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.arc(rx, top, 6, 0, 6.3); ctx.stroke();
      ctx.restore();
      if (S.state === 'sedia' && S.cur) { var o = S.aim || { x: 0, y: 0 }; ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = '#6b3d26'; ctx.beginPath(); ctx.moveTo(rx, top); ctx.lineTo(SL.x + o.x + 6, SL.y + o.y); ctx.stroke(); ctx.restore(); }
    } else if (aim) {
      ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = '#6b3d26'; ctx.beginPath(); ctx.moveTo(lx, top); ctx.lineTo(SL.x + aim.x - 6, SL.y + aim.y); ctx.stroke();
      ctx.fillStyle = '#6b3d26'; ctx.fillRect(SL.x + aim.x - 9, SL.y + aim.y - 4, 18, 9); ctx.restore();
    }
  }
  function drawBlock(b) {
    var k = b.k, m = MAT[k.m], w = k.w, h = k.h;
    ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
    wobRect(-w / 2, -h / 2, w, h, k.i * 5 + 3, 0.5); ctx.fillStyle = m.fill; ctx.fill();
    ctx.save(); ctx.clip();
    if (k.m === 'kertas') { ctx.strokeStyle = m.dark; ctx.globalAlpha = 0.45; ctx.lineWidth = 0.8; ctx.beginPath(); for (var x = -w / 2 + 4; x < w / 2; x += 5) { ctx.moveTo(x, -h / 2); ctx.lineTo(x, h / 2); } ctx.stroke(); }
    else if (k.m === 'kayu') { ctx.fillStyle = '#f2c14e'; if (w > h) ctx.fillRect(-w / 2, -h / 2, w, h * 0.35); else ctx.fillRect(-w / 2, -h / 2, w * 0.35, h); scratch(-w / 2, -h / 2, w, h, Math.round(w * h / 40), m.dark, 0.5, w > h ? 0 : 1.57, k.i); }
    else if (k.m === 'kaca') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, h / 2 - 6); ctx.lineTo(w / 2 - 6, -h / 2 + 4); ctx.stroke(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(-w / 2 + 12, h / 2 - 3); ctx.lineTo(w / 2 - 2, -h / 2 + 12); ctx.stroke(); }
    else { scratch(-w / 2, -h / 2, w, h, Math.round(w * h / 22), m.dark, 0.55, -0.8, k.i + 2); scratch(-w / 2, -h / 2, w, h, Math.round(w * h / 60), m.dark, 0.4, 0.8, k.i + 5); }
    var dmg = 1 - k.hp / k.max;
    if (dmg > 0.3) { ctx.globalAlpha = 1; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-w * 0.3, -h * 0.4); ctx.lineTo(-w * 0.05, -h * 0.05); ctx.lineTo(-w * 0.2, h * 0.2); if (dmg > 0.6) { ctx.moveTo(w * 0.35, h * 0.4); ctx.lineTo(w * 0.05, 0); ctx.lineTo(w * 0.25, -h * 0.3); } ctx.stroke(); }
    ctx.restore();
    wobRect(-w / 2, -h / 2, w, h, k.i * 5 + 3, 0.5); stroke(1.5, INK);
    ctx.restore();
  }
  function drawTable(b) {
    var w = b.k.w, h = b.k.h, x = b.position.x - w / 2, y = b.position.y - h / 2;
    wobRect(x, y, w, h, 61, 0.6); ctx.fillStyle = '#a9978a'; ctx.fill();
    ctx.save(); ctx.clip(); scratch(x, y, w, h, Math.round(w * h / 30), '#5e4f45', 0.5, -0.8, 13); ctx.restore();
    wobRect(x, y, w, h, 61, 0.6); stroke(1.8, INK);
  }
  function drawFx() {
    parts.forEach(function (q) {
      var a = Math.max(0, q.life / (q.max || 1));
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5);
      if (q.type === 'star') star4(q.x, q.y, q.r + 1, q.rot + time * 4, GOLD, 1.4);
      else if (q.type === 'ink') { ctx.fillStyle = '#2c3e6b'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 1.2, 0, 6.3); ctx.fill(); }
      else if (q.type === 'chip') { ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-q.r / 2, -q.r / 3, q.r, q.r * 0.66); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.strokeRect(-q.r / 2, -q.r / 3, q.r, q.r * 0.66); }
      else if (q.type === 'smoke' || q.type === 'puff') { ctx.globalAlpha = a * 0.7; inkCircle(q.x, q.y, q.r * (q.type === 'smoke' ? 3 : 1.8) * (1.6 - a), q.rot, 1, 1, INK, q.type === 'smoke' ? '#d8d0c3' : PAPER2); }
      else if (q.type === 'streak') { ctx.strokeStyle = q.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.04, q.y - q.vy * 0.04); ctx.stroke(); }
      else if (q.type === 'confetti') { ctx.translate(q.x, q.y); ctx.rotate(q.rot + time * 6); ctx.fillStyle = q.col; ctx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); }
      ctx.restore();
    });
    floats.forEach(function (f) {
      ctx.save(); ctx.globalAlpha = Math.min(1, f.life * 2); ctx.font = '700 ' + (f.big ? 34 : 24) + 'px Caveat, cursive'; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = PAPER2; ctx.strokeText(f.s, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.s, f.x, f.y); ctx.restore();
    });
  }
  function burst(x, y, n, type) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, s = type === 'smoke' ? 40 + Math.random() * 120 : (type === 'puff' ? 30 + Math.random() * 50 : 80 + Math.random() * 180);
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: type === 'ink' ? 400 : 0, life: 0.5 + Math.random() * 0.6, max: 1.1, type: type, r: 3 + Math.random() * 5, rot: Math.random() * 6, col: ['#d9534a', '#3f7fc4', GOLD, '#6fa83c', '#f19bb4'][i % 5] });
    }
  }
  function floatText(x, y, s, col, big) { floats.push({ x: x, y: y, s: s, col: col || INK, life: 1.3, big: big }); }
  function addScore(n, x, y, col) { if (!S) return; S.score += n; if (x != null) floatText(x, y, '+' + n, col); hud(); }
  function toast(html) { var t = document.getElementById('toast'); t.innerHTML = html; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; toastT = 2.4; }
  function setHint(s) { document.getElementById('hint').textContent = s; }
  function confetti() {
    var c = document.getElementById('conf'); if (!c) return;
    for (var i = 0; i < 26; i++) { var e = document.createElement('i'), a = Math.random() * 6.28, d = 120 + Math.random() * 160; e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d * 0.8 - 40 + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); e.style.background = ['#d9534a', '#3f7fc4', '#e2a93b', '#6fa83c', '#f19bb4'][i % 5]; c.appendChild(e); }
  }
  function hud() {
    if (!S) return;
    var L = LEVELS[S.li];
    document.getElementById('hLv').textContent = 'Tahap ' + (S.li + 1) + ' · ' + L.nama;
    document.getElementById('hCom').textContent = engine ? comotsLeft() : 0;
    document.getElementById('hBird').textContent = S.queue.length + (S.state === 'sedia' ? 1 : 0);
    document.getElementById('hScore').textContent = S.score;
  }

  /* ---------- ikon Rimau (menu & pemilih) ---------- */
  function drawIcons(root) {
    root.querySelectorAll('canvas[data-ic]').forEach(function (c) {
      var t = c.getAttribute('data-ic'), g = c.getContext('2d'), keep = ctx; ctx = g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      var B = BIRDS[t], s = c.width / 50 * (B.r / 20) * 0.95;
      drawClawd(c.width / 2, c.height * 0.5 + 19 * s * 0.55 + 6 * c.width / 100, { bt: t, s: s, t: 1, angry: true, face: 0.5 });
      ctx = keep;
    });
  }

  /* ---------- kawalan lastik ---------- */
  function toWorld(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  var down = null;
  cv.addEventListener('pointerdown', function (e) {
    audioInit(); if (!S) return;
    if (S.state === 'terbang') { usePower(); return; }
    if (S.state !== 'sedia') return;
    down = toWorld(e); S.aim = { x: 0, y: 0 }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; sfx('stretch');
  });
  cv.addEventListener('pointermove', function (e) {
    if (!down || !S || S.state !== 'sedia') return;
    var p = toWorld(e), dx = p.x - down.x, dy = p.y - down.y, d = Math.hypot(dx, dy);
    if (d > MAXD) { dx *= MAXD / d; dy *= MAXD / d; }
    S.aim = { x: dx, y: dy };
  });
  function release() {
    cv.style.cursor = 'grab';
    if (!down || !S) { down = null; return; }
    down = null;
    if (S.state !== 'sedia' || !S.aim) return;
    if (Math.hypot(S.aim.x, S.aim.y) < 18 || S.aim.x > 10) { S.aim = null; setHint('Tarik lebih jauh ke belakang (ke kiri), kemudian lepas.'); return; }
    launch(S.aim.x, S.aim.y);
  }
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
  window.addEventListener('keydown', function (e) { if (e.key === ' ' && S && S.state === 'terbang') { e.preventDefault(); usePower(); } if ((e.key === 'p' || e.key === 'Escape') && S) pause(S.state !== 'jeda'); });
  document.getElementById('bPow').onclick = usePower;
  document.getElementById('bRetry').onclick = function () { if (S) { sheet.hidden = true; start(S.li); } };
  var pausedFrom = null;
  function pause(on) {
    if (!S) return;
    if (on && (S.state === 'sedia' || S.state === 'terbang' || S.state === 'tunggu')) {
      pausedFrom = S.state; S.state = 'jeda'; musicStop();
      paperEl.innerHTML = '<h2>Jeda</h2><p>Si Comot pun tunggu sekejap.</p><div class="row"><button id="pRes" data-uji="sambung" style="background:var(--accent);color:#fff">Sambung ▸</button><button id="pMenu">Menu</button></div>';
      sheet.hidden = false;
      document.getElementById('pRes').onclick = function () { pause(false); };
      document.getElementById('pMenu').onclick = function () { sheet.hidden = true; toMenu(); };
    } else if (!on && S.state === 'jeda') { sheet.hidden = true; S.state = pausedFrom; musicStart(); }
  }
  document.getElementById('bPause').onclick = function () { pause(true); };
  var bMute = document.getElementById('bMute');
  function muteLabel() { bMute.textContent = muted ? 'Bunyi: mati' : 'Bunyi: hidup'; }
  muteLabel();
  bMute.onclick = function () { muted = !muted; try { localStorage.setItem('lastik-jawi-mute', muted ? '1' : '0'); } catch (e) {} muteLabel(); if (muted) musicStop(); else { audioInit(); if (S) musicStart(); } };
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });

  /* ---------- menu ---------- */
  function start(li) {
    audioInit(); document.getElementById('menu').hidden = true; document.getElementById('game').hidden = false;
    if (S) S.keepScore = li === S.li + 1;
    JAWI.mula(); loadLevel(li); musicStart(); window.scrollTo({ top: 0 });
  }
  function toMenu() { musicStop(); S = null; engine = null; document.getElementById('game').hidden = true; document.getElementById('menu').hidden = false; renderLevels(); }
  function renderLevels() {
    var arr = starsSaved[diff] || [];
    document.getElementById('lvlGrid').innerHTML = LEVELS.map(function (L, i) {
      var st = arr[i] || 0;
      return '<button class="lvl" data-li="' + i + '" data-uji="tahap-' + (i + 1) + '"><span class="n">Tahap ' + (i + 1) + '</span><span class="op">' + JAWI.html(L.op) + '</span><b>' + L.nama + '</b><span class="st">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < st ? '' : 'off') + '">★</span>'; }).join('') + '</span></button>';
    }).join('');
    document.querySelectorAll('.lvl').forEach(function (b) { b.onclick = function () { start(+b.getAttribute('data-li')); }; });
  }
  ['dMudah', 'dSukar'].forEach(function (id) {
    document.getElementById(id).onclick = function () { diff = id === 'dMudah' ? 'mudah' : 'sukar'; document.getElementById('dMudah').setAttribute('aria-pressed', diff === 'mudah'); document.getElementById('dSukar').setAttribute('aria-pressed', diff === 'sukar'); renderLevels(); };
  });
  document.getElementById('birdGuide').innerHTML = BORDER.map(function (t) { return '<div><canvas width="92" height="92" data-ic="' + t + '"></canvas><span><b>' + BIRDS[t].nama.replace('Rimau ', '') + '</b>' + BIRDS[t].ikon + '</span></div>'; }).join('');
  drawIcons(document.getElementById('birdGuide'));
  try { document.fonts.ready.then(function () { drawIcons(document.getElementById('birdGuide')); }); } catch (e) {}
  renderLevels();

  var hero = document.getElementById('heroCv'), heroCtx = hero.getContext('2d'); hero.width = 360 * DPR; hero.height = 202 * DPR;
  function drawHero() {
    ctx = heroCtx; ctx.setTransform(DPR * 0.36, 0, 0, DPR * 0.36, 0, 0);
    ctx.drawImage(BG[Math.floor(time * 4) % 3], 0, 0, W, H);
    var cyc = (time % 3.2) / 3.2, tx = 160 + cyc * 560, ty = 390 - Math.sin(cyc * Math.PI) * 230 + cyc * 60;
    /* kubu kecil */
    var keep = seed;
    [[700, GY - 45, 18, 90, 'kertas'], [780, GY - 45, 18, 90, 'kertas'], [740, GY - 99, 110, 18, 'kayu']].forEach(function (d, i) { drawBlock({ position: { x: d[0], y: d[1] }, angle: 0, k: { m: d[4], w: d[2], h: d[3], hp: 1, max: 1, i: i } }); });
    drawComot(740, GY - 22, 19, { t: time, lx: -1, ly: -0.3 }); drawComot(740, GY - 130, 19, { t: time, i: 2, lx: -1, ly: 0.3, hurt: cyc > 0.9 });
    drawSlingHero();
    drawClawd(tx, ty + 19, { bt: ['biasa', 'laju', 'bom', 'pecah', 'berat'][Math.floor(time / 3.2) % 5], s: 1.2, t: time, fly: true, angry: true, rot: cyc * 6, face: 1 });
    ctx.font = '700 46px Caveat, cursive'; ctx.fillStyle = '#b4553a'; ctx.textAlign = 'left'; ctx.fillText('lontar, Rimau!', 300, 120);
    seed = keep;
  }
  function drawSlingHero() {
    ctx.save(); [[SL.x, GY, SL.x, SL.y + 40], [SL.x, SL.y + 42, SL.x - 16, SL.y - 4], [SL.x, SL.y + 42, SL.x + 16, SL.y - 4]].forEach(function (s, i) { ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = i ? '#f2c14e' : '#e3a857'; ctx.stroke(); }); ctx.restore();
  }

  /* ---------- gelung ---------- */
  var last = performance.now();
  function tick(dt) { update(dt); if (!document.getElementById('menu').hidden) drawHero(); else draw(); }
  function loop(now) { var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; tick(dt); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  /* ---------- kait ujian ---------- */
  window.__game = {
    get keadaan() { return S ? S.state : 'menu'; }, get comot() { return engine ? comotsLeft() : 0; }, get burung() { return S ? S.queue.length : 0; }, get skor() { return S ? S.score : 0; },
    langkah: function (s) { for (var i = 0; i < s * 60; i++) tick(1 / 60); return S ? S.state : 'menu'; },
    pilih: function (t) { var b = document.querySelector('[data-uji=pilih-' + t + ']'); if (b) b.click(); return !!b; },
    jawabUji: function (betul) { if (!curQ || curQ.done) return false; var b = [].filter.call(document.querySelectorAll('#opts button'), function (x) { return (x.getAttribute('data-v') === curQ.ans) === !!betul; })[0]; if (b) answer(b); return !!b; },
    lontar: function (deg, kuasa) { if (!S || S.state !== 'sedia') return false; var a = deg * Math.PI / 180, d = MAXD * (kuasa || 1); launch(-Math.cos(a) * d, Math.sin(a) * d); return true; },
    bidik: function (deg, kuasa) { var a = deg * Math.PI / 180, d = MAXD * (kuasa || 1); S.aim = { x: -Math.cos(a) * d, y: Math.sin(a) * d }; },
    kuasa: usePower
  };
})();
