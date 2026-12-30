(function () {
  'use strict';
  var INK = '#2e2620', PAPER2 = '#faf8f2', GOLD = '#e2a93b', CL = '#d8714f', CL_H = '#a94c33';
  var W = 320, H = 480, GR = 700, DT = 1 / 120;
  var TX = {
    ms: {
      tag: 'Potong tali · baca Jawi', sub: 'Potong talinya, hantar gula-gula ke mulut Rimau! Setiap bintang ada perkataan Jawi.', pilihKotak: 'Pilih kotak', tingkat: 'Soalan', mudah: 'Mudah', sedang: 'Sederhana', bahasa: 'Bahasa',
      kotak: ['Kotak Kadbod', 'Kotak Kain'], butuh: 'Perlu ★ ', cara: [['Leret untuk memotong', 'Leret jari melintasi tali. Gula-gula jatuh, berayun, terbang.'], ['Hantar kepada Rimau', 'Rimau lapar! Gula-gula mesti masuk ke mulutnya.'], ['Soalan Bintang ★', 'Gula-gula sentuh bintang = soalan muncul. Betul = bintang milik kamu.'], ['Gelembung & bantal', 'Ketik gelembung untuk pecahkan, ketik bantal untuk meniup gula-gula.']],
      mula: 'Main ▶', jeda: 'Rehat', lanjut: 'Sambung ▶', ulang: 'Ulang ↻', keMenu: 'Menu', bunyiOn: 'Bunyi: hidup', bunyiOff: 'Bunyi: mati',
      soalBintang: 'Soalan bintang', benar: 'Betul! Bintang untuk kamu ★', salah: 'Bintangnya retak… Jawapan: ', soalBenar: 'Soalan betul', totalBintang: 'Jumlah bintang',
      nyam: 'Nyam!', menangTag: 'Rimau kenyang', menang: ['Boleh tahan!', 'Bagus!', 'Hebat!', 'Sempurna!'], next: 'Seterusnya ▶', tamat: 'Semua kotak selesai! Kamu pakar memotong tali', lagiBintang: 'Cuba lagi untuk 3 bintang!', penuh: 'Tiga bintang! Rimau bangga.',
      jatuh: 'Gula-gulanya jatuh…', pecah: 'Gula-gulanya pecah!', hilang: 'Gula-gulanya terbang jauh…', terkunci: 'Kumpul bintang untuk membuka kotak ini',
      hint: { 0: 'Leret untuk memotong tali!', 1: 'Potong tali yang betul dahulu', 3: 'Gula-gula dalam gelembung terapung naik', 5: 'Masuk bulatan = tali melekat sendiri', 6: 'Ketik bantal untuk meniup!', 7: 'Ketik gelembung untuk memecahkannya' }
    }
  };
  var G = { state: 'menu', lang: 'ms', lvl: JAWI.nilai('mudah', 'sederhana', 'sukar'), level: 0, box: 0, t: 0, muted: false };
  function tx() { return TX[G.lang]; }

  /* ---------- level: papan 320×480 ----------
     candy [x,y], ropes [[ax,ay,(L)]], bubbles [[x,y]], cush [[x,y,arahDerajat]], spikes [[x1,y1,x2,y2]], hooks [[x,y,R]], stars [[x,y]×3], clawd [x,y] (atas kotak) */
  var LEVELS = [
    { candy: [160, 150], ropes: [[160, 60]], stars: [[160, 235], [160, 295], [160, 352]], clawd: [160, 446] },
    { candy: [160, 140], ropes: [[90, 60], [250, 70]], stars: [[58, 162], [90, 270], [90, 340]], clawd: [90, 446] },
    { candy: [160, 170], ropes: [[50, 70], [270, 70], [160, 60]], stars: [[214, 212], [262, 290], [262, 352]], clawd: [262, 446] },
    { candy: [160, 400], ropes: [[90, 330], [230, 330]], bubbles: [[230, 428]], stars: [[180, 418], [230, 300], [230, 196]], clawd: [230, 112] },
    { candy: [160, 150], ropes: [[70, 60], [250, 60]], spikes: [[96, 300, 206, 300], [20, 330, 120, 330]], stars: [[214, 182], [252, 282], [256, 356]], clawd: [258, 446] },
    { candy: [60, 140], ropes: [[150, 60]], hooks: [[220, 240, 90]], stars: [[150, 180], [222, 326], [226, 392]], clawd: [228, 446] },
    { box: 1, candy: [80, 150], ropes: [[80, 60]], cush: [[28, 340, 0]], stars: [[80, 250], [150, 372], [215, 410]], clawd: [252, 446] },
    { box: 1, candy: [160, 420], inBubble: true, cush: [[34, 260, 0], [286, 200, 180]], spikes: [[20, 16, 300, 16]], stars: [[160, 330], [212, 236], [236, 172]], clawd: [236, 112] },
    { box: 1, candy: [60, 100], ropes: [[60, 40]], hooks: [[112, 250, 70]], cush: [[292, 330, 180]], stars: [[112, 330], [170, 300], [214, 396]], clawd: [214, 446] },
    { box: 1, candy: [70, 120], ropes: [[70, 40], [150, 40]], bubbles: [[90, 330]], cush: [[28, 175, 0]], spikes: [[150, 250, 300, 250]], stars: [[90, 250], [90, 190], [150, 130]], clawd: [240, 104] },
    { box: 1, candy: [40, 120], ropes: [[120, 40]], hooks: [[170, 210, 70], [245, 315, 75]], spikes: [[20, 420, 170, 420]], stars: [[120, 155], [172, 276], [246, 390]], clawd: [262, 446] },
    { box: 1, candy: [160, 110], ropes: [[100, 40], [220, 40]], bubbles: [[160, 350]], cush: [[30, 160, 0]], spikes: [[60, 400, 260, 400], [290, 60, 290, 200]], stars: [[160, 210], [160, 290], [230, 170]], clawd: [228, 104] }
  ];

  /* ---------- fizik (dipakai game & pemecah) ---------- */
  function hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function mkState(li) {
    var L = LEVELS[li], S = { li: li, t: 0, done: null, ropes: [], loose: [], nh: 0 };
    S.c = { x: L.candy[0], y: L.candy[1], px: L.candy[0], py: L.candy[1], r: 13, bub: !!L.inBubble, rot: 0 };
    (L.ropes || []).forEach(function (r, i) { addRope(S, 'r' + i, r[0], r[1], r[2]); });
    S.bubbles = (L.bubbles || []).map(function (b) { return { x: b[0], y: b[1], r: 22, gone: false }; });
    S.cush = (L.cush || []).map(function (c) { return { x: c[0], y: c[1], a: c[2] * Math.PI / 180, puff: 0 }; });
    S.spikes = (L.spikes || []).map(function (s) { return { x1: s[0], y1: s[1], x2: s[2], y2: s[3] }; });
    S.hooks = (L.hooks || []).map(function (h) { return { x: h[0], y: h[1], R: h[2], used: false }; });
    S.stars = L.stars.map(function (s, i) { return { x: s[0], y: s[1], got: false, res: null, i: i }; });
    S.clawd = { x: L.clawd[0], y: L.clawd[1] };
    return S;
  }
  function addRope(S, id, ax, ay, len) { var c = S.c, d = hyp(c.x - ax, c.y - ay); S.ropes.push({ id: id, ax: ax, ay: ay, L: len || d, pts: null }); }
  function mouth(S) { return { x: S.clawd.x, y: S.clawd.y - 30 }; }
  function segDist(px, py, x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy, u = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0; u = Math.max(0, Math.min(1, u)); return hyp(px - (x1 + dx * u), py - (y1 + dy * u)); }
  function step(S, E) {
    var c = S.c, i, k; if (S.done) return;
    var damp = c.bub ? 0.984 : 0.9994, vx = (c.x - c.px) * damp, vy = (c.y - c.py) * damp, g = c.bub ? -GR * 0.22 : GR;
    c.px = c.x; c.py = c.y; c.x += vx; c.y += vy + g * DT * DT; c.rot += vx * 0.08;
    for (k = 0; k < 4; k++) for (i = 0; i < S.ropes.length; i++) { var r = S.ropes[i], dx = c.x - r.ax, dy = c.y - r.ay, d = hyp(dx, dy); if (d > r.L) { c.x = r.ax + dx / d * r.L; c.y = r.ay + dy / d * r.L; } }
    S.t += DT;
    for (i = 0; i < S.hooks.length; i++) { var h = S.hooks[i]; if (!h.used && hyp(c.x - h.x, c.y - h.y) < h.R) { h.used = true; addRope(S, 'h' + (S.nh++), h.x, h.y); E('kait', h); } }
    if (!c.bub) for (i = 0; i < S.bubbles.length; i++) { var b = S.bubbles[i]; if (!b.gone && hyp(c.x - b.x, c.y - b.y) < b.r + 6) { b.gone = true; c.bub = true; c.px = c.x - (c.x - c.px) * 0.3; c.py = c.y - (c.y - c.py) * 0.3; E('gelembung', b); } }
    for (i = 0; i < S.stars.length; i++) { var s = S.stars[i]; if (!s.got && hyp(c.x - s.x, c.y - s.y) < 25) { s.got = true; E('bintang', s); } }
    for (i = 0; i < S.spikes.length; i++) { var p = S.spikes[i]; if (segDist(c.x, c.y, p.x1, p.y1, p.x2, p.y2) < c.r + 4) { S.done = 'pecah'; E('pecah'); return; } }
    var m = mouth(S); if (hyp(c.x - m.x, c.y - m.y) < 26) { S.done = 'makan'; E('makan'); return; }
    if (c.y > H + 40) { S.done = 'jatuh'; E('jatuh'); } else if ((c.x < -40 || c.x > W + 40 || c.y < -40) && !S.ropes.length) { S.done = 'hilang'; E('hilang'); }
  }
  function cutRope(S, id) { for (var i = 0; i < S.ropes.length; i++) if (S.ropes[i].id === id) { return S.ropes.splice(i, 1)[0]; } return null; }
  function popBubble(S) { if (!S.c.bub) return false; S.c.bub = false; return true; }
  function puff(S, k) {
    var cu = S.cush[k], c = S.c; if (!cu) return false; cu.puff = 1;
    var dx = Math.cos(cu.a), dy = Math.sin(cu.a), rx = c.x - cu.x, ry = c.y - cu.y, along = rx * dx + ry * dy, perp = Math.abs(-rx * dy + ry * dx);
    if (along > 0 && along < 240 && perp < 50 + along * 0.35) { var imp = (c.bub ? 260 : 520) * (1 - along / 300); c.px -= dx * imp * DT; c.py -= dy * imp * DT; return true; }
    return false;
  }
  // simulasi tanpa layar untuk pemecah otomatis: actions [{t, a:'potong'|'pecah'|'tiup', id|k}]
  function simulate(li, actions, maxT) {
    var S = mkState(li), acts = actions.slice().sort(function (a, b) { return a.t - b.t; }), ai = 0, stars = 0, noop = function (n) { if (n === 'bintang') stars++; };
    while (!S.done && S.t < (maxT || 10)) {
      while (ai < acts.length && acts[ai].t <= S.t) { var a = acts[ai++]; if (a.a === 'potong') cutRope(S, a.id); else if (a.a === 'pecah') popBubble(S); else puff(S, a.k); }
      step(S, noop);
    }
    return { hasil: S.done || 'waktu', bintang: stars, t: Math.round(S.t * 100) / 100 };
  }
  function solve(li, n) {
    var L = LEVELS[li], best = null, ids = (L.ropes || []).map(function (r, i) { return 'r' + i; }).concat((L.hooks || []).map(function (h, i) { return 'h' + i; }));
    for (var tr = 0; tr < (n || 20000); tr++) {
      var acts = [];
      ids.forEach(function (id) { if (Math.random() < 0.85) acts.push({ t: Math.round(Math.random() * 120) / 20, a: 'potong', id: id }); });
      if ((L.bubbles && L.bubbles.length) || L.inBubble) if (Math.random() < 0.6) acts.push({ t: Math.round(Math.random() * 140) / 20, a: 'pecah' });
      (L.cush || []).forEach(function (c, k) { var m = ri(4); for (var j = 0; j < m; j++) acts.push({ t: Math.round(Math.random() * 140) / 20, a: 'tiup', k: k }); });
      var r = simulate(li, acts);
      if (r.hasil === 'makan' && (!best || r.bintang > best.bintang || (r.bintang === best.bintang && acts.length < best.acts.length))) { best = { bintang: r.bintang, acts: acts.sort(function (a, b) { return a.t - b.t; }), t: r.t }; if (best.bintang === 3 && acts.length <= ids.length) break; }
    }
    return best;
  }

  /* ---------- bunyi ---------- */
  var ac = null, master = null, noiseBuf = null;
  function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.85; master.connect(ac.destination); } catch (e) { ac = null; } }
  function toneAt(f, f2, t0, d, type, v) { if (!ac) return; var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + 0.05); }
  function tone(f, f2, d, type, v, delay) { if (!ac || G.muted) return; toneAt(f, f2, ac.currentTime + (delay || 0), d, type, v); }
  function noise(d, v, freq, delay, hp) { if (!ac || G.muted) return; if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var ch = noiseBuf.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } var t0 = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = freq || 2000; g.gain.setValueAtTime(v || 0.1, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + d + 0.05); }
  var sfxT = {}, SFX = {
    usap: function () { noise(0.12, 0.05, 3000, 0, true); }, potong: function () { noise(0.08, 0.18, 4000, 0, true); tone(900, 300, 0.12, 'triangle', 0.05); },
    bintang: function () { [1319, 1760, 2093].forEach(function (f, i) { tone(f, 0, 0.18, 'sine', 0.05, i * 0.05); }); }, benar: function () { [659, 880, 1175, 1568].forEach(function (f, i) { tone(f, 0, 0.18, 'triangle', 0.07, i * 0.07); }); },
    salah: function () { tone(330, 150, 0.35, 'sawtooth', 0.04); noise(0.15, 0.08, 1500, 0.05); }, gelembung: function () { tone(300, 700, 0.18, 'sine', 0.08); }, pecahG: function () { noise(0.06, 0.2, 2500, 0, true); tone(1200, 400, 0.06, 'sine', 0.05); },
    tiup: function () { noise(0.3, 0.2, 900); tone(140, 90, 0.2, 'sine', 0.06); }, kait: function () { tone(1500, 1100, 0.06, 'square', 0.03); tone(600, 0, 0.08, 'triangle', 0.04, 0.03); },
    nyam: function () { for (var i = 0; i < 3; i++) { noise(0.07, 0.16, 800, i * 0.16); tone(200, 120, 0.08, 'square', 0.03, i * 0.16); } tone(500, 900, 0.2, 'sine', 0.06, 0.5); },
    pecah: function () { noise(0.4, 0.3, 2400); [900, 700, 520].forEach(function (f, i) { tone(f, f * 0.6, 0.12, 'triangle', 0.04, i * 0.05); }); }, sedih: function () { tone(440, 300, 0.4, 'sine', 0.06); tone(330, 220, 0.5, 'sine', 0.06, 0.35); },
    dapat: function (p) { tone(880 * (p || 1), 0, 0.22, 'triangle', 0.08); tone(1320 * (p || 1), 0, 0.2, 'sine', 0.04, 0.04); }, menang: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.07, i * 0.09); }); },
    klik: function () { tone(880, 1100, 0.05, 'sine', 0.04); }
  };
  function sfx(n, a) { var now = performance.now(); if (sfxT[n] && now - sfxT[n] < 40) return; sfxT[n] = now; try { SFX[n](a); } catch (e) {} }
  var mus = { timer: null, next: 0, step: 0 }, PROG = [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]];
  function musTick() {
    if (!ac || G.muted) return; var spb = 60 / 96 / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, k = st % 8, ch = PROG[Math.floor(st / 8) % 4], t = mus.next;
      if (k === 0) toneAt(131 * Math.pow(2, ch[0] / 12), 0, t, 0.5, 'triangle', 0.04);
      if (k === 4) toneAt(196 * Math.pow(2, ch[0] / 12), 0, t, 0.3, 'triangle', 0.03);
      if (k % 2 === 0 || k === 7) toneAt(784 * Math.pow(2, ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] / 12), 0, t, 0.12, 'sine', 0.018);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart() { if (JAWI.muzikLuar || !ac || G.muted || mus.timer) return; mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50); }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }

  /* ---------- alat tinta ---------- */
  var ctx = null;
  function hsh(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function jt(i, u) { return hsh(i * 7.13 + u * 3.71) - 0.5; }
  function trace(pts, close) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } if (close) ctx.closePath(); }
  function stroke(w, col) { ctx.lineWidth = w || 1.5; ctx.strokeStyle = col || INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function wobRect(x, y, w, h, u, amp) { var pts = [], i, n; function edge(ax, ay, bx, by, uu) { n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 8)); for (i = 0; i < n; i++) { var t = i / n; pts.push([ax + (bx - ax) * t + jt(i, uu) * amp, ay + (by - ay) * t + jt(i, uu + 40) * amp]); } } edge(x, y, x + w, y, u); edge(x + w, y, x + w, y + h, u + 1); edge(x + w, y + h, x, y + h, u + 2); edge(x, y + h, x, y, u + 3); trace(pts, true); }
  function inkCircle(cx, cy, r, u, amp, lw, col, fill) { var n = Math.max(10, Math.min(40, Math.round(r * 0.8))), pts = []; for (var i = 0; i <= n; i++) { var a = (i / n) * 6.2832 + u, rr = r + jt(i % n, u) * amp; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } trace(pts, true); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) stroke(lw, col); }
  function scratch(x, y, w, h, n, col, alpha, ang, u) { ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.lineCap = 'round'; ctx.beginPath(); for (var i = 0; i < n; i++) { var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); } ctx.stroke(); ctx.restore(); }
  function star4(x, y, r, rot, col, lw) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke(); ctx.restore(); }
  function star5(x, y, r, rot, fill, lw) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = lw || 1.6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }

  /* ---------- watak ---------- */
  // Rimau duduk menunggu permen. (x,y) = alas kaki. o: look{x,y}, open 0..1, chew, sad, happy, blink, bounce
  function drawClawd(x, y, s, o) {
    o = o || {}; var t = G.t, chew = o.chew || 0, sq = o.squash || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + sq * 0.08), s * (1 - sq * 0.08));
    ctx.fillStyle = 'rgba(46,38,32,0.18)'; ctx.beginPath(); ctx.ellipse(0, 0, 21, 3.5, 0, 0, 6.3); ctx.fill();
    ctx.lineWidth = 1.1; ctx.strokeStyle = INK; ctx.fillStyle = CL;
    [-14, -8.6, 5, 10.4].forEach(function (lx) { ctx.fillRect(lx, -9, 3.6, 9); ctx.strokeRect(lx, -9, 3.6, 9); });
    var by = -Math.abs(Math.sin(t * 2.2)) * (o.sad ? 0 : 0.8) - (o.happy ? Math.abs(Math.sin(t * 9)) * 3 : 0);
    ctx.translate(0, by);
    var arm = o.open > 0.5 ? -5 : (o.happy ? -6 + Math.sin(t * 12) * 3 : 0);
    ctx.fillRect(-22, -21 + arm, 5, 6.5); ctx.strokeRect(-22, -21 + arm, 5, 6.5); ctx.fillRect(17, -21 + arm, 5, 6.5); ctx.strokeRect(17, -21 + arm, 5, 6.5);
    wobRect(-17, -30, 34, 21, 7, 0.45); ctx.fillStyle = CL; ctx.fill();
    ctx.save(); ctx.clip(); scratch(-17, -30, 34, 21, 30, CL_H, 0.55, -0.9, 3); ctx.restore();
    wobRect(-17, -30, 34, 21, 7, 0.45); stroke(1.4, INK);
    var lx = o.look ? Math.max(-1, Math.min(1, o.look.x)) * 2.2 : 0, ly = o.look ? Math.max(-1, Math.min(1, o.look.y)) * 1.6 : 0, e1 = -6.5 + lx, e2 = 6.5 + lx, ey = -24 + ly;
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    if (o.happy) { ctx.beginPath(); ctx.moveTo(e1 - 2.6, ey + 2); ctx.lineTo(e1, ey - 1.6); ctx.lineTo(e1 + 2.6, ey + 2); ctx.moveTo(e2 - 2.6, ey + 2); ctx.lineTo(e2, ey - 1.6); ctx.lineTo(e2 + 2.6, ey + 2); stroke(1.6, INK); }
    else if (o.blink) { ctx.fillRect(e1 - 1.5, ey, 3, 1.3); ctx.fillRect(e2 - 1.5, ey, 3, 1.3); }
    else { var eh = o.open > 0.6 ? 7.2 : 6.2; ctx.fillRect(e1 - 1.45, ey - eh / 2, 2.9, eh); ctx.fillRect(e2 - 1.45, ey - eh / 2, 2.9, eh); ctx.fillStyle = '#fff'; ctx.fillRect(e1 - 0.6, ey - eh / 2 + 0.8, 1, 1.4); ctx.fillRect(e2 - 0.6, ey - eh / 2 + 0.8, 1, 1.4); }
    if (o.sad) { ctx.beginPath(); ctx.moveTo(e1 - 3.5, ey - 6); ctx.lineTo(e1 + 2.5, ey - 7.5); ctx.moveTo(e2 + 3.5, ey - 6); ctx.lineTo(e2 - 2.5, ey - 7.5); stroke(1.2, INK); }
    JAWI.rimau(ctx, -17, -30, 34, 21, INK);
    // mulut
    var op = Math.max(o.open || 0, chew ? Math.abs(Math.sin(chew * 11)) * 0.55 : 0), mx = lx * 0.6, my = -15.5;
    if (op > 0.05) {
      ctx.beginPath(); ctx.ellipse(mx, my, 3 + op * 6, 0.8 + op * 5.2, 0, 0, 6.3); ctx.fillStyle = '#5a2418'; ctx.fill(); stroke(1.1, INK);
      ctx.save(); ctx.beginPath(); ctx.ellipse(mx, my, 3 + op * 6, 0.8 + op * 5.2, 0, 0, 6.3); ctx.clip(); ctx.beginPath(); ctx.ellipse(mx, my + 1 + op * 4, 2.5 + op * 3.5, 1.5 + op * 2, 0, 0, 6.3); ctx.fillStyle = '#e8837a'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(mx - 3 - op * 2, my - 0.8 - op * 5, 2.2, 1.8 + op); ctx.fillRect(mx + 1 + op * 2 - 1.4, my - 0.8 - op * 5, 2.2, 1.8 + op); ctx.restore();
    } else if (o.sad) { ctx.beginPath(); ctx.arc(mx, my + 3, 3.2, Math.PI + 0.4, -0.4); stroke(1.2, INK); }
    else { ctx.beginPath(); ctx.arc(mx, my - 1.2, 2.8, 0.3, Math.PI - 0.3); stroke(1.2, INK); }
    if (o.sad) { var ty = (t * 14) % 10; ctx.fillStyle = '#7fb6d9'; ctx.beginPath(); ctx.ellipse(e1 - 2, ey + 4 + ty, 1.3, 2, 0, 0, 6.3); ctx.fill(); }
    // celemek (bib) kecil
    if (!o.sad) { ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(6, -11); ctx.lineTo(0, -6.5); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); stroke(0.9, INK); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -9.3, 1, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }
  function drawBox(x, y, w, h, u) {
    wobRect(x - w / 2, y, w, h, u, 0.6); ctx.fillStyle = '#c99a5b'; ctx.fill(); ctx.save(); ctx.clip(); scratch(x - w / 2, y, w, h, 26, '#8f6a3f', 0.6, 0.2, u); ctx.restore(); wobRect(x - w / 2, y, w, h, u, 0.6); stroke(1.5, INK);
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 4, y); ctx.lineTo(x - w / 2 + 6, y - 6); ctx.lineTo(x - w / 2 + 14, y); ctx.moveTo(x + w / 2 + 4, y); ctx.lineTo(x + w / 2 - 6, y - 6); ctx.lineTo(x + w / 2 - 14, y); ctx.fillStyle = '#d9b27a'; ctx.fill(); stroke(1.2, INK);
    ctx.fillStyle = 'rgba(46,38,32,.25)'; ctx.fillRect(x - 7, y + 4, 14, 2);
    ctx.font = '700 9px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(46,38,32,.55)'; ctx.fillText('RIMAU', x, y + h - 6);
  }
  function drawCandy(x, y, r, rot, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (a !== undefined) ctx.globalAlpha *= a;
    [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(d * r * 0.8, 0); ctx.lineTo(d * r * 1.75, -r * 0.62); ctx.quadraticCurveTo(d * r * 1.5, 0, d * r * 1.75, r * 0.62); ctx.closePath(); ctx.fillStyle = '#f0a08a'; ctx.fill(); stroke(1.3, INK); });
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = GOLD; ctx.fill();
    ctx.save(); ctx.clip(); for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 7 - 14, -r - 2); ctx.lineTo(i * 7 + 2, r + 2); stroke(3.2, CL); } ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); stroke(1.6, INK);
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.4, r * 0.22, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    ctx.restore();
  }
  function drawPin(x, y, col) { ctx.beginPath(); ctx.arc(x, y + 1.5, 7, 0, 6.3); ctx.fillStyle = 'rgba(46,38,32,.25)'; ctx.fill(); inkCircle(x, y, 6.5, x, 0.5, 1.5, INK, col || '#bfb6a6'); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); }

  /* ---------- tali visual (verlet rantai) ---------- */
  function chainInit(x1, y1, x2, y2, L) { var n = Math.max(4, Math.min(34, Math.round(L / 9))), pts = []; for (var i = 0; i <= n; i++) { var u = i / n; pts.push({ x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u, px: x1 + (x2 - x1) * u, py: y1 + (y2 - y1) * u }); } return { pts: pts, rest: L / n }; }
  function chainStep(ch, dt, pinA, pinB) {
    var p = ch.pts, n = p.length, i, k;
    for (i = 0; i < n; i++) { var q = p[i], vx = (q.x - q.px) * 0.97, vy = (q.y - q.py) * 0.97; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + GR * dt * dt; }
    for (k = 0; k < 12; k++) {
      if (pinA) { p[0].x = pinA.x; p[0].y = pinA.y; } if (pinB) { p[n - 1].x = pinB.x; p[n - 1].y = pinB.y; }
      for (i = 0; i < n - 1; i++) { var a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 0.001, df = (d - ch.rest) / d * 0.5; if (d < ch.rest) continue; a.x += dx * df; a.y += dy * df; b.x -= dx * df; b.y -= dy * df; }
    }
    if (pinA) { p[0].x = pinA.x; p[0].y = pinA.y; } if (pinB) { p[n - 1].x = pinB.x; p[n - 1].y = pinB.y; }
  }
  function drawChain(pts, col, alpha) {
    ctx.save(); if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length - 1; i++) { var mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2; ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my); } ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    stroke(3.6, INK); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
    ctx.setLineDash([2, 5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }

  /* ---------- keadaan main ---------- */
  var S = null, fx = [], trail = [], banners = [], Q = null, qStar = null, accum = 0, cv = document.getElementById('cv'), SC = 1, OX = 0, OY = 0, DPR = 1;
  var save = { stars: LEVELS.map(function () { return 0; }), lang: 'ms', lvl: 'mudah' };
  try { var sv = JSON.parse(localStorage.getItem('potong-tali-jawi') || 'null'); if (sv && sv.stars) { for (var si = 0; si < LEVELS.length; si++) save.stars[si] = sv.stars[si] || 0; save.lang = 'ms'; save.lvl = sv.lvl === 'sedang' ? 'sedang' : 'mudah'; } } catch (e) {}
  G.lang = save.lang;
  function persist() { try { localStorage.setItem('potong-tali-jawi', JSON.stringify(save)); } catch (e) {} }
  function totalStars() { return save.stars.reduce(function (a, b) { return a + b; }, 0); }
  var BOX_NEED = [0, 8];
  function unlocked(li) { var b = LEVELS[li].box || 0; if (totalStars() < BOX_NEED[b] && !G.allOpen) return false; return li === 0 || save.stars[li - 1] > 0 || G.allOpen || (b > 0 && LEVELS[li - 1].box !== b && totalStars() >= BOX_NEED[b]); }

  function E(n, o) {
    var c = S.c;
    if (n === 'bintang') { qStar = o; sfx('bintang'); for (var i = 0; i < 12; i++) fx.push(part(o.x, o.y, GOLD, 90)); }
    else if (n === 'gelembung') sfx('gelembung');
    else if (n === 'kait') { sfx('kait'); o.flash = 1; }
    else if (n === 'pecah') { sfx('pecah'); G.shake = 8; for (var j = 0; j < 18; j++) fx.push(part(c.x, c.y, j % 2 ? GOLD : CL, 160)); fail('pecah'); }
    else if (n === 'makan') { G.eatT = 0.001; sfx('nyam'); banners.push({ text: tx().nyam, x: S.clawd.x, y: S.clawd.y - 70, t: 0, dur: 1.2 }); for (var k = 0; k < 10; k++) fx.push(part(c.x, c.y, GOLD, 70)); setTimeout(win, 1300); }
    else if (n === 'jatuh' || n === 'hilang') fail(n);
  }
  function part(x, y, col, sp) { var a = Math.random() * 6.3, s = sp * (0.3 + Math.random() * 0.7); return { x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * 0.3, life: 0.5 + Math.random() * 0.5, col: col, r: 1.5 + Math.random() * 2.5 }; }
  function fail(why) {
    if (G.state !== 'main') return; G.state = 'gagal'; G.failT = 0; G.sadT = 2; sfx('sedih');
    banners.push({ text: tx()[why] || tx().jatuh, x: W / 2, y: H * 0.42, t: 0, dur: 1.5, big: true });
    setTimeout(function () { if (G.state === 'gagal') start(G.level); }, 1600);
  }

  function start(li) {
    JAWI.mula(); audio(); G.level = li; G.box = LEVELS[li].box || 0; S = mkState(li); fx = []; trail = []; banners = []; Q = null; qStar = null; accum = 0;
    G.state = 'main'; G.eatT = 0; G.sadT = 0; G.benar = 0; G.soal = 0; G.shake = 0; G.blinkT = 2; G.hintT = 0;
    S.ropes.forEach(function (r) { r.ch = chainInit(r.ax, r.ay, S.c.x, S.c.y, r.L); });
    ['menu', 'hasil', 'jeda'].forEach(function (id) { show(id, false); }); show('soal', false);
    $('lvBox').textContent = tx().kotak[G.box]; $('lvNama').textContent = (G.box + 1) + '-' + (li - firstOfBox(G.box) + 1);
    hudStars(); musicStart();
  }
  function firstOfBox(b) { for (var i = 0; i < LEVELS.length; i++) if ((LEVELS[i].box || 0) === b) return i; return 0; }
  function hudStars() { var sp = $('hudB').children; for (var i = 0; i < 3; i++) { sp[i].className = ''; } var n = 0; S.stars.forEach(function (s) { if (s.res === 'ok') sp[n++].className = 'on'; }); S.stars.forEach(function (s) { if (s.res === 'no') sp[n++].className = 'retak'; }); }

  /* ---------- soal ---------- */
  function ri(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function makeQ() {
    return JAWI.soal(G.lvl, JAWI.nilai(2, 3, 6));
  }
  function askQ() {
    G.state = 'soal'; Q = makeQ(); G.soal++; $('sQ').innerHTML = (Q.gambar ? '<img class="gbr" src="' + Q.gambar + '" alt="">' : '') + JAWI.tanya(Q); $('sF').textContent = ''; var box = $('sA'); box.innerHTML = '';
    Q.opts.forEach(function (v, i) { var b = document.createElement('button'); b.innerHTML = JAWI.html(v); b.dataset.v = v; b.dataset.uji = 'jawab' + i; b.addEventListener('click', function () { answer(v, b); }); box.appendChild(b); });
    $('soalKartu').classList.remove('salah'); show('soal', true);
    if (G.auto !== undefined) setTimeout(function () { window.__game.jawabUji(G.auto); }, 450);
  }
  function answer(v, btn) {
    if (G.state !== 'soal' || !Q || Q.done) return; Q.done = true; var s = qStar, ok = v === Q.ans; JAWI.jawab(Q, ok);
    Array.prototype.forEach.call($('sA').children, function (b) { b.disabled = true; if (b.dataset.v === Q.ans) b.classList.add('ok'); });
    if (ok) { G.benar++; s.res = 'ok'; sfx('benar'); $('sF').style.color = '#4f8a2a'; $('sF').textContent = tx().benar; s.fly = 0.001; }
    else { s.res = 'no'; btn.classList.add('no'); sfx('salah'); $('sF').style.color = '#b4553a'; $('sF').innerHTML = tx().salah + JAWI.html(Q.rumi) + ' = ' + JAWI.html(Q.jawi); var k = $('soalKartu'); void k.offsetWidth; k.classList.add('salah'); s.crack = 0.001; for (var i = 0; i < 8; i++) fx.push(part(s.x, s.y, '#9b9387', 80)); }
    hudStars();
    setTimeout(function () { show('soal', false); Q = null; qStar = null; if (G.state === 'soal') { G.state = 'main'; last = performance.now(); } }, ok ? 850 : 2100);
  }

  /* ---------- hasil ---------- */
  function win() {
    if (G.state !== 'main' && G.state !== 'soal') return; G.state = 'menang'; musicStop(); sfx('menang'); setTimeout(function () { JAWI.tamat(Math.max(1, G.lastStars)); }, 0);
    var n = S.stars.filter(function (s) { return s.res === 'ok'; }).length; G.lastStars = n;
    if (n > save.stars[G.level]) save.stars[G.level] = n; if (!save.stars[G.level]) save.stars[G.level] = 0; save.done = save.done || {}; save.done[G.level] = 1; persist();
    if (save.stars[G.level] === 0) save.stars[G.level] = 0;
    $('rTag').textContent = tx().menangTag; $('rJudul').textContent = tx().menang[n]; $('rBenar').textContent = G.benar + '/' + G.soal; $('rTotal').textContent = totalStars() + '/' + LEVELS.length * 3;
    var last = G.level === LEVELS.length - 1; $('rNote').textContent = last ? tx().tamat : (n === 3 ? tx().penuh : tx().lagiBintang);
    $('bNext').textContent = last ? tx().keMenu : tx().next;
    var sp = $('rBintang').children; for (var i = 0; i < 3; i++) sp[i].className = '';
    show('hasil', true);
    for (var j = 0; j < 3; j++) (function (j) { setTimeout(function () { sp[j].className = j < n ? 'on' : 'off'; if (j < n) sfx('dapat', 1 + j * 0.25); }, 350 + j * 380); })(j);
  }

  /* ---------- masukan ---------- */
  function toBoard(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - OX) / SC, y: (e.clientY - r.top - OY) / SC }; }
  var drag = null;
  function segX(ax, ay, bx, by, cx, cy, dx, dy) { var d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) return false; var u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }
  function trySlice(a, b) {
    for (var i = S.ropes.length - 1; i >= 0; i--) {
      var r = S.ropes[i], p = r.ch.pts;
      for (var j = 0; j < p.length - 1; j++) if (segX(a.x, a.y, b.x, b.y, p[j].x, p[j].y, p[j + 1].x, p[j + 1].y)) { doCut(r, j); break; }
    }
  }
  function doCut(r, j) {
    cutRope(S, r.id); var p = r.ch.pts;
    S.loose.push({ ch: { pts: p.slice(0, j + 1), rest: r.ch.rest }, pinA: { x: r.ax, y: r.ay }, life: 1.6 });
    S.loose.push({ ch: { pts: p.slice(j + 1), rest: r.ch.rest }, toCandy: true, life: 1.6 });
    sfx('potong'); var m = p[Math.min(j + 1, p.length - 1)]; for (var k = 0; k < 5; k++) fx.push(part(m.x, m.y, '#8f6a3f', 50));
  }
  function tapAt(q) {
    if (S.c.bub && hyp(q.x - S.c.x, q.y - S.c.y) < 34) { popBubble(S); sfx('pecahG'); for (var i = 0; i < 10; i++) fx.push(part(S.c.x, S.c.y, '#bfe3f2', 80)); return true; }
    for (var k = 0; k < S.cush.length; k++) { var c = S.cush[k]; if (hyp(q.x - c.x, q.y - c.y) < 30) { puff(S, k); sfx('tiup'); for (var j = 0; j < 8; j++) { var a = c.a + (Math.random() - 0.5) * 0.6, sp = 120 + Math.random() * 120; fx.push({ x: c.x + Math.cos(c.a) * 18, y: c.y + Math.sin(c.a) * 18, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6, col: '#fff', r: 3 + Math.random() * 3, air: true }); } return true; } }
    return false;
  }
  cv.addEventListener('pointerdown', function (e) {
    audio(); if (G.state !== 'main') return; var q = toBoard(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    if (tapAt(q)) { drag = null; return; } drag = { last: q }; trail = [{ x: q.x, y: q.y, t: G.t }];
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag || G.state !== 'main') return; var q = toBoard(e); if (hyp(q.x - drag.last.x, q.y - drag.last.y) < 2) return;
    trySlice(drag.last, q); drag.last = q; trail.push({ x: q.x, y: q.y, t: G.t }); if (trail.length > 24) trail.shift(); sfx('usap');
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
  addEventListener('keydown', function (e) {
    if (G.state === 'soal' && /^[1-3]$/.test(e.key)) { var b = $('sA').children[+e.key - 1]; if (b) b.click(); }
    else if (e.key === 'Escape' || e.key === 'p') { if (G.state === 'main') pause(true); else if (G.state === 'jeda') pause(false); }
    else if ((e.key === 'r' || e.key === 'R') && (G.state === 'main' || G.state === 'gagal')) start(G.level);
    else if (e.key === ' ' && G.state === 'main') { e.preventDefault(); if (popBubble(S)) sfx('pecahG'); }
  });

  /* ---------- gelung fizik + visual ---------- */
  function update(dt) {
    G.t += dt;
    if (G.state === 'main') {
      accum += dt * JAWI.nilai(0.62, 0.85, 1); // tahap Senang: gula-gula berayun lebih perlahan
      while (accum >= DT && G.state === 'main') { accum -= DT; step(S, E); if (qStar) { askQ(); break; } }
    }
    if (!S) return;
    if (G.state === 'main' || G.state === 'gagal' || G.state === 'menang') {
      var c = S.c; S.ropes.forEach(function (r) { if (!r.ch) r.ch = chainInit(r.ax, r.ay, c.x, c.y, r.L); chainStep(r.ch, dt, { x: r.ax, y: r.ay }, G.eatT ? null : c); });
      S.loose.forEach(function (l) { l.life -= dt; chainStep(l.ch, dt, l.pinA, l.toCandy && !G.eatT && S.done !== 'pecah' ? c : null); }); S.loose = S.loose.filter(function (l) { return l.life > 0; });
      S.cush.forEach(function (cu) { cu.puff = Math.max(0, cu.puff - dt * 3); }); S.hooks.forEach(function (h) { if (h.flash) h.flash = Math.max(0, h.flash - dt * 2); });
    }
    fx.forEach(function (f) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.air) { f.vx *= 0.94; f.vy *= 0.94; f.r += dt * 8; } else f.vy += 300 * dt; }); fx = fx.filter(function (f) { return f.life > 0; });
    banners.forEach(function (b) { b.t += dt; }); banners = banners.filter(function (b) { return b.t < b.dur; });
    S.stars.forEach(function (s) { if (s.fly) s.fly = Math.min(1, s.fly + dt * 1.6); if (s.crack) s.crack = Math.min(1, s.crack + dt * 1.2); });
    if (G.eatT) G.eatT += dt; if (G.sadT) G.sadT = Math.max(0, G.sadT - dt * 0.6); G.shake = Math.max(0, (G.shake || 0) - dt * 30);
    G.blinkT -= dt; if (G.blinkT < -0.12) G.blinkT = 2 + Math.random() * 3;
  }

  /* ---------- lukis ---------- */
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); var w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
    SC = Math.min(w / W, h / H); OX = (w - W * SC) / 2; OY = (h - H * SC) / 2;
  }
  function drawBoard() {
    var box1 = G.box === 1, base = box1 ? '#b9cdd6' : '#dcc497', dark = box1 ? '#7f9fae' : '#b48a55';
    var x0 = -OX / SC - 2, y0 = -OY / SC - 2, bw = cv.clientWidth / SC + 4, bh = cv.clientHeight / SC + 4;
    ctx.fillStyle = base; ctx.fillRect(x0, y0, bw, bh);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, bw, bh); ctx.clip();
    if (box1) { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; for (var x = x0 - bh; x < x0 + bw; x += 12) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + bh, y0 + bh); ctx.stroke(); } ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(46,38,32,.35)'; ctx.strokeRect(x0 + 12, y0 + 12, bw - 24, bh - 24); ctx.setLineDash([]); }
    else { ctx.strokeStyle = 'rgba(143,106,63,.25)'; ctx.lineWidth = 1; for (var y = Math.floor(y0 / 7) * 7; y < y0 + bh; y += 7) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + bw, y + Math.sin(y) * 1.5); ctx.stroke(); } ctx.fillStyle = 'rgba(143,106,63,.18)'; ctx.fillRect(x0, H * 0.5 - 14, bw, 28); ctx.strokeStyle = 'rgba(46,38,32,.25)'; ctx.beginPath(); ctx.moveTo(x0, H * 0.5 - 14); ctx.lineTo(x0 + bw, H * 0.5 - 14); ctx.moveTo(x0, H * 0.5 + 14); ctx.lineTo(x0 + bw, H * 0.5 + 14); ctx.stroke(); }
    scratch(x0, y0, bw, bh, 90, dark, 0.35, -0.8, 11);
    ctx.restore();
  }
  function drawSpikes(p) {
    var dx = p.x2 - p.x1, dy = p.y2 - p.y1, L = hyp(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, n = Math.max(2, Math.round(L / 12));
    ctx.beginPath(); ctx.moveTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2); stroke(5, INK); ctx.strokeStyle = '#9aa3a8'; ctx.lineWidth = 3; ctx.stroke();
    for (var s = -1; s <= 1; s += 2) { ctx.beginPath(); for (var i = 0; i < n; i++) { var a = i / n * L, b = (i + 0.5) / n * L, c2 = (i + 1) / n * L; ctx.moveTo(p.x1 + ux * a, p.y1 + uy * a); ctx.lineTo(p.x1 + ux * b + nx * 9 * s, p.y1 + uy * b + ny * 9 * s); ctx.lineTo(p.x1 + ux * c2, p.y1 + uy * c2); } ctx.fillStyle = '#d6dadb'; ctx.fill(); stroke(1.2, INK); }
  }
  function drawCushion(c) {
    var k = 1 - c.puff * 0.25; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(22, -9); ctx.lineTo(22, 9); ctx.lineTo(10, 6); ctx.closePath(); ctx.fillStyle = '#8f6a3f'; ctx.fill(); stroke(1.3, INK);
    ctx.scale(k, 1 + c.puff * 0.12); wobRect(-18, -16, 30, 32, 5, 1.2); ctx.fillStyle = '#e06b6b'; ctx.fill(); ctx.save(); ctx.clip(); scratch(-18, -16, 30, 32, 18, '#a83a33', 0.5, 0.9, 5); ctx.restore(); wobRect(-18, -16, 30, 32, 5, 1.2); stroke(1.5, INK);
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(4, 10); ctx.moveTo(4, -10); ctx.lineTo(-10, 10); stroke(1, 'rgba(46,38,32,.4)');
    ctx.restore();
  }
  function render() {
    var w = cv.width, h = cv.height; ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e2d6bf'; ctx.fillRect(0, 0, w, h);
    if (!S) return;
    var shx = G.shake ? (Math.random() - 0.5) * G.shake : 0, shy = G.shake ? (Math.random() - 0.5) * G.shake : 0;
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (OX + shx), DPR * (OY + shy));
    drawBoard();
    var c = S.c, L = LEVELS[S.li], hint = tx().hint[S.li];
    if (hint) { ctx.font = '700 22px Caveat, cursive'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(46,38,32,.7)'; ctx.fillText(hint, W / 2, S.spikes.some(function (p) { return Math.min(p.y1, p.y2) < 50; }) ? 62 : 40); }
    // Rimau + kotak
    var cl = S.clawd, m = mouth(S), dm = hyp(c.x - m.x, c.y - m.y), open = S.done === 'makan' ? 0 : Math.max(0, Math.min(1, 1 - (dm - 30) / 90));
    if (S.done === 'pecah' || S.done === 'jatuh' || S.done === 'hilang') open = 0;
    drawBox(cl.x, cl.y, 64, 32, 9);
    drawClawd(cl.x, cl.y, 1.45, { look: { x: (c.x - m.x) / 60, y: (c.y - m.y) / 60 }, open: open, chew: G.eatT && G.eatT < 1 ? G.eatT : 0, happy: G.eatT > 0.9, sad: G.sadT > 0, blink: G.blinkT < 0, squash: G.eatT && G.eatT < 0.6 ? Math.abs(Math.sin(G.eatT * 18)) : 0 });
    // duri, bantal, kait, gelembung kosong
    S.spikes.forEach(drawSpikes); S.cush.forEach(drawCushion);
    S.hooks.forEach(function (hk) { if (!hk.used) { ctx.save(); ctx.setLineDash([4, 5]); ctx.lineDashOffset = -G.t * 12; ctx.beginPath(); ctx.arc(hk.x, hk.y, hk.R, 0, 6.3); stroke(1.6, 'rgba(44,62,107,.65)'); ctx.restore(); } drawPin(hk.x, hk.y, hk.used ? '#bfb6a6' : '#8fb3e0'); });
    S.bubbles.forEach(function (b) { if (b.gone) return; var bb = Math.sin(G.t * 2 + b.x) * 2; ctx.beginPath(); ctx.arc(b.x, b.y + bb, b.r, 0, 6.3); ctx.fillStyle = 'rgba(191,227,242,.45)'; ctx.fill(); stroke(1.4, 'rgba(46,38,32,.6)'); ctx.beginPath(); ctx.arc(b.x - 7, b.y - 8 + bb, 5, 3.4, 4.6); stroke(2, '#fff'); });
    // bintang
    S.stars.forEach(function (s) {
      if (s.got && !s.fly && !s.crack) return;
      if (s.fly) { var u = s.fly, ex = W - 40, ey = -20; if (u >= 1) return; ctx.save(); ctx.globalAlpha = 1 - u * 0.6; star5(s.x + (ex - s.x) * u * u, s.y + (ey - s.y) * u * u - Math.sin(u * 3.1) * 40, 13 * (1 + u * 0.4), u * 6, GOLD, 1.6); ctx.restore(); return; }
      if (s.crack) { if (s.crack >= 1) return; ctx.save(); ctx.globalAlpha = 1 - s.crack; for (var q = 0; q < 2; q++) { ctx.save(); ctx.translate(s.x + (q ? 6 : -6) * s.crack * 4, s.y + s.crack * s.crack * 60); ctx.rotate((q ? 1 : -1) * s.crack * 2); star5(0, 0, 12, 0, '#b8b0a2', 1.4); ctx.restore(); } ctx.restore(); return; }
      var pulse = 1 + Math.sin(G.t * 4 + s.i) * 0.07, by = Math.sin(G.t * 2.4 + s.i * 2) * 2.5;
      var gr = ctx.createRadialGradient(s.x, s.y + by, 3, s.x, s.y + by, 26); gr.addColorStop(0, 'rgba(255,230,150,.75)'); gr.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y + by, 26, 0, 6.3); ctx.fill();
      star5(s.x, s.y + by, 13 * pulse, Math.sin(G.t * 1.5 + s.i) * 0.2, GOLD, 1.6);
      star4(s.x + 11, s.y - 10 + by, 3 + Math.sin(G.t * 6 + s.i) * 1.5, G.t, '#fff', 1.4);
    });
    // tali
    S.loose.forEach(function (l) { drawChain(l.ch.pts, '#a07a4a', Math.min(1, l.life)); if (l.pinA) drawPin(l.pinA.x, l.pinA.y); });
    S.ropes.forEach(function (r) { var d = hyp(c.x - r.ax, c.y - r.ay), taut = d > r.L * 0.985; if (r.ch) drawChain(r.ch.pts, taut ? '#c0563f' : '#a07a4a'); });
    S.ropes.forEach(function (r) { drawPin(r.ax, r.ay); });
    (L.ropes || []).forEach(function (rp, i) { if (!S.ropes.some(function (r) { return r.id === 'r' + i; }) && !S.loose.some(function (l) { return l.pinA && l.pinA.x === rp[0] && l.pinA.y === rp[1]; })) drawPin(rp[0], rp[1]); });
    // permen
    if (S.done !== 'pecah' && !(G.eatT > 0.05)) {
      drawCandy(c.x, c.y, c.r, c.rot);
      if (c.bub) { var wob = Math.sin(G.t * 5) * 1.5; ctx.beginPath(); ctx.ellipse(c.x, c.y, 24 + wob, 24 - wob, 0, 0, 6.3); ctx.fillStyle = 'rgba(191,227,242,.4)'; ctx.fill(); stroke(1.5, 'rgba(46,38,32,.6)'); ctx.beginPath(); ctx.arc(c.x - 8, c.y - 9, 6, 3.4, 4.6); stroke(2.2, '#fff'); }
    } else if (G.eatT && G.eatT < 0.25) drawCandy(m.x, m.y, c.r * (1 - G.eatT * 4), c.rot, 1 - G.eatT * 4);
    // efek
    fx.forEach(function (f) { ctx.globalAlpha = Math.min(1, f.life * 2); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fillStyle = f.col; ctx.fill(); if (f.air) stroke(0.8, 'rgba(46,38,32,.35)'); ctx.globalAlpha = 1; });
    // jejak pisau
    var tr = trail.filter(function (p) { return G.t - p.t < 0.18; });
    if (tr.length > 1) { for (var i = 1; i < tr.length; i++) { var a2 = 1 - (G.t - tr[i].t) / 0.18; ctx.beginPath(); ctx.moveTo(tr[i - 1].x, tr[i - 1].y); ctx.lineTo(tr[i].x, tr[i].y); ctx.lineCap = 'round'; ctx.lineWidth = 1 + a2 * 6 * (i / tr.length); ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * a2) + ')'; ctx.stroke(); } }
    // tulisan
    banners.forEach(function (b) {
      var u = b.t / b.dur, sc = u < 0.15 ? 0.5 + u / 0.15 * 0.6 : (u < 0.25 ? 1.1 - (u - 0.15) : 1), al = u > 0.8 ? (1 - u) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(b.x, b.y - (b.big ? 0 : u * 20)); ctx.scale(sc, sc); ctx.font = (b.big ? '900 28px' : '900 30px') + ' "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.strokeText(b.text, 0, 0); ctx.fillStyle = b.big ? '#b4553a' : CL; ctx.fillText(b.text, 0, 0); ctx.restore();
    });
  }
  function drawLogo() {
    var lc = $('logoCv'); ctx = lc.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e6d3ad'; ctx.fillRect(0, 0, 240, 320);
    ctx.save(); ctx.scale(0.75, 0.6667); scratch(0, 0, 320, 480, 40, '#b48a55', 0.4, -0.8, 4); ctx.restore();
    var ang = Math.sin(G.t * 1.6) * 0.5, ax = 120, ay = 26, L = 120, cx = ax + Math.sin(ang) * L, cy = ay + Math.cos(ang) * L;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + cx) / 2 + Math.sin(ang) * 6, (ay + cy) / 2, cx, cy); stroke(4, INK); ctx.lineWidth = 2.2; ctx.strokeStyle = '#a07a4a'; ctx.stroke();
    drawPin(ax, ay); drawCandy(cx, cy, 15, ang * 2);
    star5(60, 190, 13, Math.sin(G.t) * 0.2, GOLD, 1.6); star5(185, 200, 11, Math.cos(G.t) * 0.2, GOLD, 1.6);
    drawBox(120, 270, 80, 40, 9); var m = { x: 120, y: 270 - 44 };
    drawClawd(120, 270, 1.8, { look: { x: (cx - m.x) / 60, y: (cy - m.y) / 60 }, open: 0.4 + Math.sin(G.t * 1.6) * 0.3, blink: (G.t % 3.2) < 0.12 });
  }
  function drawHasil() {
    var hc = $('hasilCv'); ctx = hc.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 300, 300);
    ctx.beginPath(); ctx.arc(150, 160, 120, 0, 6.3); ctx.fillStyle = '#f3e7c9'; ctx.fill();
    for (var i = 0; i < 10; i++) { var a = i / 10 * 6.28 + G.t * 0.4; ctx.beginPath(); ctx.moveTo(150 + Math.cos(a) * 60, 160 + Math.sin(a) * 60); ctx.lineTo(150 + Math.cos(a + 0.18) * 130, 160 + Math.sin(a + 0.18) * 130); ctx.lineTo(150 + Math.cos(a - 0.18) * 130, 160 + Math.sin(a - 0.18) * 130); ctx.closePath(); ctx.fillStyle = 'rgba(226,169,59,.18)'; ctx.fill(); }
    drawBox(150, 250, 110, 40, 9); drawClawd(150, 250, 2.8, { happy: true, chew: (G.t % 2) < 0.6 ? G.t % 2 : 0 });
  }

  /* ---------- UI ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function show(id, on) { var el = $(id); if (el.hidden === on) el.hidden = !on; }
  function pause(on) { if (on && G.state === 'main') { G.state = 'jeda'; show('jeda', true); musicStop(); } else if (!on && G.state === 'jeda') { G.state = 'main'; show('jeda', false); musicStart(); last = performance.now(); } }
  function toMenu() { musicStop(); ['hasil', 'jeda', 'soal'].forEach(function (id) { show(id, false); }); G.state = 'menu'; Q = null; qStar = null; show('menu', true); refreshMenu(); }
  function applyLang() {
    document.documentElement.lang = G.lang === 'ms' ? 'ms' : 'id';
    document.querySelectorAll('[data-t]').forEach(function (el) { var v = tx()[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
    $('how').innerHTML = tx().cara.map(function (c) { return '<div><b>' + c[0] + '</b>' + c[1] + '</div>'; }).join('');
    $('bBunyi').textContent = G.muted ? tx().bunyiOff : tx().bunyiOn;
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === G.lang)); });
    document.querySelectorAll('[data-lvl]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lvl === G.lvl)); });
    if (S) $('lvBox').textContent = tx().kotak[G.box];
    refreshMenu();
  }
  function refreshMenu() {
    var tot = totalStars(); $('mTotal').textContent = '★ ' + tot + '/' + LEVELS.length * 3;
    $('kotak').innerHTML = ''; [0, 1].forEach(function (b) {
      var btn = document.createElement('button'), lock = tot < BOX_NEED[b] && !G.allOpen, n = 0; LEVELS.forEach(function (L, i) { if ((L.box || 0) === b) n += save.stars[i]; });
      btn.className = 'k' + b; btn.dataset.uji = 'kotak' + b; btn.setAttribute('aria-pressed', String(G.box === b)); btn.innerHTML = '<b>' + (lock ? '<i class="kunci"></i>' : '') + tx().kotak[b] + '</b><span>' + (lock ? tx().butuh + BOX_NEED[b] : '★ ' + n + '/18') + '</span>';
      btn.addEventListener('click', function () { sfx('klik'); if (lock) { btn.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 300); return; } G.box = b; refreshMenu(); });
      $('kotak').appendChild(btn);
    });
    var lv = $('levels'); lv.innerHTML = ''; LEVELS.forEach(function (L, i) {
      if ((L.box || 0) !== G.box) return; var b = document.createElement('button'), ok = unlocked(i), st = save.stars[i];
      b.dataset.uji = 'level' + (i + 1); b.disabled = !ok; b.innerHTML = '<b>' + (ok ? (i - firstOfBox(G.box) + 1) : '<i class="kunci"></i>') + '</b><span>' + '★★★'.slice(0, st) + '<i>' + '★★★'.slice(0, 3 - st) + '</i></span>';
      b.addEventListener('click', function () { start(i); }); lv.appendChild(b);
    });
  }
  function nextPlayable() { for (var i = 0; i < LEVELS.length; i++) if (unlocked(i) && !(save.done && save.done[i])) return i; for (var j = LEVELS.length - 1; j >= 0; j--) if (unlocked(j)) return j; return 0; }
  $('bMula').addEventListener('click', function () { var i = nextPlayable(); if ((LEVELS[i].box || 0) !== G.box) { var f = firstOfBox(G.box); if (unlocked(f)) i = f; } start(i); });
  document.querySelectorAll('[data-lvl]').forEach(function (b) { b.addEventListener('click', function () { G.lvl = b.dataset.lvl; save.lvl = G.lvl; persist(); applyLang(); }); });
  $('bJeda').addEventListener('click', function () { pause(true); });
  $('bUlangHud').addEventListener('click', function () { if (G.state === 'main' || G.state === 'gagal' || G.state === 'soal') { show('soal', false); start(G.level); } });
  $('bLanjut').addEventListener('click', function () { pause(false); });
  $('bUlang').addEventListener('click', function () { start(G.level); });
  $('bKeMenu').addEventListener('click', toMenu);
  $('bBunyi').addEventListener('click', function () { G.muted = !G.muted; if (G.muted) musicStop(); applyLang(); });
  $('bNext').addEventListener('click', function () { if (G.level >= LEVELS.length - 1) { toMenu(); return; } var n = G.level + 1; if (unlocked(n)) start(n); else { G.box = LEVELS[n].box || 0; toMenu(); } });
  $('bUlang2').addEventListener('click', function () { start(G.level); });
  $('bMenu').addEventListener('click', toMenu);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G.state !== 'jeda') { var k = G.speed || 1; for (var i = 0; i < k; i++) update(dt); }
    render(); if (G.state === 'menu') drawLogo(); if (G.state === 'menang') drawHasil();
    requestAnimationFrame(frame);
  }
  resize(); applyLang(); S = mkState(0); S.ropes.forEach(function (r) { r.ch = chainInit(r.ax, r.ay, S.c.x, S.c.y, r.L); });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); else addEventListener('resize', resize);
  requestAnimationFrame(frame);

  /* ---------- kait ujian ---------- */
  window.__game = {
    get keadaan() { return G.state; }, get skor() { return totalStars(); },
    mula: function (li) { start(li || 0); },
    info: function () { return S && { keadaan: G.state, level: G.level + 1, tali: S.ropes.map(function (r) { return r.id; }), permen: [Math.round(S.c.x), Math.round(S.c.y)], gelembung: S.c.bub, bintang: S.stars.map(function (s) { return s.res || (s.got ? '?' : '-'); }).join(''), benar: G.benar, simpan: save.stars.join('') }; },
    potong: function (id) { var r = S.ropes.filter(function (x) { return x.id === id; })[0]; if (!r) return false; doCut(r, Math.floor(r.ch.pts.length / 2)); return true; },
    usap: function (x1, y1, x2, y2) { trySlice({ x: x1, y: y1 }, { x: x2, y: y2 }); trail = [{ x: x1, y: y1, t: G.t }, { x: x2, y: y2, t: G.t }]; return S.ropes.length; },
    pecahkan: function () { return tapAt({ x: S.c.x, y: S.c.y }); }, tiup: function (k) { var c = S.cush[k || 0]; return c ? tapAt({ x: c.x, y: c.y }) : false; },
    jawabUji: function (betul) { if (G.state !== 'soal' || !Q || Q.done) return null; var v = betul ? Q.ans : Q.opts.filter(function (x) { return x !== Q.ans; })[0]; Array.prototype.filter.call($('sA').children, function (b) { return b.textContent.trim() === String(v); })[0].click(); return v; },
    jalankan: function (acts) { // jadwal aksi pemecah pada game sebenar (masa = masa fizik)
      acts.forEach(function (a) { var go = function () { if (!S || S.t + 1e-6 < a.t) return setTimeout(go, 5); if (a.a === 'potong') window.__game.potong(a.id); else if (a.a === 'pecah') window.__game.pecahkan(); else window.__game.tiup(a.k); }; go(); });
    },
    get waktu() { return S ? S.t : 0; },
    sim: simulate, cari: solve, semuaLevel: function () { return LEVELS.length; },
    otomatis: function (b) { G.auto = b; },
    bukaSemua: function () { G.allOpen = true; refreshMenu(); }, percepat: function (n) { G.speed = n || 1; }
  };
})();
