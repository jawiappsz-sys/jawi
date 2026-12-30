/* Bab 13: persembahan di dewan. Not berisi perkataan jatuh dalam tiga lorong; ketik lorong yang betul di garisan. */
(function () {
  'use strict';
  var LAGU = [392, 440, 523, 587, 659, 587, 523, 440, 392, 523, 659, 784, 659, 587, 523, 440], WARNA = ['#ff4f8b', '#ffb938', '#3ed0c0'], S = {};
  /* satu ketukan 0.42 saat, sama dengan lagu latar. detik() ikut lagu yang sedang berbunyi, atau jam game jika muzik mati */
  function lagu() { try { return parent !== window && parent.JAWIZ_MUZIK ? parent.JAWIZ_MUZIK.saat() : null; } catch (e) { return null; } }
  function detik(g) { var t = lagu(); return t == null ? g.t : t; }
  function lebar(g) { return Math.min(g.W - 16, 540); }
  function lx(g, l) { var a = lebar(g); return g.W / 2 - a / 2 + a * (l + 0.5) / 3; }
  function garis(g) { return g.H - 118 * g.u; }
  function baris(g) { S.not = g.q.opts.map(function (o, i) { return { l: i, j: o, y: g.atas - 40 * g.u, soal: true }; }); }
  function dentum(g, n) { if (g.keadaan !== 'main') return; g.nada(n % 2 ? 98 : 130.8, 0.16, { jenis: 'sine', kuat: 0.13 }); if (n % 2) g.desir(0.05, { tapis: 'highpass', f: 5000, kuat: 0.03 }); }
  function main(g) { S.lagu = (S.lagu || 0) + 1; var f = LAGU[S.lagu % 16]; g.nada(f, 0.5, { kuat: 0.13 }); g.nada(f * 1.5, 0.4, { kuat: 0.05, lewat: 0.02 }); }
  function ketik(g, l) {
    S.tekan[l] = 0.2; var y = garis(g), n = S.not.filter(function (k) { return k.l === l && !k.mati; }).sort(function (a, b) { return b.y - a.y; })[0]; if (!n || g.kunci) return;
    var jauh = Math.abs(n.y - y) / g.u; if (n.soal) {
      if (n.y < g.atas + 40 * g.u) return; if (n.j === g.q.ans) { g.kunci = true; S.not.forEach(function (k) { k.mati = true; }); n.kena = 0.5; main(g); S.lampu = 1; g.skor += jauh < 40 ? 10 : 0; g.catat(true); g.kombo++; g.percik(lx(g, l), n.y, 22, WARNA); g.apung(jauh < 40 ? 'Tepat!' : 'Betul!', lx(g, l), n.y - 34 * g.u); g.nanti(0.35, function () { hiasan(g); }); }
      else { n.mati = true; g.salah(lx(g, l), n.y); S.not.forEach(function (k) { k.mati = true; }); g.kunci = true; g.nanti(1.7, function () { hiasan(g); }); }
    } else if (jauh < 75) { n.mati = true; n.kena = 0.4; main(g); g.skor += 2; g.percik(lx(g, l), n.y, 8, WARNA[l]); }
  }
  /* tiga not biasa di antara soalan, tanpa hukuman jika terlepas */
  function hiasan(g) { if (g.keadaan !== 'main') return; if (g.ke >= g.jumlah || g.nyawa <= 0) return g.lanjut(); S.not = []; var l = JAWI.acak([0, 1, 2]); l.forEach(function (x, i) { S.not.push({ l: x, y: g.atas - (30 + i * 95) * g.u }); }); g.kunci = false; S.rehat = true; }
  PENTAS({
    tajuk: 'Irama Dewan', sub: 'Main lagu bersama Rimau di atas pentas.', cara: 'Ketik lorong yang mempunyai ejaan betul. Not biasa memberi markah tambahan.', jumlah: 10, nyawa: 4,
    soal: function () { return JAWI.soal('mudah', 3, { arah: 'jawi' }); },
    menu: function () { S = { not: [], tekan: [0, 0, 0], ketuk: 0 }; }, mula: function () { S = { not: [], tekan: [0, 0, 0], lampu: 0, ketuk: 0, lagu: 0 }; }, soalan: function (g) { S.rehat = false; baris(g); },
    tekan: function (g, x) { var a = lebar(g), l = Math.floor((x - (g.W / 2 - a / 2)) / a * 3); if (l >= 0 && l < 3) ketik(g, l); },
    kekunci: function (g, k) { var l = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ArrowRight: 2, 1: 0, 2: 1, 3: 2 }[k]; if (l != null) ketik(g, l); },
    langkah: function (g, dt) {
      S.tekan = S.tekan.map(function (t) { return Math.max(0, t - dt); }); if (S.lampu > 0) S.lampu -= dt; var k = Math.floor(detik(g) / 0.42); if (k !== S.ketuk) { S.ketuk = k; if (lagu() == null) dentum(g, k); }
      if (g.keadaan !== 'main') return; var v = JAWI.laju * (g.H - g.atas) / (4.3 - Math.min(1.3, g.ke * 0.12)) * (S.rehat ? 1.25 : 1); S.not.forEach(function (n) { if (n.kena) { n.kena -= dt; } else if (!n.mati) n.y += v * dt; });
      if (g.kunci) return; var y = garis(g); if (S.rehat) { S.not.forEach(function (n) { if (n.y > y + 90 * g.u) n.mati = true; }); if (S.not.every(function (n) { return n.mati; })) { S.rehat = false; g.lanjut(); } }
      else if (S.not.length && S.not[0].y > y + 70 * g.u && !S.not[0].mati) { S.not.forEach(function (n) { n.mati = true; }); g.kunci = true; g.salah(g.W / 2, y); g.nanti(1.7, function () { hiasan(g); }); }
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, i, main = g.keadaan === 'main', a = lebar(g), x0 = W / 2 - a / 2, y = garis(g), rentak = Math.abs(Math.cos(detik(g) / 0.42 * Math.PI / 2)); c.fillStyle = '#1d0b33'; c.fillRect(0, 0, W, H);
      for (i = 0; i < 4; i++) { var sx = W * (i + 0.5) / 4, ar = Math.sin(g.t * 0.7 + i * 1.5) * W * 0.22; c.fillStyle = [WARNA[0], WARNA[1], WARNA[2], '#9b7bff'][i] + (S.lampu > 0 ? '4d' : '26'); c.beginPath(); c.moveTo(sx - 8, 0); c.lineTo(sx + 8, 0); c.lineTo(sx + ar + 90 * u, H); c.lineTo(sx + ar - 90 * u, H); c.fill(); }
      var lantai = main ? H - 60 * u : H * (W < 760 ? 0.5 : 0.8); if (!main) { c.fillStyle = '#6b3a2a'; c.fillRect(0, lantai, W, H); c.fillStyle = '#8a4d36'; for (i = 0; i < 9; i++) c.fillRect(i * W / 8, lantai, 3, H); c.fillStyle = '#c98a4b'; c.fillRect(0, lantai, W, 7 * u); }
      if (main) { for (i = 0; i < 3; i++) { c.fillStyle = S.tekan[i] > 0 ? WARNA[i] + '55' : i % 2 ? '#ffffff12' : '#ffffff1c'; c.fillRect(x0 + a * i / 3 + 3, g.atas + 8, a / 3 - 6, H); } }
      /* tirai */
      var tw = Math.min(W * 0.16, 90 * u) * (main ? 0.42 : 1); [0, 1].forEach(function (s) { for (var k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#a81f45' : '#c62c55'; var tx = s ? W - tw * (k + 1) / 4 : tw * k / 4; c.fillRect(tx, 0, tw / 4 + 1, H); } }); if (!main) { c.fillStyle = '#c62c55'; for (i = 0; i < 9; i++) { c.beginPath(); c.ellipse(W * (i + 0.5) / 9, 0, W / 17, 42 * u, 0, 0, 7); c.fill(); } c.fillStyle = '#ffb938'; for (i = 0; i < 9; i++) c.fillRect(W * (i + 0.5) / 9 - 2, 40 * u, 4, 12 * u); }
      function not(x, yy, s, w) { c.fillStyle = w; c.beginPath(); c.ellipse(x, yy, 9 * s, 7 * s, -0.4, 0, 7); c.fill(); c.fillRect(x + 6 * s, yy - 30 * s, 3 * s, 30 * s); c.beginPath(); c.moveTo(x + 6 * s, yy - 30 * s); c.quadraticCurveTo(x + 20 * s, yy - 24 * s, x + 17 * s, yy - 10 * s); c.lineTo(x + 9 * s, yy - 20 * s); c.fill(); }
      if (!main) { var rx = W < 760 ? W / 2 : W * 0.7; g.harimau(c, rx, lantai - 52 * u - rentak * 8 * u, 150 * u, 'gembira'); c.strokeStyle = '#e8e2f5'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(rx + 58 * u, lantai + 8 * u); c.lineTo(rx + 58 * u, lantai - 62 * u); c.lineTo(rx + 34 * u, lantai - 74 * u); c.stroke(); c.fillStyle = '#3b3550'; c.beginPath(); c.arc(rx + 28 * u, lantai - 77 * u, 10 * u, 0, 7); c.fill(); for (i = 0; i < 5; i++) not(rx + (i - 2) * 58 * u, lantai - 175 * u - ((g.t * 26 + i * 31) % 70) * u, 1.1 * u, WARNA[i % 3]); return; }
      for (i = 0; i < 3; i++) { var bx = lx(g, i), r = a / 6 - 10; c.fillStyle = S.tekan[i] > 0 ? WARNA[i] : '#2f1450'; c.strokeStyle = WARNA[i]; c.lineWidth = 4 * u; g.kotak(c, bx - r, y - 27 * u, r * 2, 54 * u, 27 * u); c.fill(); c.stroke(); }
      S.not.forEach(function (n) { if (n.mati && !(n.kena > 0)) return; var x = lx(g, n.l), r = a / 6 - 13; c.globalAlpha = n.kena ? Math.max(0, n.kena * 2) : 1; if (n.soal) { c.fillStyle = WARNA[n.l]; g.kotak(c, x - r, n.y - 26 * u, r * 2, 52 * u, 26 * u); c.fill(); c.fillStyle = '#ffffff55'; g.kotak(c, x - r + 8, n.y - 22 * u, r * 2 - 16, 9 * u, 5 * u); c.fill(); c.fillStyle = '#21062e'; g.tulis(n.j, x, n.y, r * 1.7, 27 * u); } else { c.fillStyle = '#ffffff24'; c.beginPath(); c.arc(x, n.y, 27 * u, 0, 7); c.fill(); not(x - 4 * u, n.y + 12 * u, 1.05 * u, WARNA[n.l]); } c.globalAlpha = 1; });
      g.harimau(c, W / 2, H - 32 * u - rentak * 5 * u, 76 * u, S.lampu > 0 ? 'gembira' : g.goncang > 0 ? 'oops' : 'senang');
    },
    uji: function (g, ok) { if (S.rehat || !S.not.length) return false; var n = S.not.filter(function (k) { return k.soal && !k.mati && (k.j === g.q.ans) === ok; })[0]; if (!n) return false; n.y = garis(g) - 10; ketik(g, n.l); return true; }
  });
})();
