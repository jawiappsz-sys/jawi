/* Bab 20: angka Jawi. Tembak batu angkasa yang membawa nombor betul sebelum sampai ke bumi. */
(function () {
  'use strict';
  var A = '٠١٢٣٤٥٦٧٨٩', WARNA = ['#ff5fa8', '#5dff9b', '#7dfcff', '#c79bff', '#ff9d4d'], S = {}, guna = [];
  function j(n) { return String(n).replace(/\d/g, function (d) { return A[+d]; }); }
  function nombor(d) { var n; do { n = d === 1 ? Math.floor(Math.random() * 10) : d === 2 ? 10 + Math.floor(Math.random() * 90) : 100 + Math.floor(Math.random() * 900); } while (guna.indexOf(n) >= 0); guna.push(n); return n; }
  /* pengalih: tukar angka yang rupanya hampir sama atau tertukar tempat */
  var RUPA = { 0: 5, 5: 0, 2: 3, 3: 2, 7: 8, 8: 7, 1: 9, 9: 1, 4: 3, 6: 9 };
  function soal(g) {
    if (g.ke === 4 || g.ke === 7 || g.ke === 9) { var k = JAWI.semua.filter(function (x) { return x.bab === 20 && /^[a-z]+$/.test(x.rumi); }), q = JAWI.acak(k), a = q[0]; return { rumi: a.rumi, jawi: a.jawi, ans: a.jawi, opts: JAWI.acak(q.slice(0, JAWI.nilai(3, 4, 4)).map(function (x) { return x.jawi; })), how: a.rumi + ' = ' + a.jawi }; }
    var d = JAWI.nilai(g.ke < 7 ? 1 : 2, g.ke < 4 ? 1 : g.ke < 8 ? 2 : 3, g.ke < 3 ? 1 : g.ke < 6 ? 2 : 3), n = nombor(d), s = String(n), o = [s], cuba = 0; while (o.length < (d === 1 ? 3 : JAWI.nilai(3, 4, 4)) && cuba++ < 90) { var t = s.split(''), i = Math.floor(Math.random() * d), r = Math.random(); if (r < 0.45) t[i] = String(RUPA[t[i]]); else if (r < 0.7 && d > 1) t.reverse(); else t[i] = String(Math.floor(Math.random() * 10)); t = t.join(''); if ((d === 1 || t[0] !== '0') && o.indexOf(t) < 0) o.push(t); }
    return { rumi: s, jawi: j(s), ans: j(s), opts: JAWI.acak(o).map(j), how: s + ' = ' + j(s) };
  }
  function bentuk() { return Array.from({ length: 11 }, function () { return 0.84 + Math.random() * 0.28; }); }
  function tembak(g, b) { if (S.laser) return; if (!b) { S.laser = { x: S.x, y: g.atas, t: 0.12 }; g.nada(900, 0.1, { ke: 300, jenis: 'square', kuat: 0.04 }); return; } S.x = S.tuju = b.x; S.laser = { x: b.x, y: b.y, t: 0.16 }; g.nada(1200, 0.12, { ke: 260, jenis: 'square', kuat: 0.05 }); kena(g, b); }
  function pecah(g, b, w) { for (var i = 0; i < 11; i++) { var a = i / 11 * 6.283; S.serpih.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, a: a + 1.57, v: g.rawak(-5, 5), t: 0, w: w }); } }
  function kena(g, b) { g.kunci = true; S.batu.splice(S.batu.indexOf(b), 1); if (b.j === g.q.ans) { pecah(g, b, '#ffe14d'); g.betul(b.x, b.y, 'Tepat!'); S.batu.forEach(function (k) { k.pudar = 1; }); g.desir(0.35, { f: 800, kuat: 0.2 }); g.nanti(1.15, g.lanjut); } else { pecah(g, b, '#6a7488'); S.batu.forEach(function (k) { k.tunjuk = k.j === g.q.ans; }); g.salah(b.x, b.y); g.nanti(1.8, g.lanjut); } }
  PENTAS({
    tajuk: 'Tembak Angka', sub: 'Tembak batu angkasa yang membawa nombor yang betul.', cara: 'Ketik batu angkasa untuk menembak.', jumlah: 10, nyawa: 4, tanyaSendiri: true, warnaPercik: ['#ffe14d', '#7dfcff', '#fff'],
    soal: soal, menu: function (g) { S = { batu: [], serpih: [], x: g.W / 2 }; [[0.2, 0.2, '٣'], [0.75, 0.14, '٧'], [0.55, 0.32, '٢٥']].forEach(function (b, i) { S.batu.push({ x: g.W * b[0], y: g.H * b[1], r: 40 * g.u, j: b[2], b: bentuk(), w: WARNA[i], p: 0 }); }); }, mula: function (g) { guna = []; S = { batu: [], serpih: [], x: g.W / 2, tuju: g.W / 2 }; },
    soalan: function (g) { g.tanya('Tembak <b>' + g.q.rumi + '</b>'); var n = g.q.opts.length, a = Math.min(g.W, 720), r = Math.min(49 * g.u, a / n / 2 * 0.95); S.batu = g.q.opts.map(function (o, i) { return { j: o, x: g.W / 2 - a / 2 + a * (i + 0.5) / n, y: g.atas + r + 6 - (i % 2 ? 0 : 44 * g.u) - 40, r: r, b: bentuk(), w: WARNA[(i + g.ke) % 5], p: Math.random() * 6, v: 1 + (i * 0.37 % 0.2) }; }); },
    tekan: function (g, x, y) { var b = S.batu.filter(function (k) { return Math.hypot(k.x - x, k.y - y) < k.r + 14; })[0]; if (b) tembak(g, b); else S.tuju = x; }, gerak: function (g, x) { S.tuju = x; },
    kekunci: function (g, k) { if (k === ' ' || k === 'ArrowUp') tembak(g, S.batu.filter(function (b) { return Math.abs(b.x - S.x) < b.r; }).sort(function (a, b) { return b.y - a.y; })[0]); },
    langkah: function (g, dt) {
      if (S.laser && (S.laser.t -= dt) <= 0) S.laser = null; S.serpih.forEach(function (s) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.v * dt; }); S.serpih = S.serpih.filter(function (s) { return s.t < 0.9; }); S.batu.forEach(function (b) { b.p += dt * 0.5; }); if (g.keadaan !== 'main') return;
      var d = (g.tekanKunci.ArrowRight ? 1 : 0) - (g.tekanKunci.ArrowLeft ? 1 : 0); if (d) S.tuju = S.x + d * 60; S.tuju = g.had(S.tuju, 24, g.W - 24); S.x += (S.tuju - S.x) * Math.min(1, dt * 11); if (g.kunci) return;
      var v = JAWI.laju * (g.H - g.atas) / Math.max(8.500, 14 - g.ke * 0.5); S.batu.forEach(function (b) { b.y += v * b.v * dt; }); var jatuh = S.batu.filter(function (b) { return b.y > g.H - 96 * g.u; }); if (jatuh.length) { S.batu = S.batu.filter(function (b) { return jatuh.indexOf(b) < 0; }); jatuh.forEach(function (b) { pecah(g, b, b.w); }); if (jatuh.some(function (b) { return b.j === g.q.ans; })) { g.kunci = true; g.salah(jatuh[0].x, g.H - 90 * g.u); g.nanti(1.8, g.lanjut); } }
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, i, main = g.keadaan === 'main'; c.fillStyle = '#04060d'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fc3dd'; for (i = 0; i < 70; i++) { c.globalAlpha = 0.25 + (i % 5) * 0.13; c.fillRect((i * 83.1) % W, (i * 57.7 + g.t * (6 + i % 4 * 7)) % H, 1 + i % 3 * 0.7, 1 + i % 3 * 0.7); } c.globalAlpha = 1;
      function garis(w, l) { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = w + '38'; c.lineWidth = l * 3.600; c.stroke(); c.strokeStyle = w; c.lineWidth = l; c.stroke(); }
      /* bumi berjaring di bawah */
      var by = H - 40 * u, R = W * 1.1 + 300; c.beginPath(); c.arc(W / 2, by + R, R, Math.PI * 1.2, Math.PI * 1.8); garis('#2f6bff', 2); c.beginPath(); for (i = -7; i <= 7; i++) { c.moveTo(W / 2 + i * W / 12, by + 8 * u + i * i * 0.7); c.lineTo(W / 2 + i * W / 6, H + 20); } c.strokeStyle = '#2f6bff66'; c.lineWidth = 1.500; c.stroke();
      S.batu.forEach(function (b) { c.globalAlpha = b.pudar ? Math.max(0, b.pudar -= 0.03) : 1; c.beginPath(); b.b.forEach(function (k, n) { var a = n / 11 * 6.283 + b.p * 0.6; c.lineTo(b.x + Math.cos(a) * b.r * k, b.y + Math.sin(a) * b.r * k); }); c.closePath(); c.fillStyle = '#0b1222'; c.fill(); garis(b.tunjuk ? '#ffe14d' : b.w, 2.500); c.fillStyle = '#fff'; g.tulis(b.j, b.x, b.y, b.r * 1.62, 29 * u); c.globalAlpha = 1; });
      S.serpih.forEach(function (s) { c.globalAlpha = 1 - s.t / 0.9; c.beginPath(); c.moveTo(s.x - Math.cos(s.a) * 13, s.y - Math.sin(s.a) * 13); c.lineTo(s.x + Math.cos(s.a) * 13, s.y + Math.sin(s.a) * 13); garis(s.w, 2); }); c.globalAlpha = 1;
      if (!main && W < 760) return; var sx = main ? S.x : W * 0.72, sy = H - 62 * u; if (S.laser) { c.beginPath(); c.moveTo(S.laser.x, sy - 26 * u); c.lineTo(S.laser.x, S.laser.y); garis('#ffe14d', 4); }
      c.beginPath(); c.moveTo(sx, sy - 32 * u); c.lineTo(sx + 14 * u, sy); c.lineTo(sx + 32 * u, sy + 16 * u); c.lineTo(sx + 12 * u, sy + 16 * u); c.lineTo(sx, sy + 9 * u); c.lineTo(sx - 12 * u, sy + 16 * u); c.lineTo(sx - 32 * u, sy + 16 * u); c.lineTo(sx - 14 * u, sy); c.closePath(); c.fillStyle = '#0b1222'; c.fill(); garis('#7dfcff', 2.500); c.beginPath(); c.moveTo(sx - 6 * u, sy + 18 * u); c.lineTo(sx, sy + (28 + Math.sin(g.t * 30) * 5) * u); c.lineTo(sx + 6 * u, sy + 18 * u); garis('#ff9d4d', 2.500); c.beginPath(); c.arc(sx, sy - 5 * u, 5 * u, 0, 7); garis('#ff5fa8', 2);
    },
    uji: function (g, ok) { var b = S.batu.filter(function (k) { return (k.j === g.q.ans) === ok; })[0]; if (!b) return false; tembak(g, b); return true; }
  });
})();
