/* Bab 9: mata kail berayun, ketik untuk melontar. Tangkap ikan yang membawa ejaan yang betul. */
(function () {
  'use strict';
  var WARNA = [['#ff8a5c', '#ffd0a8'], ['#ffc94d', '#fff0b8'], ['#ef6f8e', '#ffc7d2'], ['#8fd6a8', '#dcf6d9'], ['#b79af0', '#e6dbff']], S = {};
  function isi(g) {
    var o = JAWI.acak(g.q.opts), n = o.length; S.ikan = []; for (var i = 0; i < n; i++) S.ikan.push({ j: o[i], x: g.W * ((i + 0.5) / n) + g.rawak(-20, 20), b: i, d: i % 2 ? 1 : -1, v: g.rawak(24, 40) * JAWI.laju * (1 + g.ke * 0.05), w: WARNA[(i + g.ke) % 5], f: Math.random() * 6 });
    S.kail = { p: 0, d: 1, s: 0, t: 0 };
  }
  function yIkan(g, k) { var a = S.air + 96 * g.u, b = g.H - 74 * g.u; return a + (b - a) * k.b / Math.max(1, S.ikan.length - 1) + Math.sin(g.t * 1.6 + k.f) * 6 * g.u; }
  function hujung(g) { var k = S.kail, L = 44 * g.u + k.p; return [S.bx + Math.sin(S.a) * L, S.by + Math.cos(S.a) * L]; }
  function lontar(g) { if (S.kail.s) return; S.kail.s = 1; g.desir(0.3, { f: 1400, kuat: 0.08 }); }
  function dapat(g, k) {
    S.kail.s = 2; S.kail.ikan = k; g.nada(300, 0.1, { ke: 480 }); var h = hujung(g);
    if (k.j === g.q.ans) { g.kunci = true; S.gembira = 2; g.betul(h[0], h[1], 'Dapat!'); g.nanti(1.7, function () { g.lanjut(); }); } else { k.lepas = true; S.oops = 1.2; g.salah(h[0], h[1]); }
  }
  PENTAS({
    tajuk: 'Pancing Jawi', sub: 'Pancing ikan yang membawa ejaan yang betul.', cara: 'Mata kail berayun sendiri. Ketik untuk melontar.', jumlah: 8, nyawa: 4, warnaPercik: ['#bfeaf0', '#fff', '#ffc94d'],
    soal: function (g) { var q = JAWI.soal('mudah', JAWI.nilai(3, g.ke > 4 ? 5 : 4, 5), { arah: 'jawi' }); return q; },
    menu: function () { S = { ikan: [], kail: { p: 0, s: 0 }, a: 0 }; }, mula: function () { S = { a: 0 }; }, soalan: isi,
    tekan: lontar, kekunci: function (g, k) { if (k === ' ' || k === 'Enter' || k === 'ArrowDown') lontar(g); },
    langkah: function (g, dt) {
      if (S.gembira > 0) S.gembira -= dt; if (S.oops > 0) S.oops -= dt; S.ikan.forEach(function (k) { if (k === (S.kail || {}).ikan) return; k.x += k.d * k.v * g.u * dt; var m = 52 * g.u; if (k.x < m) k.d = 1; if (k.x > g.W - m) k.d = -1; });
      if (g.keadaan !== 'main') return; var k = S.kail; if (!k.s) { k.t += dt; S.a = Math.sin(k.t * 1.35 * JAWI.laju) * 1.02; return; }
      if (k.s === 1) { k.p += 520 * g.u * dt; var h = hujung(g), kena = S.ikan.filter(function (f) { return Math.abs(f.x - h[0]) < JAWI.nilai(58, 52, 50) * g.u && Math.abs(yIkan(g, f) - h[1]) < 26 * g.u; })[0]; if (kena) dapat(g, kena); else if (h[1] > g.H - 24 * g.u || h[0] < 4 || h[0] > g.W - 4) k.s = 2; }
      else { k.p -= (k.ikan && !k.ikan.lepas ? 380 : 620) * g.u * dt; if (k.ikan && !k.ikan.lepas) { var q = hujung(g); k.ikan.x = q[0]; k.ikan.tarik = q[1]; } else if (k.ikan) { k.ikan.lepas = false; k.ikan.v *= 1.8; k.ikan = null; } if (k.p <= 0) { k.p = 0; k.s = 0; if (k.ikan) S.ikan = S.ikan.filter(function (f) { return f !== k.ikan; }); k.ikan = null; } }
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, main = g.keadaan === 'main', i, x, air = S.air = main ? g.atas + 118 * u : H * (W < 760 ? 0.3 : 0.36); S.bx = main ? W / 2 + 34 * u : W < 760 ? W / 2 : W * 0.72; S.by = air - 62 * u;
      var l = c.createLinearGradient(0, 0, 0, air); l.addColorStop(0, '#f7a072'); l.addColorStop(1, '#ffe0b0'); c.fillStyle = l; c.fillRect(0, 0, W, air + 20); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(W * 0.24, air - 30 * u, 36 * u, 0, 7); c.fill();
      [['#d98a78', 46, 90, 0], ['#a9687a', 24, 64, 40]].forEach(function (b) { c.fillStyle = b[0]; c.beginPath(); c.moveTo(0, air + 20); for (x = 0; x <= W + 12; x += 12) c.lineTo(x, air - b[1] * u - Math.sin((x + b[3]) / b[2]) * 15 * u - Math.sin((x + b[3]) / b[2] * 2.7) * 6 * u); c.lineTo(W + 12, air + 20); c.fill(); });
      ['#2f97a3', '#1f8291', '#176f80', '#115e70', '#0d4d5f'].forEach(function (w, n) { c.fillStyle = w; var yy = air + (H - air) * n / 5; c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W + 10; x += 10) c.lineTo(x, yy + Math.sin(x / (46 + n * 13) + g.t * (0.9 - n * 0.13) + n * 2) * (5 - n * 0.3) * u); c.lineTo(W + 10, H); c.fill(); });
      c.fillStyle = '#ffffff30'; for (i = 0; i < 12; i++) { c.beginPath(); c.arc((i * 83.7) % W, H - ((g.t * (14 + i * 2) + i * 71) % (H - air - 30)), (2 + i % 4) * u, 0, 7); c.fill(); }
      for (i = 0; i < W / 44; i++) { var rx = i * 44 + 14, rh = (26 + i * 31 % 40) * u; c.strokeStyle = i % 2 ? '#1b7a6c' : '#24917a'; c.lineWidth = 7 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(rx, H + 4); c.quadraticCurveTo(rx + Math.sin(g.t + i) * 15 * u, H - rh * 0.6, rx + Math.sin(g.t * 0.9 + i) * 9 * u, H - rh); c.stroke(); }
      /* perahu dan pemancing */
      var ox = S.bx - 34 * u, oy = air + Math.sin(g.t * 1.7) * 3 * u; g.harimau(c, ox - 22 * u, oy - 36 * u, 84 * u, S.oops > 0 ? 'oops' : S.gembira > 0 ? 'gembira' : 'senang');
      c.strokeStyle = '#6b3f24'; c.lineWidth = 5 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(ox + 4 * u, oy - 18 * u); c.lineTo(S.bx, S.by); c.stroke(); c.fillStyle = '#9c4a2c'; c.beginPath(); c.moveTo(ox - 88 * u, oy - 14 * u); c.lineTo(ox + 52 * u, oy - 14 * u); c.quadraticCurveTo(ox + 40 * u, oy + 20 * u, ox + 18 * u, oy + 20 * u); c.lineTo(ox - 56 * u, oy + 20 * u); c.quadraticCurveTo(ox - 80 * u, oy + 18 * u, ox - 88 * u, oy - 14 * u); c.fill(); c.fillStyle = '#c96a44'; c.fillRect(ox - 90 * u, oy - 17 * u, 144 * u, 8 * u);
      S.ikan.forEach(function (k) {
        var tarik = S.kail.ikan === k && !k.lepas, y = tarik ? k.tarik + 12 * u : yIkan(g, k), e = Math.sin(g.t * 7 + k.f) * 5 * u; c.save(); c.translate(k.x, y); if (tarik) c.rotate(-0.25); var d = k.d;
        c.fillStyle = k.w[0]; c.beginPath(); c.moveTo(-d * 38 * u, 0); c.lineTo(-d * 62 * u, -17 * u + e); c.lineTo(-d * 55 * u, e * 0.5); c.lineTo(-d * 62 * u, 17 * u + e); c.fill(); c.beginPath(); c.moveTo(-14 * u, -22 * u); c.quadraticCurveTo(0, -40 * u, 16 * u, -20 * u); c.fill(); c.beginPath(); c.ellipse(0, 0, 49 * u, 27 * u, 0, 0, 7); c.fill(); c.fillStyle = k.w[1]; c.beginPath(); c.ellipse(-d * 5 * u, 0, 34 * u, 20 * u, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(d * 37 * u, -7 * u, 6 * u, 0, 7); c.fill(); c.fillStyle = '#12333c'; c.beginPath(); c.arc(d * 38.500 * u, -7 * u, 3.200 * u, 0, 7); c.fill(); g.tulis(k.j, -d * 5 * u, 0, 58 * u, 23 * u); c.restore();
      });
      if (main) { var h = hujung(g); if (!S.kail.s) { c.setLineDash([3, 9]); c.strokeStyle = '#ffffff88'; c.lineWidth = 2.500; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0] + Math.sin(S.a) * 190 * u, h[1] + Math.cos(S.a) * 190 * u); c.stroke(); c.setLineDash([]); } c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(S.bx, S.by); c.lineTo(h[0], h[1]); c.stroke(); c.fillStyle = '#e9573f'; c.beginPath(); c.arc(h[0], h[1] - 4 * u, 6.500 * u, 0, 7); c.fill(); c.strokeStyle = '#fdf3e1'; c.lineWidth = 3.500 * u; c.beginPath(); c.arc(h[0] - 5 * u, h[1] + 7 * u, 6 * u, -0.2, 2.900); c.stroke(); }
    },
    uji: function (g, ok) { if (S.kail.s) return false; var k = S.ikan.filter(function (f) { return (f.j === g.q.ans) === ok; })[0]; if (!k) return false; dapat(g, k); return true; }
  });
})();
