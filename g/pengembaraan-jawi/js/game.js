(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var QS = new URLSearchParams(location.search);
  /* main otomatis hanya untuk uji internal (?uji=1); pengguna selalu bermain sendiri */
  var UJI = QS.has('uji'), PREVIEW = UJI && QS.get('preview') === '1', DEMO = PREVIEW || (UJI && QS.get('demo') === '1');
  if (PREVIEW) document.body.classList.add('pv');
  var W = 480, H = 270, GROUND = 226, LEN = 1600;
  var cv = $('cv'), ctx = cv.getContext('2d'), SC = 2;
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- palet ---------- */
  var INK = '#2e2620', PAPER = '#efebe2', PAPER2 = '#faf8f2';
  var CL = '#d8714f', CL_H = '#a94c33';
  var RED = '#c8102e', NAVY = '#142a6b', GOLD = '#f2c21b', GOLD_D = '#a67c00';
  var SEA = '#5fa7bf', SEA_L = '#bfe3ec', WOOD = '#a8703f', WOOD_D = '#6b4423', LAT = '#b9784a', LAT_D = '#8a5332';
  var LAND = '#8fbf5a', LAND_D = '#4f7f2a', GRASS = '#6fa83c', SOIL = '#8a5a35';

  /* ---------- util ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rf(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function ov(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- bunyi: kesan + muzik latar sintesis ---------- */
  var ac = null, muted = PREVIEW;
  function audioInit() {
    if (PREVIEW) return;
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
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function tone(f1, f2, dur, type, vol, delay) { if (!ac || muted) return; toneAt(f1, f2, ac.currentTime + (delay || 0), dur, type, vol); }
  var SFX = {
    jump: function () { tone(320, 640, 0.13, 'triangle', 0.08); },
    land: function () { tone(130, 80, 0.07, 'triangle', 0.07); },
    ting: function () { tone(1760, 0, 0.2, 'sine', 0.07); tone(2637, 0, 0.28, 'sine', 0.045, 0.05); },
    bump: function () { tone(170, 100, 0.1, 'triangle', 0.1); },
    correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.07); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.07); }); },
    wrong: function () { tone(220, 90, 0.35, 'sawtooth', 0.05); },
    stomp: function () { tone(440, 70, 0.14, 'triangle', 0.1); },
    hurt: function () { tone(330, 80, 0.3, 'sawtooth', 0.05); },
    open: function () { [392, 523, 659].forEach(function (f, i) { tone(f, f * 1.01, 0.3, 'sine', 0.06, i * 0.09); }); },
    zoom: function () { tone(200, 1600, 0.9, 'sine', 0.05); tone(300, 2400, 0.9, 'triangle', 0.02, 0.05); },
    clear: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.075, i * 0.09); }); },
    merdeka: function () { for (var i = 0; i < 7; i++) { tone(392, 0, 0.18, 'square', 0.03, i * 0.32); tone(523, 0, 0.22, 'triangle', 0.06, i * 0.32 + 0.04); } },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
    pop: function () { tone(600, 900, 0.06, 'sine', 0.05); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) { /* tanpa bunyi */ } }

  /* muzik: arpeggio pentatonik + gendang lembut; kunci bertukar setiap bab */
  var mus = { timer: null, next: 0, step: 0, key: 0 };
  var PROG = [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 11, 14, 19]];
  var ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  function musTick() {
    if (!ac || muted) return;
    var spb = 60 / 100 / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, bar = Math.floor(st / 8) % 4, ch = PROG[bar], k = st % 8, base = 261.63 * Math.pow(2, mus.key / 12);
      toneAt(base * Math.pow(2, ch[ARP[k]] / 12), 0, mus.next, 0.22, 'triangle', 0.018);
      if (k % 4 === 0) toneAt(base / 2 * Math.pow(2, ch[0] / 12), 0, mus.next, 0.5, 'sine', 0.045);
      if (k === 2 || k === 3 || k === 6) toneAt(140, 70, mus.next, 0.09, 'sine', 0.05);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart(key) {
    mus.key = key || 0;
    if (JAWI.muzikLuar || !ac || muted || mus.timer) return;
    mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50);
  }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }

  /* ---------- alat lukis dakwat (garis bergetar 7 kali sesaat) ---------- */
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
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 4.5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3;
      ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    }
    ctx.stroke(); ctx.restore();
  }
  function star4(x, y, r, rot, col, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke();
    ctx.restore();
  }
  function starPath(cx, cy, n, ro, rin, rot) { ctx.beginPath(); for (var i = 0; i < n * 2; i++) { var a = rot + i * Math.PI / n, r = i % 2 ? rin : ro; if (i) ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); else ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  var grain = null;
  (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) { var v = 80 + Math.random() * 80; d.data[i] = v; d.data[i + 1] = v - 6; d.data[i + 2] = v - 14; d.data[i + 3] = Math.random() < 0.55 ? 0 : 8 + Math.random() * 16; }
    g.putImageData(d, 0, 0); grain = c;
  })();
  function paperBg(tint) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H / 2, W * 0.65);
    vg.addColorStop(0, 'rgba(255,253,246,0.7)'); vg.addColorStop(1, tint || 'rgba(214,204,186,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    grainOver(1);
  }
  function grainOver(a) { if (!grain) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); }

  /* ---------- Jalur Gemilang: dilukis rata sekali, lalu dikibarkan hiris demi hiris ---------- */
  var FLAG = (function () {
    var c = document.createElement('canvas'), fw = 280, fh = 140; c.width = fw; c.height = fh;
    var g = c.getContext('2d'), sh = fh / 14;
    for (var i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#fff' : RED; g.fillRect(0, i * sh, fw, sh + 0.5); }
    g.fillStyle = '#010066'; g.fillRect(0, 0, fw / 2, sh * 8);
    var cx = 52, cy = sh * 4;
    g.fillStyle = '#fc0'; g.beginPath(); g.arc(cx, cy, 30, 0, 6.3); g.fill();
    g.fillStyle = '#010066'; g.beginPath(); g.arc(cx + 8, cy, 26, 0, 6.3); g.fill();
    g.fillStyle = '#fc0'; g.beginPath();
    for (var k = 0; k < 28; k++) { var a = -Math.PI / 2 + k * Math.PI / 14, r = k % 2 ? 11 : 26; if (k) g.lineTo(98 + Math.cos(a) * r, cy + Math.sin(a) * r); else g.moveTo(98 + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.fill();
    return c;
  })();
  function drawFlag(x, y, w, h, amp) {
    var n = Math.ceil(w / 2), sw = FLAG.width / n;
    for (var i = 0; i < n; i++) {
      var px = i / n, dy = Math.sin(px * 7 - time * 4) * amp * px;
      ctx.drawImage(FLAG, i * sw, 0, Math.min(sw + 0.6, FLAG.width - i * sw), FLAG.height, x + i * (w / n), y + dy, w / n + 0.6, h);
      var sh = Math.cos(px * 7 - time * 4) * 0.12 * px;
      if (sh > 0.002) { ctx.fillStyle = 'rgba(0,0,0,' + sh + ')'; ctx.fillRect(x + i * (w / n), y + dy, w / n + 0.6, h); }
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); for (i = 0; i <= n; i++) { px = i / n; ctx.lineTo(x + px * w, y + Math.sin(px * 7 - time * 4) * amp * px); }
    for (i = n; i >= 0; i--) { px = i / n; ctx.lineTo(x + px * w, y + h + Math.sin(px * 7 - time * 4) * amp * px); } ctx.closePath(); ctx.stroke();
  }
  function flagPole(x, top, bottom, fw, fh) {
    ctx.save(); ctx.strokeStyle = '#8a8580'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x, top); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    inkCircle(x, top - 2, 3, 2, 0.2, 1, INK, GOLD);
    drawFlag(x + 1, top + 2, fw, fh, fh * 0.12);
  }

  /* ---------- peta Malaysia (Semenanjung + Borneo), unit 0–100 × 0–72 ---------- */
  /* koordinat bujur/lintang sebenar, ditukar ke unit peta: x = (bujur − 99,6) × 5, y = (7,2 − lintang) × 5 */
  function ll(a) { return a.map(function (p) { return [(p[0] - 99.6) * 5, (7.2 - p[1]) * 5]; }); }
  var PEN = ll([[100.2, 6.7], [100.6, 6.45], [101.1, 6.25], [101.6, 6.0], [102.1, 6.2], [102.6, 5.8], [103.1, 5.35], [103.45, 4.8], [103.45, 4.2], [103.35, 3.8], [103.45, 3.2], [103.8, 2.6], [104.1, 2.2], [104.3, 1.6], [104.0, 1.38], [103.6, 1.3], [103.4, 1.38], [103.0, 1.75], [102.5, 2.1], [102.2, 2.25], [101.8, 2.6], [101.3, 2.95], [101.0, 3.6], [100.7, 4.2], [100.45, 4.9], [100.35, 5.4], [100.35, 6.0], [100.1, 6.45]]);
  var BOR = ll([[109.6, 1.9], [110.3, 1.72], [111.0, 1.6], [111.4, 2.1], [112.2, 2.9], [113.0, 3.2], [113.9, 4.2], [114.6, 4.6], [115.1, 4.9], [115.5, 5.3], [116.1, 6.0], [116.8, 7.0], [117.3, 6.8], [117.7, 6.0], [118.3, 5.8], [119.2, 5.25], [118.6, 4.4], [117.8, 4.2], [116.6, 4.35], [115.8, 4.2], [115.4, 3.2], [114.6, 2.3], [113.4, 1.5], [112.2, 1.05], [111.0, 1.0], [110.0, 0.9], [109.6, 1.4]]);
  var NEGERI = [['Perlis', 100.2, 6.5], ['Kedah', 100.65, 5.95], ['P. Pinang', 100.35, 5.35], ['Perak', 101.0, 4.6], ['Kelantan', 102.0, 5.4], ['Terengganu', 103.0, 4.9], ['Pahang', 102.6, 3.7], ['Selangor', 101.4, 3.3], ['N. Sembilan', 102.1, 2.8], ['Melaka', 102.25, 2.3], ['Johor', 103.4, 2.0], ['Sarawak', 112.8, 2.4], ['Sabah', 117.0, 5.5]].map(function (n) { return [n[0], (n[1] - 99.6) * 5, (7.2 - n[2]) * 5]; });
  var EAST = { Kelantan: 1, Terengganu: 1, Pahang: 1, Johor: 1 };
  function mapPoly(pts, ox, oy, s, u) { var q = pts.map(function (p, i) { return [ox + p[0] * s + jt(i, u) * 0.5, oy + p[1] * s + jt(i, u + 9) * 0.5]; }); trace(q, true); }
  function drawMap(ox, oy, s, o) {
    o = o || {};
    [PEN, BOR].forEach(function (P, k) {
      mapPoly(P, ox, oy, s, k * 20); ctx.fillStyle = LAND; ctx.fill();
      ctx.save(); ctx.clip(); scratch(ox - 5, oy - 5, 105 * s, 40 * s, Math.round(50 * s), LAND_D, 0.55, -1, k + 3); ctx.fillStyle = 'rgba(70,120,40,0.35)'; ctx.beginPath(); ctx.ellipse(ox + (k ? 84 : 12) * s, oy + (k ? 8 : 14) * s, 5 * s, 3 * s, 0.6, 0, 6.3); ctx.fill(); ctx.restore();
      mapPoly(P, ox, oy, s, k * 20); stroke(1.3, INK);
    });
    /* Gunung Kinabalu */
    ctx.beginPath(); ctx.moveTo(ox + 83.6 * s, oy + 6.6 * s); ctx.lineTo(ox + 84.75 * s, oy + 4.6 * s); ctx.lineTo(ox + 85.9 * s, oy + 6.6 * s); ctx.fillStyle = '#7d93a3'; ctx.fill(); stroke(0.8, INK);
    if (o.negeri) {
      var nn = o.negeri;
      NEGERI.forEach(function (n, i) {
        if (i >= nn) return;
        var x = ox + n[1] * s, y = oy + n[2] * s, pop = Math.min(1, (o.negeriT || 1) * 3 - i * 0.2);
        inkCircle(x, y, 2.6 + Math.max(0, pop) * 0.6, i, 0.2, 0.9, INK, i % 3 === 0 ? RED : i % 3 === 1 ? GOLD : NAVY);
        if (o.labels && pop > 0) { ctx.globalAlpha = Math.min(1, pop); ctx.fillStyle = INK; ctx.font = '600 8px Geist, sans-serif'; ctx.textBaseline = 'middle'; if (i > 10) { ctx.textAlign = 'center'; ctx.fillText(n[0], x, y - 9); } else if (EAST[n[0]]) { ctx.textAlign = 'left'; ctx.fillText(n[0], x + 5, y); } else { ctx.textAlign = 'right'; ctx.fillText(n[0], x - 5, y); } ctx.globalAlpha = 1; }
      });
    }
    if (o.melaka) { var mx = ox + NEGERI[9][1] * s, my = oy + NEGERI[9][2] * s; inkCircle(mx, my, 3.2, 3, 0.2, 1.1, INK, RED); if (o.melaka !== 'dot') star4(mx, my, 6 + Math.sin(time * 5) * 1.5, time, GOLD_D, 1.2); }
  }
  function drawMapSheet(x, y, w, h) {
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = INK; ctx.fillRect(x + 4, y + 5, w, h); ctx.restore();
    wobRect(x, y, w, h, 31, 0.6); ctx.fillStyle = '#e9dcb8'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(95,167,191,0.55)'; ctx.fillRect(x + 6, y + 6, w - 12, h - 12); scratch(x, y, w, h, 220, '#3c7f99', 0.4, -0.3, 6); ctx.restore();
    wobRect(x, y, w, h, 31, 0.6); stroke(1.5, INK);
    [[x + 6, y + 5], [x + w - 6, y + 5]].forEach(function (p, i) { inkCircle(p[0], p[1], 2.6, i, 0.1, 1, INK, RED); });
    ctx.fillStyle = INK; ctx.font = '700 8px "Source Serif 4", serif'; ctx.textAlign = 'right'; ctx.fillText('PETA MALAYSIA', x + w - 10, y + h - 9);
    /* mata angin */
    var cx = x + 20, cy = y + h - 22; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10); ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy); ctx.stroke(); ctx.font = '600 6px Geist'; ctx.textAlign = 'center'; ctx.fillText('U', cx, cy - 12);
  }

  /* ---------- Rimau: kotak oranye, dua mata, lengan pendek, empat kaki ---------- */
  function drawClawd(cx, fy, o) {
    var s = o.s || 1, sq = o.sq || 0, face = o.face || 1, t = o.t || 0;
    ctx.save(); ctx.translate(cx, fy); ctx.scale(s * (1 + sq * 0.55), s * (1 - sq));
    if (!o.noShadow) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); for (var k = -22; k < 22; k += 2.4) { ctx.moveTo(k, 2.2); ctx.lineTo(k + 2, 0.6); } ctx.stroke(); ctx.restore(); }
    var lx = [-14, -8.6, 5, 10.4], ph = o.run ? Math.sin(t * 20) : 0;
    for (var i = 0; i < 4; i++) {
      var lift = o.air ? 3 : (o.run ? Math.max(0, (i % 2 ? ph : -ph)) * 3 : 0);
      ctx.fillStyle = CL; ctx.fillRect(lx[i], -10, 3.6, 10 - lift);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.strokeRect(lx[i], -10, 3.6, 10 - lift);
    }
    var armUp = o.wave ? Math.sin(t * 14) * 2 : 0;
    ctx.fillStyle = CL; ctx.fillRect(-21.5, -21 - armUp, 5, 6.5); ctx.strokeRect(-21.5, -21 - armUp, 5, 6.5);
    ctx.fillRect(16.5, -21 + armUp, 5, 6.5); ctx.strokeRect(16.5, -21 + armUp, 5, 6.5);
    wobRect(-17, -29, 34, 20, 7, 0.45); ctx.fillStyle = CL; ctx.fill();
    ctx.save(); ctx.clip(); scratch(-17, -29, 34, 20, 34, CL_H, 0.55, -0.9, 3); ctx.restore();
    wobRect(-17, -29, 34, 20, 7, 0.45); stroke(1.5, INK);
    JAWI.rimau(ctx, -17, -29, 34, 20, INK);
    var e1 = -6.5 + face * 1.6, e2 = 6.5 + face * 1.6;
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    if (o.mood === 'happy') {
      ctx.beginPath(); ctx.moveTo(e1 - 2.6, -19); ctx.lineTo(e1, -22.4); ctx.lineTo(e1 + 2.6, -19); ctx.moveTo(e2 - 2.6, -19); ctx.lineTo(e2, -22.4); ctx.lineTo(e2 + 2.6, -19); ctx.stroke();
    } else if (o.mood === 'hurt') {
      ctx.beginPath(); ctx.moveTo(e1 - 2, -23); ctx.lineTo(e1 + 2, -19); ctx.moveTo(e1 + 2, -23); ctx.lineTo(e1 - 2, -19); ctx.moveTo(e2 - 2, -23); ctx.lineTo(e2 + 2, -19); ctx.moveTo(e2 + 2, -23); ctx.lineTo(e2 - 2, -19); ctx.stroke();
    } else if (o.blink) {
      ctx.fillRect(e1 - 1.5, -20.5, 3, 1.3); ctx.fillRect(e2 - 1.5, -20.5, 3, 1.3);
    } else {
      ctx.fillRect(e1 - 1.4, -24, 2.9, 6.2); ctx.fillRect(e2 - 1.4, -24, 2.9, 6.2);
      ctx.fillStyle = '#fff'; ctx.fillRect(e1 - 0.6, -23.3, 1, 1.5); ctx.fillRect(e2 - 0.6, -23.3, 1, 1.5);
    }
    if (o.songkok) { wobRect(-11, -36, 22, 7, 5, 0.3); ctx.fillStyle = '#1d1a18'; ctx.fill(); stroke(1, INK); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-9, -35, 18, 1.2); }
    ctx.restore();
  }
  function drawLens(x, y, r, inner) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = 'rgba(240,244,236,0.92)'; ctx.fill();
    if (inner) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 6.3); ctx.clip(); inner(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 3.6, 4.4); ctx.stroke();
    inkCircle(x, y, r + 2, 4, 0.5, 0, null, null); ctx.lineWidth = 4.2; ctx.strokeStyle = '#e2a93b'; ctx.stroke();
    inkCircle(x, y, r + 4.4, 5, 0.5, 1.3, INK); inkCircle(x, y, r - 0.2, 6, 0.4, 1, '#8a5a1a');
    /* ukiran jam pada bingkai: inilah Kanta Masa */
    for (var k = 0; k < 12; k++) { var a = k / 12 * 6.2832; ctx.fillStyle = '#8a5a1a'; ctx.fillRect(x + Math.cos(a) * (r + 2.2) - 0.5, y + Math.sin(a) * (r + 2.2) - 0.5, 1, 1); }
    ctx.restore();
  }
  function drawSun(x, y, r) {
    ctx.save();
    for (var i = 0; i < 12; i++) { var a = i / 12 * 6.2832 + time * 0.15; inkLine(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), x + Math.cos(a) * (r + 10 + (i % 2) * 3), y + Math.sin(a) * (r + 10 + (i % 2) * 3), i + 40, 0.4, 1.2, '#e08a2c'); }
    inkCircle(x, y, r, 1, 0.6, 1.3, '#c9781f', '#f2a93b');
    ctx.restore();
  }

  /* ---------- kandungan pelajaran per bab ---------- */
  var CHAPTERS = [
    { title: 'Pelabuhan Melaka', year: 'Sekitar tahun 1400', key: 0, itemShort: 'Rempah',
      fact: 'Pedagang dari jauh singgah di Melaka. Orang Melayu menulis bahasa Melayu dengan huruf Arab yang ditambah huruf baharu. Tulisan itu dipanggil Jawi.',
      goal: 'Kumpul rempah dan buka 2 pintu kota kayu.', done: 'Undang-undang Melaka pun ditulis dalam Jawi!' },
    { title: 'Kota A Famosa', year: '1511 – 1824', key: -3, itemShort: 'Skrol',
      fact: 'Melaka jatuh ke tangan Portugis pada 1511. Raja-raja Melayu tetap menulis surat dalam Jawi untuk raja dan pedagang dari seluruh dunia.',
      goal: 'Kumpul skrol lama dan buka pintu kota batu.', done: 'Surat Jawi belayar sampai ke Eropah!' },
    { title: 'Jalan ke Merdeka', year: '1876 – 1957', key: 2, itemShort: 'Bintang',
      fact: 'Akhbar Jawi membawa berita ke seluruh Tanah Melayu. Orang ramai membaca Utusan Melayu, dan pada 31 Ogos 1957 negara kita merdeka.',
      goal: 'Kumpul bintang dan buka pagar buluh.', done: 'Merdeka! Merdeka! Merdeka!' },
    { title: 'Malaysia Terbentuk', year: '1963 hingga kini', key: 5, itemShort: 'Kepingan',
      fact: 'Malaysia terbentuk pada 16 September 1963. Tulisan Rumi menjadi tulisan rasmi, tetapi Jawi masih ada pada wang kertas, papan tanda dan buku.',
      goal: 'Kumpul kepingan peta untuk lengkapkan Malaysia.', done: 'Peta Malaysia lengkap!' }
  ];
  /* satu soalan kisah Jawi setiap bab; pintu satu lagi ialah bacaan daripada bank kata JawiZ */
  var BANK = {
    mudah: [
      [ { q: 'Tulisan Jawi dibaca dari arah mana?', a: ['kanan', 'kiri', 'bawah'], why: 'Jawi dibaca dari kanan ke kiri.' },
        { q: 'Tulisan Jawi digunakan untuk menulis bahasa …', a: ['Melayu', 'Inggeris', 'Jepun'], why: 'Jawi ialah tulisan lama untuk bahasa Melayu.' },
        { q: 'Huruf Jawi berasal daripada huruf …', a: ['Arab', 'Cina', 'Rumi'], why: 'Huruf Arab ditambah beberapa huruf baharu untuk bunyi Melayu.' } ],
      [ { q: 'Raja Melayu dahulu menulis surat dalam tulisan …', a: ['Jawi', 'Rumi', 'Cina'], why: 'Surat raja-raja Melayu ditulis dalam Jawi.' },
        { q: 'Huruf pertama dalam tulisan Jawi ialah …', a: ['alif', 'ya', 'nun'], why: 'Alif ialah huruf yang pertama.' },
        { q: 'Kota lama di Melaka ini bernama …', a: ['A Famosa', 'Menara KL', 'Putrajaya'], why: 'Kota A Famosa dibina oleh Portugis.' } ],
      [ { q: 'Utusan Melayu dahulu dicetak dalam tulisan …', a: ['Jawi', 'Cina', 'Tamil'], why: 'Utusan Melayu mula terbit pada 1939 dalam tulisan Jawi.' },
        { q: 'Negara kita merdeka pada tahun …', a: ['1957', '1511', '1400'], why: 'Tunku Abdul Rahman mengisytiharkan kemerdekaan pada 31 Ogos 1957.' },
        { q: 'Orang dahulu membaca berita Jawi dalam …', a: ['akhbar', 'telefon', 'televisyen'], why: 'Akhbar Jawi dibaca di kampung dan di bandar.' } ],
      [ { q: 'Tulisan Jawi ada pada benda ini:', a: ['wang kertas', 'bola', 'payung'], why: 'Cuba tengok wang kertas Malaysia, ada tulisan Jawi di situ!' },
        { q: 'Malaysia terbentuk pada tahun …', a: ['1963', '1400', '1511'], why: 'Malaysia terbentuk pada 16 September 1963.' },
        { q: 'Hari ini kita masih boleh belajar Jawi di …', a: ['sekolah', 'bulan', 'laut'], why: 'Jawi masih diajar di sekolah.' } ]
    ],
    sulit: [
      [ { q: 'Batu bersurat tertua bertulisan Jawi di Malaysia dijumpai di …', a: ['Terengganu', 'Perlis', 'Sabah'], why: 'Batu Bersurat Terengganu dijumpai di Kuala Berang.' },
        { q: 'Tarikh pada Batu Bersurat Terengganu ialah kira-kira tahun …', a: ['1303', '1511', '1957'], why: 'Batu itu bertarikh kira-kira 1303 Masihi.' },
        { q: 'Huruf manakah ditambah untuk bunyi Melayu?', a: ['nga', 'alif', 'ba'], why: 'Ca, nga, pa, ga, nya dan va ialah huruf tambahan Jawi.' } ],
      [ { q: 'Portugis menawan Melaka pada tahun …', a: ['1511', '1303', '1963'], why: 'Melaka jatuh pada tahun 1511.' },
        { q: 'Kisah raja-raja Melaka ditulis dalam kitab …', a: ['Sejarah Melayu', 'Atlas Dunia', 'Kamus Inggeris'], why: 'Sejarah Melayu, atau Sulalatus Salatin, ditulis dalam Jawi.' },
        { q: 'Sebelum mesin cetak, kitab Jawi disalin dengan …', a: ['tangan', 'komputer', 'kamera'], why: 'Penyalin menulis semula kitab dengan tangan.' } ],
      [ { q: 'Akhbar Jawi Peranakkan mula terbit pada tahun …', a: ['1876', '1511', '1963'], why: 'Jawi Peranakkan diterbitkan di Singapura pada 1876.' },
        { q: 'Utusan Melayu mula terbit pada tahun …', a: ['1939', '1303', '1511'], why: 'Utusan Melayu mula terbit pada 1939 dalam tulisan Jawi.' },
        { q: 'Kemerdekaan diisytiharkan oleh …', a: ['Tunku Abdul Rahman', 'Parameswara', 'Francis Light'], why: 'Tunku Abdul Rahman melaungkan Merdeka pada 31 Ogos 1957.' } ],
      [ { q: 'Tulisan rasmi bahasa kebangsaan hari ini ialah …', a: ['Rumi', 'Cina', 'Siam'], why: 'Rumi ialah tulisan rasmi, tetapi penggunaan Jawi tidak dilarang.' },
        { q: 'Badan dunia yang mengiktiraf Batu Bersurat Terengganu ialah …', a: ['UNESCO', 'FIFA', 'NASA'], why: 'UNESCO menyenaraikannya dalam Ingatan Dunia pada 2009.' },
        { q: 'Berapakah huruf tambahan Jawi yang tiada dalam huruf Arab?', a: ['enam', 'satu', 'dua puluh'], why: 'Enam: ca, nga, pa, ga, nya dan va.' } ]
    ]
  };

  /* ---------- susun atur bab: tanah [x0,x1], pelantar [x,y,w], musuh [a,b] ---------- */
  var LAYOUT = [
    { g: [[0, 330], [372, 700], [742, 1100], [1142, 1600]], p: [[140, 174, 60], [250, 150, 52], [470, 168, 64], [600, 142, 56]], e: [[420, 650]] },
    { g: [[0, 300], [344, 520], [564, 700], [742, 1100], [1144, 1600]], p: [[120, 172, 62], [300, 150, 58], [420, 170, 58], [596, 148, 62]], e: [[150, 250], [380, 480]] },
    { g: [[0, 262], [304, 462], [508, 700], [742, 1100], [1144, 1600]], p: [[110, 170, 56], [220, 142, 52], [380, 162, 60], [520, 150, 60], [636, 174, 52]], e: [[320, 430], [540, 650]] },
    { g: [[0, 282], [326, 482], [528, 700], [742, 1100], [1146, 1600]], p: [[130, 164, 58], [258, 136, 52], [400, 162, 58], [560, 144, 58]], e: [[140, 240], [350, 440], [560, 660]] }
  ];
  var GATE_X = [770, 1172], PORTAL_X = 1532;

  /* ---------- keadaan ---------- */
  var state = 'menu', diff = JAWI.nilai('mudah', 'sedang', 'sulit'), HATI = JAWI.nilai(5, 4, 3), time = 0, chapter = 0;
  var hearts = 3, score = 0, streak = 0, firstOk = 0, wrongs = 0, itemsTotal = 0, chStart = null;
  var world = null, cam = 0, parts = [], texts = [], amb = [];
  var shake = 0, flash = 0, flashCol = INK, hitstop = 0, clearT = 0, mood = '', moodT = 0;
  var cut = null, trans = null, snap = document.createElement('canvas');
  var input = { left: false, right: false, jump: false, jumpPressed: false };
  var player = { x: 40, y: GROUND - 28, w: 30, h: 28, vx: 0, vy: 0, onGround: true, face: 1, inv: 0, stun: 0, sq: 0, coyote: 0, jumpBuf: 0, jumping: false, t: 0, blinkT: 2, lastSafe: 40 };
  var activeGate = null, cardT = 0, demoMiss = {};

  var mctx = document.createElement('canvas').getContext('2d');
  function wrapWords(t) {
    if (JAWI.arab(t)) return { lines: [t], w: 78, n: 1, jw: true };
    mctx.font = '700 10px Geist, system-ui, sans-serif';
    var words = t.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var test = cur ? cur + ' ' + w : w; if (mctx.measureText(test).width > 66 && cur) { lines.push(cur); cur = w; } else cur = test; });
    if (cur) lines.push(cur);
    var mw = 0; lines.forEach(function (l) { mw = Math.max(mw, mctx.measureText(l).width); });
    return { lines: lines.slice(0, 3), w: Math.max(50, Math.min(84, mw + 16)), n: Math.min(3, lines.length) };
  }
  function pickQs(ch) {
    var q = JAWI.soal(diff, JAWI.nilai(3, 3, 3)), k = diff === 'sedang' ? pick([BANK.mudah, BANK.sulit]) : BANK[diff];
    var baca = { q: JAWI.tanya(q), kad: q, a: [q.ans].concat(q.opts.filter(function (o) { return o !== q.ans; })), why: q.how };
    return [baca, pick(k[ch])];
  }
  function makeGate(x, q) {
    var opts = shuffle(q.a.map(function (t, k) { return { t: t, ok: k === 0 }; }));
    var ys = shuffle([108, 122, 136]);
    var blocks = opts.map(function (o, k) {
      var wr = wrapWords(o.t);
      return { x: x + k * 92 + (84 - wr.w) / 2, y: ys[k], w: wr.w, h: wr.jw ? 36 : wr.n > 2 ? 38 : 30, jw: wr.jw, label: 'ABC'.charAt(k), t: o.t, lines: wr.lines, ok: o.ok, used: false, good: false, wrong: false, bump: 0, pop: 0, glow: 0, u: ri(1, 80) };
    });
    return { x: x, q: q, blocks: blocks, wallX: x + 290, solved: false, openT: 0, shown: false };
  }
  function buildChapter(i) {
    var d = LAYOUT[i];
    world = { i: i, ground: d.g.map(function (s) { return { x0: s[0], x1: s[1] }; }),
      plats: d.p.map(function (p) { return { x: p[0], y: p[1], w: p[2], u: ri(1, 90) }; }),
      enemies: d.e.map(function (e) { return { a: e[0], b: e[1], x: rf(e[0], e[1] - 30), y: GROUND - 22, w: 26, h: 22, dir: Math.random() < 0.5 ? -1 : 1, sp: (26 + i * 4) * JAWI.nilai(0.5, 0.8, 1.2), dead: 0, t: rf(0, 3) }; }),
      items: [], got: 0, gates: [], bg: null, bgSC: 0 };
    world.plats.forEach(function (p, k) { world.items.push({ x: p.x + p.w / 2, y: p.y - 16, got: false, t: rf(0, 6), k: k }); });
    for (var g = 0; g < world.ground.length - 1; g++) { var gx = (world.ground[g].x1 + world.ground[g + 1].x0) / 2; if (gx < 740) world.items.push({ x: gx, y: GROUND - 58, got: false, t: rf(0, 6), k: g + 5 }); }
    var gk = world.ground.length - 2; world.items.push({ x: (world.ground[gk].x1 + world.ground[gk + 1].x0) / 2, y: GROUND - 58, got: false, t: 1, k: 11 });
    world.items.push({ x: 1480, y: GROUND - 20, got: false, t: 2, k: 12 });
    var qs = pickQs(i);
    world.gates = [makeGate(GATE_X[0], qs[0]), makeGate(GATE_X[1], qs[1])];
    makeAmbient(i);
    parts = []; texts = [];
    activeGate = null; demoMiss = {};
    player.x = 40; player.y = GROUND - player.h; player.vx = 0; player.vy = 0; player.onGround = true; player.inv = 0; player.stun = 0; player.face = 1; player.lastSafe = 40;
    cam = 0;
  }
  function makeAmbient(i) {
    amb = [];
    for (var k = 0; k < (i === 3 ? 4 : 12); k++) amb.push({ x: rf(0, W), y: rf(10, i === 3 ? 90 : GROUND - 20), v: rf(0.5, 1), ph: rf(0, 6), s: rf(0.7, 1.2), c: k % 3 });
  }

  /* ---------- latar per bab (dilukis sekali ke kanvas simpanan, parallax 0,5) ---------- */
  var PAR = 0.5;
  function bgWidth() { return Math.ceil(W + (LEN - W) * PAR) + 4; }
  function sky(bw, top, bottom) { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, bw, H); }
  function hills(bw, y, amp, col, R, u) { ctx.beginPath(); ctx.moveTo(0, H); for (var x = 0; x <= bw; x += 8) ctx.lineTo(x, y - Math.sin(x * 0.012 + u) * amp - Math.sin(x * 0.031 + u * 2) * amp * 0.35); ctx.lineTo(bw, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(1.1, 'rgba(46,38,32,0.6)'); }
  function palm(x, y, h, u) {
    ctx.strokeStyle = '#7a5233'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - h * 0.5, x + 4, y - h); ctx.stroke(); ctx.lineWidth = 0.9; ctx.strokeStyle = INK; ctx.stroke();
    for (var k = 0; k < 6; k++) { var a = -Math.PI / 2 + (k - 2.5) * 0.55; ctx.beginPath(); ctx.moveTo(x + 4, y - h); ctx.quadraticCurveTo(x + 4 + Math.cos(a) * 14, y - h + Math.sin(a) * 10 - 4, x + 4 + Math.cos(a) * 22, y - h + Math.sin(a) * 6 + 8); ctx.lineWidth = 3; ctx.strokeStyle = GRASS; ctx.stroke(); ctx.lineWidth = 0.8; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  function house(x, y, w, h, roof, u) {
    ctx.strokeStyle = WOOD_D; ctx.lineWidth = 1.6; ctx.beginPath(); for (var s = 0; s < 4; s++) { ctx.moveTo(x + 3 + s * (w - 6) / 3, y); ctx.lineTo(x + 3 + s * (w - 6) / 3, y + 12); } ctx.stroke();
    ctx.fillStyle = '#b98856'; ctx.fillRect(x, y - h, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x, y - h, w, h);
    ctx.strokeStyle = 'rgba(80,50,25,0.5)'; ctx.beginPath(); for (var p = x + 4; p < x + w; p += 4) { ctx.moveTo(p, y - h); ctx.lineTo(p, y); } ctx.stroke();
    ctx.fillStyle = '#3d2a1a'; ctx.fillRect(x + w * 0.4, y - h * 0.7, w * 0.2, h * 0.45);
    ctx.beginPath(); ctx.moveTo(x - 6, y - h); ctx.lineTo(x + w / 2, y - h - h * 0.9); ctx.lineTo(x + w + 6, y - h); ctx.closePath(); ctx.fillStyle = roof; ctx.fill(); stroke(1, INK);
    ctx.save(); ctx.clip(); scratch(x - 6, y - h * 1.9, w + 12, h, 30, 'rgba(40,25,10,0.8)', 0.5, 1.2, u); ctx.restore();
  }
  function ship(x, y, s, u) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-34, -6); ctx.quadraticCurveTo(0, 10, 36, -8); ctx.lineTo(28, 2); ctx.quadraticCurveTo(0, 12, -28, 3); ctx.closePath(); ctx.fillStyle = '#7a4a2a'; ctx.fill(); stroke(1.2, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8, -46); ctx.moveTo(12, -2); ctx.lineTo(12, -38); ctx.stroke();
    [[-8, -44, 26, 34], [12, -36, 20, 26]].forEach(function (sl, k) {
      ctx.beginPath(); ctx.moveTo(sl[0] - sl[2] * 0.5, sl[1]); ctx.lineTo(sl[0] + sl[2] * 0.55, sl[1] + 3); ctx.lineTo(sl[0] + sl[2] * 0.5, sl[1] + sl[3]); ctx.lineTo(sl[0] - sl[2] * 0.45, sl[1] + sl[3] - 2); ctx.closePath();
      ctx.fillStyle = k ? '#d9a35a' : '#c4613f'; ctx.fill(); stroke(1, INK);
      ctx.strokeStyle = 'rgba(46,38,32,0.6)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (var b = 1; b < 4; b++) { ctx.moveTo(sl[0] - sl[2] * 0.48, sl[1] + sl[3] * b / 4); ctx.lineTo(sl[0] + sl[2] * 0.52, sl[1] + sl[3] * b / 4 + 1); } ctx.stroke();
    });
    ctx.restore();
  }
  function buildBg(i) {
    var bw = bgWidth(), c = document.createElement('canvas');
    c.width = Math.round(bw * SC); c.height = Math.round(H * SC);
    var saved = ctx, savedSeed = seed; ctx = c.getContext('2d'); seed = 0;
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    var R = rng(4321 + i * 91), k, x, y;
    if (i === 0) {
      /* Melaka: langit hangat, bukit, laut, kapal jong, rumah Melayu, kelapa */
      sky(bw, '#f3e2bd', '#f7efdb');
      for (x = 120; x < bw; x += 480) { ctx.fillStyle = 'rgba(242,169,59,0.85)'; ctx.beginPath(); ctx.arc(x, 52, 18, 0, 6.3); ctx.fill(); stroke(1.2, '#c9781f'); }
      hills(bw, 128, 16, '#a9c27a', R, 1);
      scratch(0, 100, bw, 70, 700, '#6f8f45', 0.4, -1, 2);
      for (x = 40; x < bw; x += 120 + R() * 60) house(x, 158, 26, 14, '#8a5a2a', x);
      for (x = 10; x < bw; x += 70 + R() * 50) palm(x, 166, 34 + R() * 14, x);
      ctx.fillStyle = SEA; ctx.fillRect(0, 168, bw, H - 168);
      scratch(0, 168, bw, H - 168, 900, '#2f7891', 0.45, -0.2, 3);
      ctx.strokeStyle = SEA_L; ctx.lineWidth = 1.1; ctx.beginPath(); for (k = 0; k < bw / 6; k++) { x = R() * bw; y = 176 + R() * 90; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 3, x + 8, y); } ctx.stroke();
      inkLine(0, 168, bw, 168, 3, 0.4, 1.2, '#2f6f86');
      for (x = 80; x < bw; x += 210 + R() * 80) ship(x, 186 + R() * 10, 0.75 + R() * 0.3, x);
      /* pokok Melaka */
      for (x = 300; x < bw; x += 520) { ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x + 2, 120); ctx.stroke(); for (k = 0; k < 7; k++) inkCircle(x - 14 + (k % 4) * 10, 110 + Math.floor(k / 4) * 10 - (k % 2) * 4, 9, k + 5, 0.6, 1, '#3f6b22', k % 2 ? '#6fa83c' : '#5c9a34'); }
    } else if (i === 1) {
      /* A Famosa: senja, bukit St. Paul, tembok batu laterit, meriam, Stadthuys merah */
      sky(bw, '#f2cf9f', '#f8ead2');
      for (x = 200; x < bw; x += 520) { ctx.fillStyle = 'rgba(232,124,58,0.8)'; ctx.beginPath(); ctx.arc(x, 70, 22, 0, 6.3); ctx.fill(); }
      hills(bw, 110, 20, '#b7b483', R, 3);
      for (x = 60; x < bw; x += 420) {
        /* gereja St. Paul tanpa bumbung */
        ctx.fillStyle = '#e8dccb'; ctx.fillRect(x, 70, 50, 30); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x, 70, 50, 30);
        ctx.fillStyle = '#5a4a3a'; for (k = 0; k < 4; k++) { rrect(x + 5 + k * 11, 78, 6, 12, 3); ctx.fill(); }
      }
      var wy = 126;
      ctx.fillStyle = LAT; ctx.fillRect(0, wy, bw, H - wy);
      for (x = 0; x < bw; x += 16) { ctx.fillRect(x, wy - 8, 9, 8); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.strokeRect(x, wy - 8, 9, 8); }
      ctx.strokeStyle = 'rgba(70,35,15,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath();
      for (y = wy + 8; y < H; y += 9) { ctx.moveTo(0, y); ctx.lineTo(bw, y); for (x = ((y / 9) % 2) * 9; x < bw; x += 18) { ctx.moveTo(x, y - 9); ctx.lineTo(x, y); } }
      ctx.stroke();
      scratch(0, wy, bw, H - wy, 800, LAT_D, 0.5, -1, 6);
      inkLine(0, wy, bw, wy, 4, 0.4, 1.4, INK);
      /* parit kota (kelihatan di celah) */
      ctx.fillStyle = '#3f5f57'; ctx.fillRect(0, 200, bw, H - 200); scratch(0, 200, bw, H - 200, 500, '#1f3a33', 0.6, -0.2, 8); ctx.strokeStyle = 'rgba(190,220,210,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (k = 0; k < bw / 10; k++) { x = R() * bw; y = 210 + R() * 55; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 2, x + 8, y); } ctx.stroke(); inkLine(0, 200, bw, 200, 5, 0.4, 1.4, INK);
      for (x = 140; x < bw; x += 360) {
        /* Porta de Santiago */
        ctx.fillStyle = '#9e6a44'; ctx.fillRect(x, wy - 30, 60, 60); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x, wy - 30, 60, 60);
        ctx.beginPath(); ctx.moveTo(x + 16, wy + 30); ctx.lineTo(x + 16, wy + 4); ctx.arc(x + 30, wy + 4, 14, Math.PI, 0); ctx.lineTo(x + 44, wy + 30); ctx.closePath(); ctx.fillStyle = '#3a2418'; ctx.fill(); stroke(1, INK);
        ctx.fillStyle = '#e8dccb'; ctx.fillRect(x + 20, wy - 24, 20, 10); ctx.strokeRect(x + 20, wy - 24, 20, 10);
        ctx.beginPath(); ctx.moveTo(x - 4, wy - 30); ctx.lineTo(x + 30, wy - 44); ctx.lineTo(x + 64, wy - 30); ctx.closePath(); ctx.fillStyle = '#8a5332'; ctx.fill(); stroke(1, INK);
      }
      for (x = 60; x < bw; x += 150 + R() * 40) { ctx.save(); ctx.translate(x, wy - 4); ctx.rotate(-0.15); rrect(-2, -4, 22, 7, 3.5); ctx.fillStyle = '#2b2a28'; ctx.fill(); ctx.restore(); inkCircle(x + 2, wy, 4, x, 0.2, 1, INK, '#5a4a3a'); }
      for (x = 330; x < bw; x += 600) { ctx.fillStyle = '#9e3b2c'; ctx.fillRect(x, 70, 70, 56); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x, 70, 70, 56); ctx.fillStyle = '#f2e6d0'; for (k = 0; k < 5; k++) ctx.fillRect(x + 6 + k * 13, 82, 6, 10); ctx.fillStyle = '#9e3b2c'; ctx.fillRect(x + 28, 48, 14, 22); ctx.strokeRect(x + 28, 48, 14, 22); inkCircle(x + 35, 57, 4, 3, 0.2, 1, INK, '#fff'); }
    } else if (i === 2) {
      /* 1941–1957: ladang getah, kampung, Stadium Merdeka, panji-panji */
      sky(bw, '#d9e8ef', '#f4efe2');
      hills(bw, 120, 14, '#a5c48a', R, 5);
      for (x = 10; x < bw; x += 22 + R() * 6) { y = 150 + R() * 8; ctx.strokeStyle = '#8a8070'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x + 1, y - 18); ctx.stroke(); ctx.lineWidth = 0.7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y + 8, 4, 3); inkCircle(x + 1, y - 26, 10 + R() * 4, x, 0.6, 0.9, '#3f6b22', R() < 0.5 ? '#6fa83c' : '#5a9135'); }
      for (x = 120; x < bw; x += 240 + R() * 60) house(x, 176, 34, 18, '#9aa3a8', x);
      for (x = 380; x < bw; x += 560) {
        ctx.beginPath(); ctx.ellipse(x + 60, 150, 70, 26, 0, Math.PI, 0); ctx.lineTo(x + 130, 176); ctx.lineTo(x - 10, 176); ctx.closePath(); ctx.fillStyle = '#e8e2d4'; ctx.fill(); stroke(1.2, INK);
        ctx.strokeStyle = 'rgba(46,38,32,0.5)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (k = 0; k < 12; k++) { ctx.moveTo(x - 4 + k * 11.5, 176); ctx.lineTo(x - 4 + k * 11.5, 140 + Math.abs(k - 5.5) * 2); } ctx.stroke();
        ctx.fillStyle = INK; ctx.font = '700 7px "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.fillText('STADIUM MERDEKA', x + 60, 170);
        for (k = 0; k < 40; k++) { ctx.fillStyle = ['#c8102e', '#142a6b', '#f2c21b', '#6d665b'][k % 4]; ctx.beginPath(); ctx.arc(x + 4 + R() * 112, 128 + R() * 10, 1.4, 0, 6.3); ctx.fill(); }
      }
      for (x = 0; x < bw; x += 200) { ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, 18); ctx.quadraticCurveTo(x + 100, 46, x + 200, 18); ctx.stroke(); for (k = 0; k < 9; k++) { var t = (k + 0.5) / 9, px = x + t * 200, py = 18 + Math.sin(t * Math.PI) * 14; ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px + 5, py); ctx.lineTo(px, py + 11); ctx.closePath(); ctx.fillStyle = [RED, '#fff', NAVY, GOLD][k % 4]; ctx.fill(); stroke(0.6, INK); } }
    } else {
      /* 1963: Borneo — Gunung Kinabalu, hutan hujan, rumah panjang, laut */
      sky(bw, '#dfece2', '#f4f0e2');
      for (x = 60; x < bw; x += 520) {
        ctx.beginPath(); ctx.moveTo(x - 40, 140); ctx.lineTo(x + 20, 70); ctx.lineTo(x + 34, 54); ctx.lineTo(x + 44, 66); ctx.lineTo(x + 56, 50); ctx.lineTo(x + 66, 64); ctx.lineTo(x + 80, 58); ctx.lineTo(x + 150, 140); ctx.closePath();
        ctx.fillStyle = '#8fa5b3'; ctx.fill(); stroke(1.2, INK); ctx.save(); ctx.clip(); scratch(x - 40, 50, 190, 90, 160, '#4f6675', 0.5, 1, x); ctx.restore();
      }
      for (k = 0; k < bw / 14; k++) { x = k * 14 + R() * 8; inkCircle(x, 142 + R() * 10, 12 + R() * 8, k, 0.8, 0.9, '#2f5a1f', ['#4f8a3a', '#6fa83c', '#5c9a34'][k % 3]); }
      scratch(0, 128, bw, 40, 600, '#2d4f1a', 0.5, -1, 9);
      for (x = 150; x < bw; x += 330) {
        ctx.strokeStyle = WOOD_D; ctx.lineWidth = 1.6; ctx.beginPath(); for (k = 0; k < 10; k++) { ctx.moveTo(x + 4 + k * 14, 168); ctx.lineTo(x + 4 + k * 14, 182); } ctx.stroke();
        ctx.fillStyle = '#b98856'; ctx.fillRect(x, 154, 132, 14); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x, 154, 132, 14);
        ctx.beginPath(); ctx.moveTo(x - 6, 154); ctx.lineTo(x + 10, 140); ctx.lineTo(x + 122, 140); ctx.lineTo(x + 138, 154); ctx.closePath(); ctx.fillStyle = '#6b4423'; ctx.fill(); stroke(1, INK);
        ctx.fillStyle = '#3d2a1a'; for (k = 0; k < 6; k++) ctx.fillRect(x + 8 + k * 21, 158, 6, 7);
      }
      ctx.fillStyle = SEA; ctx.fillRect(0, 184, bw, H - 184); scratch(0, 184, bw, H - 184, 500, '#2f7891', 0.45, -0.2, 3);
    }
    ctx.globalAlpha = 0.6; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, bw, H); ctx.globalAlpha = 1;
    ctx = saved; seed = savedSeed;
    return c;
  }

  /* ---------- kesan ---------- */
  function emit(o) { parts.push(o); }
  function rings(x, y, n) { for (var i = 0; i < n; i++) emit({ kind: 'ring', x: x + rf(-4, 4), y: y + rf(-2, 2), r: rf(2, 4), grow: rf(18, 30), life: 0, max: rf(0.35, 0.6) }); }
  function rays(x, y, n, col, len, spd) { var off = Math.random() * 6; for (var i = 0; i < n; i++) emit({ kind: 'ray', x: x, y: y, ang: off + (i / n) * 6.2832 + rf(-0.1, 0.1), d: 4, len: len || 9, sp: spd || 70, col: col || CL, life: 0, max: rf(0.35, 0.55) }); }
  function sparkles(x, y, n, spread) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) emit({ kind: 'star', x: x + rf(-spread, spread), y: y + rf(-spread, spread * 0.6), vx: rf(-30, 30), vy: rf(-70, -20), r: rf(2.5, 5), rot: rf(0, 1), col: Math.random() < 0.6 ? GOLD : RED, life: 0, max: rf(0.6, 1.1), g: 40 }); }
  function drops(x, y, n, spd, col) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = rf(-3.2, 0.1), s = rf(0.3, 1) * (spd || 120); emit({ kind: 'drop', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rf(1, 2.8), life: 0, max: rf(0.6, 1), g: 420, col: col || INK }); } }
  function confetti(x, y, n) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = rf(0, 6.28), s = rf(0.3, 1) * 190; emit({ kind: 'scrap', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 110, rot: rf(0, 6), vr: rf(-9, 9), col: pick([RED, NAVY, GOLD, '#fff', CL]), life: 0, max: rf(0.9, 1.5), g: 330 }); } }
  function sfxText(x, y, txt, col, size, rot) { texts.push({ x: x, y: y, txt: txt, col: col || CL, size: size || 20, rot: rot === undefined ? rf(-0.2, 0.15) : rot, t: 0, kind: 'sfx' }); }
  function scoreText(x, y, txt) { texts.push({ x: x, y: y, txt: txt, col: INK, size: 8.5, rot: 0, t: 0, kind: 'score' }); }
  function doShake(v) { shake = REDUCE ? 0 : Math.max(shake, v); }

  /* ---------- DOM: hud, soalan, dialog, kad, toast ---------- */
  function hudUpdate() {
    $('hCh').textContent = 'Bab ' + (chapter + 1) + '/4';
    var h = ''; for (var i = 0; i < HATI; i++) h += '<span class="' + (i < hearts ? 'on' : 'off') + '">♥</span>';
    $('hH').innerHTML = h; $('hH').setAttribute('aria-label', 'Nyawa ' + hearts + ' daripada ' + HATI);
    $('hI').textContent = world ? (CHAPTERS[chapter].itemShort + ' ' + world.got + '/' + world.items.length) : '';
    $('hS').textContent = 'Markah ' + score;
  }
  function eqLight(n) { document.querySelectorAll('#eq span').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-k') < n); }); }
  var qShown = null;
  function setQ(g) {
    if (qShown === g) return; qShown = g;
    var qt = $('qText'), qo = $('qOpts');
    if (g) {
      qt.className = ''; qt.innerHTML = g.q.q;
      qo.innerHTML = g.blocks.map(function (b) { return '<span class="' + (b.wrong ? 'x' : '') + '"><b>' + b.label + '</b>' + JAWI.html(b.t) + '</span>'; }).join('');
    } else {
      qt.className = 'goal'; qt.textContent = world ? (allSolved() ? 'Pintu terbuka! Masuk ke Kanta Masa ▸' : CHAPTERS[chapter].goal) : '';
      qo.innerHTML = '';
    }
    void qt.offsetWidth; qt.classList.add('pop');
  }
  function refreshQ() { var g = qShown; qShown = 'x'; setQ(g); }
  var toastT = null;
  function toast(msg, kind) {
    var t = $('toast'); t.innerHTML = msg; t.className = 'toast ' + (kind || ''); t.hidden = false;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3600);
  }
  function say(text) { if (text) { $('sayT').textContent = text; $('say').hidden = false; } else $('say').hidden = true; }

  /* ---------- aliran permainan ---------- */
  function show(id) { ['menu', 'game', 'end'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function startGame(d) {
    audioInit();
    JAWI.mula(); hearts = HATI; score = 0; streak = 0; firstOk = 0; wrongs = 0; itemsTotal = 0; chapter = 0;
    eqLight(0); show('game'); fit();
    var jump = parseInt(QS.get('ch') || '', 10);
    if (jump >= 1 && jump <= 4) { chapter = jump - 1; eqLight(chapter); enterChapter(chapter, false); }
    else startCut('intro');
    musicStart(0);
    var st = $('stage'); if (!PREVIEW && st.scrollIntoView) { try { st.scrollIntoView({ block: 'nearest' }); } catch (e) { /* abaikan */ } }
  }
  function enterChapter(i, withTrans, fx, fy) {
    if (withTrans) takeSnap(fx, fy);
    chapter = i; buildChapter(i); hearts = HATI;
    chStart = { score: score, firstOk: firstOk, wrongs: wrongs, items: itemsTotal };
    state = 'card'; cardT = 0; say(null);
    var C = CHAPTERS[i];
    $('cTag').textContent = 'Bab ' + (i + 1) + ' daripada 4'; $('cYear').textContent = C.year;
    $('cTitle').textContent = C.title; $('cFact').textContent = C.fact; $('cGoal').textContent = C.goal;
    $('ccard').hidden = false;
    qShown = 'x'; setQ(null); hudUpdate();
    mus.key = C.key;
    if (UJI && QS.has('langsung')) { trans = null; startPlay(); }
  }
  function startPlay() {
    if (state !== 'card') return;
    $('ccard').hidden = true; state = 'play'; clearInput(); audioInit(); if (!mus.timer) musicStart(CHAPTERS[chapter].key);
  }
  function allSolved() { return world && world.gates.every(function (g) { return g.solved; }); }
  function takeSnap(fx, fy) {
    snap.width = cv.width; snap.height = cv.height;
    snap.getContext('2d').drawImage(cv, 0, 0);
    trans = { t: 0, dur: 1.15, fx: fx === undefined ? W / 2 : fx, fy: fy === undefined ? H / 2 : fy };
    sfx('zoom');
  }

  /* ---------- babak cerita (pembuka & penutup) ---------- */
  var MAP_O = [32, 40, 2.1], SHEET = [22, 24, 226, 104], WALK_TO = 150, MELAKA = [MAP_O[0] + NEGERI[9][1] * MAP_O[2], MAP_O[1] + NEGERI[9][2] * MAP_O[2]];
  var CUTS = {
    intro: [
      { scene: 'desk', walk: true, text: 'Assalamualaikum! Saya Rimau. Saya jumpa peta lama yang penuh tulisan Jawi, dan sebuah kanta yang pelik…' },
      { scene: 'desk', lens: true, text: 'Ini Kanta Masa! Bila dihalakan ke peta, ia membawa kita ke zaman dahulu.' },
      { scene: 'desk', lens: true, zoom: true, text: 'Jom mula di Melaka, sekitar tahun 1400. Pegang kuat-kuat!' }
    ],
    outro: [
      { scene: 'timeline', text: 'Perjalanan yang jauh! Dari Melaka hingga Malaysia, tulisan Jawi ada di setiap zaman.' },
      { scene: 'map', text: 'Hari ini Malaysia ada 13 negeri dan 3 Wilayah Persekutuan, dari Perlis hingga Sabah.' },
      { scene: 'flag', text: 'Jalur Gemilang: 14 jalur merah putih, bulan sabit dan bintang pecah 14 tanda perpaduan.' },
      { scene: 'final', text: 'Bila kita boleh membaca Jawi, kita boleh membaca kisah orang dahulu. Terima kasih, kawan!' }
    ]
  };
  function startCut(kind) {
    cut = { kind: kind, step: 0, t: 0, st: 0, ready: false, walkX: kind === 'intro' ? 540 : WALK_TO };
    state = 'cut'; $('ccard').hidden = true; $('toast').hidden = true; say(null);
    qShown = 'x'; $('qText').className = 'goal'; $('qText').textContent = kind === 'intro' ? 'Cerita bermula…' : 'Pengembaraan hampir tamat…'; $('qOpts').innerHTML = '';
    var s = CUTS[kind][0]; if (!s.walk) { cut.ready = true; say(s.text); }
    if (kind === 'outro') sfx('merdeka');
  }
  function advanceCut() {
    if (!cut || !cut.ready) return;
    var steps = CUTS[cut.kind], s = steps[cut.step];
    sfx('pop');
    if (cut.kind === 'intro' && s.zoom) { say(null); cut = null; enterChapter(0, true, MELAKA[0], MELAKA[1]); return; }
    if (cut.step >= steps.length - 1) { say(null); cut = null; endGame(true); return; }
    var nxt = steps[cut.step + 1];
    if (nxt.scene !== s.scene) takeSnap(W / 2, H / 2);
    cut.step++; cut.st = 0; cut.ready = true; say(nxt.text);
  }
  function advance() {
    if (trans && trans.t < trans.dur * 0.6) return;
    if (state === 'cut') advanceCut();
    else if (state === 'card') startPlay();
  }
  function drawCut() {
    var s = CUTS[cut.kind][cut.step], st = cut.st;
    if (s.scene === 'desk' || s.scene === 'final') drawDesk(s, st);
    else if (s.scene === 'timeline') drawTimeline(st);
    else if (s.scene === 'map') drawBigMap(st);
    else if (s.scene === 'flag') drawBigFlag(st);
  }
  function drawDesk(s, st) {
    paperBg();
    inkLine(16, GROUND, 464, GROUND, 2, 0.6, 1, 'rgba(46,38,32,0.45)');
    drawSun(436, 44, 14);
    drawMapSheet(SHEET[0], SHEET[1], SHEET[2], SHEET[3]);
    var happy = s.scene === 'final';
    drawMap(MAP_O[0], MAP_O[1], MAP_O[2], { melaka: !happy, negeri: happy ? 13 : 0, negeriT: st });
    flagPole(300, 40, GROUND, 96, 54);
    var cx = cut.walkX, walking = s.walk && cut.walkX > WALK_TO, S = 1.7;
    var lensK = s.lens ? eOut(Math.min(1, (cut.step === 1 ? st : 1) / 0.9)) : 0;
    var lx = cx - 62 + (MELAKA[0] - (cx - 62)) * lensK, ly = GROUND - 44 + (MELAKA[1] - (GROUND - 44)) * lensK, lr = 22;
    if (s.zoom) lr = 22 + Math.sin(time * 3) * 1.2;
    if (!happy) {
      ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 20 * S, GROUND - 17 * S); ctx.lineTo(lx + lr * 0.75, ly + lr * 0.6); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      drawLens(lx, ly, lr, function () { ctx.save(); ctx.translate(lx, ly); ctx.scale(2.4, 2.4); ctx.translate(-lx, -ly); drawMapSheet(SHEET[0], SHEET[1], SHEET[2], SHEET[3]); drawMap(MAP_O[0], MAP_O[1], MAP_O[2], { melaka: 'dot' }); ctx.restore(); });
    }
    drawClawd(cx, GROUND, { s: S, face: -1, run: walking, t: time, blink: Math.sin(time * 1.7) > 0.985, mood: happy ? 'happy' : '', wave: happy, songkok: happy, sq: walking ? 0 : Math.sin(time * 3) * 0.02 });
    if (happy) {
      ctx.save(); ctx.translate(cx + 40, GROUND - 92); ctx.rotate(-0.08 + Math.sin(time * 3) * 0.04);
      ctx.fillStyle = RED; ctx.font = 'italic 700 26px Caveat, cursive'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = PAPER2; ctx.strokeText('Merdeka!', 0, 0); ctx.fillText('Merdeka!', 0, 0);
      ctx.restore();
      for (var k = 0; k < 5; k++) star4(cx - 50 + k * 26, GROUND - 64 - Math.abs(Math.sin(time * 2 + k)) * 8, 3.4, time + k, k % 2 ? GOLD_D : RED, 1.4);
    }
    grainOver(0.5);
  }
  function drawTimeline(st) {
    paperBg();
    var y = 122, x0 = 46, x1 = 434;
    inkLine(x0, y, x1, y, 3, 0.6, 2.2, INK);
    var ev = [['1400', 'Melaka', 'ship'], ['1511', 'Portugis', 'fort'], ['1957', 'Merdeka', 'star'], ['1963', 'Malaysia', 'map']];
    ev.forEach(function (e, i) {
      var k = clamp(st * 1.4 - i * 0.55, 0, 1); if (k <= 0) return;
      var x = x0 + 40 + i * 104, p = eOut(k);
      inkCircle(x, y, 5, i, 0.3, 1.4, INK, i === 2 ? GOLD : RED);
      ctx.save(); ctx.translate(x, y - 50); ctx.scale(p, p);
      if (e[2] === 'ship') ship(0, 14, 0.55, 1);
      else if (e[2] === 'fort') { ctx.fillStyle = LAT; ctx.fillRect(-16, -10, 32, 24); ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.strokeRect(-16, -10, 32, 24); for (var m = 0; m < 4; m++) { ctx.fillRect(-16 + m * 9, -15, 5, 5); ctx.strokeRect(-16 + m * 9, -15, 5, 5); } ctx.beginPath(); ctx.arc(0, 14, 7, Math.PI, 0); ctx.fillStyle = '#3a2418'; ctx.fill(); }
      else if (e[2] === 'star') { starPath(0, 0, 14, 16, 7, -Math.PI / 2 + time * 0.3); ctx.fillStyle = GOLD; ctx.fill(); stroke(1.1, GOLD_D); }
      else { ctx.save(); ctx.scale(0.62, 0.62); drawMap(-49, -16, 1, {}); ctx.restore(); }
      ctx.restore();
      ctx.globalAlpha = p; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '700 17px "Source Serif 4", serif'; ctx.fillText(e[0], x, y + 24); ctx.font = '600 12px Caveat, cursive'; ctx.fillStyle = RED; ctx.fillText(e[1], x, y + 38); ctx.globalAlpha = 1;
    });
    var cx = x0 + 10 + Math.min(1, st / 3) * 360;
    drawClawd(cx, y - 3, { s: 0.85, face: 1, run: st < 3, t: time, noShadow: true, mood: st >= 3 ? 'happy' : '' });
    grainOver(0.5);
  }
  function drawBigMap(st) {
    paperBg();
    var s = 4 + 0.6 * (1 - eOut(st / 1.4)), ox = W / 2 - 49 * s + 26, oy = 34;
    ctx.save(); ctx.fillStyle = 'rgba(95,167,191,0.35)'; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 230, 120, 0, 0, 6.3); ctx.fill(); ctx.restore();
    drawMap(ox, oy, s, { negeri: Math.min(13, Math.floor(st * 8)), negeriT: st, labels: true });
    grainOver(0.4);
  }
  function drawBigFlag(st) {
    paperBg('rgba(200,16,46,0.12)');
    var k = eOut(st / 1.2);
    ctx.save(); ctx.strokeStyle = '#8a8580'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(120, H); ctx.lineTo(120, 30); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    inkCircle(120, 28, 4, 2, 0.2, 1, INK, GOLD);
    drawFlag(121, 34 + (1 - k) * 150, 240, 120, 14);
    for (var i = 0; i < 6; i++) star4(400 + Math.sin(time + i) * 30, 40 + i * 34, 3 + (i % 2), time + i, i % 2 ? RED : GOLD_D, 1.3);
    grainOver(0.4);
  }

  /* ---------- logik pintu & khazanah ---------- */
  function hitBlock(g, b) {
    if (state !== 'play' || b.used || g.solved) return;
    b.used = true; b.bump = 1; sfx('bump'); if (!g.dijawab) { g.dijawab = true; JAWI.jawab(g.q.kad, b.ok); }
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (b.ok) {
      b.good = true; b.glow = 1; g.solved = true;
      var first = !g.blocks.some(function (o) { return o.wrong; });
      var gain = (first ? 20 : 10) + Math.min(streak, 4) * 3;
      if (first) { firstOk++; streak++; } else streak = 0;
      score += gain;
      rays(cx, cy, 14, RED, 12, 110); rays(cx, cy, 10, GOLD, 7, 70);
      sparkles(cx, cy - 6, 14, 26); confetti(cx, cy, 22);
      sfxText(cx + 6, b.y - 14, 'TING!', CL, 28, -0.14); scoreText(cx, b.y - 36, '+' + gain);
      if (streak >= 2) sfxText(cx, b.y - 52, 'berturut x' + streak, INK, 18, 0.05);
      doShake(2.5); sfx('correct'); setTimeout(function () { sfx('open'); }, 260);
      mood = 'happy'; moodT = 1.6;
      world.enemies.forEach(function (e) { if (!e.dead && Math.abs(e.x - player.x) < W) { e.dead = 0.6; drops(e.x + 13, e.y + 8, 8, 110, enemyCol(world.i)); } });
      toast('Betul! ' + g.q.why, 'ok');
      hudUpdate(); qShown = 'x'; setQ(null);
    } else {
      b.wrong = true; hearts--; streak = 0; wrongs++;
      flash = 0.45; flashCol = INK; doShake(6); sfx('wrong');
      sfxText(cx + 4, b.y - 12, 'SPLAT!', INK, 22, 0.1); drops(cx, cy, 14, 150, INK);
      mood = 'hurt'; moodT = 0.9;
      toast(hearts > 0 ? 'Hmm, bukan "' + b.t + '". Cuba blok lain!' : 'Nyawa habis…', 'bad');
      refreshQ(); hudUpdate();
      if (hearts <= 0) { g.blocks.forEach(function (o) { if (o.ok) o.glow = 1; }); gameOverSoon(); }
    }
  }
  function gameOverSoon() { state = 'dying'; clearT = 1.6; player.vy = -260; player.onGround = false; }
  function hurt(src) {
    if (player.inv > 0 || state !== 'play') return;
    hearts--; streak = 0;
    player.inv = 1.6; player.stun = 0.3; mood = 'hurt'; moodT = 0.8;
    player.vx = (player.x + player.w / 2 < src.x + src.w / 2 ? -1 : 1) * 190; player.vy = -230; player.onGround = false;
    flash = 0.4; flashCol = INK; doShake(5); sfx('hurt');
    sfxText(player.x + 14, player.y - 10, 'ADUH!', INK, 20, -0.1);
    hudUpdate();
    if (hearts <= 0) gameOverSoon();
  }
  function collect(it) {
    it.got = true; world.got++; itemsTotal++; score += 2;
    var c = [CL, '#c9a96a', GOLD, RED][world.i];
    rays(it.x, it.y, 8, c, 7, 60); rings(it.x, it.y, 2);
    emit({ kind: 'star', x: it.x, y: it.y, vx: 0, vy: -26, r: 6, rot: 0.4, col: GOLD, life: 0, max: 0.55, g: 0 });
    sfxText(it.x, it.y - 12, 'ting!', c === GOLD ? GOLD_D : c, 15, rf(-0.15, 0.15));
    scoreText(it.x + 12, it.y - 22, '+1 ' + CHAPTERS[world.i].itemShort.toLowerCase());
    sfx('ting'); hudUpdate();
    if (world.got === 1) toast(['Rempah! Lada dan cengkih menarik pedagang dari jauh ke Melaka.', 'Skrol lama! Catatan zaman Portugis, Belanda dan British.', 'Bintang pecah 14! Lambang perpaduan negeri-negeri.', 'Kepingan peta! Sabah dan Sarawak terletak di Pulau Borneo.'][world.i], 'ok');
  }
  function chapterClear() {
    state = 'clear'; clearT = 2.2; mood = 'happy'; moodT = 2.2;
    eqLight(chapter === 3 ? 5 : chapter + 1);
    if (chapter === 2) sfx('merdeka'); else sfx('clear');
    sfxText(PORTAL_X - 20, GROUND - 92, chapter === 2 ? 'MERDEKA!' : 'BAB TAMAT!', RED, 26, -0.06);
    confetti(PORTAL_X, GROUND - 44, 30); sparkles(PORTAL_X, GROUND - 44, 16, 30);
    toast(CHAPTERS[chapter].done, 'ok');
  }

  /* ---------- kemas kini ---------- */
  var qVis = null;
  function onGroundAt(px) { for (var i = 0; i < world.ground.length; i++) { var s = world.ground[i]; if (px + player.w - 7 > s.x0 && px + 7 < s.x1) return s; } return null; }
  function update(dt) {
    time += dt;
    if (PREVIEW) { var vis = state === 'play' ? 'visible' : 'hidden'; if (vis !== qVis) { qVis = vis; $('qbar').style.visibility = vis; } }
    if (trans) { trans.t += dt; if (trans.t >= trans.dur) trans = null; }
    if (state === 'cut') {
      cut.t += dt; cut.st += dt;
      var s = CUTS[cut.kind][cut.step];
      if (s.walk && cut.walkX > WALK_TO) { cut.walkX = Math.max(WALK_TO, cut.walkX - 90 * dt); if (cut.walkX <= WALK_TO && !cut.ready) { cut.ready = true; say(s.text); sfx('land'); } }
      if (DEMO && cut.ready && cut.st > (PREVIEW ? 2.6 : 3.4) && !trans) advanceCut();
      if (s.walk && cut.walkX > WALK_TO && Math.floor(cut.t * 6) !== Math.floor((cut.t - dt) * 6)) tone(180 + (Math.floor(cut.t * 6) % 2) * 40, 0, 0.05, 'triangle', 0.025);
      return;
    }
    if (state === 'card') { cardT += dt; if (DEMO && cardT > (PREVIEW ? 2.8 : 3.6) && !trans) startPlay(); }
    if (!world) return;
    if (moodT > 0) { moodT -= dt; if (moodT <= 0) mood = ''; }
    var p = player;
    if (state === 'play' || state === 'clear' || state === 'dying') {
      if (DEMO && state === 'play') demoThink();
      p.t += dt;
      p.blinkT -= dt; if (p.blinkT < -0.12) p.blinkT = 1.5 + Math.random() * 2.5;
      if (p.inv > 0) p.inv -= dt;
      if (p.stun > 0) p.stun -= dt;
      var ctrl = state === 'play' && p.stun <= 0;
      var dir = ctrl ? ((input.right ? 1 : 0) - (input.left ? 1 : 0)) : 0;
      if (ctrl) { p.vx = approach(p.vx, dir * 132, (p.onGround ? 1500 : 900) * dt); if (dir) p.face = dir; }
      else if (state === 'clear') { p.vx = approach(p.vx, 0, 600 * dt); if (p.onGround) { p.vy = -250; p.onGround = false; p.sq = -0.2; } }
      else if (p.stun <= 0) p.vx = approach(p.vx, 0, 600 * dt);
      if (input.jumpPressed) { p.jumpBuf = 0.12; input.jumpPressed = false; }
      p.jumpBuf -= dt;
      p.coyote = p.onGround ? 0.1 : p.coyote - dt;
      if (ctrl && p.jumpBuf > 0 && p.coyote > 0) { p.vy = -430; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.jumping = true; p.sq = -0.28; rings(p.x + 15, p.y + p.h, 2); sfx('jump'); }
      if (!input.jump && p.jumping && p.vy < -150) { p.vy = -150; p.jumping = false; }
      p.vy = Math.min(p.vy + 1100 * dt, 720);
      p.sq = approach(p.sq, 0, 2.2 * dt);
      if (state !== 'dying') {
        var prevX = p.x;
        p.x += p.vx * dt;
        if (p.x < 0) { p.x = 0; p.vx = 0; }
        if (p.x > LEN - p.w) { p.x = LEN - p.w; p.vx = 0; }
        world.gates.forEach(function (g) { if (g.openT < 0.5 && p.x + p.w > g.wallX && prevX + p.w <= g.wallX + 2) { p.x = g.wallX - p.w; p.vx = 0; } });
        world.gates.forEach(function (g) { g.blocks.forEach(function (b) { if (ov(p, b)) { if (p.vx > 0 || p.x < prevX) p.x = b.x - p.w; else p.x = b.x + b.w; p.vx = 0; } }); });
        if (p.y + p.h > GROUND + 3) { for (var gi = 0; gi < world.ground.length; gi++) { var sg = world.ground[gi]; if (p.x + p.w > sg.x0 && p.x < sg.x1) { if (prevX + p.w <= sg.x0 + 1) p.x = sg.x0 - p.w; else if (prevX >= sg.x1 - 1) p.x = sg.x1; } } }
      }
      var wasAir = !p.onGround, fall = p.vy, prevB = p.y + p.h;
      p.y += p.vy * dt;
      p.onGround = false;
      if (state !== 'dying') {
        var seg = onGroundAt(p.x);
        if (seg && p.y + p.h >= GROUND && prevB <= GROUND + 4) { p.y = GROUND - p.h; if (p.vy > 0) { p.vy = 0; p.onGround = true; } if (p.x > seg.x0 + 6 && p.x + p.w < seg.x1 - 6) p.lastSafe = p.x; }
        world.plats.forEach(function (pl) { if (p.vy >= 0 && prevB <= pl.y + 1 && p.y + p.h >= pl.y && p.x + p.w - 5 > pl.x && p.x + 5 < pl.x + pl.w) { p.y = pl.y - p.h; p.vy = 0; p.onGround = true; } });
        world.gates.forEach(function (g) { g.blocks.forEach(function (b) { if (ov(p, b)) { if (p.vy < 0) { p.y = b.y + b.h; p.vy = 40; hitBlock(g, b); } else if (p.vy > 0) { p.y = b.y - p.h; p.vy = 0; p.onGround = true; } } }); });
        if (p.onGround) { p.jumping = false; if (wasAir && fall > 220) { p.sq = 0.22; rings(p.x + 15, p.y + p.h, 3); sfx('land'); } }
        if (p.y > H + 30 && state === 'play') {
          hearts--; streak = 0; sfx('hurt'); flash = 0.4; doShake(4); mood = 'hurt'; moodT = 0.8;
          toast(hearts > 0 ? (world.i === 0 || world.i === 3 ? 'Plup! Terjatuh ke laut. Lompat lebih jauh, ya.' : 'Alamak, terjatuh! Lompat lebih jauh, ya.') : 'Nyawa habis…', 'bad'); hudUpdate();
          if (hearts <= 0) gameOverSoon();
          else { var rs = onGroundAt(p.lastSafe); p.x = rs ? Math.max(rs.x0 + 8, p.lastSafe - 50) : p.lastSafe; p.y = GROUND - p.h - 40; p.vx = 0; p.vy = 0; p.inv = 1.6; sfxText(p.x + 15, p.y - 8, 'hup!', INK, 18); }
        }
      }
      if (state === 'play') {
        var ag = null;
        world.gates.forEach(function (g) { if (!ag && !g.solved && p.x > g.x - 110 && p.x < g.wallX + 10) ag = g; });
        if (ag !== activeGate) { activeGate = ag; setQ(ag); if (ag && !ag.shown) { ag.shown = true; sfx('pop'); } }
        if (allSolved() && p.x + p.w / 2 > PORTAL_X - 8) chapterClear();
      }
    }
    if (state === 'clear') { clearT -= dt; if (clearT <= 0) { var sx = PORTAL_X - cam, sy = GROUND - 44; if (chapter < 3) enterChapter(chapter + 1, true, sx, sy); else { takeSnap(sx, sy); startCut('outro'); mus.key = 0; } } }
    if (state === 'dying') { clearT -= dt; if (clearT <= 0) endGame(false); }

    var tc = clamp(p.x + p.w / 2 - W * 0.4, 0, LEN - W);
    cam += (tc - cam) * Math.min(1, dt * 6);

    world.enemies.forEach(function (en) {
      en.t += dt;
      if (en.dead > 0) { en.dead -= dt; if (en.dead <= 0) en.dead = -1; return; }
      if (en.dead < 0) return;
      en.x += en.dir * en.sp * dt;
      if (en.x < en.a) { en.x = en.a; en.dir = 1; }
      if (en.x > en.b - en.w) { en.x = en.b - en.w; en.dir = -1; }
      if (state === 'play' && ov(p, en)) {
        if (p.vy > 40 && (p.y + p.h - en.y) < 14) {
          en.dead = 0.45; p.vy = -300; p.jumping = false; p.sq = -0.2; score += 5; hitstop = 0.06; doShake(2);
          drops(en.x + 13, en.y + 8, 12, 150, enemyCol(world.i)); rays(en.x + 13, en.y + 6, 8, INK, 8, 80);
          sfxText(en.x + 13, en.y - 10, 'PLOK!', CL, 20, -0.1); scoreText(en.x + 13, en.y - 28, '+5'); sfx('stomp'); hudUpdate();
        } else hurt(en);
      }
    });
    world.items.forEach(function (it) { it.t += dt; if (!it.got && state === 'play' && ov(p, { x: it.x - 7, y: it.y - 7, w: 14, h: 14 })) collect(it); });
    world.gates.forEach(function (g) {
      if (g.solved && g.openT < 1) g.openT = Math.min(1, g.openT + dt * 1.3);
      g.blocks.forEach(function (b) { if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 6); if (b.pop < 1) b.pop = Math.min(1, b.pop + dt * 4); });
    });
    amb.forEach(function (a) {
      if (world.i === 0) { a.x -= 14 * a.v * dt; a.y += Math.sin(time * 2 + a.ph) * 6 * dt; }
      else if (world.i === 1) { a.x -= 10 * dt * a.v; a.y += 18 * a.v * dt; }
      else if (world.i === 2) { a.x += Math.cos(time + a.ph) * 10 * dt; a.y += 14 * a.v * dt; }
      else { a.x += 22 * a.v * dt; a.y += Math.sin(time + a.ph) * 4 * dt; }
      if (a.x > W + 30) a.x = -30; if (a.x < -30) a.x = W + 30; if (a.y > GROUND) { a.y = -10; a.x = rf(0, W); }
    });
    if (shake > 0) shake = Math.max(0, shake - 22 * dt);
    if (flash > 0) flash -= dt * 1.8;
    for (var k = parts.length - 1; k >= 0; k--) {
      var q = parts[k]; q.life += dt;
      if (q.kind === 'ring') q.r += q.grow * dt;
      else if (q.kind === 'ray') q.d += q.sp * dt;
      else { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.rot += q.vr * dt; }
      if (q.life > q.max) parts.splice(k, 1);
    }
    for (var m = texts.length - 1; m >= 0; m--) { texts[m].t += dt; if (texts[m].t > 1.2) texts.splice(m, 1); }
  }

  /* ---------- AI demo: jalan ke kanan, lompat celah & musuh, sundul jawapan betul ---------- */
  function demoThink() {
    var p = player, g = null, dir = 1, aim = false;
    input.left = input.right = false;
    world.gates.forEach(function (gg) { if (!g && !gg.solved && gg.wallX > p.x) g = gg; });
    if (g && p.x > g.x - 24) {
      if (demoMiss[g.x] === undefined) demoMiss[g.x] = Math.random() < 0.22;
      if (demoMiss[g.x] && g.blocks.some(function (b) { return b.wrong; })) demoMiss[g.x] = false;
      var target = null;
      g.blocks.forEach(function (b) { if (!b.used && (demoMiss[g.x] ? !b.ok : b.ok) && !target) target = b; });
      if (!target) g.blocks.forEach(function (b) { if (b.ok) target = b; });
      var dx = target.x + target.w / 2 - p.w / 2 - p.x;
      if (!p.onGround) dir = 0;
      else if (Math.abs(dx) > 3) dir = dx > 0 ? 1 : -1;
      else { dir = 0; aim = true; }
    }
    if (dir > 0) input.right = true; else if (dir < 0) input.left = true;
    var onFloor = p.onGround && p.y + p.h >= GROUND - 1;
    if (p.onGround && !onFloor && dir > 0) world.plats.forEach(function (pl) { if (Math.abs(pl.y - (p.y + p.h)) < 2 && p.x + 5 < pl.x + pl.w && pl.x + pl.w - (p.x + p.w) < 8) { input.jumpPressed = true; input.jump = true; } });
    if (onFloor) {
      var jump = aim, seg = onGroundAt(p.x);
      if (seg && dir > 0 && seg.x1 < LEN - 2 && seg.x1 - (p.x + p.w) < 20) jump = true;
      if (seg && dir < 0 && seg.x0 > 2 && p.x - seg.x0 < 14) jump = true;
      world.enemies.forEach(function (en) { if (!en.dead && Math.abs((en.x + en.w / 2) - (p.x + p.w / 2)) < 46 && (dir === 0 || (en.x - p.x) * dir > -10)) jump = true; });
      if (jump) { input.jumpPressed = true; input.jump = true; }
    }
    if (p.vy > 0) input.jump = false;
  }

  /* ---------- lukis dunia ---------- */
  function enemyCol(i) { return ['#d0482f', '#6d6a66', '#4a3322', '#5c8a3a'][i]; }
  function drawGround(s) {
    var i = world.i, x0 = s.x0, x1 = s.x1, w = x1 - x0, u = Math.round(x0);
    if (i === 0) {
      /* jeti kayu di atas laut */
      ctx.strokeStyle = WOOD_D; ctx.lineWidth = 4; ctx.beginPath(); for (var px = x0 + 8; px < x1 - 4; px += 30) { ctx.moveTo(px, GROUND + 8); ctx.lineTo(px, H); } ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.beginPath(); for (px = x0 + 8; px < x1 - 4; px += 30) { ctx.moveTo(px - 2, GROUND + 8); ctx.lineTo(px - 2, H); ctx.moveTo(px + 2, GROUND + 8); ctx.lineTo(px + 2, H); } ctx.stroke();
      wobRect(x0, GROUND, w, 9, u, 0.5); ctx.fillStyle = WOOD; ctx.fill();
      ctx.save(); ctx.clip(); scratch(x0, GROUND, w, 9, Math.round(w / 3), WOOD_D, 0.6, 0, u); ctx.strokeStyle = 'rgba(60,35,15,0.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); for (px = x0 + 14; px < x1; px += 14) { ctx.moveTo(px, GROUND); ctx.lineTo(px, GROUND + 9); } ctx.stroke(); ctx.restore();
      wobRect(x0, GROUND, w, 9, u, 0.5); stroke(1.6, INK);
      ctx.strokeStyle = 'rgba(191,227,236,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); var o = (time * 10) % 30; for (px = x0 + o; px < x1; px += 30) { ctx.moveTo(px, GROUND + 26); ctx.quadraticCurveTo(px + 5, GROUND + 23, px + 10, GROUND + 26); } ctx.stroke();
    } else if (i === 1) {
      /* blok batu laterit */
      wobRect(x0, GROUND, w, H - GROUND + 4, u, 0.5); ctx.fillStyle = '#a9683f'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(60,28,10,0.6)'; ctx.lineWidth = 0.9; ctx.beginPath();
      for (var yy = GROUND + 10; yy < H; yy += 10) { ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); var off = ((yy - GROUND) / 10) % 2 ? 0 : 10; for (var bx = x0 + off; bx < x1; bx += 20) { ctx.moveTo(bx, yy - 10); ctx.lineTo(bx, yy); } }
      ctx.stroke(); scratch(x0, GROUND, w, H - GROUND, Math.round(w / 2), LAT_D, 0.55, -1, u);
      ctx.fillStyle = 'rgba(255,230,190,0.35)'; ctx.fillRect(x0, GROUND, w, 3);
      ctx.restore();
      wobRect(x0, GROUND, w, H - GROUND + 4, u, 0.5); stroke(1.7, INK);
    } else if (i === 2) {
      /* jalan tanah merah berumput */
      ctx.fillStyle = '#b8724a'; ctx.fillRect(x0, GROUND + 6, w, H);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, GROUND + 6, w, H); ctx.clip(); scratch(x0, GROUND + 6, w, 40, Math.round(w / 2), '#7a4426', 0.6, -0.2, u); ctx.restore();
      wobRect(x0, GROUND, w, 8, u, 0.5); ctx.fillStyle = GRASS; ctx.fill(); stroke(1.5, '#3f6b22');
      ctx.strokeStyle = '#3f6b22'; ctx.lineWidth = 1; ctx.beginPath(); for (var tx = x0 + 6; tx < x1 - 4; tx += 11) { ctx.moveTo(tx, GROUND); ctx.lineTo(tx - 2, GROUND - 4); ctx.moveTo(tx, GROUND); ctx.lineTo(tx + 2, GROUND - 5); } ctx.stroke();
      inkLine(x0, GROUND, x0, H, u + 4, 0.5, 1.5, INK); inkLine(x1, GROUND, x1, H, u + 5, 0.5, 1.5, INK);
    } else {
      /* tanah hutan Borneo */
      ctx.fillStyle = SOIL; ctx.fillRect(x0, GROUND + 6, w, H);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, GROUND + 6, w, H); ctx.clip(); scratch(x0, GROUND + 6, w, 40, Math.round(w / 2), '#4a2f1a', 0.6, -1, u); ctx.fillStyle = '#6b4423'; for (var r = x0 + 12; r < x1; r += 46) { ctx.beginPath(); ctx.ellipse(r, GROUND + 26, 8, 3, 0.2, 0, 6.3); ctx.fill(); } ctx.restore();
      wobRect(x0, GROUND, w, 9, u, 0.5); ctx.fillStyle = '#4f8a3a'; ctx.fill(); stroke(1.5, '#2d4f1a');
      for (var fx = x0 + 10; fx < x1 - 6; fx += 26) { ctx.save(); ctx.translate(fx, GROUND); for (var f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(f * 6, -6, f * 9, -4); ctx.strokeStyle = '#3f6b22'; ctx.lineWidth = 1.4; ctx.stroke(); } ctx.restore(); }
      inkLine(x0, GROUND, x0, H, u + 4, 0.5, 1.5, INK); inkLine(x1, GROUND, x1, H, u + 5, 0.5, 1.5, INK);
    }
  }
  function drawPlat(pl) {
    var i = world.i, x = pl.x, y = pl.y, w = pl.w, u = pl.u;
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#000'; rrect(x + 3, y + 5, w, 12, 3); ctx.fill(); ctx.restore();
    if (i === 0) {
      /* peti dagangan bertali */
      wobRect(x, y, w, 14, u, 0.4); ctx.fillStyle = '#c58a4f'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,45,20,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + w, y + 7); for (var b = x + 12; b < x + w; b += 12) { ctx.moveTo(b, y); ctx.lineTo(b, y + 14); } ctx.stroke(); ctx.restore();
      wobRect(x, y, w, 14, u, 0.4); stroke(1.5, INK);
      ctx.fillStyle = INK; ctx.font = '700 6px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('LADA', x + w / 2, y + 10);
    } else if (i === 1) {
      wobRect(x, y, w, 11, u, 0.4); ctx.fillStyle = '#c08254'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(70,35,15,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y + 5.5); ctx.lineTo(x + w, y + 5.5); for (var bb = x + 10; bb < x + w; bb += 10) { ctx.moveTo(bb + (bb % 20 ? 5 : 0), y); ctx.lineTo(bb + (bb % 20 ? 5 : 0), y + 11); } ctx.stroke(); ctx.restore();
      wobRect(x, y, w, 11, u, 0.4); stroke(1.5, INK);
    } else if (i === 2) {
      /* bangku kayu kampung */
      ctx.strokeStyle = WOOD_D; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + 4, y + 18); ctx.moveTo(x + w - 6, y + 6); ctx.lineTo(x + w - 4, y + 18); ctx.stroke();
      wobRect(x, y, w, 7, u, 0.4); ctx.fillStyle = '#9a6a3a'; ctx.fill(); stroke(1.4, INK);
      inkLine(x + 3, y + 3.5, x + w - 3, y + 3.5, u, 0.3, 0.7, 'rgba(60,35,15,0.7)');
    } else {
      /* batang kayu balak */
      rrect(x, y, w, 12, 6); ctx.fillStyle = '#8a5a35'; ctx.fill(); stroke(1.4, INK);
      ctx.save(); rrect(x, y, w, 12, 6); ctx.clip(); scratch(x, y, w, 12, Math.round(w / 2), '#4a2f1a', 0.6, 0, u); ctx.restore();
      inkCircle(x + w - 5, y + 6, 5, u, 0.3, 1.1, INK, '#d9b07a'); inkCircle(x + w - 5, y + 6, 2.4, u + 1, 0.2, 0.7, '#8a5a35');
      ctx.fillStyle = '#4f8a3a'; ctx.beginPath(); ctx.ellipse(x + 10, y + 1, 5, 2, -0.3, 0, 6.3); ctx.fill();
    }
  }
  function drawItem(it) {
    if (it.got) return;
    var i = world.i, x = it.x, y = it.y + Math.sin(it.t * 3) * 2.2;
    ctx.save(); ctx.globalAlpha = 0.3 + Math.sin(it.t * 5) * 0.12; ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.3); ctx.fill(); ctx.restore();
    if (i === 0) {
      /* bunga lawang */
      starPath(x, y, 8, 7.5, 3, it.t * 0.5); ctx.fillStyle = '#8a4a24'; ctx.fill(); stroke(1.1, INK);
      ctx.fillStyle = '#d9a35a'; for (var k = 0; k < 8; k++) { var a = it.t * 0.5 + k * Math.PI / 4; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, 0.9, 0, 6.3); ctx.fill(); }
    } else if (i === 1) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(it.t * 2) * 0.2);
      rrect(-8, -5, 16, 10, 2); ctx.fillStyle = '#efe0b8'; ctx.fill(); stroke(1.1, INK);
      ctx.strokeStyle = 'rgba(46,38,32,0.5)'; ctx.lineWidth = 0.6; ctx.beginPath(); for (var l = -2; l <= 2; l += 2) { ctx.moveTo(-5, l); ctx.lineTo(5, l); } ctx.stroke();
      inkCircle(-8, 0, 3, 1, 0.1, 1, INK, '#d9c79a'); inkCircle(8, 0, 3, 2, 0.1, 1, INK, '#d9c79a');
      ctx.fillStyle = RED; ctx.fillRect(-1, -5, 2, 10);
      ctx.restore();
    } else if (i === 2) {
      starPath(x, y, 14, 8.5, 3.8, -Math.PI / 2 + it.t * 0.4); ctx.fillStyle = GOLD; ctx.fill(); stroke(1, GOLD_D);
    } else {
      /* kepingan teka-teki peta */
      var col = [RED, NAVY, GOLD, GRASS][it.k % 4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(it.t * 2) * 0.25);
      ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(-2, -7); ctx.arc(0, -7, 2.4, Math.PI, 0); ctx.lineTo(7, -7); ctx.lineTo(7, -2); ctx.arc(7, 0, 2.4, -Math.PI / 2, Math.PI / 2); ctx.lineTo(7, 7); ctx.lineTo(-7, 7); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); stroke(1.1, INK);
      ctx.restore();
    }
  }
  function drawAmbient() {
    var i = world.i;
    amb.forEach(function (a) {
      var x = a.x, y = a.y;
      ctx.save();
      if (i === 0) { ctx.globalAlpha = 0.7; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); var f = Math.sin(time * 8 + a.ph) * 2; ctx.moveTo(x - 5, y - f); ctx.quadraticCurveTo(x - 2, y - 3, x, y); ctx.quadraticCurveTo(x + 2, y - 3, x + 5, y - f); ctx.stroke(); }
      else if (i === 1) { ctx.globalAlpha = 0.7; ctx.translate(x, y); ctx.rotate(time * 2 + a.ph); ctx.fillStyle = a.c ? '#d9822b' : '#b5532a'; ctx.beginPath(); ctx.ellipse(0, 0, 3.4 * a.s, 1.6 * a.s, 0, 0, 6.3); ctx.fill(); }
      else if (i === 2) { ctx.globalAlpha = 0.8; ctx.translate(x, y); ctx.rotate(time * 3 + a.ph); ctx.fillStyle = [RED, NAVY, GOLD][a.c]; ctx.fillRect(-2.2, -1.4, 4.4, 2.8); }
      else { ctx.globalAlpha = 0.85; ctx.translate(x, y); ctx.scale(a.s * 1.3, a.s * 1.3); var fl = Math.sin(time * 6 + a.ph) * 4; ctx.fillStyle = '#2b2a28'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, -6 - fl); ctx.lineTo(4, 0); ctx.fill(); ctx.fillStyle = '#e8b31f'; ctx.beginPath(); ctx.moveTo(6, -1); ctx.lineTo(12, 0); ctx.lineTo(6, 2); ctx.fill(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(7, -2, 1.6, 0, 6.3); ctx.fill(); }
      ctx.restore();
    });
  }
  function drawWall(g) {
    var i = world.i, x = g.wallX, o = ease(g.openT);
    if (o >= 1) return;
    [-1, 1].forEach(function (side) {
      ctx.save(); ctx.globalAlpha = 1 - o;
      ctx.beginPath(); if (side < 0) ctx.rect(x - 30, -20, 38, GROUND + 22); else ctx.rect(x + 8, -20, 40, GROUND + 22); ctx.clip();
      ctx.translate(side * o * 30, 0);
      if (i === 0) {
        /* pagar kayu runcing (kubu) */
        for (var k = 0; k < 2; k++) { var lx = x + k * 8; ctx.beginPath(); ctx.moveTo(lx, GROUND); ctx.lineTo(lx, 8); ctx.lineTo(lx + 4, 0); ctx.lineTo(lx + 8, 8); ctx.lineTo(lx + 8, GROUND); ctx.closePath(); ctx.fillStyle = k ? '#9a6436' : WOOD; ctx.fill(); stroke(1.3, INK); }
        ctx.fillStyle = '#c9a96a'; for (var by = 40; by < GROUND; by += 60) { ctx.fillRect(x - 1, by, 18, 4); ctx.strokeRect(x - 1, by, 18, 4); }
      } else if (i === 1) {
        wobRect(x, -10, 16, GROUND + 10, 11, 0.5); ctx.fillStyle = LAT; ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(60,28,10,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (var yy = 0; yy < GROUND; yy += 9) { ctx.moveTo(x, yy); ctx.lineTo(x + 16, yy); ctx.moveTo(x + ((yy / 9) % 2 ? 5 : 11), yy); ctx.lineTo(x + ((yy / 9) % 2 ? 5 : 11), yy + 9); } ctx.stroke(); ctx.restore();
        wobRect(x, -10, 16, GROUND + 10, 11, 0.5); stroke(1.6, INK);
      } else if (i === 2) {
        for (var b2 = 0; b2 < 3; b2++) { var bx = x + b2 * 5.5; ctx.fillStyle = b2 % 2 ? '#c9b25a' : '#d8c46c'; ctx.fillRect(bx, -10, 5.5, GROUND + 10); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.strokeRect(bx, -10, 5.5, GROUND + 10); ctx.beginPath(); for (var n = 20 + b2 * 9; n < GROUND; n += 30) { ctx.moveTo(bx, n); ctx.lineTo(bx + 5.5, n); } ctx.stroke(); }
        ctx.strokeStyle = WOOD_D; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 2, 60); ctx.lineTo(x + 18, 60); ctx.moveTo(x - 2, 150); ctx.lineTo(x + 18, 150); ctx.stroke();
      } else {
        /* tiang kayu berukir gaya Borneo */
        wobRect(x, -10, 16, GROUND + 10, 11, 0.5); ctx.fillStyle = '#7a4a2a'; ctx.fill(); stroke(1.6, INK);
        ctx.strokeStyle = '#e8c48c'; ctx.lineWidth = 1.1; ctx.beginPath(); for (var zy = 6; zy < GROUND; zy += 14) { ctx.moveTo(x + 2, zy); ctx.lineTo(x + 8, zy + 7); ctx.lineTo(x + 14, zy); } ctx.stroke();
        ctx.fillStyle = RED; for (var dy = 30; dy < GROUND; dy += 56) { ctx.beginPath(); ctx.arc(x + 8, dy, 2, 0, 6.3); ctx.fill(); }
      }
      ctx.restore();
    });
    if (o < 0.2) {
      var ly = GROUND - 62 + Math.sin(time * 3) * 2;
      inkCircle(x + 8, ly, 10, 7, 0.5, 1.5, INK, PAPER2);
      ctx.fillStyle = RED; ctx.font = '700 17px Caveat, cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x + 8, ly + 1);
    }
  }
  function drawBlock(b) {
    var e = b.pop < 1 ? eOut(b.pop) : 1, off = -Math.sin(b.bump * Math.PI) * 7;
    var x = b.x, y = b.y + off, cx = x + b.w / 2, cy = y + b.h / 2, u = b.u;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(e, e); ctx.rotate(Math.sin(b.bump * 6) * 0.08); ctx.translate(-cx, -cy);
    if (b.glow > 0) { star4(cx, cy, 26 + Math.sin(time * 12) * 3, time * 1.4, GOLD_D, 1.6); star4(cx, cy, 20, -time * 1.1, RED, 1.1); }
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.fillRect(x + 3, y + 3, b.w, b.h); ctx.restore();
    wobRect(x, y, b.w, b.h, u, 0.5);
    ctx.fillStyle = b.good ? NAVY : b.wrong ? '#d8d2c6' : '#f6eccf'; ctx.fill();
    if (b.wrong) { ctx.save(); ctx.clip(); ctx.strokeStyle = INK; ctx.globalAlpha = 0.45; ctx.lineWidth = 0.8; ctx.beginPath(); for (var d = -b.h; d < b.w; d += 4) { ctx.moveTo(x + d, y + b.h); ctx.lineTo(x + d + b.h, y); } ctx.stroke(); ctx.restore(); }
    wobRect(x, y, b.w, b.h, u, 0.5); stroke(1.8, INK);
    if (!b.good && !b.wrong) inkLine(x + 2, y - 1, x + 12, y - 1, u + 8, 0.3, 3, RED);
    ctx.fillStyle = b.good ? GOLD : INK; ctx.beginPath(); ctx.arc(x + 1, y + 1, 5.2, 0, 6.3); ctx.fill();
    ctx.fillStyle = b.good ? NAVY : PAPER2; ctx.font = '700 6.5px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.label, x + 1, y + 1.4);
    ctx.font = '700 10px Geist, system-ui, sans-serif';
    ctx.fillStyle = b.good ? '#fff' : b.wrong ? 'rgba(46,38,32,0.5)' : INK;
    var lh = 11, y0 = cy - (b.lines.length - 1) * lh / 2 + 0.5;
    if (b.jw) JAWI.tulis(ctx, b.t, cx, cy, b.w - 14, 17);
    else b.lines.forEach(function (l, k) { ctx.fillText(l, cx, y0 + k * lh); });
    if (b.wrong) { inkLine(x + 6, y + 5, x + b.w - 6, y + b.h - 5, u + 11, 0.8, 2, INK); inkLine(x + b.w - 6, y + 5, x + 6, y + b.h - 5, u + 12, 0.8, 2, INK); }
    ctx.restore();
  }
  function drawEnemy(e) {
    if (e.dead < 0) return;
    var i = world.i, dead = e.dead > 0, cx = e.x + 13, by = e.y + 22;
    var sqY = dead ? 0.4 : 1 + Math.sin(e.t * 8) * 0.06, sqX = dead ? 1.35 : 1 - Math.sin(e.t * 8) * 0.04;
    ctx.save(); if (dead) ctx.globalAlpha = Math.max(0, e.dead / 0.5);
    ctx.translate(cx, by); ctx.scale(sqX, sqY); ctx.translate(-cx, -by);
    var ed = e.dir > 0 ? 1.3 : -1.3, ey = by - 12, col = enemyCol(i), l, sw;
    ctx.strokeStyle = INK; ctx.lineWidth = 1;
    if (i === 0) {
      /* ketam */
      ctx.beginPath(); for (l = 0; l < 3; l++) { sw = Math.sin(e.t * 16 + l) * 2; ctx.moveTo(cx - 6, by - 6 + l * 2); ctx.lineTo(cx - 13, by - 2 + sw + l); ctx.moveTo(cx + 6, by - 6 + l * 2); ctx.lineTo(cx + 13, by - 2 - sw + l); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, by - 8, 11, 7, 0, 0, 6.3); ctx.fillStyle = col; ctx.fill(); stroke(1.3, INK);
      [-1, 1].forEach(function (s) { inkCircle(cx + s * 14, by - 15 + Math.sin(e.t * 6) * 1.5, 3.6, s + 3, 0.2, 1, INK, col); });
      ctx.beginPath(); ctx.moveTo(cx - 4, by - 13); ctx.lineTo(cx - 4, by - 18); ctx.moveTo(cx + 4, by - 13); ctx.lineTo(cx + 4, by - 18); ctx.stroke(); ey = by - 19;
    } else if (i === 1) {
      /* tikus */
      ctx.beginPath(); ctx.moveTo(cx - ed * 9, by - 5); ctx.quadraticCurveTo(cx - ed * 18, by - 2, cx - ed * 20, by - 10 + Math.sin(e.t * 6) * 2); stroke(1.2, '#8a7f78');
      ctx.beginPath(); ctx.ellipse(cx, by - 8, 12, 8, 0, 0, 6.3); ctx.fillStyle = col; ctx.fill(); stroke(1.3, INK);
      inkCircle(cx + ed * 3, by - 16, 3.6, 2, 0.2, 1, INK, '#d9a3a3'); inkCircle(cx + ed * 8, by - 15, 3.2, 3, 0.2, 1, INK, '#d9a3a3');
      ctx.fillStyle = '#e48b8b'; ctx.beginPath(); ctx.arc(cx + ed * 11, by - 8, 1.6, 0, 6.3); ctx.fill(); ey = by - 11;
    } else if (i === 2) {
      /* kumbang */
      ctx.beginPath(); for (l = 0; l < 3; l++) { sw = Math.sin(e.t * 16 + l) * 2; ctx.moveTo(cx - 6 + l * 6, by - 4); ctx.lineTo(cx - 8 + l * 6 + sw, by); } ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, by - 8, 10, Math.PI, 0); ctx.lineTo(cx + 10, by - 4); ctx.lineTo(cx - 10, by - 4); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(1.3, INK);
      ctx.beginPath(); ctx.moveTo(cx, by - 18); ctx.lineTo(cx, by - 4); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - 4, by - 13, 3, 1.5, -0.5, 0, 6.3); ctx.fill(); ey = by - 10;
    } else {
      /* biawak kecil */
      ctx.beginPath(); ctx.moveTo(cx - ed * 10, by - 6); ctx.quadraticCurveTo(cx - ed * 20, by - 4 + Math.sin(e.t * 8) * 3, cx - ed * 24, by - 8); stroke(2.4, col);
      ctx.beginPath(); ctx.ellipse(cx, by - 7, 12, 6, 0, 0, 6.3); ctx.fillStyle = col; ctx.fill(); stroke(1.3, INK);
      ctx.beginPath(); ctx.ellipse(cx + ed * 11, by - 10, 6, 4.5, 0, 0, 6.3); ctx.fill(); stroke(1.2, INK);
      ctx.beginPath(); for (l = -1; l <= 1; l += 2) { ctx.moveTo(cx + l * 6, by - 3); ctx.lineTo(cx + l * 8 + Math.sin(e.t * 16) * 2, by); } ctx.stroke(); ey = by - 12;
    }
    var exc = i === 3 ? cx + ed * 11 : cx;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(exc - 3.6, ey, 2.8, 0, 6.3); ctx.arc(exc + 3.6, ey, 2.8, 0, 6.3); ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exc - 3.6 + ed * 0.8, ey + 0.5, 1.4, 0, 6.3); ctx.arc(exc + 3.6 + ed * 0.8, ey + 0.5, 1.4, 0, 6.3); ctx.fill();
    ctx.restore();
  }
  function drawPortal() {
    var x = PORTAL_X, y = GROUND - 46, open = allSolved();
    ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 18, y + 24); ctx.lineTo(x + 30, GROUND); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    drawLens(x, y, 28, function () {
      if (world.i === 3) { ctx.fillStyle = '#efe6d0'; ctx.fillRect(x - 30, y - 30, 60, 60); drawFlag(x - 24, y - 14, 48, 28, 3); }
      else { ctx.fillStyle = ['#b9784a', '#dfeaf0', '#a5c48a'][world.i]; ctx.fillRect(x - 30, y - 30, 60, 60); ctx.fillStyle = INK; ctx.font = '700 14px "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['1511', '1957', '1963'][world.i], x, y); }
      if (open) { ctx.save(); ctx.translate(x, y); ctx.rotate(time * 1.5); ctx.strokeStyle = 'rgba(46,38,32,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (var k = 0; k < 40; k++) { var a = k * 0.5, r = k * 0.7; if (k) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(0, 0); } ctx.stroke(); ctx.restore(); }
      else { ctx.fillStyle = 'rgba(46,38,32,0.3)'; ctx.fillRect(x - 30, y - 30, 60, 60); }
    });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (open) { var bob = Math.sin(time * 4) * 2; ctx.fillStyle = RED; ctx.font = '700 15px Caveat, cursive'; ctx.fillText('ke zaman seterusnya ▸', x - 10, y - 42 + bob); star4(x + 26, y - 28, 3 + Math.sin(time * 6), time, GOLD_D, 1.2); }
    else { ctx.fillStyle = INK; ctx.globalAlpha = 0.7; ctx.font = '500 6.5px "IBM Plex Mono", monospace'; ctx.fillText('TERKUNCI', x, y - 40); ctx.globalAlpha = 1; }
  }
  function drawWorld() {
    if (!world.bg || world.bgSC !== SC) { world.bg = buildBg(world.i); world.bgSC = SC; }
    var c = shake > 0 ? (Math.random() - 0.5) * shake : 0, d = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    ctx.save(); ctx.translate(c, d);
    ctx.drawImage(world.bg, cam * PAR * SC, 0, W * SC, H * SC, -4, 0, W + 8, H);
    drawAmbient();
    ctx.translate(-Math.round(cam * 2) / 2, 0);
    var L = cam - 40, Rr = cam + W + 40;
    world.ground.forEach(function (s) { if (s.x1 > L && s.x0 < Rr) drawGround(s); });
    world.plats.forEach(function (pl) { if (pl.x + pl.w > L && pl.x < Rr) drawPlat(pl); });
    world.items.forEach(function (it) { if (it.x > L && it.x < Rr) drawItem(it); });
    if (PORTAL_X > L && PORTAL_X < Rr + 40) drawPortal();
    world.gates.forEach(function (g) { if (g.wallX > L - 20 && g.x < Rr) { drawWall(g); g.blocks.forEach(drawBlock); } });
    world.enemies.forEach(function (e) { if (e.x > L && e.x < Rr) drawEnemy(e); });
    var p = player;
    if (!(p.inv > 0 && Math.floor(time * 20) % 2 === 0)) {
      ctx.save();
      if (state === 'dying') { ctx.translate(p.x + 15, p.y + 14); ctx.rotate(time * 10); ctx.translate(-(p.x + 15), -(p.y + 14)); }
      drawClawd(p.x + 15, p.y + p.h, { face: p.face, run: p.onGround && Math.abs(p.vx) > 20, air: !p.onGround, blink: p.blinkT < 0, sq: p.sq, t: p.t, mood: state === 'dying' ? 'hurt' : mood, noShadow: !p.onGround, songkok: world.i === 2 });
      ctx.restore();
    }
    parts.forEach(drawPart);
    texts.forEach(drawText);
    ctx.restore();
    ctx.globalAlpha = 0.85; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '500 6.5px "IBM Plex Mono", monospace';
    ctx.fillText('BAB ' + (world.i + 1) + ' · ' + CHAPTERS[world.i].title.toUpperCase() + ' · ' + CHAPTERS[world.i].year.toUpperCase(), 9, 8);
    ctx.globalAlpha = 1;
    var pr = clamp(player.x / PORTAL_X, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(W - 92, 10, 80, 4);
    ctx.fillStyle = RED; ctx.fillRect(W - 92, 10, 80 * pr, 4);
    world.gates.forEach(function (g) { ctx.fillStyle = g.solved ? GOLD : PAPER2; ctx.beginPath(); ctx.arc(W - 92 + 80 * (g.wallX / PORTAL_X), 12, 3, 0, 6.3); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); });
  }
  function drawPart(q) {
    var k = 1 - q.life / q.max;
    ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.5));
    if (q.kind === 'ring') { ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.3); stroke(1.2, INK); }
    else if (q.kind === 'ray') { var d0 = q.d, d1 = q.d + q.len * k; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(q.ang) * d0, q.y + Math.sin(q.ang) * d0); ctx.lineTo(q.x + Math.cos(q.ang) * d1, q.y + Math.sin(q.ang) * d1); stroke(1.8, q.col); }
    else if (q.kind === 'star') star4(q.x, q.y, q.r * (0.6 + 0.4 * Math.sin(q.life * 14)), q.rot + q.life, q.col, 1.4);
    else if (q.kind === 'drop') { ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.5 + 0.5 * k), 0, 6.3); ctx.fill(); }
    else if (q.kind === 'scrap') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-3, -2, 6, 4); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.strokeRect(-3, -2, 6, 4); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  function drawText(t) {
    var pop = Math.min(1, t.t * 7), sc = t.kind === 'sfx' ? (0.6 + 0.4 * pop + Math.sin(Math.min(1, t.t * 5) * Math.PI) * 0.25) : 1;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (1.2 - t.t) * 2));
    ctx.translate(t.x, t.y - t.t * (t.kind === 'sfx' ? 14 : 22)); ctx.rotate(t.rot); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (t.kind === 'sfx') { ctx.font = 'italic 700 ' + t.size + 'px Caveat, "Segoe Print", cursive'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,248,242,0.9)'; ctx.strokeText(t.txt, 0, 0); }
    else ctx.font = '500 ' + t.size + 'px "IBM Plex Mono", monospace';
    ctx.fillStyle = t.col; ctx.fillText(t.txt, 0, 0);
    ctx.restore();
  }
  function render() {
    seed = REDUCE ? 0 : Math.floor(time * 7);
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    if (state === 'cut' && cut) drawCut(); else if (world) drawWorld();
    if (trans) {
      var k = ease(trans.t / trans.dur), r = k * 560, z = 1 + k * 5;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(trans.fx, trans.fy, Math.max(0.1, r), 0, 6.3, true); ctx.clip('evenodd');
      ctx.translate(trans.fx, trans.fy); ctx.scale(z, z); ctx.translate(-trans.fx, -trans.fy);
      ctx.drawImage(snap, 0, 0, W, H);
      ctx.restore();
      if (r > 2) { ctx.beginPath(); ctx.arc(trans.fx, trans.fy, r, 0, 6.3); ctx.lineWidth = 5 + k * 10; ctx.strokeStyle = '#e2a93b'; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(trans.fx, trans.fy, r + 3 + k * 5, 0, 6.3); ctx.stroke(); }
    }
    if (flash > 0) { ctx.globalAlpha = Math.min(0.22, flash * 0.4); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  /* ---------- keputusan ---------- */
  function endGame(won) {
    state = 'over'; musicStop(); say(null); $('ccard').hidden = true;
    if (PREVIEW) { setTimeout(function () { startGame(diff); }, 1200); return; }
    var key = 'pengembaraan-jawi-' + diff, prev = parseInt(store(key) || '0', 10) || 0, rec = won && score > prev;
    if (rec) store(key, String(score));
    var stars = won ? (wrongs <= 1 ? 3 : wrongs <= 3 ? 2 : 1) : 0;
    var sh = ''; for (var i = 0; i < 3; i++) sh += '<span class="' + (i < stars ? '' : 'off') + '">★</span>';
    $('eStars').innerHTML = sh; $('eStars').setAttribute('aria-label', stars + ' daripada 3 bintang');
    $('eTag').textContent = 'Tahap ' + JAWI.namaAras;
    $('eh').textContent = won ? 'Pengembaraan tamat!' : 'Nyawa habis di Bab ' + (chapter + 1);
    $('eMsg').textContent = won ? (stars === 3 ? 'Hebat! Kamu memang pembaca Jawi yang handal.' : stars === 2 ? 'Bagus! Sedikit lagi untuk tiga bintang.' : 'Tamat! Main lagi untuk kumpul lebih banyak bintang.') : 'Tidak mengapa. Cuba lagi bab ini, nyawamu penuh semula.';
    $('eScore').textContent = score; $('eOk').textContent = firstOk + '/8'; $('eItems').textContent = itemsTotal;
    $('eBest').textContent = won ? (rec ? 'Rekod baharu!' : 'Rekod: ' + prev) : '';
    $('bRetry').hidden = won;
    JAWI.tamat(Math.max(1, stars)); sfx(won ? 'clear' : 'over');
    show('end'); refreshBest();
    if (DEMO) setTimeout(function () { if (state === 'over') startGame(diff); }, 5000);
  }
  function retryChapter() {
    show('game'); audioInit(); musicStart(CHAPTERS[chapter].key);
    score = chStart.score; firstOk = chStart.firstOk; wrongs = chStart.wrongs; itemsTotal = chStart.items;
    eqLight(chapter); enterChapter(chapter, false);
  }
  JAWI.satuButang('.lv', 'data-d', diff);
  function refreshBest() { ['mudah', 'sedang', 'sulit'].forEach(function (d) { var v = store('pengembaraan-jawi-' + d); $('b-' + d).textContent = v ? 'rekod ' + v : ''; }); }

  /* ---------- pratonton menu ---------- */
  var hp = $('heroPrev'), hctx = hp.getContext('2d');
  function drawMenuPreview() {
    var saved = ctx; ctx = hctx;
    seed = REDUCE ? 0 : Math.floor(time * 7);
    var k = 600 / 400;
    ctx.setTransform(k, 0, 0, k, -6 * k, -10 * k);
    paperBg();
    inkLine(16, GROUND, 464, GROUND, 2, 0.6, 1, 'rgba(46,38,32,0.45)');
    drawMapSheet(SHEET[0], SHEET[1], SHEET[2], SHEET[3]);
    drawMap(MAP_O[0], MAP_O[1], MAP_O[2], { melaka: true });
    flagPole(300, 40, GROUND, 96, 54);
    var cx = 160 + Math.sin(time * 0.8) * 5, S = 1.6, lx = MELAKA[0] + Math.sin(time * 1.3) * 3, ly = MELAKA[1] + Math.cos(time * 1.1) * 3;
    ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 32, GROUND - 27); ctx.lineTo(lx + 16, ly + 13); ctx.stroke(); ctx.restore();
    drawLens(lx, ly, 20, function () { ctx.save(); ctx.translate(lx, ly); ctx.scale(2.4, 2.4); ctx.translate(-lx, -ly); drawMapSheet(SHEET[0], SHEET[1], SHEET[2], SHEET[3]); drawMap(MAP_O[0], MAP_O[1], MAP_O[2], { melaka: 'dot' }); ctx.restore(); });
    drawClawd(cx, GROUND, { s: S, face: -1, t: time, blink: Math.sin(time * 1.7) > 0.98, sq: Math.sin(time * 3) * 0.03 });
    ctx = saved;
  }

  /* ---------- saiz kanvas tajam ---------- */
  function fit() {
    var w = cv.clientWidth; if (!w) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr);
    if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * 9 / 16); }
    SC = cv.width / W;
  }

  /* ---------- gelung ---------- */
  var last = performance.now(), acc = 0, STEP = 1 / 120, visible = true;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === 'menu') { time += dt; drawMenuPreview(); }
    else if (!$('game').hidden && visible) {
      fit();
      if (hitstop > 0) hitstop -= dt;
      else { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } }
      render();
    } else time += dt;
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  function setKey(e, down) {
    var c = e.code, used = true;
    if (c === 'ArrowLeft' || c === 'KeyA') input.left = down;
    else if (c === 'ArrowRight' || c === 'KeyD') input.right = down;
    else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { if (down && (state === 'cut' || state === 'card')) advance(); else { if (down && !input.jump) input.jumpPressed = true; input.jump = down; } }
    else if (c === 'Enter') { if (down && (state === 'cut' || state === 'card')) { if (!(state === 'card' && document.activeElement === $('cGo'))) advance(); } else used = false; }
    else used = false;
    if (used && !$('game').hidden) e.preventDefault();
  }
  window.addEventListener('keydown', function (e) { if (DEMO) return; if (!e.repeat || e.code === 'ArrowLeft' || e.code === 'ArrowRight') setKey(e, true); else if (!$('game').hidden && (e.code === 'Space' || e.code.indexOf('Arrow') === 0)) e.preventDefault(); });
  window.addEventListener('keyup', function (e) { if (!DEMO) setKey(e, false); });
  function clearInput() { input.left = input.right = input.jump = false; input.jumpPressed = false; ['bL', 'bR', 'bJ'].forEach(function (i) { $(i).classList.remove('on'); }); }
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', function () { clearInput(); if (document.hidden) musicStop(); else if (state !== 'menu' && state !== 'over') musicStart(mus.key); });
  function hold(id, on, off) {
    var el = $(id);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); if (state === 'cut' || state === 'card') { advance(); return; } try { el.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } el.classList.add('on'); on(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { el.classList.remove('on'); off(); }); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  hold('bL', function () { input.left = true; }, function () { input.left = false; });
  hold('bR', function () { input.right = true; }, function () { input.right = false; });
  hold('bJ', function () { input.jump = true; input.jumpPressed = true; }, function () { input.jump = false; });
  $('stage').addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; if (state === 'cut') { audioInit(); advance(); } });
  $('cGo').addEventListener('click', function () { audioInit(); startPlay(); });
  document.querySelectorAll('.lv').forEach(function (b) { b.addEventListener('click', function () { startGame(b.getAttribute('data-d')); }); });
  $('bAgain').addEventListener('click', function () { startGame(diff); });
  $('bRetry').addEventListener('click', retryChapter);
  $('bMenu').addEventListener('click', function () { state = 'menu'; musicStop(); clearInput(); show('menu'); refreshBest(); });
  $('bQuit').addEventListener('click', function () { this.blur(); state = 'menu'; musicStop(); say(null); $('ccard').hidden = true; clearInput(); show('menu'); refreshBest(); });
  $('bSnd').addEventListener('click', function () { this.blur(); muted = !muted; this.textContent = 'Bunyi: ' + (muted ? 'mati' : 'hidup'); if (muted) musicStop(); else { audioInit(); musicStart(mus.key); sfx('ting'); } });
  window.addEventListener('resize', fit);

  try { if (document.fonts && document.fonts.load) { document.fonts.load('700 10px Geist'); document.fonts.load('italic 700 22px Caveat'); document.fonts.load('500 8px "IBM Plex Mono"'); document.fonts.load('700 10px "Source Serif 4"'); } } catch (e) { /* abaikan */ }
  refreshBest();
  if (PREVIEW && 'IntersectionObserver' in window) { new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv); }
  /* kait ujian: jalankan simulasi tanpa requestAnimationFrame */
  window.__sm = function () { return { state: state, p: player, ch: chapter, hearts: hearts, gates: world && world.gates.map(function (g) { return g.solved; }) }; };
  window.__smJawab = function (ok) { var g = world.gates.filter(function (x) { return !x.solved; })[0]; if (!g) { player.x = PORTAL_X; return 'pintu'; } hitBlock(g, g.blocks.filter(function (b) { return !b.used && !!b.ok === ok; })[0]); return 'blok'; };
  window.__smStep = function (sec) { var n = Math.round(sec / STEP); for (var i = 0; i < n; i++) { if (state === 'menu' || state === 'over') break; update(STEP); } render(); return window.__sm(); };
  if (DEMO) { var lv = QS.get('lv'); startGame(lv === 'sulit' || lv === 'sedang' ? lv : 'mudah'); }
  requestAnimationFrame(frame);
})();
