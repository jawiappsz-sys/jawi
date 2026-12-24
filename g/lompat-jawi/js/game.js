(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var W = 480, H = 270, GROUND = 230, TOTAL = 10;
  var cv = $('cv'), ctx = cv.getContext('2d'), SC = 2;
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* gaya papan hijau: INK ialah kapur, PAPER ialah papan */
  var INK = '#f3efdf', PAPER = '#1f4a3d', PAPER2 = '#28594a', ORG = '#f59a3c', ORG_D = '#c96f1c';

  /* ---------- util ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rf(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ov(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- suara ---------- */
  var ac = null, muted = false;
  function audioInit() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function tone(f1, f2, dur, type, vol, delay) {
    if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  var SFX = {
    jump: function () { tone(300, 620, 0.14, 'triangle', 0.09); },
    land: function () { tone(130, 80, 0.07, 'triangle', 0.08); },
    coin: function () { tone(1760, 0, 0.22, 'sine', 0.07); tone(2349, 0, 0.3, 'sine', 0.05, 0.06); },
    bump: function () { tone(170, 100, 0.1, 'triangle', 0.1); },
    correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.08); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.08); }); },
    wrong: function () { tone(210, 90, 0.35, 'sawtooth', 0.06); },
    stomp: function () { tone(420, 70, 0.14, 'triangle', 0.1); },
    hurt: function () { tone(330, 80, 0.3, 'sawtooth', 0.06); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.14, 'triangle', 0.08, i * 0.1); }); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) { /* tanpa suara */ } }

  /* ---------- alat gambar tinta (garis bergetar, "boil" 7 gambar/detik) ---------- */
  var seed = 0;
  function hsh(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function jt(i, u) { return hsh(i * 7.13 + u * 3.71 + seed * 5.17) - 0.5; }
  function trace(pts) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } }
  function stroke(w, col) { ctx.lineWidth = w || 1.5; ctx.strokeStyle = col || INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function inkLine(x1, y1, x2, y2, u, amp, w, col) {
    var len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 9)), pts = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, e = (i === 0 || i === n) ? 0.4 : 1;
      pts.push([x1 + (x2 - x1) * t + jt(i, u) * amp * e, y1 + (y2 - y1) * t + jt(i, u + 50) * amp * e]);
    }
    trace(pts); stroke(w, col);
  }
  function inkRect(x, y, w, h, u, amp, lw, col) {
    inkLine(x, y, x + w, y, u, amp, lw, col); inkLine(x + w, y, x + w, y + h, u + 1, amp, lw, col);
    inkLine(x + w, y + h, x, y + h, u + 2, amp, lw, col); inkLine(x, y + h, x, y, u + 3, amp, lw, col);
  }
  function inkCircle(cx, cy, r, u, amp, lw, col, fill) {
    var n = Math.max(10, Math.round(r * 1.3)), pts = [];
    for (var i = 0; i <= n + 1; i++) {
      var a = (i / n) * 6.2832 + u, rr = r + jt(i % n, u) * amp;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    trace(pts);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    stroke(lw, col);
  }
  function hatch(x, y, w, h, gap, col, lw, alpha) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.globalAlpha = alpha === undefined ? 0.5 : alpha; ctx.strokeStyle = col || INK; ctx.lineWidth = lw || 0.8;
    for (var d = -h; d < w; d += gap) { ctx.beginPath(); ctx.moveTo(x + d, y + h); ctx.lineTo(x + d + h, y); ctx.stroke(); }
    ctx.restore();
  }
  function star4(x, y, r, rot, col, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.5); ctx.lineTo(r * 0.5, r * 0.5); ctx.moveTo(r * 0.5, -r * 0.5); ctx.lineTo(-r * 0.5, r * 0.5); ctx.stroke();
    ctx.restore();
  }

  /* ---------- sprite pahlawan piksel (disimpan sekali, digambar tajam) ---------- */
  var HERO = [
    '..XXXXXXXXXX..',
    '..XXXXXXXXXX..',
    '..XXXXXXXXXX..',
    'XXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXX',
    '..XXXXXXXXXX..',
    '..SSSSSSSSSS..'
  ];
  var heroCache = {};
  function heroSprite(face, legs, blink) {
    var key = face + legs + (blink ? 'b' : 'o');
    if (heroCache[key]) return heroCache[key];
    var c = document.createElement('canvas'); c.width = 42; c.height = 27;
    var g = c.getContext('2d');
    for (var r = 0; r < HERO.length; r++) for (var q = 0; q < 14; q++) {
      var ch = HERO[r].charAt(q);
      if (ch !== '.') { g.fillStyle = ch === 'X' ? ORG : ORG_D; g.fillRect(q * 3, r * 3, 3, 3); }
    }
    g.fillStyle = '#1c1b1a';
    var ex = face > 0 ? 1 : -1, eh = blink ? 3 : 9, ey = blink ? 9 : 6;
    g.fillRect(12 + ex, ey, 3, eh); g.fillRect(27 + ex, ey, 3, eh);
    g.fillStyle = ORG_D;
    var xs = [6, 12, 27, 33];
    for (var i = 0; i < 4; i++) {
      var h = 6;
      if (legs === 'u') h = 3;
      else if (legs === 'a') h = (i % 2 === 0) ? 6 : 3;
      else if (legs === 'b') h = (i % 2 === 0) ? 3 : 6;
      g.fillRect(xs[i], 21, 3, h);
    }
    /* belang harimau */
    g.fillStyle = '#3a2210'; [[18, 0, 6], [12, 0, 3], [27, 0, 3]].forEach(function (b) { g.fillRect(b[0], b[1], 3, b[2]); }); g.fillRect(6, 9, 3, 3); g.fillRect(33, 9, 3, 3); g.fillRect(6, 15, 3, 3); g.fillRect(33, 15, 3, 3);
    heroCache[key] = c;
    return c;
  }
  function drawHero(c, cx, fy, o) {
    var legs = o.air ? 'u' : (o.run ? (Math.floor((o.t || 0) * 12) % 2 ? 'a' : 'b') : 'i');
    var sp = heroSprite(o.face || 1, legs, o.blink), sq = o.sq || 0;
    c.save();
    c.translate(cx, fy); c.scale(1 + sq * 0.6, 1 - sq); c.translate(-cx, -fy);
    c.imageSmoothingEnabled = false;
    c.fillStyle = ORG_D; [[-15, 6], [9, 6]].forEach(function (t) { c.fillRect(Math.round(cx) + t[0], Math.round(fy) - 33, 6, 6); }); c.fillStyle = '#ffd9b8'; c.fillRect(Math.round(cx) - 13, Math.round(fy) - 30, 2, 3); c.fillRect(Math.round(cx) + 11, Math.round(fy) - 30, 2, 3);
    c.drawImage(sp, Math.round(cx - 21), Math.round(fy - 27));
    c.restore();
  }

  /* ---------- state ---------- */
  var state = 'menu', diff = 'mudah', time = 0;
  var qIndex = 0, hearts = 3, score = 0, streak = 0, bestStreak = 0, correctCount = 0;
  var cur = null, blocks = [], enemies = [], coins = [], parts = [], texts = [], splats = [], props = [];
  var shake = 0, flash = 0, flashCol = INK, hitstop = 0, celebrate = false;
  var between = 0, afterBetween = null;
  var input = { left: false, right: false, jump: false, jumpPressed: false };
  var player = { x: 40, y: GROUND - 27, w: 28, h: 27, vx: 0, vy: 0, onGround: true, face: 1, inv: 0, stun: 0, sq: 0, coyote: 0, jumpBuf: 0, jumping: false, t: 0, blinkT: 2, spin: 0 };
  var clouds = [{ x: 40, y: 38, s: 1, v: 5 }, { x: 230, y: 62, s: 1.3, v: 3.5 }, { x: 390, y: 30, s: 0.9, v: 6 }];
  var tufts = [], ticks = [];
  (function () { for (var i = 0; i < 16; i++) tufts.push(12 + i * 30 + hsh(i) * 14); for (var j = 0; j < 7; j++) ticks.push(30 + j * 70 + hsh(j + 9) * 20); })();
  var grain = null;
  (function () {
    var c = document.createElement('canvas'); c.width = 96; c.height = 96;
    var g = c.getContext('2d'), d = g.createImageData(96, 96);
    for (var i = 0; i < d.data.length; i += 4) { var v = 90 + Math.random() * 60; d.data[i] = v; d.data[i + 1] = v - 4; d.data[i + 2] = v - 10; d.data[i + 3] = Math.random() < 0.5 ? 0 : 10 + Math.random() * 14; }
    g.putImageData(d, 0, 0); grain = c;
  })();

  /* ---------- soal ---------- */
  function makeQ() {
    var q = JAWI.soal(diff, 3); q.options = q.opts; return q;
  }

  function makeProps() {
    var types = shuffle(['tree', 'flower', 'rock', 'sign', 'bush']), zones = [[16, 130], [195, 285], [350, 450]];
    props = zones.map(function (z, i) { return { type: types[i], x: ri(z[0], z[1]), u: ri(1, 90) }; });
  }

  function newStage() {
    cur = makeQ();
    var qe = $('question');
    qe.innerHTML = JAWI.tanya(cur);
    qe.classList.remove('pop'); void qe.offsetWidth; qe.classList.add('pop');
    var xs = [36, 204, 372].map(function (x) { return x + ri(-20, 20); });
    var ys = shuffle([106, 120, 134]);
    blocks = cur.options.map(function (v, i) {
      return { x: xs[i], y: ys[i], w: 72, h: 38, v: v, used: false, wrong: false, good: false, bump: 0, pop: 0, glow: 0, u: ri(1, 80) };
    });
    enemies = []; splats = []; celebrate = false;
    var n = 1 + (qIndex >= 4 ? 1 : 0);
    for (var e = 0; e < n; e++) {
      var ex, tries = 0;
      do { ex = ri(30, W - 70); tries++; } while (Math.abs(ex - player.x) < 120 && tries < 20);
      enemies.push({ x: ex, y: GROUND - 22, w: 30, h: 22, dir: Math.random() < 0.5 ? -1 : 1, sp: Math.min(58, 30 + qIndex * 3 + (diff === 'sulit' ? 8 : 0)), dead: 0, t: Math.random() * 3 });
    }
    coins = [];
    var cx = ri(130, 350);
    for (var i = -2; i <= 2; i++) coins.push({ x: cx + i * 22, y: GROUND - 24 - (4 - i * i) * 8, got: false, t: Math.random() * 6 });
    makeProps();
    hudUpdate();
  }

  /* ---------- efek ---------- */
  function emit(o) { parts.push(o); }
  function rings(x, y, n) { for (var i = 0; i < n; i++) emit({ kind: 'ring', x: x + rf(-4, 4), y: y + rf(-2, 2), r: rf(2, 4), grow: rf(18, 30), life: 0, max: rf(0.35, 0.6) }); }
  function rays(x, y, n, col, len, spd) {
    var off = Math.random() * 6;
    for (var i = 0; i < n; i++) emit({ kind: 'ray', x: x, y: y, ang: off + (i / n) * 6.2832 + rf(-0.1, 0.1), d: 4, len: len || 9, sp: spd || 70, col: col || ORG, life: 0, max: rf(0.35, 0.55) });
  }
  function sparkles(x, y, n, spread) {
    if (REDUCE) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) emit({ kind: 'star', x: x + rf(-spread, spread), y: y + rf(-spread, spread * 0.6), vx: rf(-30, 30), vy: rf(-70, -20), r: rf(2.5, 5), rot: rf(0, 1), col: Math.random() < 0.6 ? ORG : INK, life: 0, max: rf(0.6, 1.1), g: 40 });
  }
  function drops(x, y, n, spd, g) {
    if (REDUCE) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = rf(-3.2, 0.1), s = rf(0.3, 1) * (spd || 120); emit({ kind: 'drop', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rf(1, 2.8), life: 0, max: rf(0.6, 1), g: g || 420 }); }
  }
  function scraps(x, y, n) {
    if (REDUCE) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var a = rf(0, 6.28), s = rf(0.3, 1) * 190; emit({ kind: 'scrap', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 110, rot: rf(0, 6), vr: rf(-9, 9), col: pick([ORG, ORG, INK, '#e7b8a4']), life: 0, max: rf(0.9, 1.5), g: 330 }); }
  }
  function sfxText(x, y, txt, col, size, rot) { texts.push({ x: x, y: y, txt: txt, col: col || ORG, size: size || 20, rot: rot === undefined ? rf(-0.2, 0.15) : rot, t: 0, kind: 'sfx' }); }
  function scoreText(x, y, txt) { texts.push({ x: x, y: y, txt: txt, col: INK, size: 9, rot: 0, t: 0, kind: 'score' }); }
  function addSplat(x, y, big) {
    var radii = []; for (var i = 0; i < 12; i++) radii.push(rf(0.6, 1.25));
    var dr = []; for (var j = 0; j < 6; j++) dr.push({ dx: rf(-1, 1), dy: rf(-0.5, 0.2), r: rf(1, 2.6) });
    splats.push({ x: x, y: y, r: big, radii: radii, dr: dr, a: 0.9, born: time });
  }
  function doShake(v) { shake = REDUCE ? 0 : Math.max(shake, v); }

  /* ---------- hud ---------- */
  function hudUpdate() {
    $('hQ').textContent = 'Soalan ' + Math.min(qIndex + 1, TOTAL) + '/' + TOTAL;
    var h = '';
    for (var i = 0; i < 3; i++) h += '<span class="' + (i < hearts ? 'on' : 'off') + '">♥</span>';
    $('hH').innerHTML = h;
    $('hH').setAttribute('aria-label', 'Nyawa ' + hearts + ' dari 3');
    $('hS').textContent = 'Markah ' + score;
    $('hC').textContent = 'Berturut ' + streak;
  }

  /* ---------- alur ---------- */
  function show(id) { ['menu', 'game', 'end'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function startGame(d) {
    diff = d; audioInit();
    qIndex = 0; hearts = 3; score = 0; streak = 0; bestStreak = 0; correctCount = 0; JAWI.mula();
    parts = []; texts = []; shake = 0; flash = 0; between = 0; afterBetween = null;
    player.x = 40; player.y = GROUND - player.h; player.vx = 0; player.vy = 0; player.inv = 0; player.stun = 0; player.spin = 0; player.sq = 0; player.onGround = true;
    state = 'play';
    show('game');
    fit();
    newStage();
    var st = document.querySelector('.stage'); if (st && st.scrollIntoView) { try { st.scrollIntoView({ block: 'nearest' }); } catch (e) { /* abaikan */ } }
  }
  function wait(sec, fn) { state = 'between'; between = sec; afterBetween = fn; }
  function advance() {
    qIndex++;
    if (qIndex >= TOTAL) endGame(true);
    else { state = 'play'; newStage(); }
  }
  function endGame(done) {
    state = 'over';
    var key = 'lompat-jawi-' + diff, prev = parseInt(store(key) || '0', 10) || 0;
    var rec = score > prev;
    if (rec) store(key, String(score));
    var acc = correctCount / TOTAL, stars = done ? (acc >= 0.9 ? 3 : acc >= 0.6 ? 2 : 1) : (correctCount >= 6 ? 2 : correctCount >= 3 ? 1 : 0);
    var sh = '';
    for (var i = 0; i < 3; i++) sh += '<span class="' + (i < stars ? '' : 'off') + '">★</span>';
    $('eStars').innerHTML = sh;
    $('eStars').setAttribute('aria-label', stars + ' dari 3 bintang');
    $('eTag').textContent = 'Tahap ' + ({mudah:'Mudah',sedang:'Sederhana',sulit:'Sukar'})[diff];
    $('eh').textContent = done ? 'Tahap selesai' : 'Nyawa habis';
    $('eMsg').innerHTML = done
      ? (acc >= 0.9 ? 'Hebat! Hampir semua jawapan awak betul.' : acc >= 0.6 ? 'Bagus! Sikit lagi sempurna.' : 'Selesai! Cuba lagi untuk markah yang lebih tinggi.')
      : 'Tidak mengapa. Jawapan yang betul tadi ialah ' + (cur ? JAWI.html(cur.rumi) + ' = ' + JAWI.html(cur.jawi) : '') + '. Cuba lagi!';
    $('eScore').textContent = score;
    $('eOk').textContent = correctCount + '/' + TOTAL;
    $('eStreak').textContent = bestStreak;
    $('eBest').textContent = rec ? 'Rekod baharu untuk tahap ' + ({mudah:'Mudah',sedang:'Sederhana',sulit:'Sukar'})[diff] + '!' : 'Rekod tahap ' + ({mudah:'Mudah',sedang:'Sederhana',sulit:'Sukar'})[diff] + ': ' + prev;
    JAWI.tamat(Math.max(1, stars));
    sfx(done ? 'win' : 'over');
    show('end');
    refreshBest();
  }
  function refreshBest() {
    [['bm', 'mudah'], ['bs', 'sedang'], ['bh', 'sulit']].forEach(function (p) {
      var v = store('lompat-jawi-' + p[1]);
      $(p[0]).textContent = v ? 'rekod ' + v : '';
    });
  }

  function hitBlock(b) {
    if (state !== 'play' || b.used) return;
    b.used = true; b.bump = 1;
    sfx('bump');
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    JAWI.jawab(cur, b.v === cur.ans);
    if (b.v === cur.ans) {
      b.good = true; b.glow = 1;
      var gain = 10 + Math.min(streak, 5) * 2;
      streak++; if (streak > bestStreak) bestStreak = streak;
      correctCount++; score += gain;
      rays(cx, cy, 14, ORG, 12, 110); rays(cx, cy, 10, INK, 7, 70);
      sparkles(cx, cy - 6, 14, 26); scraps(cx, cy, 22);
      sfxText(cx + 6, b.y - 12, 'TING!', ORG, 26, -0.14);
      scoreText(cx, b.y - 34, '+' + gain);
      if (streak >= 3) sfxText(W / 2, 54, 'berturut x' + streak, INK, 22, 0.04);
      doShake(2.5); sfx('correct'); celebrate = true;
      enemies.forEach(function (e) { if (!e.dead) { e.dead = 0.6; addSplat(e.x + 15, GROUND, 10); drops(e.x + 15, e.y + 8, 8, 110); } });
      hudUpdate();
      wait(1.6, advance);
    } else {
      b.wrong = true;
      hearts--; streak = 0;
      flash = 0.5; flashCol = INK; doShake(6); sfx('wrong');
      sfxText(cx + 4, b.y - 12, 'SPLAT!', INK, 22, 0.1);
      drops(cx, cy, 14, 150, 360);
      b.splat = { radii: [1, 0.8, 1.2, 0.9, 1.1, 0.7, 1.15, 0.85, 1, 1.2], t: 0 };
      hudUpdate();
      if (hearts <= 0) {
        blocks.forEach(function (o) { if (o.v === cur.ans) o.glow = 1; });
        wait(1.7, function () { endGame(false); });
      }
    }
  }
  function hurt(e) {
    if (player.inv > 0 || state !== 'play') return;
    hearts--; streak = 0;
    player.inv = 1.6; player.stun = 0.3;
    player.vx = (player.x + player.w / 2 < e.x + e.w / 2 ? -1 : 1) * 190; player.vy = -230; player.onGround = false;
    flash = 0.4; flashCol = INK; doShake(5); sfx('hurt');
    sfxText(player.x + 14, player.y - 10, 'AUW!', INK, 20, -0.1);
    drops(player.x + 14, player.y + 8, 8, 100);
    hudUpdate();
    if (hearts <= 0) wait(1.2, function () { endGame(false); });
  }

  /* ---------- update ---------- */
  function solidsX(vx) {
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (ov(player, b)) { if (vx > 0) player.x = b.x - player.w; else if (vx < 0) player.x = b.x + b.w; player.vx = 0; }
    }
  }
  function update(dt) {
    time += dt;
    clouds.forEach(function (c) { c.x += c.v * dt; if (c.x > W + 70) c.x = -90; });

    if (state === 'play' || state === 'between') {
      var p = player;
      p.t += dt;
      p.blinkT -= dt; if (p.blinkT < -0.12) p.blinkT = 1.5 + Math.random() * 2.5;
      if (p.inv > 0) p.inv -= dt;
      if (p.stun > 0) p.stun -= dt;
      var controllable = state === 'play' && p.stun <= 0;
      var dir = controllable ? ((input.right ? 1 : 0) - (input.left ? 1 : 0)) : 0;
      if (controllable) {
        p.vx = approach(p.vx, dir * 135, (p.onGround ? 1500 : 900) * dt);
        if (dir) p.face = dir;
      } else if (p.stun <= 0) p.vx = approach(p.vx, 0, 600 * dt);
      if (input.jumpPressed) { p.jumpBuf = 0.12; input.jumpPressed = false; }
      p.jumpBuf -= dt;
      p.coyote = p.onGround ? 0.1 : p.coyote - dt;
      if (controllable && p.jumpBuf > 0 && p.coyote > 0) {
        p.vy = -430; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.jumping = true; p.sq = -0.28;
        rings(p.x + 14, p.y + p.h, 2); sfx('jump');
      }
      if (state === 'between' && celebrate && hearts > 0 && p.onGround) { p.vy = -250; p.onGround = false; p.sq = -0.2; sparkles(p.x + 14, p.y, 3, 8); }
      if (!input.jump && p.jumping && p.vy < -150) { p.vy = -150; p.jumping = false; }
      p.vy = Math.min(p.vy + 1100 * dt, 720);
      p.sq = approach(p.sq, 0, 2.2 * dt);

      p.x += p.vx * dt;
      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (p.x > W - p.w) { p.x = W - p.w; p.vx = 0; }
      solidsX(p.vx);

      var wasAir = !p.onGround, fall = p.vy;
      p.y += p.vy * dt;
      p.onGround = false;
      if (p.y + p.h >= GROUND) {
        p.y = GROUND - p.h;
        if (p.vy > 0) { p.vy = 0; p.onGround = true; }
      }
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        if (ov(p, b)) {
          if (p.vy < 0) { p.y = b.y + b.h; p.vy = 40; hitBlock(b); }
          else if (p.vy > 0) { p.y = b.y - p.h; p.vy = 0; p.onGround = true; }
        }
      }
      if (p.onGround) {
        p.jumping = false;
        if (wasAir && fall > 220) { p.sq = 0.22; rings(p.x + 14, p.y + p.h, 3); sfx('land'); }
      }
      if (state === 'between' && hearts <= 0) p.spin += dt * 14;
    }

    for (var e = enemies.length - 1; e >= 0; e--) {
      var en = enemies[e];
      en.t += dt;
      if (en.dead > 0) { en.dead -= dt; if (en.dead <= 0) enemies.splice(e, 1); continue; }
      en.x += en.dir * en.sp * dt;
      if (en.x < 8) { en.x = 8; en.dir = 1; }
      if (en.x > W - en.w - 8) { en.x = W - en.w - 8; en.dir = -1; }
      if (state === 'play' && ov(player, en)) {
        if (player.vy > 40 && (player.y + player.h - en.y) < 14) {
          en.dead = 0.4; player.vy = -300; player.jumping = false; player.sq = -0.2;
          score += 5; hitstop = 0.06; doShake(2);
          addSplat(en.x + 15, GROUND, 11); drops(en.x + 15, en.y + 8, 12, 150); rays(en.x + 15, en.y + 6, 8, INK, 8, 80);
          sfxText(en.x + 15, en.y - 10, 'PLOK!', ORG, 20, -0.1); scoreText(en.x + 15, en.y - 28, '+5');
          sfx('stomp'); hudUpdate();
        } else hurt(en);
      }
    }
    coins.forEach(function (c) {
      c.t += dt;
      if (!c.got && state === 'play' && ov(player, { x: c.x - 6, y: c.y - 6, w: 12, h: 12 })) {
        c.got = true; score += 1;
        emit({ kind: 'star', x: c.x, y: c.y, vx: 0, vy: -26, r: 6, rot: 0.4, col: ORG, life: 0, max: 0.55, g: 0 });
        rays(c.x, c.y, 6, ORG, 6, 50);
        scoreText(c.x, c.y - 10, '+1'); sfx('coin'); hudUpdate();
      }
    });
    blocks.forEach(function (b) {
      if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 6);
      if (b.pop < 1) b.pop = Math.min(1, b.pop + dt * 5);
    });
    if (shake > 0) shake = Math.max(0, shake - 22 * dt);
    if (flash > 0) flash -= dt * 1.8;
    for (var k = parts.length - 1; k >= 0; k--) {
      var q = parts[k];
      q.life += dt;
      if (q.kind === 'ring') q.r += q.grow * dt;
      else if (q.kind === 'ray') q.d += q.sp * dt;
      else { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.rot += q.vr * dt; }
      if (q.life > q.max) parts.splice(k, 1);
    }
    for (var m = texts.length - 1; m >= 0; m--) { texts[m].t += dt; if (texts[m].t > 1.2) texts.splice(m, 1); }
    for (var s = splats.length - 1; s >= 0; s--) if (time - splats[s].born > 6) splats.splice(s, 1);
    if (state === 'between') { between -= dt; if (between <= 0) { var fn = afterBetween; afterBetween = null; if (fn) fn(); } }
  }

  /* ---------- gambar ---------- */
  function prog() { return Math.min(1, qIndex / (TOTAL - 1)); }
  function cloud(x, y, s, u) {
    var w = 48 * s, h = 12 * s, pts = [];
    for (var i = 0; i <= 24; i++) {
      var t = i / 24;
      pts.push([x + t * w + jt(i, u) * 0.8, y - Math.abs(Math.sin(t * Math.PI * 3)) * h * (0.55 + 0.45 * Math.sin(t * Math.PI))]);
    }
    pts.push([x + w, y + 3]); pts.push([x, y + 3]);
    trace(pts); ctx.fillStyle = PAPER2; ctx.fill(); stroke(1.3, INK);
  }
  function propDraw(p) {
    var x = p.x, g = GROUND, u = p.u;
    ctx.globalAlpha = 0.9;
    if (p.type === 'tree') {
      inkLine(x - 2, g, x - 2, g - 26, u, 0.8, 1.4); inkLine(x + 2, g, x + 2, g - 26, u + 1, 0.8, 1.4);
      inkCircle(x, g - 38, 14, u, 1, 1.5, INK, PAPER2);
      hatch(x - 2, g - 52, 16, 28, 4, INK, 0.7, 0.4);
      inkCircle(x - 5, g - 40, 2.6, u + 5, 0.5, 1.2, INK, ORG);
    } else if (p.type === 'flower') {
      inkLine(x, g, x, g - 20, u, 0.8, 1.4); inkLine(x, g - 8, x + 6, g - 13, u + 1, 0.5, 1.2); inkLine(x, g - 11, x - 6, g - 15, u + 2, 0.5, 1.2);
      inkCircle(x, g - 24, 5, u, 0.8, 1.4, INK, ORG); inkCircle(x, g - 24, 1.6, u + 3, 0.3, 1, INK, PAPER2);
    } else if (p.type === 'rock') {
      var pts = [[x - 14, g], [x - 11, g - 8], [x - 3, g - 13], [x + 7, g - 11], [x + 13, g - 4], [x + 15, g]];
      for (var i = 0; i < pts.length; i++) { pts[i][0] += jt(i, u) * 1.2; pts[i][1] += jt(i, u + 9) * 1.2; }
      trace(pts); ctx.fillStyle = PAPER2; ctx.fill(); stroke(1.5, INK);
      hatch(x - 2, g - 12, 16, 12, 3.5, INK, 0.7, 0.45);
    } else if (p.type === 'sign') {
      inkLine(x, g, x, g - 26, u, 0.8, 1.5);
      inkRect(x - 3, g - 30, 24, 11, u + 4, 0.6, 1.4, INK); ctx.fillStyle = PAPER2; ctx.fillRect(x - 2, g - 29, 22, 9);
      inkLine(x + 3, g - 24.5, x + 15, g - 24.5, u + 7, 0.4, 1.3, ORG); inkLine(x + 12, g - 27, x + 15, g - 24.5, u + 8, 0.3, 1.3, ORG); inkLine(x + 12, g - 22, x + 15, g - 24.5, u + 9, 0.3, 1.3, ORG);
    } else {
      inkCircle(x - 8, g - 6, 7, u, 0.8, 1.4, INK, PAPER2); inkCircle(x + 5, g - 7, 8, u + 2, 0.8, 1.4, INK, PAPER2); inkCircle(x - 1, g - 10, 6, u + 4, 0.8, 1.4, INK, PAPER2);
      hatch(x - 14, g - 16, 26, 16, 4, INK, 0.7, 0.35);
    }
    ctx.globalAlpha = 1;
  }
  function drawBackground() {
    var p = prog();
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H * 0.45, 24, W / 2, H / 2, W * 0.62);
    vg.addColorStop(0, 'rgba(70,128,106,0.55)'); vg.addColorStop(1, 'rgba(14,42,34,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (grain) { var pat = ctx.createPattern(grain, 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(245,154,60,' + (0.06 * p) + ')'; ctx.fillRect(0, 0, W, H);
    /* matahari */
    var sy = 46 + p * 52;
    inkCircle(412, sy, 18, 2, 0.8, 1.5, INK, 'rgba(245,154,60,0.92)');
    for (var r = 0; r < 8; r++) { var a = r / 8 * 6.2832 + 0.2; inkLine(412 + Math.cos(a) * 24, sy + Math.sin(a) * 24, 412 + Math.cos(a) * 31, sy + Math.sin(a) * 31, r + 20, 0.6, 1.2, INK); }
    /* garis bukit jauh */
    ctx.globalAlpha = 0.28;
    var pts = []; for (var x = 0; x <= W; x += 8) pts.push([x, GROUND - 46 - Math.sin(x * 0.016 + 1) * 16 - Math.sin(x * 0.04) * 4]);
    trace(pts); stroke(1.2, INK);
    pts = []; for (var x2 = 0; x2 <= W; x2 += 8) pts.push([x2, GROUND - 22 - Math.sin(x2 * 0.025 + 3) * 9]);
    trace(pts); stroke(1.2, INK);
    ctx.globalAlpha = 1;
    clouds.forEach(function (c, i) { cloud(c.x, c.y, c.s, i * 7); });
    props.forEach(propDraw);
    /* garis cakrawala + rumput */
    inkLine(0, GROUND, W, GROUND, 3, 1, 1.7, INK);
    tufts.forEach(function (tx, i) {
      inkLine(tx, GROUND, tx - 2.5, GROUND - 5, i + 60, 0.4, 1.1, INK); inkLine(tx, GROUND, tx + 0.5, GROUND - 6.5, i + 80, 0.4, 1.1, INK); inkLine(tx, GROUND, tx + 3, GROUND - 4.5, i + 100, 0.4, 1.1, INK);
    });
    ticks.forEach(function (tx, i) { inkLine(tx, GROUND + 3, tx, GROUND + 7, i + 130, 0.3, 1.2, INK); });
    ctx.globalAlpha = 0.3;
    for (var d = 0; d < 9; d++) { var dx = 24 + d * 52 + hsh(d + 3) * 20; inkLine(dx, GROUND + 14 + (d % 3) * 8, dx + 10, GROUND + 14 + (d % 3) * 8, d + 150, 0.5, 1, INK); }
    ctx.globalAlpha = 1;
  }
  function drawSplat(s) {
    var age = time - s.born, a = s.a * Math.min(1, (6 - age) * 0.8);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = INK;
    var grow = Math.min(1, age * 7), pts = [];
    for (var i = 0; i <= 12; i++) { var an = i / 12 * 6.2832; var rr = s.r * s.radii[i % 12] * (0.4 + 0.6 * grow); pts.push([s.x + Math.cos(an) * rr * 1.5, s.y + Math.sin(an) * rr * 0.35]); }
    trace(pts); ctx.fill();
    s.dr.forEach(function (d) { ctx.beginPath(); ctx.ellipse(s.x + d.dx * s.r * 2.2 * grow, s.y + d.dy * s.r * 0.5, d.r, d.r * 0.55, 0, 0, 6.3); ctx.fill(); });
    ctx.restore();
  }
  function drawBlock(b) {
    var ease = b.pop < 1 ? 1 - Math.pow(1 - b.pop, 3) : 1;
    var off = -Math.sin(b.bump * Math.PI) * 7;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2 + off, x = b.x, y = b.y + off, u = b.u;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(ease, ease); ctx.rotate(Math.sin(b.bump * 6) * 0.08); ctx.translate(-cx, -cy);
    if (b.glow > 0) { star4(cx, cy, 46 + Math.sin(time * 12) * 3, time * 1.4, ORG, 1.6); star4(cx, cy, 38, -time * 1.1, INK, 1.1); }
    ctx.fillStyle = b.good ? ORG : b.wrong ? '#17382e' : PAPER2;
    ctx.fillRect(x, y, b.w, b.h);
    if (b.wrong) hatch(x, y, b.w, b.h, 5, INK, 0.8, 0.35);
    inkRect(x, y, b.w, b.h, u, 0.7, 1.9, INK);
    if (!b.good && !b.wrong) { inkLine(x + 2, y - 1, x + 12, y - 1, u + 8, 0.3, 3, ORG); }
    ctx.fillStyle = b.good ? '#fff' : b.wrong ? 'rgba(243,239,223,0.5)' : INK;
    JAWI.tulis(ctx, b.v, cx, cy, b.w - 8, 18, '"Source Serif 4", serif');
    if (b.wrong) { inkLine(x + 20, y + 6, x + b.w - 20, y + b.h - 6, u + 11, 1, 2.2, '#ff9d8a'); inkLine(x + b.w - 20, y + 6, x + 20, y + b.h - 6, u + 12, 1, 2.2, '#ff9d8a'); }
    ctx.restore();
    if (b.splat) {
      var sp = b.splat; sp.t += 0.02;
      ctx.save(); ctx.fillStyle = INK; ctx.globalAlpha = 0.9; var pts = [];
      for (var i = 0; i <= 10; i++) { var an = i / 10 * 6.2832, rr = 11 * sp.radii[i % 10]; pts.push([cx + 4 + Math.cos(an) * rr, cy + 6 + Math.sin(an) * rr * 0.8]); }
      trace(pts); ctx.fill(); ctx.restore();
    }
  }
  function drawBlob(e) {
    var dead = e.dead > 0, sqY = dead ? 0.4 : 1 + Math.sin(e.t * 8) * 0.06, sqX = dead ? 1.35 : 1 - Math.sin(e.t * 8) * 0.04;
    var cx = e.x + 15, by = e.y + 22;
    ctx.save();
    if (dead) ctx.globalAlpha = Math.max(0, e.dead / 0.5);
    ctx.translate(cx, by); ctx.scale(sqX, sqY); ctx.translate(-cx, -by);
    var pts = [], i;
    for (i = 0; i <= 10; i++) { var a = Math.PI + (i / 10) * Math.PI; pts.push([cx + Math.cos(a) * 15 + jt(i, 3) * 1.1, by - 3 + Math.sin(a) * 18 + jt(i, 8) * 1.1]); }
    for (i = 1; i <= 4; i++) pts.push([cx + 15 - i * 7.5, by - 1 + (i % 2 ? 2.5 : -1) + jt(i, 15) * 0.8]);
    trace(pts); ctx.fillStyle = '#0f2c24'; ctx.fill(); stroke(1.6, INK);
    ctx.fillStyle = 'rgba(244,242,238,0.18)'; ctx.beginPath(); ctx.ellipse(cx - 6, by - 15, 4, 2.2, -0.5, 0, 6.3); ctx.fill();
    var ey = by - 10, ed = e.dir > 0 ? 1.4 : -1.4;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 5.5, ey, 3.6, 0, 6.3); ctx.arc(cx + 5.5, ey, 3.6, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#0f2c24'; ctx.beginPath(); ctx.arc(cx - 5.5 + ed, ey + 0.6, 1.7, 0, 6.3); ctx.arc(cx + 5.5 + ed, ey + 0.6, 1.7, 0, 6.3); ctx.fill();
    inkLine(cx - 9, ey - 5.5, cx - 2.5, ey - 4, 40, 0.3, 1.3, PAPER); inkLine(cx + 9, ey - 5.5, cx + 2.5, ey - 4, 41, 0.3, 1.3, PAPER);
    ctx.restore();
  }
  function render() {
    seed = REDUCE ? 0 : Math.floor(time * 7);
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawBackground();
    splats.forEach(drawSplat);
    coins.forEach(function (c) {
      if (c.got) return;
      var w = Math.abs(Math.cos(c.t * 4)) * 4.5 + 1.2, yy = c.y + Math.sin(c.t * 3) * 2;
      ctx.beginPath(); ctx.ellipse(c.x, yy, w, 6.5, 0, 0, 6.3); ctx.fillStyle = ORG; ctx.fill(); stroke(1.4, INK);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(c.x - w * 0.5, yy - 3.5, 1.4, 4);
    });
    blocks.forEach(drawBlock);
    enemies.forEach(drawBlob);
    var p = player;
    if (state !== 'menu') {
      var sh = Math.max(0.3, 1 - (GROUND - (p.y + p.h)) / 120);
      ctx.save(); ctx.globalAlpha = 0.5; inkLine(p.x + 14 - 13 * sh, GROUND + 2, p.x + 14 + 13 * sh, GROUND + 2, 70, 0.5, 1.4, INK); ctx.restore();
      if (!(p.inv > 0 && Math.floor(time * 20) % 2 === 0)) {
        ctx.save();
        if (p.spin) { ctx.translate(p.x + 14, p.y + 14); ctx.rotate(p.spin); ctx.translate(-(p.x + 14), -(p.y + 14)); }
        drawHero(ctx, p.x + 14, p.y + p.h, { face: p.face, run: p.onGround && Math.abs(p.vx) > 20, air: !p.onGround, blink: p.blinkT < 0, sq: p.sq, t: p.t });
        ctx.restore();
      }
    }
    parts.forEach(function (q) {
      var k = 1 - q.life / q.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.5));
      if (q.kind === 'ring') { ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.3); stroke(1.2, INK); }
      else if (q.kind === 'ray') { var d0 = q.d, d1 = q.d + q.len * k; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(q.ang) * d0, q.y + Math.sin(q.ang) * d0); ctx.lineTo(q.x + Math.cos(q.ang) * d1, q.y + Math.sin(q.ang) * d1); stroke(1.8, q.col); }
      else if (q.kind === 'star') star4(q.x, q.y, q.r * (0.6 + 0.4 * Math.sin(q.life * 14)), q.rot + q.life, q.col, 1.4);
      else if (q.kind === 'drop') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.5 + 0.5 * k), 0, 6.3); ctx.fill(); }
      else if (q.kind === 'scrap') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-3, -2, 6, 4); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.strokeRect(-3, -2, 6, 4); ctx.restore(); }
      ctx.globalAlpha = 1;
    });
    texts.forEach(function (t) {
      var pop = Math.min(1, t.t * 7), sc = t.kind === 'sfx' ? (0.6 + 0.4 * pop + Math.sin(Math.min(1, t.t * 5) * Math.PI) * 0.25) : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.2 - t.t) * 2));
      ctx.translate(t.x, t.y - t.t * (t.kind === 'sfx' ? 14 : 22)); ctx.rotate(t.rot); ctx.scale(sc, sc);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = t.col;
      ctx.font = t.kind === 'sfx' ? 'italic 700 ' + t.size + 'px Caveat, "Segoe Print", cursive' : '500 ' + t.size + 'px "IBM Plex Mono", monospace';
      ctx.fillText(t.txt, 0, 0);
      ctx.restore();
    });
    /* label dunia kecil di kiri atas */
    ctx.globalAlpha = 0.75; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '500 6.5px "IBM Plex Mono", monospace';
    ctx.fillText('SOALAN ' + Math.min(qIndex + 1, TOTAL) + '-' + TOTAL + ' · ' + ({mudah:'Mudah',sedang:'Sederhana',sulit:'Sukar'})[diff].toUpperCase(), 9, 8);
    ctx.globalAlpha = 1;
    ctx.restore();
    if (flash > 0) { ctx.globalAlpha = Math.min(0.22, flash * 0.4); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  /* pratinjau di menu */
  var hp = $('heroPrev'), hctx = hp.getContext('2d');
  function drawPreview() {
    var saved = ctx; ctx = hctx;
    seed = REDUCE ? 0 : Math.floor(time * 7);
    hctx.setTransform(2, 0, 0, 2, 0, 0);
    hctx.clearRect(0, 0, 150, 100);
    hctx.fillStyle = PAPER2; hctx.fillRect(0, 0, 150, 100);
    var jump = Math.max(0, Math.sin(time * 3)) * 26, gy = 84;
    inkLine(4, gy, 146, gy, 5, 0.8, 1.6, INK);
    for (var i = 0; i < 5; i++) { var tx = 14 + i * 30; inkLine(tx, gy, tx - 2, gy - 5, i + 60, 0.3, 1.1, INK); inkLine(tx, gy, tx + 2, gy - 5, i + 80, 0.3, 1.1, INK); }
    cloud(100, 24, 0.7, 3);
    ctx.save(); ctx.globalAlpha = 0.5; inkLine(75 - 11 * (1 - jump / 40), gy + 2, 75 + 11 * (1 - jump / 40), gy + 2, 9, 0.4, 1.2, INK); ctx.restore();
    drawHero(hctx, 75, gy - jump, { face: 1, run: jump < 1, air: jump > 1, blink: Math.sin(time * 1.3) > 0.97, sq: jump < 1 ? 0.08 : -0.1, t: time });
    if (jump > 18) { star4(104, gy - jump - 20, 4 + (jump - 18) * 0.15, time * 2, ORG, 1.3); star4(48, gy - jump - 12, 3, -time * 2, INK, 1.1); }
    ctx = saved;
  }

  /* ---------- ukuran kanvas tajam di layar apa pun ---------- */
  function fit() {
    var w = cv.clientWidth; if (!w) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr);
    if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * 9 / 16); }
    SC = cv.width / W;
  }

  /* ---------- loop ---------- */
  var last = performance.now(), acc = 0, STEP = 1 / 120;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === 'menu') { time += dt; drawPreview(); }
    else if (!$('game').hidden) {
      fit();
      if (hitstop > 0) hitstop -= dt;
      else { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } }
      render();
    } else { time += dt; }
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  function setKey(e, down) {
    var c = e.code, used = true;
    if (c === 'ArrowLeft' || c === 'KeyA') input.left = down;
    else if (c === 'ArrowRight' || c === 'KeyD') input.right = down;
    else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { if (down && !input.jump) input.jumpPressed = true; input.jump = down; }
    else used = false;
    if (used && !$('game').hidden) e.preventDefault();
  }
  window.addEventListener('keydown', function (e) { if (!e.repeat || e.code === 'ArrowLeft' || e.code === 'ArrowRight') setKey(e, true); else if (!$('game').hidden && (e.code === 'Space' || e.code.indexOf('Arrow') === 0)) e.preventDefault(); });
  window.addEventListener('keyup', function (e) { setKey(e, false); });
  function clearInput() { input.left = input.right = input.jump = false; input.jumpPressed = false; ['bL', 'bR', 'bJ'].forEach(function (i) { $(i).classList.remove('on'); }); }
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  function hold(id, on, off) {
    var el = $(id);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } el.classList.add('on'); on(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { el.classList.remove('on'); off(); }); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  hold('bL', function () { input.left = true; }, function () { input.left = false; });
  hold('bR', function () { input.right = true; }, function () { input.right = false; });
  hold('bJ', function () { input.jump = true; input.jumpPressed = true; }, function () { input.jump = false; });

  document.querySelectorAll('.lv').forEach(function (b) { b.addEventListener('click', function () { startGame(b.getAttribute('data-d')); }); });
  $('bAgain').addEventListener('click', function () { startGame(diff); });
  $('bMenu').addEventListener('click', function () { state = 'menu'; clearInput(); show('menu'); refreshBest(); });
  $('bQuit').addEventListener('click', function () { this.blur(); state = 'menu'; clearInput(); show('menu'); refreshBest(); });
  $('bSnd').addEventListener('click', function () { this.blur(); muted = !muted; this.textContent = 'Bunyi: ' + (muted ? 'mati' : 'hidup'); if (!muted) { audioInit(); sfx('coin'); } });
  window.addEventListener('resize', fit);

  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 16px "Source Serif 4"'); document.fonts.load('italic 700 22px Caveat'); document.fonts.load('500 8px "IBM Plex Mono"');
    }
  } catch (e) { /* abaikan */ }
  refreshBest();
  requestAnimationFrame(frame);
  window.__game = { get keadaan() { return state; }, jawabUji: function (ok) { if (state !== 'play') return false; hitBlock(blocks.filter(function (b) { return !b.used && (b.v === cur.ans) === ok; })[0]); return true; } };
})();
