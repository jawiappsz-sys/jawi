(function () {
  'use strict';
  var INK = '#2e2620', PAPER = '#efebe2', PAPER2 = '#faf8f2';
  var CL = '#d8714f', CL_H = '#a94c33', GOLD = '#e2a93b', KEYA = '#d9534a', KEYB = '#3f7fc4', PINK = '#f19bb4';
  var T = 40, COLS = 19, ROWS = 13, W = COLS * T, H = ROWS * T;
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var DLIST = ['up', 'left', 'down', 'right'];
  var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };

  /* ---------- bilik: peta + perkataan ---------- */
  /* # dinding · titik · o pemadam · 1/2/3 peti · a/b pintu berkunci · E pintu keluar · P Rimau · G Si Comot · ruang = lorong (terowong di tepi) */
  var ROOMS = [
    { nama: 'Bilik Huruf', en: 'kenal huruf', wall: '#f0b99a', wallD: '#c5714f', key: 0, 
      map: [
        '#########E#########',
        '#2...#.......#...3#',
        '#.##.#.##.##.#.##.#',
        '#....#...G...#....#',
        '#.#..#.#...#.#..#.#',
        '#..o.#.##G##.#.o..#',
        '####a#.......#b####',
        '#.................#',
        '#.##.###.#.###.##.#',
        ' ..1.#...P...#.... ',
        '#.##...##.##...##.#',
        '#o.......G.......o#',
        '###################'] },
    { nama: 'Bilik Kata', en: 'baca perkataan', wall: '#b9d48f', wallD: '#5f8a33', key: 5, 
      map: [
        '#########E#########',
        '#...3#.G.....#2...#',
        '#.#..#.#.#.#.#..#.#',
        '#.#.##.......##.#.#',
        '#...o#.##.##.#o...#',
        '#....#...G...#....#',
        '##b###.......###a##',
        '#.................#',
        '#.#.###.#.#.###.#.#',
        ' ..1.....P........ ',
        '#.#.###.#.#.###.#.#',
        '#o.......#...G...o#',
        '###################'] },
    { nama: 'Bilik Ejaan', en: 'eja perkataan', wall: '#f3d27a', wallD: '#b88a1c', key: 7, 
      map: [
        '#########E#########',
        '#2.#.#...G...#.#.3#',
        '#..#.#.#####.#.#..#',
        '#.##.#.......#.##.#',
        '#....#.##.##.#....#',
        '#o##.#...G...#.##o#',
        '####a#.......#b####',
        '#.....#.....#.....#',
        '#.###...###...###.#',
        ' .1..#...P...#.... ',
        '#.###...###...###.#',
        '#o.......#...G...o#',
        '###################'] },
    { nama: 'Bilik Gelap', en: 'semua sekali', wall: '#a9bedc', wallD: '#44618d', key: 2, dark: true, 
      map: [
        '#########E#########',
        '#..2.#.......#.3..#',
        '#.##.#.#.G.#.#.##.#',
        '#.#..#.#####.#..#.#',
        '#...##.......##...#',
        '#o#..#.##.##.#..#o#',
        '###a##...G...##b###',
        '#.......#.#.......#',
        '#.##.##.#.#.##.##.#',
        ' .1......P......o. ',
        '#.##.##.#.#.##.##.#',
        '#o.......#...G...o#',
        '###################'] }
  ];
  var QS = new URLSearchParams(location.search);

  /* ---------- kanvas ---------- */
  var cv = document.getElementById('cv'), hero = document.getElementById('heroCv');
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * DPR; cv.height = H * DPR;
  var mainCtx = cv.getContext('2d'), ctx = mainCtx;
  var heroCtx = hero.getContext('2d');
  hero.width = 380 * DPR; hero.height = 260 * DPR;

  /* ---------- bunyi ---------- */
  var ac = null, muted = false;
  try { muted = localStorage.getItem('labirin-jawi-mute') === '1'; } catch (e) {}
  function audioInit() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function toneAt(f1, f2, t, dur, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  function tone(f1, f2, dur, type, vol, delay) { if (!ac || muted) return; toneAt(f1, f2, ac.currentTime + (delay || 0), dur, type, vol); }
  var chompI = 0;
  var SFX = {
    chomp: function () { chompI ^= 1; tone(chompI ? 520 : 390, chompI ? 620 : 300, 0.06, 'triangle', 0.035); },
    power: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, f * 1.5, 0.12, 'square', 0.03, i * 0.05); }); },
    eat: function () { tone(300, 1500, 0.3, 'sawtooth', 0.04); tone(900, 2400, 0.2, 'sine', 0.04, 0.12); },
    hit: function () { tone(500, 60, 0.6, 'sawtooth', 0.06); tone(200, 50, 0.5, 'square', 0.03, 0.1); },
    open: function () { [392, 523, 659].forEach(function (f, i) { tone(f, f * 1.01, 0.25, 'sine', 0.06, i * 0.08); }); },
    correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.07); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.07); }); },
    wrong: function () { tone(220, 90, 0.35, 'sawtooth', 0.05); },
    key: function () { [1568, 1976, 2349].forEach(function (f, i) { tone(f, 0, 0.18, 'sine', 0.05, i * 0.06); }); },
    door: function () { tone(140, 70, 0.35, 'square', 0.05); [659, 880].forEach(function (f, i) { tone(f, 0, 0.3, 'triangle', 0.06, 0.25 + i * 0.1); }); },
    bump: function () { tone(170, 100, 0.1, 'triangle', 0.08); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.075, i * 0.09); }); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
    tap: function () { tone(700, 900, 0.05, 'sine', 0.05); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }
  var mus = { timer: null, next: 0, step: 0 };
  var PROG = [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 11, 14, 19]];
  var BASS = [0, 0, 7, 0, 5, 5, 7, 7];
  function musTick() {
    if (!ac || muted) return;
    var fast = G && G.power > 0, spb = 60 / (fast ? 150 : 118) / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, bar = Math.floor(st / 8) % 4, ch = PROG[bar], k = st % 8, key = G ? ROOMS[G.room].key : 0;
      var base = 261.63 * Math.pow(2, key / 12);
      if (k % 2 === 0 || fast) toneAt(base * Math.pow(2, ch[[0, 2, 1, 3, 2, 1, 3, 2][k]] / 12), 0, mus.next, 0.14, fast ? 'square' : 'triangle', fast ? 0.012 : 0.02);
      if (k % 4 === 0) toneAt(base / 2 * Math.pow(2, (ch[0] + BASS[k]) / 12), 0, mus.next, 0.3, 'sine', 0.05);
      if (k % 4 === 2) toneAt(90, 40, mus.next, 0.06, 'triangle', 0.035);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart() { if (JAWI.muzikLuar || !ac || muted || mus.timer) return; mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50); }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }
  var voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices().filter(function (v) { return /^(ms|id)/i.test(v.lang); }); } catch (e) {} }
  try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
  /* rakaman JawiZ dahulu; suara peranti hanya jika tiada rakaman */
  function speak(w) { if (!muted) JAWI.sebut(w, function () { suaraPeranti(w); }); }
  function suaraPeranti(w) {
    if (muted || !voices.length || w.length < 2) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(w); u.lang = 'ms-MY'; u.rate = 0.85;
      var v = voices.filter(function (x) { return /^ms/i.test(x.lang); })[0] || voices[0]; if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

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
    trace(pts, true);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw) stroke(lw, col);
  }
  function scratch(x, y, w, h, n, col, alpha, ang, u) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.lineCap = 'round'; ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 4.5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3;
      ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    }
    ctx.stroke(); ctx.restore();
  }
  function star4(x, y, r, rot, col, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke(); ctx.restore();
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  var grain = (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) { var v = 80 + Math.random() * 80; d.data[i] = v; d.data[i + 1] = v - 6; d.data[i + 2] = v - 14; d.data[i + 3] = Math.random() < 0.55 ? 0 : 8 + Math.random() * 16; }
    g.putImageData(d, 0, 0); return c;
  })();

  /* ---------- Rimau ---------- */
  function drawClawd(cx, fy, o) {
    var s = o.s || 1, sq = o.sq || 0, face = o.face || 0, t = o.t || 0;
    ctx.save(); ctx.translate(cx, fy); ctx.scale(s * (1 + sq * 0.55), s * (1 - sq));
    if (!o.noShadow) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); for (var k = -20; k < 20; k += 2.4) { ctx.moveTo(k, 2.2); ctx.lineTo(k + 2, 0.6); } ctx.stroke(); ctx.restore(); }
    var lx = [-14, -8.6, 5, 10.4], ph = o.run ? Math.sin(t * 22) : 0;
    ctx.lineWidth = 1.1; ctx.strokeStyle = INK;
    for (var i = 0; i < 4; i++) {
      var lift = o.run ? Math.max(0, (i % 2 ? ph : -ph)) * 3 : 0;
      ctx.fillStyle = CL; ctx.fillRect(lx[i], -10, 3.6, 10 - lift); ctx.strokeRect(lx[i], -10, 3.6, 10 - lift);
    }
    var armUp = o.wave ? Math.sin(t * 14) * 2.5 : 0;
    ctx.fillStyle = CL; ctx.fillRect(-21.5, -21 - armUp, 5, 6.5); ctx.strokeRect(-21.5, -21 - armUp, 5, 6.5);
    ctx.fillRect(16.5, -21 + armUp, 5, 6.5); ctx.strokeRect(16.5, -21 + armUp, 5, 6.5);
    wobRect(-17, -29, 34, 20, 7, 0.45); ctx.fillStyle = CL; ctx.fill();
    ctx.save(); ctx.clip(); scratch(-17, -29, 34, 20, 34, CL_H, 0.55, -0.9, 3); ctx.restore();
    wobRect(-17, -29, 34, 20, 7, 0.45); stroke(1.5, INK);
    var e1 = -6.5 + face * 2, e2 = 6.5 + face * 2, ey = o.look === 'up' ? -1.5 : (o.look === 'down' ? 1.2 : 0);
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    if (o.mood === 'happy') {
      ctx.beginPath(); ctx.moveTo(e1 - 2.6, -19); ctx.lineTo(e1, -22.4); ctx.lineTo(e1 + 2.6, -19); ctx.moveTo(e2 - 2.6, -19); ctx.lineTo(e2, -22.4); ctx.lineTo(e2 + 2.6, -19); ctx.stroke();
    } else if (o.mood === 'hurt') {
      ctx.beginPath(); ctx.moveTo(e1 - 2, -23); ctx.lineTo(e1 + 2, -19); ctx.moveTo(e1 + 2, -23); ctx.lineTo(e1 - 2, -19); ctx.moveTo(e2 - 2, -23); ctx.lineTo(e2 + 2, -19); ctx.moveTo(e2 + 2, -23); ctx.lineTo(e2 - 2, -19); ctx.stroke();
    } else if (o.blink) {
      ctx.fillRect(e1 - 1.5, -20.5, 3, 1.3); ctx.fillRect(e2 - 1.5, -20.5, 3, 1.3);
    } else {
      ctx.fillRect(e1 - 1.4, -24 + ey, 2.9, 6.2); ctx.fillRect(e2 - 1.4, -24 + ey, 2.9, 6.2);
      ctx.fillStyle = '#fff'; ctx.fillRect(e1 - 0.6, -23.3 + ey, 1, 1.5); ctx.fillRect(e2 - 0.6, -23.3 + ey, 1, 1.5);
    }
    JAWI.rimau(ctx, -17, -29, 34, 20, INK);
    if (o.power) { ctx.fillStyle = PINK; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(e1 - 2, -15, 3, 1.6, 0, 0, 6.3); ctx.ellipse(e2 + 2, -15, 3, 1.6, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }

  /* ---------- Si Comot (tompok dakwat) ---------- */
  var GCOL = ['#2e2620', '#2c3e6b', '#5a2d58'];
  function drawComot(x, y, g, tt) {
    var r = 15, mode = g.state, fr = mode === 'scared', flash = fr && G.power < 1.6 && Math.floor(tt * 8) % 2;
    ctx.save(); ctx.translate(x, y + Math.sin(tt * 6 + g.i) * 1.5);
    if (g.frozen > 0) ctx.translate(Math.sin(tt * 60) * 0.8, 0);
    if (mode !== 'eaten') {
      ctx.beginPath();
      ctx.moveTo(-r, 2);
      for (var a = Math.PI; a <= Math.PI * 2 + 0.01; a += 0.25) { var rr = r + Math.sin(a * 5 + tt * 7 + g.i) * 1.3; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 1.05 + 2); }
      for (var k = 0; k <= 6; k++) { var px = r - k * (2 * r / 6), py = r + 1 + ((k % 2) ? -4 : 0) + Math.sin(tt * 12 + k + g.i) * 1.6; ctx.lineTo(px, py); }
      ctx.closePath();
      ctx.fillStyle = fr ? (flash ? '#fff' : '#cfe0f4') : (g.frozen > 0 ? '#9fb7d8' : GCOL[g.i % 3]);
      ctx.fill();
      if (fr) { ctx.setLineDash([3, 3]); stroke(1.4, INK); ctx.setLineDash([]); } else stroke(1.4, INK);
      if (!fr) { ctx.save(); ctx.clip(); scratch(-r, -r, r * 2, r * 2, 26, '#fff', 0.18, -0.8, g.i * 3); ctx.restore(); }
      /* titisan dakwat kecil di belakang */
      if (!fr && g.frozen <= 0) { ctx.fillStyle = GCOL[g.i % 3]; ctx.beginPath(); ctx.arc(-g.dx * 17, -g.dy * 17 + 6, 2.2, 0, 6.3); ctx.fill(); }
    }
    var ex = g.dx * 2.4, ey = g.dy * 2.4;
    if (fr) {
      ctx.fillStyle = INK; ctx.fillRect(-6, -5, 3, 3); ctx.fillRect(3, -5, 3, 3);
      ctx.beginPath(); for (var q = 0; q <= 6; q++) { var qx = -7 + q * 2.33, qy = 4 + (q % 2 ? -2 : 0); if (q) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); } stroke(1.3, INK);
    } else {
      [-5.5, 5.5].forEach(function (sx) {
        ctx.beginPath(); ctx.ellipse(sx, -3, 4.3, 5.3, 0, 0, 6.3); ctx.fillStyle = '#fff'; ctx.fill(); stroke(1, INK);
        ctx.beginPath(); ctx.arc(sx + ex, -3 + ey, 2.1, 0, 6.3); ctx.fillStyle = g.frozen > 0 ? '#44618d' : INK; ctx.fill();
      });
      if (mode !== 'eaten' && g.frozen <= 0) { ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(-3, -8); ctx.moveTo(9, -10); ctx.lineTo(3, -8); stroke(1.6, '#fff'); }
    }
    if (g.frozen > 0) { ctx.font = '600 15px Caveat, cursive'; ctx.fillStyle = '#44618d'; ctx.fillText('z', 12, -14 - (tt * 10 % 6)); ctx.fillText('z', 17, -22 - (tt * 10 % 6)); }
    ctx.restore();
  }

  /* ---------- keadaan permainan ---------- */
  var G = null, best = {};
  try { best = JSON.parse(localStorage.getItem('labirin-jawi-best') || '{}') || {}; } catch (e) { best = {}; }
  var time = 0, shake = 0, parts = [], flyers = [], floats = [], mazeCache = [], toastT = 0;
  var dark = document.createElement('canvas'); dark.width = W; dark.height = H; var dctx = dark.getContext('2d');

  function parseRoom(ri) {
    var R = ROOMS[ri], m = { grid: [], dots: {}, pens: {}, chests: [], doors: {}, exit: null, start: null, gs: [] };
    for (var r = 0; r < ROWS; r++) {
      m.grid.push([]);
      for (var c = 0; c < COLS; c++) {
        var ch = R.map[r][c] || '#';
        m.grid[r].push(ch === '#' ? 1 : 0);
        var k = r + ',' + c;
        if (ch === '.') m.dots[k] = 1;
        else if (ch === 'o') m.pens[k] = 1;
        else if (ch === '1' || ch === '2' || ch === '3') m.chests.push({ n: +ch, r: r, c: c, open: false, openT: 0 });
        else if (ch === 'a' || ch === 'b') m.doors[ch] = { r: r, c: c, open: false, t: 0 };
        else if (ch === 'E') m.exit = { r: r, c: c, open: false, t: 0 };
        else if (ch === 'P') m.start = { r: r, c: c };
        else if (ch === 'G') m.gs.push({ r: r, c: c });
      }
    }
    m.chests.sort(function (a, b) { return a.n - b.n; });
    return m;
  }
  function wrapC(c) { return (c + COLS) % COLS; }
  function blocked(m, r, c, who) {
    c = wrapC(c);
    if (r < 0 || r >= ROWS) return true;
    if (m.grid[r][c]) return true;
    var d;
    for (var k in m.doors) { d = m.doors[k]; if (d.r === r && d.c === c && !d.open) return true; }
    if (m.exit.r === r && m.exit.c === c) return who === 'g' || !m.exit.open;
    return false;
  }
  function doorAt(m, r, c) { c = wrapC(c); for (var k in m.doors) { var d = m.doors[k]; if (d.r === r && d.c === c) return k; } return m.exit.r === r && m.exit.c === c ? 'E' : null; }

  /* semakan peta: pintu & peti boleh dicapai mengikut susunan */
  function reach(m, open) {
    var seen = {}, q = [[m.start.r, m.start.c]], save = {};
    for (var k in m.doors) { save[k] = m.doors[k].open; m.doors[k].open = open.indexOf(k) >= 0; }
    seen[m.start.r + ',' + m.start.c] = 1;
    while (q.length) { var p = q.shift(); DLIST.forEach(function (d) { var nr = p[0] + DIRS[d][1], nc = wrapC(p[1] + DIRS[d][0]), kk = nr + ',' + nc; if (!seen[kk] && !blocked(m, nr, nc, 'g')) { seen[kk] = 1; q.push([nr, nc]); } }); }
    for (k in m.doors) m.doors[k].open = save[k];
    return seen;
  }
  function checkMaps() {
    var bad = [];
    ROOMS.forEach(function (R, i) {
      var m = parseRoom(i), s0 = reach(m, []), s1 = reach(m, ['a']), s2 = reach(m, ['a', 'b']), ch = m.chests;
      function has(s, o) { return !!s[o.r + ',' + o.c]; }
      var ok = R.map.every(function (row) { return row.length === COLS; }) && ch.length === 3 && has(s0, ch[0]) && !has(s0, ch[1]) && !has(s0, ch[2]) && has(s1, ch[1]) && !has(s1, ch[2]) && has(s2, ch[2]) && s0[(m.exit.r + 1) + ',' + m.exit.c];
      if (!ok) bad.push(i + 1);
    });
    return bad;
  }

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var EJA = /^[ابتثجحخدذرزسشصضطظعغفقكلمنوهيءأؤئىةچڠڤݢڽۏ]+$/;
  function kad(q, n) { return q.gambar ? '<img class="gbr" src="' + q.gambar + '" alt="">' : n || ''; }
  /* tiga peti soalan bacaan, kemudian satu ejaan Jawi di pintu keluar */
  function mkQuestions(ri, lv) {
    var had = JAWI.nilai(3, 4, 5), qs = [];
    for (var i = 0; i < 3; i++) { var q = JAWI.soal(lv, lv === 'sukar' ? 4 : 3); q.type = 'pilih'; qs.push(q); }
    var e = JAWI.soal(lv, 3, { arah: 'jawi', saring: function (k) { return EJA.test(k.jawi) && k.jawi.length >= 3 && k.jawi.length <= had; } });
    var tambah = lv === 'sukar' ? shuffle('بتنرسدکݢچڠ'.split('').filter(function (x) { return e.jawi.indexOf(x) < 0; })).slice(0, 2) : [];
    e.type = 'eja'; e.w = e.jawi; e.tiles = shuffle(e.jawi.split('').concat(tambah)); qs.push(e);
    return qs;
  }

  var HATI = JAWI.nilai(5, 4, 3);
  JAWI.satuButang('.lv', 'data-lv', JAWI.nilai('mudah', 'mudah', 'sukar'));
  function newGame(lv) {
    G = { lv: lv, room: 0, score: 0, first: 0, asked: 0, hits: 0, dict: [], state: 'intro', power: 0 };
    var start = +(QS.get('bilik') || 1) - 1; if (start > 0 && start < ROOMS.length) G.room = start;
    loadRoom();
  }
  function loadRoom() {
    var m = parseRoom(G.room);
    G.m = m; G.hearts = HATI; G.keys = 0; G.qs = mkQuestions(G.room, G.lv); G.escaped = false; G.escT = 0; G.power = 0; G.lampT = 0;
    JAWI.mula(); G.roomFirst = 0; G.roomHits = 0; G.modeT = 0; G.inv = 0;
    G.dotsLeft = Object.keys(m.dots).length;
    var nG = JAWI.nilai(1, 2, 3);
    var sp = JAWI.nilai(1.8 + G.room * 0.08, 2.8 + G.room * 0.15, 3.9 + G.room * 0.2);
    G.p = { r: m.start.r, c: m.start.c, d: null, want: null, prog: 0, sp: 4.7, face: 0, look: '', t: 0, mood: '', moodT: 0 };
    G.gh = m.gs.slice(0, nG).map(function (s, i) { return { i: i, r: s.r, c: s.c, sr: s.r, sc: s.c, d: null, prog: 0, sp: sp, state: 'chase', wait: 1.6 + i * 2.6, frozen: 0, dx: 0, dy: 1 }; });
    mazeCache = buildMaze(G.room);
    parts = []; flyers = []; floats = [];
    hud();
    G.state = 'intro';
    showIntro();
  }

  /* ---------- labirin dilukis sekali (3 bingkai getar tinta) ---------- */
  function buildMaze(ri) {
    var R = ROOMS[ri], m = parseRoom(ri), out = [];
    for (var f = 0; f < 3; f++) {
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var keep = ctx; ctx = c.getContext('2d'); seed = f + ri * 11;
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      var vg = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H / 2, W * 0.65);
      vg.addColorStop(0, 'rgba(255,253,246,0.75)'); vg.addColorStop(1, 'rgba(214,204,186,0.5)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
      /* titik grid pensel di lantai */
      ctx.fillStyle = 'rgba(46,38,32,0.08)';
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) if (!m.grid[r][cc]) { ctx.fillRect(cc * T + 2, r * T + 2, 1.4, 1.4); }
      var inset = 4;
      for (r = 0; r < ROWS; r++) for (cc = 0; cc < COLS; cc++) {
        if (!m.grid[r][cc]) continue;
        var wl = !(cc > 0 && m.grid[r][cc - 1]), wr = !(cc < COLS - 1 && m.grid[r][cc + 1]), wu = !(r > 0 && m.grid[r - 1][cc]), wd = !(r < ROWS - 1 && m.grid[r + 1][cc]);
        var x0 = cc * T + (wl ? inset : 0), x1 = (cc + 1) * T - (wr ? inset : 0), y0 = r * T + (wu ? inset : 0), y1 = (r + 1) * T - (wd ? inset : 0);
        ctx.fillStyle = R.wall; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      /* arsiran */
      ctx.save(); ctx.beginPath();
      for (r = 0; r < ROWS; r++) for (cc = 0; cc < COLS; cc++) if (m.grid[r][cc]) ctx.rect(cc * T, r * T, T, T);
      ctx.clip(); scratch(0, 0, W, H, 2600, R.wallD, 0.45, -0.9, 7 + f); ctx.restore();
      /* garis tepi tinta */
      for (r = 0; r < ROWS; r++) for (cc = 0; cc < COLS; cc++) {
        if (!m.grid[r][cc]) continue;
        var L = cc * T, Rr = (cc + 1) * T, U = r * T, D = (r + 1) * T, u = r * 31 + cc * 7;
        var gl = cc > 0 && m.grid[r][cc - 1], gr = cc < COLS - 1 && m.grid[r][cc + 1], gu = r > 0 && m.grid[r - 1][cc], gd = r < ROWS - 1 && m.grid[r + 1][cc];
        if (!gu && r > 0) inkLine(L + (gl ? 0 : inset), U + inset, Rr - (gr ? 0 : inset), U + inset, u, 0.9, 1.6);
        if (!gd && r < ROWS - 1) inkLine(L + (gl ? 0 : inset), D - inset, Rr - (gr ? 0 : inset), D - inset, u + 1, 0.9, 1.6);
        if (!gl && cc > 0) inkLine(L + inset, U + (gu ? 0 : inset), L + inset, D - (gd ? 0 : inset), u + 2, 0.9, 1.6);
        if (!gr && cc < COLS - 1) inkLine(Rr - inset, U + (gu ? 0 : inset), Rr - inset, D - (gd ? 0 : inset), u + 3, 0.9, 1.6);
      }
      wobRect(2, 2, W - 4, H - 4, 99, 0.8); stroke(2, INK);
      /* tulisan tangan nama bilik di dinding bawah */
      ctx.font = '700 22px Caveat, cursive'; ctx.fillStyle = R.wallD; ctx.textAlign = 'center';
      ctx.fillText(R.nama + ' · ' + R.en, W / 2, H - 13);
      out.push(c); ctx = keep;
    }
    return out;
  }

  /* ---------- gerak grid (gaya Pac-Man) ---------- */
  function canGo(ent, d, who) { if (!d) return false; return !blocked(G.m, ent.r + DIRS[d][1], ent.c + DIRS[d][0], who); }
  function stepEnt(ent, dt, who, choose) {
    var move = ent.sp * dt, guard = 0;
    while (move > 0 && guard++ < 6) {
      if (ent.prog === 0) {
        choose(ent);
        if (!ent.d || !canGo(ent, ent.d, who)) { ent.d = null; return; }
      }
      var need = 1 - ent.prog, st = Math.min(need, move);
      ent.prog += st; move -= st;
      if (ent.prog >= 1 - 1e-6) {
        ent.r += DIRS[ent.d][1]; ent.c = wrapC(ent.c + DIRS[ent.d][0]); ent.prog = 0;
        if (who === 'p') arrive();
        if (G.state !== 'main') return;
      }
    }
  }
  function pos(ent) {
    var d = ent.d ? DIRS[ent.d] : [0, 0], x = ent.c + d[0] * ent.prog, y = ent.r + d[1] * ent.prog;
    if (x > COLS - 0.5) x -= COLS; if (x < -0.5) x += COLS;
    return { x: (x + 0.5) * T, y: (y + 0.5) * T, tx: x, ty: y };
  }
  var bumpT = 0;
  function choosePlayer(p) {
    if (p.want && canGo(p, p.want, 'p')) p.d = p.want;
    else if (p.want && !p.d) bumpCheck(p, p.want);
    else if (p.d && !canGo(p, p.d, 'p')) { bumpCheck(p, p.d); p.d = null; }
  }
  function bumpCheck(p, d) {
    var nr = p.r + DIRS[d][1], nc = p.c + DIRS[d][0], k = doorAt(G.m, nr, nc);
    if (!k || bumpT > 0) return;
    bumpT = 2.2; sfx('bump'); p.mood = 'hurt'; p.moodT = 0.3;
    if (k === 'a') toast('Pintu <b style="color:' + KEYA + '">merah</b> berkunci. Buka peti dulu!');
    else if (k === 'b') toast('Pintu <b style="color:' + KEYB + '">biru</b> perlukan kunci biru. Cari peti kedua!');
    else if (!G.m.exit.open) toast('Pintu KELUAR perlukan kunci emas 🔑 (' + G.keys + '/3)');
  }
  function chooseGhost(g) {
    var p = G.p, opts = DLIST.filter(function (d) { return canGo(g, d, 'g'); });
    if (!opts.length) { g.d = null; return; }
    var noRev = opts.filter(function (d) { return d !== OPP[g.d]; }); if (noRev.length) opts = noRev;
    var tr, tc;
    if (g.state === 'eaten') { tr = g.sr; tc = g.sc; }
    else if (g.state === 'scared') { g.d = opts[Math.floor(Math.random() * opts.length)]; setGD(g); return; }
    else {
      var scatter = (G.modeT % 24) < 6;
      if (scatter) { tr = [0, 0, ROWS][g.i % 3]; tc = [0, COLS, 0][g.i % 3]; }
      else if (g.i === 1 && p.d) { tr = p.r + DIRS[p.d][1] * 3; tc = p.c + DIRS[p.d][0] * 3; }
      else if (g.i === 2 && Math.hypot(g.r - p.r, g.c - p.c) < 5) { tr = ROWS; tc = 0; }
      else { tr = p.r; tc = p.c; }
      if (Math.random() < JAWI.nilai(0.4, 0.22, 0.08)) { g.d = opts[Math.floor(Math.random() * opts.length)]; setGD(g); return; }
    }
    var bestD = opts[0], bd = 1e9;
    opts.forEach(function (d) { var nr = g.r + DIRS[d][1], nc = g.c + DIRS[d][0], dd = (nr - tr) * (nr - tr) + (nc - tc) * (nc - tc); if (dd < bd) { bd = dd; bestD = d; } });
    g.d = bestD; setGD(g);
  }
  function setGD(g) { if (g.d) { g.dx = DIRS[g.d][0]; g.dy = DIRS[g.d][1]; } }

  function arrive() {
    var p = G.p, m = G.m, k = p.r + ',' + p.c, px = (p.c + 0.5) * T, py = (p.r + 0.5) * T;
    if (m.dots[k]) { delete m.dots[k]; G.dotsLeft--; addScore(10); sfx('chomp'); burst(px, py, 4, 'dot'); if (!G.dotsLeft) { addScore(500); floatText(px, py - 20, 'Semua titik! +500', GOLD); sfx('win'); } }
    if (m.pens[k]) { delete m.pens[k]; addScore(50); G.power = JAWI.nilai(11, 8, 6); G.combo = 0; sfx('power'); burst(px, py, 14, 'star'); G.gh.forEach(function (g) { if (g.state === 'chase') { g.state = 'scared'; if (g.d && g.prog > 0) reverse(g); } }); floatText(px, py - 22, 'Pemadam!', PINK); p.mood = 'happy'; p.moodT = 0.8; }
    m.chests.forEach(function (c) { if (!c.open && c.r === p.r && c.c === p.c) openChest(c); });
    if (m.exit.open && p.r === m.exit.r && p.c === m.exit.c && !G.escaped) openSpell();
    hud();
  }
  function reverse(g) { var d = OPP[g.d]; g.r += DIRS[g.d][1]; g.c = wrapC(g.c + DIRS[g.d][0]); g.prog = 1 - g.prog; g.d = d; setGD(g); }

  function update(dt) {
    time += dt; seed = Math.floor(time * 7);
    if (shake > 0) shake = Math.max(0, shake - dt * 2.2);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) document.getElementById('toast').hidden = true; }
    parts = parts.filter(function (q) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; q.vx *= 0.96; return q.life > 0; });
    floats = floats.filter(function (f) { f.life -= dt; f.y -= 30 * dt; return f.life > 0; });
    if (!G) return;
    var m = G.m;
    m.chests.forEach(function (c) { if (c.open) c.openT = Math.min(1, c.openT + dt * 3); });
    for (var k in m.doors) if (m.doors[k].open) m.doors[k].t = Math.min(1, m.doors[k].t + dt * 2);
    if (m.exit.open) m.exit.t = Math.min(1, m.exit.t + dt * 2);
    flyers = flyers.filter(function (f) { f.t += dt / f.dur; if (f.t >= 1) { f.done(); return false; } if (Math.random() < 0.6) parts.push({ x: lerpF(f, f.t).x, y: lerpF(f, f.t).y, vx: 0, vy: 0, life: 0.4, max: 0.4, type: 'spark', col: f.col }); return true; });
    if (G.state === 'lolos') {
      G.escT += dt; G.p.t += dt;
      if (G.escT > 1.6 && !G.escShown) { G.escShown = true; roomClear(); }
      return;
    }
    if (G.state !== 'main') return;
    var p = G.p;
    p.t += dt; G.modeT += dt; if (bumpT > 0) bumpT -= dt; if (p.moodT > 0) { p.moodT -= dt; if (p.moodT <= 0) p.mood = ''; }
    if (G.inv > 0) G.inv -= dt;
    if (G.power > 0) { G.power -= dt; if (G.power <= 0) { G.power = 0; G.gh.forEach(function (g) { if (g.state === 'scared') g.state = 'chase'; }); } }
    if (p.want && p.d && p.want === OPP[p.d] && p.prog > 0) { p.r += DIRS[p.d][1]; p.c = wrapC(p.c + DIRS[p.d][0]); p.prog = 1 - p.prog; p.d = p.want; }
    stepEnt(p, dt, 'p', choosePlayer);
    if (G.state !== 'main') return;
    if (p.d) { p.face = DIRS[p.d][0]; p.look = p.d === 'up' ? 'up' : (p.d === 'down' ? 'down' : ''); }
    var pp = pos(p);
    G.gh.forEach(function (g) {
      if (g.wait > 0) { g.wait -= dt; return; }
      if (g.frozen > 0) { g.frozen -= dt; return; }
      var base = g.state === 'eaten' ? 9 : (g.state === 'scared' ? 2.4 : g.sp0 || g.sp);
      g.sp0 = g.sp0 || g.sp; g.sp = base;
      stepEnt(g, dt, 'g', chooseGhost);
      g.sp = g.sp0;
      if (g.state === 'eaten' && g.r === g.sr && g.c === g.sc && g.prog === 0) { g.state = G.power > 0 ? 'chase' : 'chase'; }
      var gp = pos(g), dd = Math.hypot(gp.x - pp.x, gp.y - pp.y);
      if (Math.abs(gp.x - pp.x) > W / 2) dd = 999;
      if (dd < T * 0.62) {
        if (g.state === 'scared') { g.state = 'eaten'; G.combo = (G.combo || 0) + 1; var pts = 100 * Math.pow(2, G.combo); addScore(pts); sfx('eat'); burst(gp.x, gp.y, 18, 'erase'); floatText(gp.x, gp.y - 18, 'Padam! +' + pts, PINK); p.mood = 'happy'; p.moodT = 0.7; }
        else if (g.state === 'chase' && G.inv <= 0 && g.frozen <= 0) caught(gp);
      }
    });
  }
  function lerpF(f, t) { var e = t * t * (3 - 2 * t), mx = (f.x0 + f.x1) / 2, my = Math.min(f.y0, f.y1) - 90; var a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e; return { x: a * f.x0 + b * mx + c * f.x1, y: a * f.y0 + b * my + c * f.y1 }; }

  function caught(gp) {
    if (G.state !== 'main') return;
    G.hearts--; G.hits++; G.roomHits++; shake = 1; sfx('hit');
    var pp = pos(G.p); burst(pp.x, pp.y, 26, 'splat'); G.p.mood = 'hurt';
    G.state = 'tangkap'; hud();
    setTimeout(function () {
      if (!G || G.state !== 'tangkap') return;
      if (G.hearts <= 0) { G.state = 'kalah'; musicStop(); sfx('over'); showLose(); return; }
      toast('Alamak! Si Comot tangkap Rimau. Nyawa tinggal ' + G.hearts + '.');
      resetPositions(); G.inv = 2; G.state = 'main';
    }, 1100);
  }
  function resetPositions() {
    var m = G.m, p = G.p; p.r = m.start.r; p.c = m.start.c; p.d = null; p.want = null; p.prog = 0; p.mood = '';
    G.gh.forEach(function (g) { g.r = g.sr; g.c = g.sc; g.d = null; g.prog = 0; g.state = 'chase'; g.wait = 1.2 + g.i * 1.5; g.frozen = 0; });
    G.power = 0;
  }

  /* ---------- kesan ---------- */
  function burst(x, y, n, type) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, s = type === 'dot' ? 40 + Math.random() * 40 : 80 + Math.random() * 160;
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (type === 'confetti' ? 120 : 0), g: type === 'confetti' || type === 'erase' ? 300 : 0, life: 0.5 + Math.random() * 0.6, max: 1, type: type, r: 2 + Math.random() * 4, col: ['#d9534a', '#3f7fc4', GOLD, '#6fa83c', PINK][i % 5], rot: Math.random() * 6 });
    }
  }
  function floatText(x, y, s, col) { floats.push({ x: x, y: y, s: s, col: col || INK, life: 1.2 }); }
  function addScore(n) { G.score += n; }
  function toast(html) { var t = document.getElementById('toast'); t.innerHTML = html; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; toastT = 2.6; }

  /* ---------- lukisan ---------- */
  function draw() {
    ctx = mainCtx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!G) return;
    var sx = shake > 0 ? (Math.random() - 0.5) * 12 * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * 12 * shake : 0;
    ctx.save(); ctx.translate(sx, sy);
    ctx.drawImage(mazeCache[Math.floor(time * 4) % 3], 0, 0, W, H);
    drawWorld(G, time);
    ctx.restore();
    if (ROOMS[G.room].dark && !G.escaped) drawDark();
    drawFx();
  }
  function drawWorld(g0, tt) {
    var m = g0.m, k, r, c;
    /* titik dakwat */
    ctx.fillStyle = INK;
    for (k in m.dots) { var a = k.split(','); r = +a[0]; c = +a[1]; ctx.beginPath(); ctx.arc((c + 0.5) * T + jt(r, c) * 0.8, (r + 0.5) * T + jt(c, r) * 0.8, 3.1, 0, 6.3); ctx.fill(); }
    /* pemadam */
    for (k in m.pens) {
      a = k.split(','); r = +a[0]; c = +a[1];
      var x = (c + 0.5) * T, y = (r + 0.5) * T, s = 1 + Math.sin(tt * 6) * 0.12;
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5 + Math.sin(tt * 3) * 0.15); ctx.scale(s, s);
      rrect(-11, -6, 22, 12, 3); ctx.fillStyle = PINK; ctx.fill(); stroke(1.4, INK);
      ctx.fillStyle = '#fff'; ctx.fillRect(-11, -6, 7, 12); ctx.strokeRect(-11, -6, 7, 12);
      ctx.restore(); star4(x + 12, y - 12, 3 + Math.sin(tt * 5) * 1.2, tt, GOLD, 1.2);
    }
    /* pintu berwarna */
    for (k in m.doors) {
      var d = m.doors[k], dx = d.c * T, dy = d.r * T, col = k === 'a' ? KEYA : KEYB, e = d.t;
      if (e >= 1) continue;
      ctx.save(); ctx.globalAlpha = 1 - e; ctx.translate(dx + T / 2, dy + T / 2); ctx.scale(1 - e * 0.4, 1 - e * 0.9);
      wobRect(-T / 2 + 3, -T / 2 + 3, T - 6, T - 6, d.r + 5, 0.6); ctx.fillStyle = col; ctx.fill(); stroke(1.6, INK);
      ctx.save(); ctx.clip(); scratch(-T / 2, -T / 2, T, T, 40, '#fff', 0.35, -0.9, 4); ctx.restore();
      ctx.fillStyle = PAPER2; ctx.beginPath(); ctx.arc(0, -3, 4.6, 0, 6.3); ctx.fill(); ctx.fillRect(-2, -1, 4, 9); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -3, 4.6, 0, 6.3); ctx.stroke();
      ctx.restore();
    }
    /* pintu keluar */
    var ex = m.exit, xx = ex.c * T, yy = ex.r * T;
    ctx.save();
    wobRect(xx - 6, yy + 1, T + 12, T - 1, 3, 0.5); ctx.fillStyle = ex.open ? '#cfe6b0' : '#7c5a3a'; ctx.fill(); stroke(1.8, INK);
    if (!ex.open) {
      inkLine(xx + T / 2, yy + 4, xx + T / 2, yy + T, 4, 0.4, 1.2);
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(xx + 8 + i * 12, yy + 24, 4, 0, 6.3); ctx.fillStyle = i < g0.keys ? [KEYA, KEYB, GOLD][i] : '#4a3523'; ctx.fill(); stroke(1, INK); }
      ctx.font = '700 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#f3e6c4'; ctx.textAlign = 'center'; ctx.fillText('KELUAR', xx + T / 2, yy + 13);
    } else {
      ctx.globalAlpha = 0.5 + Math.sin(tt * 5) * 0.3;
      for (i = 0; i < 4; i++) star4(xx + 6 + i * 10, yy + 10 + (i % 2) * 12, 3, tt + i, GOLD, 1.4);
      ctx.globalAlpha = 1; ctx.font = '700 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#3f6b22'; ctx.textAlign = 'center'; ctx.fillText('KELUAR', xx + T / 2, yy + 36);
    }
    ctx.restore();
    /* peti */
    m.chests.forEach(function (ch) {
      var x = (ch.c + 0.5) * T, y = (ch.r + 0.5) * T + 4, bob = ch.open ? 0 : Math.sin(tt * 3 + ch.n) * 2, col = [KEYA, KEYB, GOLD][ch.n - 1];
      ctx.save(); ctx.translate(x, y + bob);
      if (!ch.open) { ctx.save(); ctx.globalAlpha = 0.25 + Math.sin(tt * 4 + ch.n) * 0.12; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -2, 20, 0, 6.3); ctx.fill(); ctx.restore(); }
      wobRect(-13, -6, 26, 15, ch.n, 0.4); ctx.fillStyle = '#b5773e'; ctx.fill(); stroke(1.4, INK);
      ctx.save(); ctx.translate(-13, -6); ctx.rotate(-ch.openT * 1.1);
      wobRect(0, -8, 26, 9, ch.n + 3, 0.4); ctx.fillStyle = '#c98a4b'; ctx.fill(); stroke(1.4, INK); ctx.restore();
      ctx.fillStyle = col; ctx.fillRect(-3, -4, 6, 6); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(-3, -4, 6, 6);
      if (!ch.open) { ctx.font = '800 15px Geist, sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('?', 0, -17 + Math.sin(tt * 5) * 2); }
      else { ctx.globalAlpha = 1 - ch.openT * 0.5; star4(0, -14, 4, tt * 2, GOLD, 1.3); }
      ctx.restore();
    });
    /* Si Comot */
    g0.gh.forEach(function (g) { var gp = pos(g); drawComot(gp.x, gp.y, g, tt); });
    /* Rimau */
    var p = g0.p, pp = pos(p), fy = pp.y + 15, extra = 0;
    if (g0.state === 'lolos') { fy -= Math.min(1, g0.escT / 1.2) * 60; extra = Math.min(1, g0.escT / 1.2); }
    var blinkOn = g0.inv > 0 && Math.floor(tt * 12) % 2;
    if (!blinkOn) {
      if (g0.power > 0) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = PINK; ctx.beginPath(); ctx.arc(pp.x, pp.y, 20 + Math.sin(tt * 10) * 2, 0, 6.3); ctx.fill(); ctx.restore(); }
      ctx.save(); if (extra) ctx.globalAlpha = 1 - Math.max(0, extra - 0.6) * 2.5;
      drawClawd(pp.x, fy, { s: 0.9, face: p.face, look: p.look, run: !!p.d || g0.state === 'lolos', t: p.t, blink: Math.sin(tt * 1.7) > 0.985, mood: g0.state === 'tangkap' ? 'hurt' : (g0.state === 'lolos' ? 'happy' : p.mood), wave: g0.state === 'lolos', power: g0.power > 0, sq: p.d ? Math.sin(p.t * 22) * 0.03 : Math.sin(tt * 3) * 0.02 });
      ctx.restore();
    }
  }
  function drawDark() {
    var p = G.p, pp = pos(p), rad = (G.power > 0 ? 5.2 : 3.1) * T + Math.sin(time * 3) * 4;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = 'rgba(20,18,30,0.94)'; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    function hole(x, y, r) { var g = dctx.createRadialGradient(x, y, r * 0.35, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x, y, r, 0, 6.3); dctx.fill(); }
    hole(pp.x, pp.y, rad);
    G.m.chests.forEach(function (c) { if (!c.open) hole((c.c + 0.5) * T, (c.r + 0.5) * T, T * 0.75 + Math.sin(time * 4 + c.n) * 4); });
    for (var k in G.m.pens) { var a = k.split(','); hole((+a[1] + 0.5) * T, (+a[0] + 0.5) * T, T * 0.5); }
    hole((G.m.exit.c + 0.5) * T, (G.m.exit.r + 0.5) * T, T * 0.8);
    dctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(dark, 0, 0, W, H);
    /* mata Si Comot bersinar dalam gelap */
    G.gh.forEach(function (g) {
      var gp = pos(g); if (Math.hypot(gp.x - pp.x, gp.y - pp.y) < rad * 0.8) return;
      ctx.fillStyle = g.state === 'scared' ? '#cfe0f4' : '#fff6c8';
      [-5.5, 5.5].forEach(function (sx) { ctx.beginPath(); ctx.ellipse(gp.x + sx, gp.y - 3, 3.4, 4.2, 0, 0, 6.3); ctx.fill(); });
      ctx.fillStyle = '#d9534a'; [-5.5, 5.5].forEach(function (sx) { ctx.beginPath(); ctx.arc(gp.x + sx + g.dx * 1.6, gp.y - 3 + g.dy * 1.6, 1.6, 0, 6.3); ctx.fill(); });
    });
  }
  function drawFx() {
    parts.forEach(function (q) {
      var a = Math.max(0, q.life / (q.max || 1));
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.4);
      if (q.type === 'dot') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(q.x, q.y, 1.4, 0, 6.3); ctx.fill(); }
      else if (q.type === 'star') star4(q.x, q.y, q.r + 1, q.rot + time * 4, GOLD, 1.4);
      else if (q.type === 'splat') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 1.1, 0, 6.3); ctx.fill(); }
      else if (q.type === 'erase') { ctx.fillStyle = PINK; ctx.fillRect(q.x, q.y, q.r, q.r * 0.7); ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.strokeRect(q.x, q.y, q.r, q.r * 0.7); }
      else if (q.type === 'confetti') { ctx.translate(q.x, q.y); ctx.rotate(q.rot + time * 6); ctx.fillStyle = q.col; ctx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.strokeRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); }
      else if (q.type === 'spark') { ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, 2.2 * a, 0, 6.3); ctx.fill(); }
      ctx.restore();
    });
    flyers.forEach(function (f) {
      var p = lerpF(f, f.t);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(f.t * 12); ctx.scale(1.3, 1.3);
      ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineCap = 'round'; keyPath(); ctx.stroke();
      ctx.strokeStyle = f.col; ctx.lineWidth = 3; keyPath(); ctx.stroke();
      ctx.restore();
    });
    floats.forEach(function (f) {
      ctx.save(); ctx.globalAlpha = Math.min(1, f.life * 2); ctx.font = '700 22px Caveat, cursive'; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = PAPER2; ctx.strokeText(f.s, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.s, f.x, f.y); ctx.restore();
    });
  }
  function keyPath() { ctx.beginPath(); ctx.arc(-7, 0, 5, 0, 6.3); ctx.moveTo(-2, 0); ctx.lineTo(11, 0); ctx.moveTo(7, 0); ctx.lineTo(7, 5); ctx.moveTo(10, 0); ctx.lineTo(10, 4); }

  /* ---------- peti & soalan ---------- */
  var sheet = document.getElementById('sheet'), paper = document.getElementById('paper');
  var curQ = null;
  function openChest(ch) {
    G.state = 'soalan'; G.p.d = null; G.p.want = null; sfx('open');
    burst((ch.c + 0.5) * T, (ch.r + 0.5) * T, 12, 'star');
    curQ = { ch: ch, q: G.qs[ch.n - 1], tries: 0 };
    renderQ();
  }
  function openSpell() {
    G.state = 'soalan'; G.p.d = null; G.p.want = null; sfx('open');
    curQ = { ch: null, q: G.qs[3], tries: 0, filled: 0, used: [] };
    renderQ();
  }
  var KEYNAME = ['kunci merah', 'kunci biru', 'kunci emas', 'pintu keluar'];
  function renderQ() {
    var q = curQ.q, n = curQ.ch ? curQ.ch.n : 4, h = '';
    h += '<div class="qhead"><span class="chip k' + n + '">' + (n < 4 ? 'Peti ' + n + ' / 3 · ' + KEYNAME[n - 1] : 'Pintu keluar · soalan akhir') + '</span><span class="tag">' + ROOMS[G.room].nama + '</span></div>';
    if (q.type === 'pilih') {
      h += '<p class="qtext">' + (q.arah === 'jawi' ? 'Cari tulisan Jawi untuk:' : 'Apakah bacaan perkataan ini?') + '</p><div class="pic">' + (q.arah === 'jawi' ? kad(q) : '') + '<span class="word">' + JAWI.html(q.text) + '</span></div>';
      h += opts(q.opts, false);
    } else {
      h += '<p class="qtext">Susun huruf dari kanan untuk buka pintu keluar!</p><div class="pic">' + kad(q) + '<span class="word">' + JAWI.html(q.rumi) + '</span></div>';
      h += '<div class="slots" id="slots" dir="rtl">' + q.w.split('').map(function () { return '<span></span>'; }).join('') + '</div>';
      h += '<div class="tiles" id="tiles" dir="rtl">' + q.tiles.map(function (L, i) { return '<button data-uji="tile" data-i="' + i + '">' + L + '</button>'; }).join('') + '</div>';
    }
    h += '<p class="fb" id="fb" aria-live="polite"></p><div class="confetti" id="conf"></div>';
    paper.innerHTML = h; sheet.hidden = false;
    paper.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    paper.querySelectorAll('.opts button').forEach(function (b) { b.onclick = function () { answer(b); }; });
    paper.querySelectorAll('.tiles button').forEach(function (b) { b.onclick = function () { tileTap(b); }; });
    var f = paper.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }
  function opts(list, emo) {
    return '<div class="opts ' + (emo ? 'emo ' : '') + (list.length === 3 ? 'n3' : '') + '">' + list.map(function (o) { return '<button data-uji="opt" data-v="' + o + '">' + JAWI.html(o) + '</button>'; }).join('') + '</div>';
  }
  function answer(b) {
    if (curQ.done) return;
    var q = curQ.q, v = b.getAttribute('data-v'), fb = document.getElementById('fb');
    if (v === q.ans) {
      b.classList.add('ok'); curQ.done = true;
      fb.className = 'fb ok'; fb.innerHTML = 'Betul! <b>' + JAWI.html(q.rumi) + '</b> = ' + JAWI.html(q.jawi);
      solved();
    } else {
      b.classList.add('no'); curQ.tries++; sfx('wrong'); G.p.mood = 'hurt'; G.p.moodT = 0.6;
      fb.className = 'fb no'; fb.textContent = ['Hampir! Cuba lagi.', 'Bukan yang itu. Tengok titiknya betul-betul!', 'Cuba sekali lagi, Rimau percaya kamu!'][Math.min(2, curQ.tries - 1)];
    }
  }
  function tileTap(b) {
    if (curQ.done) return;
    var q = curQ.q, L = b.textContent, need = q.w[curQ.filled];
    if (L === need) {
      sfx('tap'); b.classList.add('used');
      var s = document.getElementById('slots').children[curQ.filled]; s.textContent = L; s.classList.add('f');
      curQ.filled++;
      if (curQ.filled >= q.w.length) { curQ.done = true; var fb = document.getElementById('fb'); fb.className = 'fb ok'; fb.innerHTML = 'Hebat! <b>' + JAWI.html(q.rumi) + '</b> = ' + JAWI.html(q.jawi); solved(); }
    } else {
      b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sfx('wrong'); curQ.tries++;
      var fb2 = document.getElementById('fb'); fb2.className = 'fb no'; fb2.innerHTML = 'Huruf seterusnya bukan ' + JAWI.html(L) + '. Cuba huruf lain.';
    }
  }
  function confetti() {
    var c = document.getElementById('conf'); if (!c) return;
    for (var i = 0; i < 26; i++) { var e = document.createElement('i'), a = Math.random() * 6.28, d = 120 + Math.random() * 160; e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d * 0.8 - 40 + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); e.style.background = ['#d9534a', '#3f7fc4', '#e2a93b', '#6fa83c', '#f19bb4'][i % 5]; c.appendChild(e); }
  }
  function solved() {
    var q = curQ.q, ch = curQ.ch;
    sfx('correct'); confetti(); speak(q.rumi); JAWI.jawab(q, !curQ.tries);
    G.asked++; if (!curQ.tries) { G.first++; G.roomFirst++; }
    addScore(curQ.tries ? 50 : 150);
    if (!G.dict.some(function (d) { return d.jawi === q.jawi; })) G.dict.push(q);
    G.p.mood = 'happy'; G.p.moodT = 1.6;
    setTimeout(function () {
      sheet.hidden = true;
      if (!G) return;
      if (!ch) { escapeRoom(); return; }
      ch.open = true; G.state = 'main';
      G.gh.forEach(function (g) { g.frozen = 3; });
      var x0 = (ch.c + 0.5) * T, y0 = (ch.r + 0.5) * T, tgt = ch.n === 1 ? G.m.doors.a : (ch.n === 2 ? G.m.doors.b : G.m.exit);
      burst(x0, y0, 20, 'confetti'); sfx('key');
      flyers.push({ x0: x0, y0: y0, x1: (tgt.c + 0.5) * T, y1: (tgt.r + 0.5) * T, t: 0, dur: 1.1, col: [KEYA, KEYB, GOLD][ch.n - 1], done: function () {
        tgt.open = true; G.keys++; sfx('door'); shake = 0.35; burst((tgt.c + 0.5) * T, (tgt.r + 0.5) * T, 22, 'confetti');
        toast(ch.n === 1 ? 'Pintu <b style="color:' + KEYA + '">merah</b> terbuka! Peti kedua ada di sebalik pintu itu.' : ch.n === 2 ? 'Pintu <b style="color:' + KEYB + '">biru</b> terbuka! Cari peti terakhir.' : 'Kunci emas! Pintu <b>KELUAR</b> di atas sudah terbuka. Lari!');
        hud();
      } });
      toast('Si Comot terkaku 3 saat!');
      hud();
    }, 1500);
  }
  function escapeRoom() {
    G.escaped = true; G.state = 'lolos'; G.escT = 0; G.escShown = false; G.p.d = null;
    addScore(300 + G.hearts * 100); sfx('win');
    var ex = G.m.exit; burst((ex.c + 0.5) * T, (ex.r + 0.5) * T + 10, 40, 'confetti');
  }

  /* ---------- kad bilik ---------- */
  function sheetHTML(h) { paper.innerHTML = h; sheet.hidden = false; var b = paper.querySelector('.primary'); if (b) b.focus({ preventScroll: true }); }
  function showIntro() {
    var R = ROOMS[G.room];
    sheetHTML('<p class="tag">Bilik ' + (G.room + 1) + ' / ' + ROOMS.length + ' · ' + R.en + '</p>' +
      '<h2>' + R.nama + '</h2>' +
      '<p>' + (R.dark ? 'Lampu padam! Rimau hanya nampak dekat sekeliling. Ikut cahaya peti dan pemadam, dan perhatikan mata Si Comot yang bersinar.' : 'Pintu bilik ini dikunci dengan tiga kunci. Setiap peti simpan satu perkataan Jawi. Bilik ini untuk <b>' + R.en + '</b>.') + '</p>' +
      '<p class="goal">Peti 1 → pintu merah · Peti 2 → pintu biru · Peti 3 → kunci emas → KELUAR!</p>' +
      '<div class="row"><button class="primary" data-uji="masuk" id="bIn">Masuk bilik ▸</button></div>');
    document.getElementById('bIn').onclick = function () { sheet.hidden = true; G.state = 'main'; audioInit(); musicStart(); toast('Cari peti pertama!'); };
  }
  function kamus(q) { return '<button data-say="' + q.rumi + '"><span>' + JAWI.html(q.jawi) + '</span><em>' + JAWI.html(q.rumi) + '</em></button>'; }
  function roomClear() {
    JAWI.tamat();
    var last = G.room === ROOMS.length - 1;
    var words = G.qs.map(kamus).join('');
    sheetHTML('<span class="stamp">LOLOS!</span><h2>' + ROOMS[G.room].nama + ' selesai</h2>' +
      '<p>Nyawa tinggal ' + G.hearts + ' · Betul cubaan pertama ' + G.roomFirst + '/4 · Skor ' + G.score + '</p>' +
      '<p class="tag">Perkataan di bilik ini</p><div class="words">' + words + '</div>' +
      '<div class="row"><button class="primary" id="bNext" data-uji="seterusnya">' + (last ? 'Lihat keputusan ▸' : 'Bilik seterusnya ▸') + '</button></div><div class="confetti" id="conf"></div>');
    confetti();
    paper.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    document.getElementById('bNext').onclick = function () {
      sheet.hidden = true;
      if (last) { finish(); return; }
      G.room++; loadRoom();
    };
  }
  function showLose() {
    sheetHTML('<span class="stamp bad">ALAMAK!</span><h2>Si Comot tangkap Rimau</h2><p>Jangan risau. Cuba lagi bilik ini; soalan akan ditukar. Petua: makan pemadam merah jambu dulu, kemudian kejar Si Comot.</p>' +
      '<div class="row"><button class="primary" id="bRetry" data-uji="cuba-lagi">Cuba bilik ini lagi</button><button id="bQuit">Menu</button></div>');
    document.getElementById('bRetry').onclick = function () { sheet.hidden = true; G.score = Math.max(0, G.score - 200); loadRoom(); };
    document.getElementById('bQuit').onclick = function () { sheet.hidden = true; toMenu(); };
  }
  function pause(on) {
    if (!G) return;
    if (on && G.state === 'main') {
      G.state = 'jeda'; musicStop();
      sheetHTML('<h2>Jeda</h2><p>Rimau berehat sekejap. Si Comot pun tunggu.</p><div class="row"><button class="primary" id="bRes" data-uji="sambung">Sambung ▸</button><button id="bMenu2">Menu</button></div>');
      document.getElementById('bRes').onclick = function () { pause(false); };
      document.getElementById('bMenu2').onclick = function () { sheet.hidden = true; toMenu(); };
    } else if (!on && G.state === 'jeda') { sheet.hidden = true; G.state = 'main'; musicStart(); }
  }

  function finish() {
    musicStop(); G.state = 'hasil';
    var rate = G.asked ? G.first / G.asked : 0, stars = 1 + (rate >= 0.6 ? 1 : 0) + (rate >= 0.85 && G.hits <= 2 ? 1 : 0);
    var b = best[G.lv] || 0; if (G.score > b) { best[G.lv] = G.score; try { localStorage.setItem('labirin-jawi-best', JSON.stringify(best)); } catch (e) {} }
    document.getElementById('game').hidden = true; document.getElementById('end').hidden = false;
    document.getElementById('eStars').innerHTML = [0, 1, 2].map(function (i) { return '<span class="' + (i < stars ? '' : 'off') + '">★</span>'; }).join('');
    document.getElementById('eMsg').textContent = stars === 3 ? 'Luar biasa! Rimau lolos dari semua bilik dan kamu jawab hampir semua soalan dengan betul pada cubaan pertama.' : stars === 2 ? 'Bagus! Rimau sudah bebas. Main sekali lagi untuk dapat 3 bintang.' : 'Rimau bebas! Ulang kaji kamus di bawah, kemudian cuba lagi untuk lebih banyak bintang.';
    document.getElementById('eScore').textContent = G.score;
    document.getElementById('eFirst').textContent = G.first + '/' + G.asked;
    document.getElementById('eWords').textContent = G.dict.length;
    document.getElementById('eDict').innerHTML = G.dict.map(kamus).join('');
    document.querySelectorAll('#eDict [data-say]').forEach(function (bt) { bt.onclick = function () { speak(bt.getAttribute('data-say')); }; });
    sfx('win'); window.scrollTo({ top: 0 });
  }
  function toMenu() { musicStop(); G = null; curQ = null; document.getElementById('game').hidden = true; document.getElementById('end').hidden = true; document.getElementById('menu').hidden = false; renderBest(); }

  /* ---------- HUD ---------- */
  var KEYSVG = '<svg viewBox="0 0 30 18" class="kX"><circle cx="7" cy="9" r="4.5"/><path d="M11.5 9h15M22 9v5M26 9v4"/></svg>';
  function hud() {
    if (!G) return;
    document.getElementById('hRoom').textContent = 'Bilik ' + (G.room + 1) + ' · ' + ROOMS[G.room].nama;
    document.getElementById('hHearts').innerHTML = Array.from({ length: HATI }, function (_, i) { return i; }).map(function (i) { return '<span class="' + (i < G.hearts ? 'on' : 'off') + '">♥</span>'; }).join('');
    document.getElementById('hKeys').innerHTML = [1, 2, 3].map(function (i) { return KEYSVG.replace('kX', 'k' + i + (G.keys >= i ? ' on' : '')); }).join('');
    document.getElementById('hScore').textContent = G.score;
  }
  function renderBest() {
    ['mudah', 'sukar'].forEach(function (l) { document.getElementById('best-' + l).textContent = best[l] ? 'Skor terbaik: ' + best[l] : ''; });
  }

  /* ---------- kawalan ---------- */
  var KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  window.addEventListener('keydown', function (e) {
    if (!G) return;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (G.state === 'main') pause(true); else if (G.state === 'jeda') pause(false); return; }
    var d = KEYMAP[e.key];
    if (d && G.state === 'main' && sheet.hidden) { G.p.want = d; e.preventDefault(); }
  });
  document.querySelectorAll('#pad button').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); if (G && G.state === 'main') G.p.want = b.getAttribute('data-d'); b.classList.add('on'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('on'); }); });
  });
  var sw = null;
  cv.addEventListener('pointerdown', function (e) { sw = { x: e.clientX, y: e.clientY }; audioInit(); });
  cv.addEventListener('pointermove', function (e) {
    if (!sw || !G || G.state !== 'main') return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) { G.p.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); sw = { x: e.clientX, y: e.clientY }; }
  });
  window.addEventListener('pointerup', function () { sw = null; });
  document.getElementById('bPause').onclick = function () { pause(true); };
  var bMute = document.getElementById('bMute');
  function muteLabel() { bMute.textContent = muted ? 'Bunyi: mati' : 'Bunyi: hidup'; }
  muteLabel();
  bMute.onclick = function () { muted = !muted; try { localStorage.setItem('labirin-jawi-mute', muted ? '1' : '0'); } catch (e) {} muteLabel(); if (muted) { musicStop(); JAWI.diam(); try { speechSynthesis.cancel(); } catch (e) {} } else { audioInit(); if (G && G.state === 'main') musicStart(); } };
  document.querySelectorAll('[data-lv]').forEach(function (b) {
    b.onclick = function () { audioInit(); document.getElementById('menu').hidden = true; document.getElementById('end').hidden = true; document.getElementById('game').hidden = false; newGame(b.getAttribute('data-lv')); window.scrollTo({ top: 0 }); };
  });
  document.getElementById('eAgain').onclick = function () { var lv = G ? G.lv : 'mudah'; document.getElementById('end').hidden = true; document.getElementById('game').hidden = false; newGame(lv); };
  document.getElementById('eMenu').onclick = toMenu;
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });

  /* ---------- menu: senarai bilik + pratonton bergerak ---------- */
  document.getElementById('roomList').innerHTML = ROOMS.map(function (R, i) { return '<li><span><b>' + (i + 1) + '. ' + R.nama + '</b>' + R.en + (R.dark ? ' · gelap!' : '') + '</span></li>'; }).join('');
  renderBest();
  var heroPath = [[1, 1], [5, 1], [5, 3], [11, 3], [11, 1], [7, 1], [7, 3], [1, 3], [1, 1]];
  function drawHero() {
    ctx = heroCtx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var w = 380, h = 260, s = 28, ox = 8, oy = 4;
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
    var mini = ['#############', '#.....#.....#', '#.###.#.###.#', '#...........#', '#.###...###.#', '#.....#.....#', '#####...#####', '#..2.......o#', '#############'];
    seed = Math.floor(time * 4);
    for (var r = 0; r < mini.length; r++) for (var c = 0; c < 13; c++) {
      var x = ox + c * s, y = oy + r * s, ch = mini[r][c];
      if (ch === '#') { ctx.fillStyle = '#f0b99a'; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); wobRect(x + 1, y + 1, s - 2, s - 2, r * 13 + c, 0.5); stroke(1.1, INK); }
      else if (ch === '.') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, 2.2, 0, 6.3); ctx.fill(); }
      else if (ch === 'o') { ctx.fillStyle = PINK; ctx.fillRect(x + 7, y + 10, 14, 8); ctx.strokeRect(x + 7, y + 10, 14, 8); }
      else if (ch === '2') { ctx.fillStyle = '#b5773e'; ctx.fillRect(x + 5, y + 10, 18, 12); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x + 5, y + 10, 18, 12); ctx.font = '800 13px Geist, sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('?', x + s / 2, y + 7 + Math.sin(time * 5) * 2); }
    }
    var L = 0, segs = []; for (var i = 0; i < heroPath.length - 1; i++) { var a = heroPath[i], b = heroPath[i + 1], d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); segs.push([a, b, d]); L += d; }
    function at(u) { u = ((u % L) + L) % L; for (var j = 0; j < segs.length; j++) { if (u <= segs[j][2]) { var k = u / segs[j][2]; return [segs[j][0][0] + (segs[j][1][0] - segs[j][0][0]) * k, segs[j][0][1] + (segs[j][1][1] - segs[j][0][1]) * k, segs[j][1][0] - segs[j][0][0]]; } u -= segs[j][2]; } return [1, 1, 0]; }
    var pu = time * 2.6, P = at(pu), Q = at(pu - 3.2);
    drawComot(ox + (Q[0] + 0.5) * s, oy + (Q[1] + 0.5) * s, { i: 1, state: 'chase', frozen: 0, dx: Math.sign(Q[2]), dy: 0 }, time);
    drawClawd(ox + (P[0] + 0.5) * s, oy + (P[1] + 0.5) * s + 11, { s: 0.68, face: Math.sign(P[2]), run: true, t: time, noShadow: true });
    ctx.font = '700 21px Caveat, cursive'; ctx.fillStyle = '#b4553a'; ctx.textAlign = 'left'; ctx.fillText('lari, Rimau!', 236, 250);
  }

  /* ---------- gelung ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    tick(dt);
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    update(dt);
    if (!document.getElementById('menu').hidden) drawHero();
    if (G) draw();
  }
  requestAnimationFrame(frame);

  /* ---------- kait ujian ---------- */
  try { document.fonts.ready.then(function () { if (G) mazeCache = buildMaze(G.room); }); } catch (e) {}
  var badMaps = checkMaps();
  if (badMaps.length) console.warn('Peta bilik bermasalah:', badMaps);
  window.__game = {
    get keadaan() { return G ? G.state : 'menu'; }, get skor() { return G ? G.score : 0; }, get bilik() { return G ? G.room + 1 : 0; }, get kunci() { return G ? G.keys : 0; },
    petaRosak: badMaps,
    langkah: function (s) { for (var i = 0; i < s * 60; i++) tick(1 / 60); return G ? G.state : 'menu'; },
    keArah: function (d) { if (G) G.p.want = d; },
    kePeti: function (n) { var c = G.m.chests[n - 1]; G.p.r = c.r; G.p.c = c.c - 0; G.p.prog = 0; G.p.d = null; arrive(); return G.state; },
    keKeluar: function () { var e = G.m.exit; G.p.r = e.r; G.p.c = e.c; G.p.prog = 0; G.p.d = null; arrive(); return G.state; },
    jawabUji: function (betul) {
      if (!curQ || curQ.done) return false;
      if (curQ.q.type === 'eja') { if (betul) { while (!curQ.done) { var need = curQ.q.w[curQ.filled]; var bt = [].filter.call(document.querySelectorAll('#tiles button:not(.used)'), function (x) { return x.textContent === need; })[0]; tileTap(bt); } } else { var wr = [].filter.call(document.querySelectorAll('#tiles button:not(.used)'), function (x) { return x.textContent !== curQ.q.w[curQ.filled]; })[0]; if (wr) tileTap(wr); } return true; }
      var b = [].filter.call(document.querySelectorAll('.opts button'), function (x) { return (x.getAttribute('data-v') === curQ.q.ans) === !!betul && !x.classList.contains('no'); })[0];
      if (b) answer(b); return !!b;
    },
    selesaiPeti: function () { flyers.forEach(function (f) { f.t = 1; }); for (var i = 0; i < 90; i++) tick(1 / 60); return G.keys; },
    tangkap: function () { caught(pos(G.p)); }
  };
})();
