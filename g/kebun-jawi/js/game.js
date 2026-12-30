(function () {
  'use strict';
  var INK = '#2e2620', PAPER = '#efebe2', PAPER2 = '#faf8f2', GOLD = '#e2a93b', CL = '#d8714f', CL_H = '#a94c33', NAVY = '#2c3e6b', ZOM = '#9db592', LEAF = '#6fa83c';
  var TX = {
    ms: {
      tag: 'Kebun · baca Jawi', sub: 'Tanam pasukan Rimau, halang zombi Comot! Baca Jawi untuk matahari tambahan.', pilihLevel: 'Pilih hari', tanamanmu: 'Tanaman kamu', tingkat: 'Soalan', mudah: 'Mudah', sedang: 'Sederhana', bahasa: 'Bahasa', hari: 'Hari',
      cara: [['Kutip matahari', 'Ketik matahari yang jatuh atau daripada Rimau Matahari.'], ['Tanam Rimau', 'Pilih kad di atas, kemudian ketik petak kebun.'], ['Soalan Matahari', 'Jawab betul = +50 matahari. Betul 3× berturut = +75!'], ['Jaga rumah', 'Jangan biar zombi Comot masuk rumah Rimau. Kereta tolak menolong sekali setiap baris.']],
      mula: 'Mula bertahan', soalMatahari: 'Baca Jawi · +50 matahari', jeda: 'Rehat', lanjut: 'Sambung ▶', ulang: 'Ulang', keMenu: 'Menu',
      siap: 'Sedia…', pasang: 'Pasang…', tanam: 'TANAM!', gelombang: 'Gelombang besar zombi datang!', terakhir: 'Gelombang terakhir!', duar: 'DUM!', kurang: 'Matahari tak cukup!', isi: 'Belum terisi', terisi: 'Sudah ada tanaman',
      menang: 'Hari selesai!', menangTag: 'Kebun selamat', kalah: 'Zombi Comot masuk rumah Rimau!', kalahTag: 'Alamak…', baru: 'Tanaman baharu: ', piala: 'Kamu tamatkan semua hari!', coba: 'Cuba lagi ▶', next: 'Hari seterusnya ▶', ulangi: 'Main lagi ▶',
      soalBenar: 'Soalan betul', sunSoal: 'Matahari soalan', zombiKalah: 'Zombi tewas', benar: 'Betul! +', kombo: 'Kombo! +', salah: 'Salah! Jawapan: ', putar: 'Di telefon, sengetkan skrin supaya kebun lebih besar.', kemajuan: 'Hari ',
      p: { matahari: 'Matahari', penembak: 'Penembak', tembok: 'Tembok', ranjau: 'Periuk Api', es: 'Penembak Ais', bomCeri: 'Ceri Bom', ganda: 'Berganda' }
    }
  };
  var G = { state: 'menu', lang: 'ms', lvl: JAWI.nilai('mudah', 'sederhana', 'sukar'), level: 0, t: 0 };
  function tx() { return TX[G.lang]; }

  var PLANTS = {
    matahari: { cost: 50, cd: 7.5, hp: 300 },
    penembak: { cost: 100, cd: 7.5, hp: 300, rate: 1.4, dmg: 20 },
    tembok: { cost: 50, cd: 25, hp: 4000 },
    ranjau: { cost: 25, cd: 25, hp: 300, arm: 12 },
    es: { cost: 175, cd: 7.5, hp: 300, rate: 1.4, dmg: 20, slow: true },
    bomCeri: { cost: 150, cd: 40, hp: 9999, fuse: 1.1 },
    ganda: { cost: 200, cd: 7.5, hp: 300, rate: 1.4, dmg: 20, dbl: true }
  };
  var ORDER = ['matahari', 'penembak', 'tembok', 'ranjau', 'es', 'bomCeri', 'ganda'];
  var ZTYPES = { biasa: { hp: 270, armor: 0, spd: 0.2, cost: 1 }, bendera: { hp: 270, armor: 0, spd: 0.28, cost: 1 }, kon: { hp: 270, armor: 370, spd: 0.2, cost: 2 }, ember: { hp: 270, armor: 1100, spd: 0.2, cost: 4 } };
  var LEVELS = [
    { plants: ['matahari', 'penembak'], pool: { biasa: 1 }, waves: 6, flags: [5], mul: 0.3, reward: 'tembok' },
    { plants: ['matahari', 'penembak', 'tembok'], pool: { biasa: 3, kon: 1 }, waves: 8, flags: [3, 7], mul: 0.45, reward: 'ranjau' },
    { plants: ['matahari', 'penembak', 'tembok', 'ranjau'], pool: { biasa: 3, kon: 2, ember: 0.5 }, waves: 9, flags: [4, 8], mul: 0.55, reward: 'es' },
    { plants: ['matahari', 'penembak', 'tembok', 'ranjau', 'es'], pool: { biasa: 3, kon: 2, ember: 1 }, waves: 10, flags: [4, 9], mul: 0.7, reward: 'bomCeri' },
    { plants: ['matahari', 'penembak', 'tembok', 'ranjau', 'es', 'bomCeri', 'ganda'], pool: { biasa: 3, kon: 2, ember: 1.2 }, waves: 12, flags: [5, 11], mul: 0.85, reward: 'piala' }
  ];

  /* ---------- bunyi ---------- */
  var ac = null, master = null, muted = false, noiseBuf = null;
  function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.85; master.connect(ac.destination); } catch (e) { ac = null; } }
  function toneAt(f, f2, t0, d, type, v) { if (!ac) return; var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + 0.05); }
  function tone(f, f2, d, type, v, delay) { if (!ac || muted) return; toneAt(f, f2, ac.currentTime + (delay || 0), d, type, v); }
  function noise(d, v, freq, delay) { if (!ac || muted) return; if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var ch = noiseBuf.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } var t0 = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq || 2000; g.gain.setValueAtTime(v || 0.1, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + d + 0.05); }
  var sfxT = {}, SFX = {
    tanam: function () { noise(0.15, 0.2, 500); tone(180, 80, 0.15, 'sine', 0.12); }, pilih: function () { tone(880, 1100, 0.05, 'sine', 0.04); }, cabut: function () { noise(0.2, 0.15, 900); tone(300, 600, 0.15, 'triangle', 0.04); },
    tembak: function () { tone(500, 220, 0.08, 'square', 0.03); noise(0.05, 0.05, 2000); }, kena: function () { noise(0.07, 0.1, 1800); tone(200, 120, 0.06, 'triangle', 0.04); }, besi: function () { tone(1400, 1200, 0.12, 'square', 0.03); tone(2100, 1900, 0.1, 'square', 0.02); },
    kunyah: function () { noise(0.09, 0.12, 900); tone(140, 90, 0.08, 'square', 0.03); }, telan: function () { tone(300, 80, 0.3, 'sine', 0.08); },
    matahari: function () { tone(1047, 1319, 0.1, 'sine', 0.05); tone(1568, 0, 0.12, 'triangle', 0.04, 0.06); }, erang: function () { var f = 110 + Math.random() * 40; tone(f, f * 0.8, 0.6, 'sawtooth', 0.025); tone(f * 1.5, f * 1.1, 0.5, 'triangle', 0.02, 0.05); },
    ledak: function () { noise(0.7, 0.45, 600); tone(110, 30, 0.6, 'sine', 0.2); }, mati: function () { tone(400, 150, 0.25, 'triangle', 0.04); noise(0.2, 0.08, 1200); },
    gerobak: function () { for (var i = 0; i < 8; i++) tone(90 + (i % 2) * 20, 0, 0.07, 'sawtooth', 0.04, i * 0.07); }, terompet: function () { [262, 262, 330, 392].forEach(function (f, i) { tone(f, f * 0.98, 0.25, 'sawtooth', 0.05, i * 0.22); }); },
    siap: function () { tone(523, 0, 0.18, 'square', 0.04); }, mulai: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0, 0.2, 'square', 0.04, i * 0.05); }); },
    benar: function () { [659, 880, 1175].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.07, i * 0.06); }); }, salah: function () { tone(220, 110, 0.3, 'sawtooth', 0.045); }, kurang: function () { tone(180, 150, 0.15, 'square', 0.04); },
    menang: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.18, 'triangle', 0.08, i * 0.1); }); }, kalah: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.3, 'sawtooth', 0.05, i * 0.22); }); },
    armor: function () { tone(800, 300, 0.2, 'square', 0.03); }, lengan: function () { tone(300, 200, 0.1, 'triangle', 0.03); }
  };
  function sfx(n, gap) { var now = performance.now(); if (gap && sfxT[n] && now - sfxT[n] < gap) return; sfxT[n] = now; try { SFX[n](); } catch (e) {} }
  var mus = { timer: null, next: 0, step: 0 }, PROG = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
  function musTick() {
    if (!ac || muted) return; var spb = 60 / 112 / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, k = st % 8, ch = PROG[Math.floor(st / 8) % 4], t = mus.next;
      if (k === 0 || k === 4) toneAt(98 * Math.pow(2, ch[0] / 12), 0, t, 0.35, 'triangle', 0.05);
      if (k === 2 || k === 6) toneAt(5000, 0, t, 0.02, 'square', 0.005);
      toneAt(523 * Math.pow(2, ch[[0, 2, 1, 2, 0, 1, 2, 1][k]] / 12), 0, t, 0.14, 'sine', 0.025);
      if (G.wavePush && k % 2 === 0) toneAt(196, 120, t, 0.08, 'square', 0.015);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart() { if (JAWI.muzikLuar || !ac || muted || mus.timer) return; mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50); }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }

  /* ---------- alat tinta ---------- */
  var ctx = null, seed = 0;
  function hsh(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function jt(i, u) { return hsh(i * 7.13 + u * 3.71 + seed * 5.17) - 0.5; }
  function trace(pts, close) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } if (close) ctx.closePath(); }
  function stroke(w, col) { ctx.lineWidth = w || 1.5; ctx.strokeStyle = col || INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function wobRect(x, y, w, h, u, amp) { var pts = [], i, n; function edge(ax, ay, bx, by, uu) { n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 8)); for (i = 0; i < n; i++) { var t = i / n; pts.push([ax + (bx - ax) * t + jt(i, uu) * amp, ay + (by - ay) * t + jt(i, uu + 40) * amp]); } } edge(x, y, x + w, y, u); edge(x + w, y, x + w, y + h, u + 1); edge(x + w, y + h, x, y + h, u + 2); edge(x, y + h, x, y, u + 3); trace(pts, true); }
  function inkCircle(cx, cy, r, u, amp, lw, col, fill) { var n = Math.max(10, Math.min(40, Math.round(r * 0.8))), pts = []; for (var i = 0; i <= n; i++) { var a = (i / n) * 6.2832 + u, rr = r + jt(i % n, u) * amp; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } trace(pts, true); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) stroke(lw, col); }
  function scratch(x, y, w, h, n, col, alpha, ang, u) { ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.lineCap = 'round'; ctx.beginPath(); for (var i = 0; i < n; i++) { var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); } ctx.stroke(); ctx.restore(); }
  function star4(x, y, r, rot, col, lw) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke(); ctx.restore(); }
  function eyes(x, y, k, o) {
    o = o || {}; var ex = 5.5 * k, lx = (o.lx || 0) * 1.4 * k, ly = (o.ly || 0) * 1.4 * k;
    ctx.fillStyle = INK; ctx.strokeStyle = INK;
    if (o.happy) { ctx.beginPath(); ctx.moveTo(x - ex - 2.4 * k, y + 1.5 * k); ctx.lineTo(x - ex, y - 1.5 * k); ctx.lineTo(x - ex + 2.4 * k, y + 1.5 * k); ctx.moveTo(x + ex - 2.4 * k, y + 1.5 * k); ctx.lineTo(x + ex, y - 1.5 * k); ctx.lineTo(x + ex + 2.4 * k, y + 1.5 * k); stroke(1.6 * Math.max(0.6, k), INK); return; }
    if (o.blink) { ctx.fillRect(x - ex - 1.5 * k, y, 3 * k, 1.3 * k); ctx.fillRect(x + ex - 1.5 * k, y, 3 * k, 1.3 * k); return; }
    ctx.fillRect(x - ex - 1.4 * k + lx, y - 3 * k + ly, 2.8 * k, 6 * k); ctx.fillRect(x + ex - 1.4 * k + lx, y - 3 * k + ly, 2.8 * k, 6 * k);
    if (o.angry) { ctx.beginPath(); ctx.moveTo(x - ex - 4 * k, y - 7 * k); ctx.lineTo(x - ex + 3 * k, y - 4.5 * k); ctx.moveTo(x + ex + 4 * k, y - 7 * k); ctx.lineTo(x + ex - 3 * k, y - 4.5 * k); stroke(1.8 * Math.max(0.6, k), INK); }
    if (o.worried) { ctx.beginPath(); ctx.moveTo(x - ex - 3 * k, y - 5 * k); ctx.lineTo(x - ex + 3 * k, y - 7 * k); ctx.moveTo(x + ex + 3 * k, y - 5 * k); ctx.lineTo(x + ex - 3 * k, y - 7 * k); stroke(1.5 * Math.max(0.6, k), INK); }
  }
  function sunShape(x, y, r, rot, glow) {
    if (glow) { var g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9); g.addColorStop(0, 'rgba(251,224,140,0.7)'); g.addColorStop(1, 'rgba(251,224,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, 6.3); ctx.fill(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283, rr = i % 2 ? r * 0.95 : r * 1.35; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#f6c24a'; ctx.fill(); stroke(Math.max(1, r * 0.08), INK);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 6.3); ctx.fillStyle = '#fbe08c'; ctx.fill(); stroke(Math.max(1, r * 0.07), INK);
    ctx.restore(); eyes(x, y - r * 0.1, r / 14, { happy: true });
  }

  /* ---------- watak: tanaman Rimau ---------- */
  function stem(x, y, h, k, sway) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 0.5, y - h * 0.5, x + sway, y - h); stroke(Math.max(1.5, 3 * k), '#4f8a2a');
    [-1, 1].forEach(function (d) { ctx.save(); ctx.translate(x + sway * 0.2, y - h * 0.25); ctx.rotate(d * 0.7); ctx.beginPath(); ctx.ellipse(d * 7 * k, 0, 8 * k, 3.4 * k, 0, 0, 6.3); ctx.fillStyle = LEAF; ctx.fill(); stroke(Math.max(0.8, 1.1 * k), INK); ctx.restore(); });
  }
  function clawdHead(x, y, w, h, col, colH, u) { wobRect(x - w / 2, y - h / 2, w, h, u, w * 0.015); ctx.fillStyle = col; ctx.fill(); if (w > 24) { ctx.save(); ctx.clip(); scratch(x - w / 2, y - h / 2, w, h, 22, colH, 0.5, -0.9, u); ctx.restore(); } wobRect(x - w / 2, y - h / 2, w, h, u, w * 0.015); stroke(Math.max(1, w * 0.04), INK); if (w > 16) JAWI.rimau(ctx, x - w / 2, y - h / 2, w, h, INK); }
  function drawPlant(type, x, y, C, o) {
    // (x,y) = tanah petak, C = saiz petak
    o = o || {}; var k = C / 46, t = o.t || 0, sway = Math.sin(t * 2 + (o.u || 0)) * 2 * k, fl = o.flash;
    ctx.save(); if (o.alpha) ctx.globalAlpha *= o.alpha;
    ctx.fillStyle = 'rgba(46,38,32,0.18)'; ctx.beginPath(); ctx.ellipse(x, y, 15 * k, 4 * k, 0, 0, 6.3); ctx.fill();
    if (type === 'matahari') {
      stem(x, y, 16 * k, k, sway); var hx = x + sway, hy = y - 25 * k + Math.sin(t * 2.2) * 1.2 * k, glow = o.glow || 0;
      if (glow) { var g = ctx.createRadialGradient(hx, hy, 4 * k, hx, hy, 26 * k); g.addColorStop(0, 'rgba(251,224,140,' + (0.8 * glow) + ')'); g.addColorStop(1, 'rgba(251,224,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 26 * k, 0, 6.3); ctx.fill(); }
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283 + Math.sin(t) * 0.1; ctx.save(); ctx.translate(hx + Math.cos(a) * 12 * k, hy + Math.sin(a) * 12 * k); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 6 * k, 3.2 * k, 0, 0, 6.3); ctx.fillStyle = fl ? '#fff' : '#f6c24a'; ctx.fill(); stroke(Math.max(0.8, k), INK); ctx.restore(); }
      clawdHead(hx, hy, 20 * k, 15 * k, fl ? '#fff' : '#e8a33b', '#a8661c', 3); eyes(hx, hy - 1 * k, k * 0.75, { happy: glow > 0.3 });
      ctx.beginPath(); ctx.arc(hx, hy + 3 * k, 2.5 * k, 0.2, Math.PI - 0.2); stroke(Math.max(0.8, k), INK);
    } else if (type === 'penembak' || type === 'es' || type === 'ganda') {
      var col = type === 'es' ? '#8fc8e8' : (type === 'ganda' ? '#c9653f' : CL), colH = type === 'es' ? '#3f7fa8' : CL_H, rec = (o.shoot || 0) * 4 * k;
      stem(x, y, 14 * k, k, sway * 0.5); var px = x + sway * 0.5 - rec, py = y - 24 * k + Math.sin(t * 2.4) * 1 * k;
      if (type === 'ganda') { ctx.beginPath(); ctx.moveTo(px - 12 * k, py - 9 * k); ctx.quadraticCurveTo(px - 22 * k, py - 16 * k, px - 20 * k, py - 2 * k); ctx.fillStyle = LEAF; ctx.fill(); stroke(Math.max(0.8, k), INK); }
      else { ctx.beginPath(); ctx.ellipse(px - 13 * k, py - 4 * k, 6 * k, 3 * k, -0.6, 0, 6.3); ctx.fillStyle = LEAF; ctx.fill(); stroke(Math.max(0.8, k), INK); }
      ctx.fillStyle = fl ? '#fff' : col; ctx.fillRect(px + 8 * k, py - 4.5 * k, 10 * k, 9 * k); ctx.lineWidth = Math.max(1, 1.2 * k); ctx.strokeStyle = INK; ctx.strokeRect(px + 8 * k, py - 4.5 * k, 10 * k, 9 * k);
      ctx.beginPath(); ctx.ellipse(px + 18 * k, py, 2.6 * k, 5.4 * k, 0, 0, 6.3); ctx.fillStyle = col; ctx.fill(); stroke(Math.max(1, 1.2 * k), INK); ctx.beginPath(); ctx.ellipse(px + 18.4 * k, py, 1.3 * k, 3 * k, 0, 0, 6.3); ctx.fillStyle = INK; ctx.fill();
      clawdHead(px - 1 * k, py, 22 * k, 17 * k, fl ? '#fff' : col, colH, type.length);
      eyes(px + 1.5 * k, py - 1.5 * k, k * 0.75, { lx: 1, angry: type === 'ganda' });
      if (type === 'es') { star4(px - 4 * k, py - 12 * k, 4 * k, t, '#3f7fa8', Math.max(1, 1.4 * k)); star4(px + 5 * k, py - 11 * k, 3 * k, -t, '#fff', Math.max(1, 1.2 * k)); }
      if (type === 'ganda') { ctx.fillStyle = '#d9534a'; ctx.fillRect(px - 12 * k, py - 9 * k, 22 * k, 2.6 * k); ctx.beginPath(); ctx.moveTo(px - 12 * k, py - 8 * k); ctx.lineTo(px - 18 * k, py - 4 * k + Math.sin(t * 6) * 2 * k); stroke(Math.max(1, 1.6 * k), '#d9534a'); }
    } else if (type === 'tembok') {
      var hp = o.hpf === undefined ? 1 : o.hpf, wy = y - 17 * k;
      ctx.beginPath(); ctx.ellipse(x, wy, 15 * k, 18 * k, 0, 0, 6.3); ctx.fillStyle = fl ? '#fff' : '#c99a5b'; ctx.fill(); stroke(Math.max(1.2, 1.6 * k), INK);
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, wy, 15 * k, 18 * k, 0, 0, 6.3); ctx.clip(); scratch(x - 15 * k, wy - 18 * k, 30 * k, 36 * k, 30, '#8f6a3f', 0.6, -0.9, 5); ctx.restore();
      eyes(x - 3 * k, wy - 3 * k, k * 0.85, { lx: -1, worried: hp < 0.4 });
      if (hp < 0.67) { ctx.beginPath(); ctx.moveTo(x + 6 * k, wy - 16 * k); ctx.lineTo(x + 2 * k, wy - 9 * k); ctx.lineTo(x + 7 * k, wy - 5 * k); ctx.lineTo(x + 3 * k, wy + 1 * k); stroke(Math.max(1, 1.3 * k), INK); }
      if (hp < 0.34) { ctx.beginPath(); ctx.moveTo(x - 13 * k, wy + 6 * k); ctx.lineTo(x - 6 * k, wy + 8 * k); ctx.lineTo(x - 8 * k, wy + 14 * k); ctx.moveTo(x + 10 * k, wy + 3 * k); ctx.lineTo(x + 5 * k, wy + 10 * k); stroke(Math.max(1, 1.3 * k), INK); }
      ctx.beginPath(); ctx.moveTo(x - 7 * k, wy + 6 * k); ctx.lineTo(x + 1 * k, wy + 5 * k); stroke(Math.max(1, 1.2 * k), INK);
    } else if (type === 'ranjau') {
      ctx.beginPath(); ctx.ellipse(x, y - 2 * k, 14 * k, 6 * k, 0, Math.PI, 0); ctx.fillStyle = '#8f6a3f'; ctx.fill(); stroke(Math.max(1, 1.2 * k), INK);
      if (!o.armed) { var gr = o.arm || 0; ctx.beginPath(); ctx.moveTo(x, y - 6 * k); ctx.lineTo(x, y - (8 + gr * 6) * k); stroke(Math.max(1, 2 * k), '#4f8a2a'); ctx.beginPath(); ctx.ellipse(x + 3 * k, y - (8 + gr * 6) * k, 3.5 * k, 1.6 * k, -0.4, 0, 6.3); ctx.fillStyle = LEAF; ctx.fill(); stroke(Math.max(0.6, 0.8 * k), INK); }
      else { var bob = Math.sin(t * 5) * 1 * k; clawdHead(x, y - 10 * k + bob, 18 * k, 12 * k, fl ? '#fff' : CL, CL_H, 9); eyes(x, y - 11 * k + bob, k * 0.65, { lx: -1 }); ctx.beginPath(); ctx.moveTo(x, y - 16 * k + bob); ctx.lineTo(x, y - 22 * k + bob); stroke(Math.max(1, 1.2 * k), INK); ctx.beginPath(); ctx.arc(x, y - 23 * k + bob, 2.6 * k, 0, 6.3); ctx.fillStyle = Math.sin(t * 8) > 0 ? '#d9534a' : '#7a2e28'; ctx.fill(); stroke(Math.max(0.8, k), INK); }
    } else if (type === 'bomCeri') {
      var sw = o.fuse ? 1 + o.fuse * 0.35 : 1, sh = o.fuse ? Math.sin(t * 50) * 1.5 * k * o.fuse : 0;
      ctx.beginPath(); ctx.moveTo(x - 8 * k, y - 14 * k); ctx.quadraticCurveTo(x - 2 * k, y - 34 * k, x + 4 * k, y - 36 * k); ctx.moveTo(x + 8 * k, y - 16 * k); ctx.quadraticCurveTo(x + 6 * k, y - 30 * k, x + 4 * k, y - 36 * k); stroke(Math.max(1, 1.8 * k), '#4f8a2a');
      ctx.beginPath(); ctx.ellipse(x + 8 * k, y - 37 * k, 6 * k, 2.6 * k, 0.4, 0, 6.3); ctx.fillStyle = LEAF; ctx.fill(); stroke(Math.max(0.8, k), INK);
      [[-8, -11, 0], [8, -13, 1]].forEach(function (c) { var cx = x + c[0] * k + sh, cy = y + c[1] * k; ctx.beginPath(); ctx.arc(cx, cy, 9 * k * sw, 0, 6.3); ctx.fillStyle = fl || (o.fuse && Math.sin(t * 30) > 0.5) ? '#ff8a7a' : '#d9534a'; ctx.fill(); stroke(Math.max(1, 1.5 * k), INK); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 3 * k, cy - 3 * k, 2.2 * k, 0, 6.3); ctx.fill(); eyes(cx, cy, k * 0.55, { angry: true }); });
    }
    ctx.restore();
  }
  function drawZombie(z, x, y, C) {
    // (x,y) = kaki; zombi Comot hijau pucat yang lucu
    var k = C / 44, t = z.walk, die = z.dieT || 0, col = z.flash > 0 ? '#fff' : (z.slowT > 0 ? '#9cc3e0' : ZOM);
    ctx.save(); ctx.translate(x, y);
    if (die) { ctx.rotate(Math.min(1, die * 2.2) * 1.45); ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, die - 0.5) * 2); }
    var bob = z.eating ? Math.sin(t * 14) * 1.2 * k : -Math.abs(Math.sin(t * 4)) * 2.5 * k, lean = z.eating ? -0.08 : -0.12 + Math.sin(t * 4) * 0.04;
    ctx.fillStyle = 'rgba(46,38,32,0.2)'; ctx.beginPath(); ctx.ellipse(0, 0, 14 * k, 4 * k, 0, 0, 6.3); ctx.fill();
    // kaki
    var st = z.eating ? 0 : Math.sin(t * 4) * 3 * k; ctx.fillStyle = INK; ctx.fillRect(-7 * k + st, -4 * k, 6 * k, 4 * k); ctx.fillRect(2 * k - st, -4 * k, 6 * k, 4 * k);
    ctx.translate(0, -4 * k + bob); ctx.rotate(lean);
    // lengan belakang
    var arm = z.eating ? Math.sin(t * 14) * 4 * k : Math.sin(t * 4) * 2 * k;
    if (z.arm) { ctx.beginPath(); ctx.moveTo(-6 * k, -22 * k); ctx.lineTo(-19 * k, -21 * k + arm); stroke(Math.max(1.5, 3.2 * k), INK); ctx.beginPath(); ctx.moveTo(-6 * k, -22 * k); ctx.lineTo(-19 * k, -21 * k + arm); stroke(Math.max(1, 2 * k), col); }
    // badan Comot berjumbai
    ctx.beginPath(); ctx.moveTo(-13 * k, -16 * k);
    for (var a = Math.PI; a <= Math.PI * 2 + 0.01; a += 0.3) { var rr = 13 + Math.sin(a * 5 + z.id) * 0.8; ctx.lineTo(Math.cos(a) * rr * k, -16 * k + Math.sin(a) * rr * 1.1 * k); }
    for (var q = 0; q <= 6; q++) ctx.lineTo((13 - q * 13 / 3) * k, (-1 + ((q % 2) ? -3 : 0) + Math.sin(t * 6 + q) * 0.8) * k);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(Math.max(1.2, 1.6 * k), INK);
    ctx.save(); ctx.clip(); scratch(-13 * k, -31 * k, 26 * k, 30 * k, 16, '#5f7d6a', 0.45, -0.8, z.id); ctx.fillStyle = 'rgba(143,106,63,0.55)'; ctx.fillRect(-13 * k, -12 * k, 26 * k, 4 * k); ctx.restore();
    // jahitan & dasi merah
    ctx.beginPath(); ctx.moveTo(6 * k, -26 * k); ctx.lineTo(10 * k, -22 * k); for (var s = 0; s < 3; s++) { ctx.moveTo((6.5 + s * 1.3) * k, (-23.5 - s * 1.3) * k - 1.5 * k); ctx.lineTo((8.5 + s * 1.3) * k, (-23.5 - s * 1.3) * k + 1.5 * k); } stroke(Math.max(0.8, 1 * k), INK);
    ctx.beginPath(); ctx.moveTo(-3 * k, -13 * k); ctx.lineTo(-1 * k, -13 * k); ctx.lineTo(0, -4 * k); ctx.lineTo(-2 * k, -2 * k); ctx.lineTo(-4 * k, -4 * k); ctx.closePath(); ctx.fillStyle = '#d9534a'; ctx.fill(); stroke(Math.max(0.8, k), INK);
    // mata (satu besar, satu kecil)
    [[-6, 6, 4.6], [3, 4.6, 3.4]].forEach(function (e) { ctx.beginPath(); ctx.ellipse(e[0] * k, -21 * k, e[2] * k, e[1] * 0.9 * k, 0, 0, 6.3); ctx.fillStyle = '#fff'; ctx.fill(); stroke(Math.max(0.8, k), INK); ctx.beginPath(); ctx.arc((e[0] - 1.6) * k, -20 * k + Math.sin(t * 2 + e[0]) * 0.8 * k, e[2] * 0.42 * k, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-10 * k, -15.5 * k); ctx.quadraticCurveTo(-6 * k, -14 * k, -2 * k, -15.5 * k); stroke(Math.max(0.6, 0.8 * k), '#5f7d6a');
    // mulut
    var mo = z.eating ? (Math.sin(t * 14) > 0 ? 3 : 0.8) : 1.2; ctx.beginPath(); ctx.ellipse(-4 * k, -15 * k, 3.4 * k, mo * k, 0, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-5 * k, -15 * k - mo * k, 1.6 * k, 1.4 * k);
    if (z.eating) { ctx.fillStyle = '#e98a9a'; ctx.beginPath(); ctx.ellipse(-4.5 * k, -14 * k, 1.6 * k, 1 * k, 0, 0, 6.3); ctx.fill(); }
    // lengan depan
    if (z.arm2 !== false) { ctx.beginPath(); ctx.moveTo(-2 * k, -18 * k); ctx.lineTo(-17 * k, -17 * k - arm); stroke(Math.max(1.5, 3.4 * k), INK); ctx.beginPath(); ctx.moveTo(-2 * k, -18 * k); ctx.lineTo(-17 * k, -17 * k - arm); stroke(Math.max(1, 2.2 * k), col); ctx.beginPath(); ctx.arc(-18 * k, -17 * k - arm, 2.4 * k, 0, 6.3); ctx.fillStyle = col; ctx.fill(); stroke(Math.max(0.8, k), INK); }
    else { ctx.beginPath(); ctx.arc(-3 * k, -18 * k, 2 * k, 0, 6.3); ctx.fillStyle = '#d9a0a0'; ctx.fill(); stroke(Math.max(0.6, 0.8 * k), INK); }
    // perisai kepala
    if (z.armor > 0 && z.type === 'kon') { var dk = z.armor < ZTYPES.kon.armor * 0.5; ctx.beginPath(); ctx.moveTo(-10 * k, -30 * k); ctx.lineTo(10 * k, -30 * k); ctx.lineTo(dk ? 3 * k : 1 * k, -46 * k); ctx.lineTo(dk ? -1 * k : -1 * k, -46 * k); ctx.closePath(); ctx.fillStyle = z.flash > 0 ? '#fff' : '#f08a3c'; ctx.fill(); stroke(Math.max(1, 1.4 * k), INK); ctx.fillStyle = '#fff'; ctx.fillRect(-6 * k, -37 * k, 12 * k, 2.4 * k); if (dk) { ctx.beginPath(); ctx.moveTo(-6 * k, -33 * k); ctx.lineTo(-2 * k, -36 * k); ctx.lineTo(1 * k, -33 * k); stroke(Math.max(0.8, k), INK); } ctx.fillStyle = '#c9662a'; ctx.fillRect(-12 * k, -31 * k, 24 * k, 2.6 * k); ctx.strokeRect(-12 * k, -31 * k, 24 * k, 2.6 * k); }
    if (z.armor > 0 && z.type === 'ember') { var db = z.armor < ZTYPES.ember.armor * 0.5; ctx.beginPath(); ctx.moveTo(-11 * k, -27 * k); ctx.lineTo(11 * k, -27 * k); ctx.lineTo(9 * k, -41 * k); ctx.lineTo(-9 * k, -41 * k); ctx.closePath(); ctx.fillStyle = z.flash > 0 ? '#fff' : '#b9c0c8'; ctx.fill(); stroke(Math.max(1, 1.5 * k), INK); ctx.beginPath(); ctx.moveTo(-9 * k, -36 * k); ctx.lineTo(9 * k, -36 * k); stroke(Math.max(0.8, k), '#7c858f'); ctx.beginPath(); ctx.arc(0, -30 * k, 9 * k, 0.2, Math.PI - 0.2); stroke(Math.max(0.8, k), INK); if (db) { ctx.beginPath(); ctx.arc(4 * k, -38 * k, 3 * k, 0, 6.3); ctx.fillStyle = '#9aa2ab'; ctx.fill(); stroke(Math.max(0.8, k), INK); } }
    if (z.type === 'bendera') { ctx.beginPath(); ctx.moveTo(8 * k, -4 * k); ctx.lineTo(10 * k, -48 * k); stroke(Math.max(1, 1.8 * k), '#8f6a3f'); ctx.beginPath(); ctx.moveTo(10 * k, -48 * k); ctx.lineTo(28 * k, -45 * k + Math.sin(t * 5) * 2 * k); ctx.lineTo(10 * k, -36 * k); ctx.closePath(); ctx.fillStyle = NAVY; ctx.fill(); stroke(Math.max(0.8, k), INK); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(16 * k, -44 * k, 2.5 * k, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }
  function drawMower(x, y, k, run) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(46,38,32,0.2)'; ctx.beginPath(); ctx.ellipse(0, 0, 14 * k, 3.5 * k, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#d9534a'; ctx.fillRect(-12 * k, -14 * k, 22 * k, 10 * k); ctx.lineWidth = Math.max(1, 1.4 * k); ctx.strokeStyle = INK; ctx.strokeRect(-12 * k, -14 * k, 22 * k, 10 * k);
    ctx.beginPath(); ctx.moveTo(-12 * k, -12 * k); ctx.lineTo(-20 * k, -24 * k); stroke(Math.max(1, 1.8 * k), INK);
    clawdHead(-1 * k, -18 * k, 12 * k, 8 * k, CL, CL_H, 4); eyes(0, -19 * k, k * 0.45, { lx: 1, happy: run });
    [-7, 6].forEach(function (wx) { ctx.beginPath(); ctx.arc(wx * k, -3 * k, 3.6 * k, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); if (run) { ctx.beginPath(); ctx.moveTo(wx * k, -3 * k); ctx.lineTo(wx * k + Math.cos(G.t * 30) * 3 * k, -3 * k + Math.sin(G.t * 30) * 3 * k); stroke(1, '#fff'); } });
    ctx.restore();
  }

  /* ---------- kebun ---------- */
  var cv = document.getElementById('cv'), wctx = cv.getContext('2d'), bg = document.createElement('canvas');
  var CW = 0, CH = 0, DPR = 1, C = 40, LX = 0, LY = 0;
  var HOUSE = 1.1, STREET = 1.5, TOPM = 0.6;
  function SX(x) { return LX + x * C; } function SY(r) { return LY + r * C; }
  var ROT = false;
  function layout() {
    var vw = innerWidth, vh = innerHeight, app = $('app'); ROT = vw < vh && vw < 760; document.body.classList.toggle('putar', ROT);
    if (ROT) { app.style.width = vh + 'px'; app.style.height = vw + 'px'; app.style.left = vw + 'px'; } else { app.style.width = app.style.height = app.style.left = ''; }
  }
  function lp(x, y) { return ROT ? { x: y, y: innerWidth - x } : { x: x, y: y }; }
  function lrect(el) { var r = el.getBoundingClientRect(); return ROT ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : { left: r.left, top: r.top, width: r.width, height: r.height }; }
  function resize() {
    layout(); CW = cv.clientWidth; CH = cv.clientHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
    C = Math.min(CW / (9 + HOUSE + STREET), CH / (5 + TOPM + 0.15), 112);
    LX = (CW - (9 + HOUSE + STREET) * C) / 2 + HOUSE * C; LY = (CH - (5 + TOPM + 0.15) * C) / 2 + TOPM * C;
    bg.width = cv.width; bg.height = cv.height; ctx = bg.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawBg();
  }
  function drawBg() {
    ctx.fillStyle = '#d7e0b8'; ctx.fillRect(0, 0, CW, CH);
    // langit pagar atas
    ctx.fillStyle = '#e8ecd2'; ctx.fillRect(0, 0, CW, SY(0)); ctx.fillStyle = '#c4ad85';
    for (var fx2 = 0; fx2 < CW; fx2 += C * 0.42) { ctx.fillRect(fx2, SY(0) - C * 0.42, C * 0.3, C * 0.42); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(fx2, SY(0) - C * 0.42, C * 0.3, C * 0.42); }
    ctx.fillRect(0, SY(0) - C * 0.3, CW, C * 0.08);
    // petak
    for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) { ctx.fillStyle = (r + c) % 2 ? (r % 2 ? '#bfd394' : '#c8da9f') : (r % 2 ? '#cfe0a8' : '#d8e7b3'); ctx.fillRect(SX(c), SY(r), C + 0.5, C + 0.5); }
    ctx.save(); ctx.globalAlpha = 0.55; scratch(SX(0), SY(0), 9 * C, 5 * C, 900, '#7fa252', 0.6, -1.1, 3); ctx.restore();
    ctx.beginPath(); ctx.rect(SX(0), SY(0), 9 * C, 5 * C); stroke(2, INK);
    // rumah Rimau
    var hx = SX(-HOUSE), hw = HOUSE * C;
    ctx.fillStyle = '#f2e6cf'; ctx.fillRect(hx, SY(0) - C * 0.4, hw - C * 0.1, 5.4 * C); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(hx, SY(0) - C * 0.4, hw - C * 0.1, 5.4 * C);
    for (var b = 0; b < 12; b++) { ctx.beginPath(); ctx.moveTo(hx, SY(0) - C * 0.4 + b * C * 0.45); ctx.lineTo(hx + hw - C * 0.1, SY(0) - C * 0.4 + b * C * 0.45); stroke(0.8, 'rgba(46,38,32,0.25)'); }
    ctx.fillStyle = CL; ctx.fillRect(hx, SY(0) - C * 0.6, hw, C * 0.3); ctx.strokeRect(hx, SY(0) - C * 0.6, hw, C * 0.3);
    ctx.fillStyle = '#8f6a3f'; ctx.fillRect(hx + hw * 0.12, SY(2.15), hw * 0.62, C * 0.95); ctx.strokeRect(hx + hw * 0.12, SY(2.15), hw * 0.62, C * 0.95); ctx.beginPath(); ctx.arc(hx + hw * 0.62, SY(2.65), C * 0.05, 0, 6.3); ctx.fillStyle = GOLD; ctx.fill();
    [0.7, 3.8].forEach(function (wy) { ctx.fillStyle = '#9cc3e0'; ctx.fillRect(hx + hw * 0.15, SY(wy), hw * 0.55, C * 0.5); ctx.strokeRect(hx + hw * 0.15, SY(wy), hw * 0.55, C * 0.5); ctx.beginPath(); ctx.moveTo(hx + hw * 0.425, SY(wy)); ctx.lineTo(hx + hw * 0.425, SY(wy) + C * 0.5); stroke(1, INK); });
    // jalan
    var sx = SX(9) + C * 0.05; ctx.fillStyle = '#c9c2b5'; ctx.fillRect(sx, 0, CW - sx, CH); ctx.fillStyle = '#b5ad9e'; ctx.fillRect(sx, 0, C * 0.18, CH); ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, CH); stroke(1.8, INK);
    ctx.save(); ctx.setLineDash([C * 0.4, C * 0.3]); ctx.beginPath(); ctx.moveTo(sx + C * 0.95, 0); ctx.lineTo(sx + C * 0.95, CH); stroke(2, '#f2e6cf'); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.4; scratch(sx, 0, CW - sx, CH, 200, '#8a8378', 0.6, -0.4, 7); ctx.restore();
  }

  /* ---------- keadaan ---------- */
  var plants, zombies, peas, suns, fx, parts, banners, mowers, uid;
  function cellKey(r, c) { return r * 9 + c; }
  function newLevel(li) {
    var L = LEVELS[li]; G.level = li; uid = 0; plants = {}; zombies = []; peas = []; suns = []; fx = []; parts = []; banners = [];
    mowers = [0, 1, 2, 3, 4].map(function (r) { return { r: r, x: -0.45, run: false, gone: false }; });
    G.sun = JAWI.nilai(225, 150, 125); G.wave = 0; G.waveT = JAWI.nilai(32, 24, 18); G.skyT = 6; G.flagWarn = 0; G.reward = null; G.over = false; G.kills = 0; G.benar = 0; G.salah = 0; G.sunSoal = 0; G.kombo = 0; G.sel = null; G.ghost = null; G.groanT = 4; G.wavePush = false;
    G.seeds = L.plants.map(function (p) { return { type: p, cdLeft: 0 }; });
    G.preview = []; var types = Object.keys(L.pool); for (var i = 0; i < 6; i++) G.preview.push({ id: 100 + i, type: types[i % types.length], armor: ZTYPES[types[i % types.length]].armor, x: 9.9 + (i % 2) * 0.7 + Math.random() * 0.2, r: 0.4 + i * 0.75 + Math.random() * 0.2, walk: Math.random() * 6, arm: true, flash: 0, slowT: 0 });
  }
  function rowY(r) { return SY(r + 0.5) + C * 0.36; }
  function pickZ(pool) { var tot = 0, k; for (k in pool) tot += pool[k]; var x = Math.random() * tot; for (k in pool) { x -= pool[k]; if (x <= 0) return k; } return 'biasa'; }
  function spawnZ(type, r, x) { var Z = ZTYPES[type]; zombies.push({ id: ++uid, type: type, r: r, x: x, hp: Z.hp, max: Z.hp, armor: Z.armor, spd: Z.spd * JAWI.nilai(0.6, 0.85, 1.1) * (0.9 + Math.random() * 0.2), walk: Math.random() * 6, eating: null, slowT: 0, flash: 0, arm: true, arm2: true, dead: false, dieT: 0, chompT: 0 }); }
  function spawnWave() {
    var L = LEVELS[G.level], w = G.wave, big = L.flags.indexOf(w) >= 0, budget = Math.max(1, Math.round(1 + w * L.mul * 1.6 * JAWI.nilai(0.7, 0.9, 1.1))), rows = [0, 1, 2, 3, 4];
    if (big) { budget = Math.round(budget * 2.2) + 2; spawnZ('bendera', 2, 9.3); }
    var guard = 0; while (budget > 0 && guard++ < 60) { var ty = pickZ(L.pool), c = ZTYPES[ty].cost; if (w < 2 && ty !== 'biasa') ty = 'biasa', c = 1; if (c > budget && budget < 2) ty = 'biasa', c = 1; budget -= c; spawnZ(ty, rows[Math.floor(Math.random() * 5)], 9.25 + Math.random() * (big ? 1.6 : 0.8)); }
    G.wave++; G.wavePush = big; sfx('erang');
  }
  function plantAt(r, c) { return plants[cellKey(r, c)]; }
  function addPlant(type, r, c) { var P = PLANTS[type]; plants[cellKey(r, c)] = { type: type, r: r, c: c, hp: P.hp, max: P.hp, t: type === 'matahari' ? 6 + Math.random() * 2 : (P.rate ? 0.6 : 0), arm: 0, armed: false, fuse: 0, flash: 0, shoot: 0, glow: 0, u: Math.random() * 6, born: 0 }; }
  function removePlant(p) { delete plants[cellKey(p.r, p.c)]; zombies.forEach(function (z) { if (z.eating === p) z.eating = null; }); }

  /* ---------- kemas kini ---------- */
  function hitZ(z, d, slow) {
    if (z.dead) return;
    if (slow) z.slowT = 10;
    z.flash = 0.08;
    if (z.armor > 0) { z.armor -= d; if (z.type === 'ember') sfx('besi', 60); if (z.armor <= 0) { z.armor = 0; fx.push({ kind: 'jatuh', type: z.type, x: z.x, r: z.r, t: 0, dur: 0.9 }); sfx('armor'); } return; }
    z.hp -= d;
    if (z.arm2 && z.hp < z.max * 0.5) { z.arm2 = false; fx.push({ kind: 'lengan', x: z.x - 0.2, r: z.r, t: 0, dur: 0.8 }); sfx('lengan'); }
    if (z.hp <= 0) { z.dead = true; z.eating = null; z.dieT = 0.001; G.kills++; sfx('mati', 80); }
  }
  function boom(r0, c0, rad, dmg, label) {
    zombies.forEach(function (z) { if (z.dead) return; if (Math.abs(z.r - r0) <= rad.r && Math.abs(z.x - (c0 + 0.5)) <= rad.x) { z.armor = 0; hitZ(z, dmg); if (z.dead) z.burnt = true; } });
    fx.push({ kind: 'boom', x: c0 + 0.5, r: r0, size: rad.r ? 1.6 : 0.9, t: 0, dur: 0.7, label: label }); G.shake = rad.r ? 12 : 7; sfx('ledak');
    for (var i = 0; i < 26; i++) parts.push(part(SX(c0 + 0.5), SY(r0 + 0.5), i % 3 ? INK : '#f2a03b', 260));
  }
  function update(dt) {
    G.t += dt; G.shake = Math.max(0, (G.shake || 0) - dt * 30);
    parts = parts.filter(function (q) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; return q.life > 0; });
    banners = banners.filter(function (b) { b.t += dt; return b.t < b.dur; });
    fx = fx.filter(function (f) { f.t += dt; return f.t < f.dur; });
    if (G.preview) G.preview.forEach(function (z) { z.walk += dt * 0.5; });
    if (G.state === 'siap') {
      var prev = G.cdT; G.cdT -= dt;
      if (prev > 2 && G.cdT <= 2) { banner(tx().pasang, null, INK, 1); sfx('siap'); }
      if (prev > 1 && G.cdT <= 1) { banner(tx().tanam, null, '#d9534a', 1.1, true); sfx('mulai'); }
      if (G.cdT <= 0) { G.state = 'main'; G.preview = null; musicStart(); }
      return;
    }
    if (G.state !== 'main' && G.state !== 'kalah' && G.state !== 'menang') return;
    var L = LEVELS[G.level];
    if (G.state === 'main') {
      if (qLock > 0) qLock -= dt;
      G.seeds.forEach(function (s) { s.cdLeft = Math.max(0, s.cdLeft - dt); });
      // matahari dari langit
      G.skyT -= dt; if (G.skyT <= 0) { G.skyT = 8 + Math.random() * 4; suns.push({ x: 0.6 + Math.random() * 7.8, y: -0.6, ty: 0.6 + Math.random() * 4, v: 0.55, land: false, life: 9, val: 25, rot: 0, sky: true }); }
      // gelombang
      if (G.wave < L.waves) {
        var alive = zombies.filter(function (z) { return !z.dead; });
        G.waveT -= dt * (G.wave > 0 && alive.length === 0 ? 4 : 1);
        if (L.flags.indexOf(G.wave) >= 0 && G.waveT < 5 && !G.flagWarn) { G.flagWarn = 1; banner(G.wave === L.waves - 1 ? tx().terakhir : tx().gelombang, null, '#d9534a', 3, true); sfx('terompet'); }
        if (G.waveT <= 0) { spawnWave(); G.waveT = (22 + Math.random() * 6 - Math.min(6, G.level * 1.5)) * JAWI.nilai(1.45, 1.15, 0.95); G.flagWarn = 0; if (L.flags.indexOf(G.wave) >= 0) G.waveT += 4; }
      } else if (!zombies.some(function (z) { return !z.dead; }) && !G.reward) { win(); }
      G.groanT -= dt; if (G.groanT <= 0) { G.groanT = 5 + Math.random() * 6; if (zombies.some(function (z) { return !z.dead; })) sfx('erang'); }
    }
    // tanaman
    Object.keys(plants).forEach(function (k) {
      var p = plants[k]; if (!p) return; var P = PLANTS[p.type]; p.flash = Math.max(0, p.flash - dt); p.shoot = Math.max(0, p.shoot - dt * 5); p.glow = Math.max(0, p.glow - dt * 0.8); p.born += dt;
      if (G.state !== 'main') return;
      if (p.type === 'matahari') { p.t -= dt; if (p.t <= 0) { p.t = 24; p.glow = 1; suns.push({ x: p.c + 0.5, y: p.r + 0.2, ty: p.r + 0.75, v: 0, pop: 0, px: p.c + 0.5 + (Math.random() - 0.5) * 0.6, land: false, life: 9, val: 25, rot: 0 }); } }
      else if (P.rate) { p.t -= dt; if (p.t <= 0 && zombies.some(function (z) { return !z.dead && z.r === p.r && z.x > p.c + 0.3 && z.x < 9.4; })) { p.t = P.rate; p.shoot = 1; peas.push({ r: p.r, x: p.c + 0.95, slow: !!P.slow, dmg: P.dmg }); sfx('tembak', 40); if (P.dbl) setTimeout(function () { if (plants[k] === p && G.state === 'main') peas.push({ r: p.r, x: p.c + 0.95, slow: false, dmg: P.dmg }); }, 160); } }
      else if (p.type === 'ranjau') { if (!p.armed) { p.arm += dt; if (p.arm >= P.arm) { p.armed = true; noise(0.15, 0.1, 1500); } } else { var hit = zombies.filter(function (z) { return !z.dead && z.r === p.r && Math.abs(z.x - (p.c + 0.55)) < 0.55; }); if (hit.length) { removePlant(p); boom(p.r, p.c, { r: 0, x: 0.75 }, 1800, tx().duar); } } }
      else if (p.type === 'bomCeri') { p.fuse += dt; if (p.fuse >= P.fuse) { removePlant(p); boom(p.r, p.c, { r: 1, x: 1.6 }, 1800, null); } }
    });
    // peluru
    peas = peas.filter(function (b) {
      b.x += 6 * dt; if (b.x > 9.8) return false;
      for (var i = 0; i < zombies.length; i++) { var z = zombies[i]; if (z.dead || z.r !== b.r || z.x > 9.35) continue; if (Math.abs(z.x - 0.1 - b.x) < 0.3) { hitZ(z, b.dmg, b.slow); sfx('kena', 40); fx.push({ kind: 'percik', x: b.x, r: b.r, t: 0, dur: 0.3, ice: b.slow }); return false; } }
      return true;
    });
    // zombi
    zombies.forEach(function (z) {
      z.flash = Math.max(0, z.flash - dt);
      if (z.dead) { z.dieT += dt; return; }
      var sl = z.slowT > 0 ? 0.5 : 1; z.slowT = Math.max(0, z.slowT - dt); z.walk += dt * sl;
      if (G.state !== 'main') { z.eating = null; if (G.state === 'kalah') z.x -= z.spd * dt * 2; return; }
      if (!z.eating || !plants[cellKey(z.eating.r, z.eating.c)]) { z.eating = null; for (var c = 8; c >= 0; c--) { var p = plantAt(z.r, c); if (p && p.type !== 'ranjau' && p.type !== 'bomCeri' && z.x - (c + 0.5) > -0.05 && z.x - (c + 0.5) < 0.62) { z.eating = p; break; } if (p && p.type === 'ranjau' && !p.armed && z.x - (c + 0.5) > -0.05 && z.x - (c + 0.5) < 0.5) { z.eating = p; break; } } }
      if (z.eating) { var e = z.eating; e.hp -= 100 * dt * sl; e.flash = 0.05; z.chompT -= dt; if (z.chompT <= 0) { z.chompT = 0.45; sfx('kunyah', 100); } if (e.hp <= 0) { removePlant(e); sfx('telan'); z.eating = null; } }
      else z.x -= z.spd * sl * dt;
      if (z.x < 0.1) { var m = mowers[z.r]; if (!m.gone && !m.run) { m.run = true; sfx('gerobak'); } }
      if (z.x < -0.75 && mowers[z.r].gone) lose();
    });
    // gerobak
    mowers.forEach(function (m) { if (!m.run || m.gone) return; m.x += 5 * dt; zombies.forEach(function (z) { if (!z.dead && z.r === m.r && z.x < m.x + 0.4 && z.x > m.x - 0.6) { z.armor = 0; hitZ(z, 9999); z.flat = true; } }); if (m.x > 10.5) m.gone = true; });
    mowers.forEach(function (m) { if (m.run && m.x > 10.5) m.gone = true; });
    zombies = zombies.filter(function (z) { if (z.dead && z.dieT > 1.1) { fx.push({ kind: 'poof', x: z.x, r: z.r, t: 0, dur: 0.5 }); return false; } return true; });
    // matahari
    suns = suns.filter(function (s) {
      s.rot += dt * 0.6;
      if (s.fly) { s.fly.t += dt / 0.5; if (s.fly.t >= 1) { G.sun += s.val; bumpSun(); return false; } return true; }
      if (s.pop !== undefined && !s.land) { s.pop += dt / 0.7; var k = Math.min(1, s.pop); s.x = s.x + (s.px - s.x) * Math.min(1, dt * 4); s.y = s.ty - 0.55 - Math.sin(k * Math.PI) * 0.5 + k * 0.55; if (k >= 1) s.land = true; return true; }
      if (!s.land) { s.y += s.v * dt; if (s.y >= s.ty) { s.y = s.ty; s.land = true; } return true; }
      s.life -= dt; return s.life > 0;
    });
  }
  function collectSun(s) { if (s.fly) return; var r = lrect($('sunbox')), cr = lrect(cv); s.fly = { t: 0, sx: SX(s.x), sy: SY(s.y), ex: r.left - cr.left + r.width / 2, ey: r.top - cr.top + r.height * 0.35 }; sfx('matahari'); }
  function bumpSun() { var el = $('nSun'); el.textContent = G.sun; }
  function win() {
    G.reward = { x: 7, r: 2, t: 0 }; G.state = 'menang'; musicStop(); sfx('menang'); banner(tx().menang, null, '#3f6b22', 2.4, true);
    var lv = G.level + 1; if (lv > save.level) { save.level = Math.min(LEVELS.length, lv); } persist();
    for (var i = 0; i < 40; i++) parts.push(part(CW / 2, CH * 0.45, [GOLD, CL, LEAF, '#8fc8e8'][i % 4], 380));
    setTimeout(function () { showResult(true); }, 2400);
  }
  function lose() { if (G.state !== 'main') return; G.state = 'kalah'; musicStop(); sfx('kalah'); banner(tx().kalah, null, '#d9534a', 3, true); G.shake = 10; setTimeout(function () { showResult(false); }, 2600); }

  /* ---------- efek & lukis ---------- */
  function part(x, y, col, sp) { var a = Math.random() * 6.3, s = sp * (0.3 + Math.random() * 0.7); return { x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * 0.4, life: 0.5 + Math.random() * 0.5, max: 1, col: col, r: 1.5 + Math.random() * 3 }; }
  function banner(text, sub, col, dur, big) { banners.push({ text: text, sub: sub, col: col || INK, t: 0, dur: dur || 1.6, big: big }); }
  function hpTiny(x, y, w, f) { ctx.fillStyle = 'rgba(46,38,32,0.8)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#efe7d6'; ctx.fillRect(x - w / 2, y, w, 4); ctx.fillStyle = f > 0.5 ? '#6fa83c' : (f > 0.25 ? GOLD : '#d9534a'); ctx.fillRect(x - w / 2, y, w * f, 4); }
  function drawFx(f) {
    var k = Math.min(1, f.t / f.dur), x = SX(f.x), y = SY(f.r + 0.5);
    if (f.kind === 'percik') { ctx.globalAlpha = 1 - k; for (var i = 0; i < 5; i++) { var a = i * 1.26 + f.x * 3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * C * 0.18 * (0.4 + k), y - C * 0.3 + Math.sin(a) * C * 0.18 * (0.4 + k), C * 0.05, 0, 6.3); ctx.fillStyle = f.ice ? '#8fc8e8' : INK; ctx.fill(); } ctx.globalAlpha = 1; }
    else if (f.kind === 'boom') { var rr = C * f.size * (0.4 + k * 0.7); ctx.globalAlpha = 1 - k * k; inkCircle(x, y, rr, f.x, rr * 0.1, 2.5, INK, 'rgba(242,160,59,0.75)'); inkCircle(x, y, rr * 0.55, f.r, rr * 0.08, 0, null, 'rgba(251,224,140,0.9)'); if (f.label) { ctx.font = '900 ' + Math.round(C * 0.55) + 'px "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = PAPER2; ctx.strokeText(f.label, x, y - C * (0.6 + k * 0.3)); ctx.fillStyle = '#d9534a'; ctx.fillText(f.label, x, y - C * (0.6 + k * 0.3)); } ctx.globalAlpha = 1; }
    else if (f.kind === 'poof') { ctx.globalAlpha = (1 - k) * 0.8; for (var j = 0; j < 5; j++) { var b = j * 1.26 + f.x; inkCircle(x + Math.cos(b) * C * 0.35 * k, y + Math.sin(b) * C * 0.2 * k, C * 0.15 * (1 - k * 0.4), j, 1, 1, INK, '#e6e0d3'); } ctx.globalAlpha = 1; }
    else if (f.kind === 'jatuh') { var kk = C / 44, fy = rowY(f.r) - C * 0.85 + k * k * C * 0.85; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 0.6) * 2.5; ctx.translate(x + k * C * 0.4, fy); ctx.rotate(k * 2.2); if (f.type === 'kon') { ctx.beginPath(); ctx.moveTo(-10 * kk, 8 * kk); ctx.lineTo(10 * kk, 8 * kk); ctx.lineTo(0, -8 * kk); ctx.closePath(); ctx.fillStyle = '#f08a3c'; } else { ctx.beginPath(); ctx.rect(-10 * kk, -7 * kk, 20 * kk, 14 * kk); ctx.fillStyle = '#b9c0c8'; } ctx.fill(); stroke(1.4, INK); ctx.restore(); }
    else if (f.kind === 'lengan') { var kl = C / 44; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 0.6) * 2.5; ctx.translate(x - k * C * 0.2, rowY(f.r) - C * 0.4 + k * k * C * 0.4); ctx.rotate(k * 3); ctx.beginPath(); ctx.moveTo(-7 * kl, 0); ctx.lineTo(7 * kl, 0); stroke(Math.max(1.5, 3.4 * kl), INK); ctx.beginPath(); ctx.moveTo(-7 * kl, 0); ctx.lineTo(7 * kl, 0); stroke(Math.max(1, 2.2 * kl), ZOM); ctx.restore(); }
  }
  function drawBanner(b) {
    var k = b.t / b.dur, sc = k < 0.12 ? 0.4 + k / 0.12 * 0.75 : (k > 0.85 ? 1.15 - (k - 0.85) / 0.15 * 0.6 : 1.15 - Math.min(0.15, (k - 0.12) * 0.6)), a = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1;
    var fs = Math.min(C * (b.big ? 0.95 : 1.2), CW / Math.max(6, b.text.length * 0.62));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(CW / 2, SY(2.5)); ctx.scale(sc, sc);
    ctx.font = '900 ' + Math.round(fs) + 'px "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(5, fs * 0.16); ctx.strokeStyle = PAPER2; ctx.lineJoin = 'round'; ctx.strokeText(b.text, 0, 0); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeText(b.text, 0, 0); ctx.fillStyle = b.col; ctx.fillText(b.text, 0, 0);
    ctx.restore();
  }
  function drawProgress() {
    var L = LEVELS[G.level], w = Math.min(C * 3.4, CW * 0.36), h = Math.max(10, C * 0.24), x = CW - w - C * 0.25, y = Math.max(6, SY(0) - C * 0.45 - h / 2) ;
    var f = G.wave / L.waves;
    ctx.fillStyle = 'rgba(46,38,32,0.85)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = '#efe7d6'; ctx.fillRect(x, y, w, h); ctx.fillStyle = LEAF; ctx.fillRect(x + w * (1 - f), y, w * f, h);
    L.flags.forEach(function (fi) { var fx2 = x + w * (1 - (fi + 1) / L.waves); ctx.beginPath(); ctx.moveTo(fx2, y + h); ctx.lineTo(fx2, y - h * 0.9); stroke(1.5, INK); ctx.beginPath(); ctx.moveTo(fx2, y - h * 0.9); ctx.lineTo(fx2 + h * 0.9, y - h * 0.6); ctx.lineTo(fx2, y - h * 0.3); ctx.closePath(); ctx.fillStyle = G.wave > fi ? NAVY : '#d9534a'; ctx.fill(); stroke(1, INK); });
    var hx = x + w * (1 - f); ctx.beginPath(); ctx.arc(hx, y + h / 2, h * 0.75, 0, 6.3); ctx.fillStyle = ZOM; ctx.fill(); stroke(1.4, INK); ctx.fillStyle = INK; ctx.fillRect(hx - h * 0.35, y + h * 0.3, h * 0.18, h * 0.3); ctx.fillRect(hx + h * 0.1, y + h * 0.35, h * 0.14, h * 0.24);
    ctx.fillStyle = INK; ctx.font = '700 ' + Math.round(Math.max(11, h * 0.95)) + 'px "IBM Plex Mono", monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(tx().kemajuan + (G.level + 1), x - h * 0.6, y + h / 2);
  }
  function render() {
    ctx = wctx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.drawImage(bg, 0, 0, CW, CH);
    if (!plants) return;
    ctx.save(); var sh = G.shake > 0.3 ? G.shake : 0; if (sh) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
    // sorotan petak & hantu tanaman
    if (G.ghost && G.sel && G.state === 'main') {
      var gr = G.ghost.r, gc = G.ghost.c; ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(SX(0), SY(gr), 9 * C, C); ctx.fillRect(SX(gc), SY(0), C, 5 * C);
      if (G.sel === 'sekop') { var pp = plantAt(gr, gc); if (pp) { ctx.fillStyle = 'rgba(217,83,74,0.25)'; ctx.fillRect(SX(gc), SY(gr), C, C); } }
      else if (!plantAt(gr, gc)) drawPlant(G.sel, SX(gc + 0.5), rowY(gr), C, { alpha: 0.45, t: G.t });
    }
    for (var r = 0; r < 5; r++) {
      var m = mowers[r]; if (!m.gone) drawMower(SX(m.x), rowY(r) - C * 0.02, C / 44, m.run);
      for (var c = 0; c < 9; c++) { var p = plantAt(r, c); if (p) { var gx = SX(c + 0.5), gy = rowY(r), pop = Math.min(1, p.born / 0.25); ctx.save(); if (pop < 1) { ctx.translate(gx, gy); ctx.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4 + Math.sin(pop * Math.PI) * 0.2); ctx.translate(-gx, -gy); } drawPlant(p.type, gx, gy, C, { t: G.t, u: p.u, flash: p.flash > 0.03, shoot: p.shoot, glow: p.glow, hpf: p.hp / p.max, armed: p.armed, arm: p.arm / (PLANTS.ranjau.arm || 1), fuse: p.type === 'bomCeri' ? p.fuse / PLANTS.bomCeri.fuse : 0 }); ctx.restore(); if (p.hp < p.max && p.type !== 'bomCeri' && p.type !== 'tembok') hpTiny(gx, gy - C * 0.95, C * 0.5, p.hp / p.max); } }
      var zs = zombies.filter(function (z) { return z.r === r; }).sort(function (a, b) { return b.x - a.x; });
      zs.forEach(function (z) { drawZombie(z, SX(z.x), rowY(r), C); if (z.burnt && z.dead) { ctx.globalAlpha = Math.max(0, 1 - z.dieT); ctx.fillStyle = 'rgba(46,38,32,0.6)'; ctx.beginPath(); ctx.ellipse(SX(z.x), rowY(r) - C * 0.35, C * 0.32, C * 0.4, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; } });
      peas.forEach(function (b) { if (b.r !== r) return; var bx = SX(b.x), by = rowY(r) - C * 0.53; ctx.beginPath(); ctx.arc(bx, by, C * 0.1, 0, 6.3); ctx.fillStyle = b.slow ? '#8fc8e8' : INK; ctx.fill(); stroke(1, INK); if (b.slow) star4(bx, by, C * 0.12, G.t * 8, '#fff', 1); });
    }
    if (G.preview) G.preview.forEach(function (z) { drawZombie(z, SX(z.x), SY(z.r) + C * 0.4, C * 0.9); });
    fx.forEach(drawFx);
    // matahari
    suns.forEach(function (s) {
      var x = s.fly ? s.fly.sx + (s.fly.ex - s.fly.sx) * easeO(s.fly.t) : SX(s.x), y = s.fly ? s.fly.sy + (s.fly.ey - s.fly.sy) * easeO(s.fly.t) : SY(s.y), rr = C * 0.3 * (s.fly ? 1 - s.fly.t * 0.4 : 1);
      ctx.save(); if (!s.fly && s.land && s.life < 2.5) ctx.globalAlpha = 0.4 + Math.abs(Math.sin(G.t * 8)) * 0.6; sunShape(x, y, rr, s.rot, true); ctx.restore();
    });
    parts.forEach(function (q) { ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.3); ctx.fill(); }); ctx.globalAlpha = 1;
    ctx.restore();
    if (G.state !== 'menu') drawProgress();
    if (G.reward && !G.rewardShown) { var rx = SX(G.reward.x), ry = SY(G.reward.r) + Math.sin(G.t * 3) * 4; ctx.save(); ctx.translate(rx, ry); var rk = LEVELS[G.level].reward; if (rk === 'piala') trophy(0, 0, C * 0.9); else { packet(rk, -C * 0.4, -C * 0.5, C * 0.8, C); } ctx.restore(); }
    banners.forEach(drawBanner);
  }
  function easeO(t) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3); }
  function trophy(x, y, s) { ctx.beginPath(); ctx.moveTo(x - s * 0.35, y - s * 0.5); ctx.lineTo(x + s * 0.35, y - s * 0.5); ctx.quadraticCurveTo(x + s * 0.35, y + s * 0.05, x, y + s * 0.12); ctx.quadraticCurveTo(x - s * 0.35, y + s * 0.05, x - s * 0.35, y - s * 0.5); ctx.fillStyle = GOLD; ctx.fill(); stroke(2, INK); ctx.fillStyle = '#8f6a3f'; ctx.fillRect(x - s * 0.2, y + s * 0.2, s * 0.4, s * 0.14); ctx.strokeRect(x - s * 0.2, y + s * 0.2, s * 0.4, s * 0.14); ctx.beginPath(); ctx.moveTo(x, y + s * 0.12); ctx.lineTo(x, y + s * 0.2); stroke(3, INK); star4(x, y - s * 0.25, s * 0.12, G.t * 2, '#fff', 2); }
  function packet(type, x, y, w, h) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#f3e7c9'; ctx.fillRect(0, 0, w, h); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = '#e6dbc0'; ctx.fillRect(2, h * 0.78, w - 4, h * 0.2); drawPlant(type, w / 2, h * 0.74, w * 0.78, { t: 0.4 });
    ctx.fillStyle = INK; ctx.font = '700 ' + Math.round(h * 0.15) + 'px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(PLANTS[type].cost, w / 2, h * 0.89); ctx.restore();
  }

  /* ---------- soal matahari ---------- */
  function ri(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function makeQ() {
    return JAWI.soal(G.lvl, 3);
  }
  var Q = null, qLock = 0;
  function newQ() {
    Q = makeQ(); $('mQ').innerHTML = JAWI.tanya(Q); var box = $('mA'); box.innerHTML = '';
    Q.opts.forEach(function (v, i) { var b = document.createElement('button'); b.innerHTML = JAWI.html(v); b.dataset.v = v; b.dataset.uji = 'jawab' + i; b.addEventListener('click', function () { answer(v, b); }); box.appendChild(b); });
    $('soalM').classList.remove('kunci');
  }
  function answer(v, btn) {
    if (G.state !== 'main' || qLock > 0 || !Q) return; audio(); JAWI.jawab(Q, v === Q.ans);
    if (v === Q.ans) {
      G.kombo++; var gain = G.kombo >= 3 ? 75 : 50; if (G.kombo >= 3) G.kombo = 0;
      G.benar++; G.sunSoal += gain; btn.classList.add('ok'); sfx('benar'); floatAt(btn, (gain === 75 ? tx().kombo : tx().benar) + gain, '#a87516');
      // matahari terbang dari panel soal ke penghitung
      var br = lrect(btn), cr = lrect(cv), n = gain / 25;
      for (var i = 0; i < n; i++) suns.push({ x: 0, y: 0, val: 25, rot: i, land: true, life: 9, fly: { t: -i * 0.12, sx: br.left - cr.left + br.width / 2, sy: br.top - cr.top, ex: 0, ey: 0 } });
      var sr = lrect($('sunbox')); suns.forEach(function (s) { if (s.fly && s.fly.ex === 0) { s.fly.ex = sr.left - cr.left + sr.width / 2; s.fly.ey = sr.top - cr.top + sr.height * 0.35; } });
      qLock = 0.6; Q = null; setTimeout(function () { if (G.state === 'main' || G.state === 'jeda') newQ(); }, 600);
    } else {
      G.kombo = 0; G.salah++; btn.classList.add('no'); sfx('salah'); var el = $('soalM'); el.classList.remove('salah'); void el.offsetWidth; el.classList.add('salah', 'kunci');
      floatAt(el, tx().salah + JAWI.html(Q.arah === 'jawi' ? Q.jawi : Q.rumi), '#b4553a'); qLock = 2; Q = null; setTimeout(function () { if (G.state === 'main' || G.state === 'jeda') newQ(); }, 2000);
    }
    var k = $('mK'); k.hidden = G.kombo === 0; k.textContent = 'Kombo ' + G.kombo + '/3';
  }
  function floatAt(el, text, col) {
    if (!el) return; var r = lrect(el), s = document.createElement('div'); s.className = 'terbang'; s.innerHTML = text; s.style.color = col; s.style.left = (r.left + r.width / 2 - 30) + 'px'; s.style.top = (r.top - 4) + 'px';
    $('app').appendChild(s); requestAnimationFrame(function () { s.style.transform = 'translateY(-46px)'; s.style.opacity = '0'; }); setTimeout(function () { s.remove(); }, 800);
  }

  /* ---------- UI bibit ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function show(id, on) { var el = $(id); if (el.hidden === on) el.hidden = !on; }
  var art = {};
  function seedArt(type) {
    if (art[type]) return art[type]; var c = document.createElement('canvas'); c.width = 160; c.height = 200; ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#f7eed6'); g.addColorStop(1, '#e8d8ae'); ctx.fillStyle = g; ctx.fillRect(0, 0, 160, 200);
    ctx.save(); ctx.globalAlpha = 0.4; scratch(0, 0, 160, 200, 80, '#b8a47a', 0.6, -0.9, type.length); ctx.restore();
    drawPlant(type, 80, 150, type === 'bomCeri' ? 112 : 128, { t: 0.4, armed: true, glow: 0 });
    art[type] = c; return c;
  }
  var seedEls = [];
  function buildSeeds() {
    var box = $('seeds'); box.innerHTML = ''; seedEls = [];
    G.seeds.forEach(function (s, i) {
      var b = document.createElement('button'); b.className = 'bibit'; b.dataset.uji = 'bibit-' + s.type; b.setAttribute('aria-label', tx().p[s.type] + ' ' + PLANTS[s.type].cost);
      b.innerHTML = '<canvas width="160" height="200"></canvas><i class="cd"></i><span class="harga">' + PLANTS[s.type].cost + '</span>';
      b.querySelector('canvas').getContext('2d').drawImage(seedArt(s.type), 0, 0);
      b.addEventListener('pointerdown', function (e) { if (G.state !== 'main') return; audio(); e.preventDefault(); selectSeed(i); drag = { moved: false }; });
      box.appendChild(b); seedEls.push(b);
    });
  }
  function selectSeed(i) {
    var s = G.seeds[i], P = PLANTS[s.type];
    if (G.sel === s.type) { G.sel = null; refreshSel(); return; }
    if (s.cdLeft > 0) { sfx('kurang'); return; }
    if (G.sun < P.cost) { sfx('kurang'); var sb = $('sunbox'); sb.classList.remove('kurang'); void sb.offsetWidth; sb.classList.add('kurang'); return; }
    G.sel = s.type; sfx('pilih'); refreshSel();
  }
  function refreshSel() { seedEls.forEach(function (b, i) { b.classList.toggle('pilih', G.sel === G.seeds[i].type); }); $('bSekop').classList.toggle('pilih', G.sel === 'sekop'); }
  function hud() {
    if (!G.seeds) return; if ($('nSun').textContent !== String(G.sun)) $('nSun').textContent = G.sun;
    seedEls.forEach(function (b, i) { var s = G.seeds[i], P = PLANTS[s.type]; b.classList.toggle('mahal', G.sun < P.cost); b.querySelector('.cd').style.height = (s.cdLeft > 0 ? s.cdLeft / P.cd * 100 : 0) + '%'; });
  }

  /* ---------- input ---------- */
  var drag = null;
  function cellAt(e) { var r = lrect(cv), q = lp(e.clientX, e.clientY), px = q.x - r.left, py = q.y - r.top; if (px < 0 || py < 0 || px > r.width || py > r.height) return null; var c = Math.floor((px - LX) / C), rr = Math.floor((py - LY) / C); return { c: c, r: rr, px: px, py: py, ok: c >= 0 && c < 9 && rr >= 0 && rr < 5 }; }
  function trySun(px, py) {
    var best = null, bd = C * 0.55; suns.forEach(function (s) { if (s.fly) return; var d = Math.hypot(SX(s.x) - px, SY(s.y) - py); if (d < bd) { bd = d; best = s; } });
    if (best) { collectSun(best); return true; } return false;
  }
  function act(cell) {
    if (!cell || !cell.ok || !G.sel) return;
    if (G.sel === 'sekop') { var p = plantAt(cell.r, cell.c); if (p) { removePlant(p); sfx('cabut'); for (var i = 0; i < 8; i++) parts.push(part(SX(cell.c + 0.5), rowY(cell.r), '#8f6a3f', 150)); } G.sel = null; refreshSel(); return; }
    var s = G.seeds.filter(function (x) { return x.type === G.sel; })[0], P = PLANTS[G.sel];
    if (plantAt(cell.r, cell.c)) { sfx('kurang'); return; }
    if (G.sun < P.cost || s.cdLeft > 0) { sfx('kurang'); return; }
    G.sun -= P.cost; s.cdLeft = P.cd; addPlant(G.sel, cell.r, cell.c); sfx('tanam'); for (var j = 0; j < 10; j++) parts.push(part(SX(cell.c + 0.5), rowY(cell.r), j % 2 ? '#8f6a3f' : '#6e5232', 140));
    G.sel = null; G.ghost = null; refreshSel();
  }
  cv.addEventListener('pointerdown', function (e) {
    audio(); var cell = cellAt(e); if (!cell) return;
    if (G.reward && G.state === 'menang') { return; }
    if (G.state !== 'main') return;
    if (trySun(cell.px, cell.py)) return;
    if (G.sel) { act(cell); }
  });
  window.addEventListener('pointermove', function (e) {
    if (G.state !== 'main') return; var cell = cellAt(e);
    if (drag && cell) drag.moved = true;
    G.ghost = cell && cell.ok && G.sel ? cell : null;
  });
  window.addEventListener('pointerup', function (e) { if (drag && drag.moved && G.sel) { var cell = cellAt(e); if (cell && cell.ok) act(cell); } drag = null; if (e.pointerType !== 'mouse') G.ghost = null; });
  window.addEventListener('keydown', function (e) {
    if (G.state !== 'main') return; var n = parseInt(e.key, 10);
    if (n >= 1 && n <= G.seeds.length) selectSeed(n - 1);
    if (e.key === 's' || e.key === 'S') { G.sel = G.sel === 'sekop' ? null : 'sekop'; refreshSel(); }
    if (e.key === 'Escape') { G.sel = null; refreshSel(); }
    if (e.key === 'p' || e.key === 'P') pause(true);
  });
  $('bSekop').addEventListener('click', function () { if (G.state !== 'main') return; audio(); G.sel = G.sel === 'sekop' ? null : 'sekop'; sfx('pilih'); refreshSel(); });

  /* ---------- aliran ---------- */
  var save = { level: 1 }; try { var sv = JSON.parse(localStorage.getItem('kebun-jawi') || 'null'); if (sv && sv.level) save = sv; } catch (e) {}
  function persist() { try { localStorage.setItem('kebun-jawi', JSON.stringify(save)); } catch (e) {} }
  G.pick = Math.min(LEVELS.length - 1, save.level - 1);
  function start(li) {
    JAWI.mula(); audio(); musicStop(); newLevel(li); G.state = 'siap'; G.cdT = 3; G.rewardShown = false;
    show('menu', false); show('hasil', false); show('jeda', false); qLock = 0; $('mK').hidden = true;
    buildSeeds(); refreshSel(); bumpSun(); newQ(); banner(tx().siap, null, INK, 1); sfx('siap');
  }
  function pause(on) { if (on && G.state === 'main') { G.state = 'jeda'; show('jeda', true); musicStop(); } else if (!on && G.state === 'jeda') { G.state = 'main'; show('jeda', false); musicStart(); last = performance.now(); } }
  function toMenu() { musicStop(); show('hasil', false); show('jeda', false); G.state = 'menu'; newLevel(G.pick); G.preview = null; buildSeeds(); show('menu', true); refreshMenu(); }
  function showResult(won) {
    G.rewardShown = true; JAWI.tamat(won ? undefined : 1); var L = LEVELS[G.level], rk = L.reward;
    $('rTag').textContent = won ? tx().menangTag : tx().kalahTag; $('rJudul').textContent = won ? tx().menang : tx().kalah; $('rJudul').style.color = won ? '#3f6b22' : '#b4553a';
    var hc = $('hadiahCv'); ctx = hc.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 280, 350);
    if (won) { if (rk === 'piala') { trophy(140, 190, 230); $('rHadiah').textContent = tx().piala; } else { packet(rk, 40, 20, 200, 250); $('rHadiah').textContent = tx().baru + 'Rimau ' + tx().p[rk] + '!'; } }
    else { drawZombie({ id: 3, type: 'biasa', armor: 0, walk: G.t, arm: true, arm2: true, flash: 0, slowT: 0, eating: true, chompT: 0 }, 150, 300, 260); $('rHadiah').textContent = ''; }
    $('rBenar').textContent = G.benar + '/' + (G.benar + G.salah); $('rSun').textContent = '+' + G.sunSoal; $('rZombi').textContent = G.kills;
    var hasNext = won && G.level < LEVELS.length - 1; $('bNext').textContent = won ? (hasNext ? tx().next : tx().ulangi) : tx().coba;
    G.nextLevel = won ? (hasNext ? G.level + 1 : G.level) : G.level; if (won && hasNext) G.pick = G.level + 1;
    show('hasil', true);
  }
  $('bMula').addEventListener('click', function () { start(G.pick); });
  $('bNext').addEventListener('click', function () { start(G.nextLevel); });
  $('bMenu').addEventListener('click', toMenu); $('bKeMenu').addEventListener('click', toMenu);
  $('bJeda').addEventListener('click', function () { pause(G.state === 'main'); }); $('bLanjut').addEventListener('click', function () { pause(false); });
  $('bUlang').addEventListener('click', function () { start(G.level); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });
  window.addEventListener('resize', resize);

  /* ---------- menu ---------- */
  function applyLang() {
    document.documentElement.lang = G.lang === 'ms' ? 'ms' : 'id';
    document.querySelectorAll('[data-t]').forEach(function (el) { var v = tx()[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
    $('how').innerHTML = tx().cara.map(function (c) { return '<div><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('');
    $('mPutar').textContent = tx().putar; refreshMenu(); if (G.seeds) buildSeeds();
  }
  function refreshMenu() {
    var box = $('levels'); box.innerHTML = '';
    LEVELS.forEach(function (L, i) { var b = document.createElement('button'); b.dataset.uji = 'level' + (i + 1); b.innerHTML = '<span>' + tx().hari + '</span><b>' + (i + 1) + '</b>'; b.disabled = i >= save.level; b.setAttribute('aria-pressed', String(G.pick === i)); b.addEventListener('click', function () { G.pick = i; audio(); sfx('pilih'); refreshMenu(); }); box.appendChild(b); });
    var unl = {}; LEVELS.slice(0, Math.min(LEVELS.length, save.level)).forEach(function (L) { L.plants.forEach(function (p) { unl[p] = 1; }); });
    var kol = $('koleksi'); kol.innerHTML = ''; ORDER.forEach(function (p) { var d = document.createElement('div'); if (!unl[p]) d.className = 'kunci'; var c = document.createElement('canvas'); c.width = 160; c.height = 200; c.getContext('2d').drawImage(seedArt(p), 0, 0); d.appendChild(c); d.appendChild(document.createTextNode(tx().p[p])); kol.appendChild(d); });
    document.querySelectorAll('[data-lvl]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lvl === G.lvl)); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === G.lang)); });
  }
  document.querySelectorAll('[data-lvl]').forEach(function (b) { b.addEventListener('click', function () { G.lvl = b.dataset.lvl; audio(); sfx('pilih'); refreshMenu(); }); });
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { G.lang = b.dataset.lang; try { localStorage.setItem('clawd-vs-zombi-bahasa', G.lang); } catch (e) {} audio(); sfx('pilih'); applyLang(); }); });
  function drawLogo() {
    ctx = $('logoCv').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d8e7b3'; ctx.fillRect(0, 0, 260, 260); ctx.fillStyle = '#c8da9f'; ctx.fillRect(0, 130, 260, 130);
    sunShape(60, 52, 22, G.t * 0.6, true);
    drawPlant('penembak', 70, 215, 120, { t: G.t, shoot: Math.max(0, Math.sin(G.t * 3)) });
    var zx = 200 - (G.t * 8) % 30; drawZombie({ id: 2, type: 'kon', armor: 370, walk: G.t, arm: true, arm2: true, flash: 0, slowT: 0 }, zx, 228, 120);
    var px = 120 + ((G.t * 120) % 70); if (px < zx - 30) { ctx.beginPath(); ctx.arc(px, 160, 6, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); }
  }
  function drawSunIcon() { ctx = $('sunIco').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 68, 68); sunShape(34, 34, 20, G.t * 0.5, false); }

  /* ---------- gelung ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G.state !== 'jeda') { var steps = G.speed || 1; for (var i = 0; i < steps; i++) update(dt); }
    render(); hud(); drawSunIcon();
    if (G.state === 'menu') drawLogo();
    requestAnimationFrame(frame);
  }
  newLevel(G.pick); G.preview = null; resize(); applyLang(); buildSeeds();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);
  requestAnimationFrame(frame);

  /* ---------- kait ujian ---------- */
  window.__game = {
    get keadaan() { return G.state; }, get skor() { return G.kills || 0; },
    mula: function (li) { start(li || 0); }, lewatiMula: function () { if (G.state === 'siap') G.cdT = 0.01; },
    info: function () { return { keadaan: G.state, level: G.level + 1, matahari: G.sun, gelombang: G.wave + '/' + LEVELS[G.level].waves, tanaman: Object.keys(plants).length, zombi: zombies.filter(function (z) { return !z.dead; }).length, kalah: G.kills, benar: G.benar, gerobak: mowers.map(function (m) { return m.gone ? 0 : 1; }).join('') }; },
    matahari: function (n) { G.sun = n; bumpSun(); },
    tanam: function (type, r, c) { if (!G.seeds.some(function (s) { return s.type === type; })) G.seeds.push({ type: type, cdLeft: 0 }); var s = G.seeds.filter(function (x) { return x.type === type; })[0]; s.cdLeft = 0; G.sun = Math.max(G.sun, PLANTS[type].cost); G.sel = type; act({ r: r, c: c, ok: true }); return !!plantAt(r, c); },
    zombi: function (type, r, x) { spawnZ(type, r, x === undefined ? 9.2 : x); },
    gelombang: function () { G.waveT = 0.01; },
    kliksemuaMatahari: function () { var n = 0; suns.forEach(function (s) { if (!s.fly) { collectSun(s); n++; } }); return n; },
    jawabUji: function (betul) { if (!Q) return null; var v = betul ? Q.ans : Q.opts.filter(function (x) { return x !== Q.ans; })[0], btn = Array.prototype.filter.call($('mA').children, function (b) { return b.textContent.trim() === String(v); })[0]; if (btn) btn.click(); return v; },
    habiskan: function () { G.wave = LEVELS[G.level].waves; zombies.forEach(function (z) { if (!z.dead) { z.armor = 0; hitZ(z, 9999); } }); },
    percepat: function (n) { G.speed = n || 1; }
  };
})();
