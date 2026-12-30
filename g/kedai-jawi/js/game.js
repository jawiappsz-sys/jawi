/* Bab 17: kata pinjaman Inggeris. Pelanggan memesan dalam Rumi; ketik dulang yang berlabel Jawi betul. */
(function () {
  'use strict';
  var HAIWAN = [{ n: 'arnab', a: '#f3eee6', b: '#f2b8b8' }, { n: 'beruang', a: '#a86f45', b: '#e4bd92' }, { n: 'katak', a: '#76b956', b: '#cfe9a8' }, { n: 'gajah', a: '#92a6bd', b: '#c9d5e2' }, { n: 'panda', a: '#fff', b: '#2c2a30' }, { n: 'musang', a: '#e0793b', b: '#fff1dd' }, { n: 'itik', a: '#ffd24a', b: '#f08a2c' }];
  var WARNA = ['#e9573f', '#2f8f83', '#f2a63b', '#4c79b8', '#b0578d'], S = {};
  function haiwan(c, x, y, s, h, m) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.fillStyle = h.a;
    if (h.n === 'arnab') [-1, 1].forEach(function (k) { c.fillStyle = h.a; c.beginPath(); c.ellipse(k * 14, -48, 9, 26, k * 0.13, 0, 7); c.fill(); c.fillStyle = h.b; c.beginPath(); c.ellipse(k * 14, -47, 4.500, 18, k * 0.13, 0, 7); c.fill(); });
    if (h.n === 'beruang' || h.n === 'panda') [-1, 1].forEach(function (k) { c.fillStyle = h.n === 'panda' ? h.b : h.a; c.beginPath(); c.arc(k * 26, -26, 12, 0, 7); c.fill(); });
    if (h.n === 'gajah') [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * 37, -4, 17, 23, 0, 0, 7); c.fill(); });
    if (h.n === 'musang') [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(k * 32, -10); c.lineTo(k * 30, -48); c.lineTo(k * 6, -28); c.fill(); });
    if (h.n === 'katak') [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * 17, -29, 13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 17, -30, 8, 0, 7); c.fill(); c.fillStyle = h.a; });
    c.fillStyle = WARNA[(h.n.length + 1) % 5]; g0.kotak(c, -33, 22, 66, 60, 22); c.fill(); c.fillStyle = h.a; g0.kotak(c, -36, -33, 72, 64, 30); c.fill();
    if (h.n === 'panda') { c.fillStyle = h.b; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * 14, -4, 9, 11, k * 0.4, 0, 7); c.fill(); }); }
    if (h.n === 'beruang' || h.n === 'musang') { c.fillStyle = h.b; c.beginPath(); c.ellipse(0, 14, 17, 12, 0, 0, 7); c.fill(); }
    var ey = h.n === 'katak' ? -30 : -4; if (m === 'suka') { c.strokeStyle = h.n === 'panda' ? '#fff' : '#2c1c14'; c.lineWidth = 3.500; [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * 14, ey + 2, 5, Math.PI, 0); c.stroke(); }); } else { [-1, 1].forEach(function (k) { c.fillStyle = h.n === 'panda' ? '#fff' : '#2c1c14'; c.beginPath(); c.arc(k * (h.n === 'katak' ? 17 : 14), ey, 4, 0, 7); c.fill(); }); }
    c.strokeStyle = '#2c1c14'; c.lineWidth = 3; if (h.n === 'itik') { c.fillStyle = h.b; c.beginPath(); c.ellipse(0, 11, 15, m === 'suka' ? 9 : 6, 0, 0, 7); c.fill(); } else if (h.n === 'gajah') { c.strokeStyle = h.a; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(0, 34, 13, 38); c.stroke(); c.strokeStyle = '#7288a1'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, 17); c.lineTo(6, 17); c.moveTo(-5, 24); c.lineTo(7, 24); c.stroke(); } else { c.fillStyle = '#2c1c14'; if (h.n !== 'katak') { c.beginPath(); c.ellipse(0, 7, 4.500, 3, 0, 0, 7); c.fill(); } c.beginPath(); if (m === 'marah') c.arc(0, 21, 6, Math.PI + 0.3, -0.3); else c.arc(0, 11, m === 'suka' ? 8 : 6, 0.3, Math.PI - 0.3); c.stroke(); }
    c.restore();
  }
  var g0;
  function dulang(g) { return S.dulang.map(function (d) { var n = S.dulang.filter(function (z) { return z.b === d.b; }).length, L = Math.max(g.W + 120 * g.u, n * 168 * g.u), p = ((d.p * L + S.jalan * (d.b ? 1 : -1)) % L + L) % L - 60 * g.u; return { d: d, x: p, y: S.y1 + d.b * S.jarak }; }); }
  function pilih(g, d, x, y) {
    if (g.kunci || g.keadaan !== 'main') return; g.kunci = true; if (d.j === g.q.ans) { S.hantar = { j: d.j, w: d.w, x: x, y: y, t: 0 }; S.dulang.splice(S.dulang.indexOf(d), 1); S.mood = 'suka'; g.betul(S.px, S.py - 20 * g.u, 'Terima kasih!'); g.nanti(1.3, function () { S.pergi = true; }); g.nanti(1.9, g.lanjut); } else { S.mood = 'marah'; g.salah(x, y); g.nanti(1.7, function () { S.pergi = true; }); g.nanti(2.2, g.lanjut); }
  }
  PENTAS({
    tajuk: 'Kedai Serba Ada', sub: 'Hantar pesanan pelanggan sebelum mereka penat menunggu.', cara: 'Baca pesanan, kemudian ketik dulang yang ejaannya betul.', jumlah: 10, nyawa: 4, warnaPercik: ['#f2a63b', '#e9573f', '#fff'],
    soal: function (g) { return JAWI.soal('sederhana', JAWI.nilai(g.ke > 5 ? 4 : 3, g.ke > 5 ? 6 : 4, 6), { arah: 'jawi' }); },
    menu: function (g) { g0 = g; S = { dulang: [], jalan: 0, beratur: [1, 3, 5] }; }, mula: function (g) { g0 = g; S = { dulang: [], jalan: 0, beratur: JAWI.acak([0, 1, 2, 3, 4, 5, 6]) }; },
    soalan: function (g) { if (g.ke > 1) S.beratur.push(S.beratur.shift()); S.masuk = 1; S.pergi = false; S.mood = ''; S.sabar = 1; S.hantar = null; var n = g.q.opts.length, k = Math.ceil(n / 2); S.dulang = g.q.opts.map(function (o, i) { return { j: o, b: i < k ? 0 : 1, p: (i < k ? i / k : (i - k) / (n - k)) + 0.12, w: WARNA[(i + g.ke) % 5] }; }); S.pesan = 1; },
    tekan: function (g, x, y) { var h = dulang(g).filter(function (k) { return Math.abs(k.x - x) < 78 * g.u && Math.abs(k.y - y) < 46 * g.u; })[0]; if (h) pilih(g, h.d, h.x, h.y); },
    langkah: function (g, dt) { S.jalan += (34 + g.ke * 2.500) * JAWI.laju * g.u * dt; if (S.hantar) S.hantar.t += dt * 2.200; if (S.masuk > 0) S.masuk = Math.max(0, S.masuk - dt * 2.600); if (g.keadaan === 'main' && !g.kunci) { S.sabar -= dt * JAWI.laju / Math.max(13, 21 - g.ke * 0.7); if (S.sabar <= 0) { g.kunci = true; S.mood = 'marah'; g.salah(S.px, S.py); g.nanti(1.7, function () { S.pergi = true; }); g.nanti(2.2, g.lanjut); } } S.kx = (S.kx || 0) + ((S.pergi ? 1 : 0) - (S.kx || 0)) * Math.min(1, dt * (S.pergi ? 5 : 60)); },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, i, main = g.keadaan === 'main', lebar = W >= 760; c.fillStyle = '#f8e2b6'; c.fillRect(0, 0, W, H); c.fillStyle = '#f3d59c'; for (i = 0; i < W / 54; i++) if (i % 2) c.fillRect(i * 54, 0, 54, H);
      var kaunter = main ? g.atas + (H - g.atas) * 0.47 : H * (lebar ? 0.66 : 0.47), rak = g.atas + 58 * u;
      /* rak kedai dan lampu */
      for (i = 0; i < 2; i++) { var ry = rak + 24 * u + i * 62 * u; if (ry > kaunter - 60 * u) break; c.fillStyle = '#b5713f'; c.fillRect(0, ry, W, 8 * u); for (var k = 0; k < W / (30 * u); k++) { var t = (k * 7 + i * 5) % 6, kx = (k + 0.5) * 30 * u, w = ['#e9573f', '#2f8f83', '#f2a63b', '#4c79b8', '#b0578d', '#7fae4d'][t]; c.fillStyle = w; if (t % 3 === 0) { g.kotak(c, kx - 9 * u, ry - 26 * u, 18 * u, 26 * u, 4 * u); c.fill(); c.fillStyle = '#ffffff88'; c.fillRect(kx - 9 * u, ry - 18 * u, 18 * u, 8 * u); } else if (t % 3 === 1) { g.kotak(c, kx - 6 * u, ry - 24 * u, 12 * u, 24 * u, 5 * u); c.fill(); c.fillRect(kx - 3 * u, ry - 32 * u, 6 * u, 10 * u); } else { c.fillRect(kx - 12 * u, ry - 17 * u, 24 * u, 17 * u); c.fillStyle = '#00000022'; c.fillRect(kx - 2 * u, ry - 17 * u, 4 * u, 17 * u); } } }
      c.fillStyle = '#5a2f1d'; c.fillRect(0, 0, W, g.atas); for (i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#fffaf0' : '#e9573f'; c.fillRect(i * W / 12, g.atas - 6 * u, W / 12 + 1, 11 * u); c.beginPath(); c.arc((i + 0.5) * W / 12, g.atas + 4 * u, W / 24, 0, Math.PI); c.fill(); }
      /* pelanggan */
      S.px = lebar ? W * 0.42 : W * 0.31; if (!main && lebar) S.px = W * 0.66; S.py = kaunter - 58 * u; var sk = u * 1.28;
      for (i = 2; i >= 1; i--) haiwan(c, S.px + (i + (S.masuk || 0) * 0.8) * 92 * u + 30 * u, S.py + 12 * u, sk * 0.74, HAIWAN[S.beratur[i]]); c.save(); c.globalAlpha = 1 - (S.kx || 0); haiwan(c, S.px + (S.masuk || 0) * 100 * u - (S.kx || 0) * 140 * u, S.py + (S.mood === 'suka' ? -Math.abs(Math.sin(g.t * 9)) * 9 * u : 0), sk, HAIWAN[S.beratur[0]], S.mood || (main ? '' : 'suka')); c.restore();
      if (main && !S.pergi && S.masuk < 0.4) { var bx = S.px + 48 * u, bw = Math.min(W - bx - 10, 210 * u), by = S.py - 128 * u; if (by < g.atas + 30 * u) by = g.atas + 30 * u; c.fillStyle = '#fffaf0'; g.kotak(c, bx, by, bw, 62 * u, 20 * u); c.fill(); c.beginPath(); c.moveTo(bx + 16 * u, by + 52 * u); c.lineTo(bx - 8 * u, by + 84 * u); c.lineTo(bx + 42 * u, by + 58 * u); c.fill(); c.fillStyle = '#4a2b1a'; g.tulis(g.q.rumi, bx + bw / 2, by + 26 * u, bw - 26 * u, 31 * u, 'Fredoka'); c.fillStyle = '#ead9bd'; g.kotak(c, bx + 18 * u, by + 47 * u, bw - 36 * u, 7 * u, 4); c.fill(); c.fillStyle = S.sabar > 0.5 ? '#3cb371' : S.sabar > 0.25 ? '#f2a63b' : '#e9573f'; g.kotak(c, bx + 18 * u, by + 47 * u, Math.max(6, (bw - 36 * u) * Math.max(0, S.sabar)), 7 * u, 4); c.fill(); }
      /* kaunter, tukang kedai dan tali sawat */
      c.fillStyle = '#8b5230'; c.fillRect(0, kaunter, W, H); c.fillStyle = '#c98a55'; c.fillRect(0, kaunter - 4 * u, W, 20 * u); c.fillStyle = '#7a4527'; for (i = 0; i < W / 70 + 1; i++) c.fillRect(i * 70, kaunter + 16 * u, 3, H);
      var sisa = H - kaunter - 20 * u; S.jarak = Math.min(118 * u, sisa * 0.43); S.y1 = kaunter + 20 * u + sisa / 2 - S.jarak / 2; if (main) for (var b = 0; b < 2; b++) { var y = S.y1 + b * S.jarak, d = b ? 1 : -1; c.fillStyle = '#38424d'; c.fillRect(0, y + 12 * u, W, 34 * u); c.fillStyle = '#4d5965'; for (i = -1; i < W / 34 + 1; i++) c.fillRect(((i * 34 + S.jalan * d) % (W + 68) + W + 68) % (W + 68) - 34, y + 12 * u, 17, 24 * u); c.fillStyle = '#242b33'; c.fillRect(0, y + 36 * u, W, 10 * u); }
      function hidang(x, y, j, w, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#dfe6ea'; g.kotak(c, -72 * u, 14 * u, 144 * u, 11 * u, 6 * u); c.fill(); c.fillStyle = w; g.kotak(c, -62 * u, -38 * u, 124 * u, 54 * u, 9 * u); c.fill(); c.fillStyle = '#00000026'; c.fillRect(-62 * u, -38 * u, 124 * u, 8 * u); c.fillStyle = '#fffaf0'; g.kotak(c, -53 * u, -27 * u, 106 * u, 38 * u, 6 * u); c.fill(); c.fillStyle = '#4a2b1a'; g.tulis(j, 0, -8 * u, 98 * u, 24 * u); c.restore(); }
      if (main) dulang(g).forEach(function (h) { hidang(h.x, h.y, h.d.j, h.d.w, 1); });
      if (S.hantar && S.hantar.t < 1.6 && !S.pergi) { var q = Math.min(1, S.hantar.t); hidang(S.hantar.x + (S.px - S.hantar.x) * q, S.hantar.y + (kaunter - 14 * u - S.hantar.y) * q - Math.sin(q * Math.PI) * 60 * u, S.hantar.j, S.hantar.w, 1 - q * 0.2); }
      if (!main) { hidang(lebar ? W * 0.62 : W * 0.3, kaunter + 40 * u, 'بورݢر', '#f2a63b', 0.9); hidang(lebar ? W * 0.76 : W * 0.7, kaunter + 40 * u, 'بس', '#4c79b8', 0.9); }
    },
    kekunci: function (g, k) { var h = dulang(g).filter(function (z) { return z.x > 0 && z.x < g.W; }).sort(function (a, b) { return a.y - b.y || a.x - b.x; })[+k - 1]; if (h) pilih(g, h.d, h.x, h.y); },
    uji: function (g, ok) { var h = dulang(g).filter(function (k) { return (k.d.j === g.q.ans) === ok; })[0]; if (!h) return false; pilih(g, h.d, h.x, h.y); return true; }
  });
})();
