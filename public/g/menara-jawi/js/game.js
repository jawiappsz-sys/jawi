/* Bab 11: pilih ejaan perkataan berimbuhan, kemudian jatuhkan blok kren tepat di atas menara. */
(function () {
  'use strict';
  var WARNA = ['#ef6b4c', '#f5a93b', '#46b08c', '#4c8fe0', '#a271d8', '#e96a9c'], S = {}; var BH = 46;
  function pilih(g, b, v) {
    if (g.kunci || S.fasa !== 'soal') return; var ok = v === g.q.ans; [].forEach.call(g.bawah.children, function (x) { x.className = x.dataset.v === g.q.ans ? 'ya' : 'tidak'; });
    if (ok) { g.betul(g.W / 2, g.atas + 150 * g.u, 'Betul!'); S.fasa = 'tunggu'; g.nanti(0.7, function () { siap(g); }); } else { S.angin = 1.1; g.desir(0.7, { f: 700, kuat: 0.16 }); S.lebar = Math.max(70, S.lebar - 14); S.fasa = 'tunggu'; if (!g.salah(g.W / 2, S.puncakY)) g.nanti(1.6, function () { siap(g); }); }
  }
  function siap(g) { S.fasa = 'ayun'; S.at = Math.random() * 6; S.blok = { w: S.lebar, t: g.q.jawi, c: WARNA[S.susun.length % 6] }; g.bawah.innerHTML = '<button class="lepas">Jatuhkan blok</button>'; g.bawah.firstChild.onclick = function () { jatuh(g); }; g.ukurAtas(); }
  function jatuh(g) { if (S.fasa !== 'ayun') return; S.fasa = 'jatuh'; S.blok.y = 0; S.blok.v = 0; g.bawah.innerHTML = '<button class="lepas" disabled style="opacity:.5">Jatuhkan blok</button>'; g.nada(700, 0.25, { ke: 260, kuat: 0.06 }); }
  function mendarat(g) {
    var b = S.blok, a = S.susun[S.susun.length - 1], beza = b.x - a.x; if (Math.abs(beza) < 7) { b.x = a.x; g.apung('Tepat!', g.W / 2, S.puncakY - 40 * g.u, '#ffce3a'); g.skor += 5; g.nada(880, 0.25); }
    b.x = g.had(b.x, a.x - (a.w + b.w) * 0.32, a.x + (a.w + b.w) * 0.32); S.susun.push(b); S.blok = null; S.fasa = 'tunggu'; S.hentak = 0.3; g.desir(0.2, { f: 300, kuat: 0.3 }); g.percik(g.W / 2 + b.x * g.u, S.puncakY, 10, '#d9d3c4', { laju: 110, naik: 20 }); g.nanti(0.75, g.lanjut);
  }
  PENTAS({
    tajuk: 'Menara Imbuhan', sub: 'Setiap perkataan yang betul menjadi satu tingkat menara.', cara: 'Pilih ejaan, kemudian jatuhkan blok tepat di tengah.', jumlah: 8, nyawa: 4, warnaPercik: ['#ffce3a', '#fff', '#ff7a45'],
    soal: function () { return JAWI.soal('mudah', JAWI.nilai(3, 3, 6), { arah: 'jawi' }); },
    menu: function () { S = { susun: [{ x: 0, w: 190, t: '', c: '#59618f' }, { x: 4, w: 128, t: 'جالن', c: WARNA[0] }, { x: -5, w: 128, t: 'برجالن', c: WARNA[1] }, { x: 3, w: 128, t: 'ڤرجالنن', c: WARNA[2] }], kam: 0, at: 0 }; }, mula: function () { S = { susun: [{ x: 0, w: 200, t: '', c: '#59618f' }], kam: 0, lebar: 128, fasa: 'soal', at: 0 }; },
    soalan: function (g) { S.fasa = 'soal'; g.bawah.innerHTML = ''; g.q.opts.forEach(function (v) { var b = document.createElement('button'); b.innerHTML = JAWI.html(v); b.dataset.v = v; b.onclick = function () { pilih(g, b, v); }; g.bawah.appendChild(b); }); [].forEach.call(g.bawah.children, function (b) { var j = b.firstChild, s = 27; j.style.whiteSpace = 'nowrap'; j.style.display = 'inline-block'; while (s > 15 && j.offsetWidth > b.clientWidth - 8) j.style.fontSize = --s + 'px'; }); g.ukurAtas(); },
    tekan: jatuh, kekunci: function (g, k) { if (S.fasa === 'ayun' && (k === ' ' || k === 'Enter' || k === 'ArrowDown')) jatuh(g); if (S.fasa === 'soal') { var b = g.bawah.children[+k - 1]; if (b) b.click(); } },
    langkah: function (g, dt) {
      S.at += dt; if (S.angin > 0) S.angin -= dt; if (S.hentak > 0) S.hentak -= dt; var perlu = Math.max(0, S.susun.length * BH - (g.keadaan === 'main' ? g.had((g.dasar - g.atas) / g.u - 216, 58, 230) : 400)); S.kam += (perlu - S.kam) * Math.min(1, dt * 3);
      if (S.fasa === 'ayun') S.blok.x = Math.sin(S.at * (1.5 + g.ke * 0.07) * JAWI.laju) * JAWI.nilai(80, 95, 105); if (S.fasa === 'jatuh') { S.blok.v += 1500 * dt; S.blok.y += S.blok.v * dt; if (S.kaitY + (S.blok.y + BH) * g.u >= S.puncakY) mendarat(g); }
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, main = g.keadaan === 'main', dasar = main ? g.dasar : W < 760 ? H * 0.56 : H, i, n = S.susun.length, X = main || W < 760 ? W / 2 : W * 0.72, k = Math.min(1, S.kam / 260);
      var l = c.createLinearGradient(0, 0, 0, dasar); l.addColorStop(0, k > 0.5 ? '#141b45' : '#26336f'); l.addColorStop(0.65, '#6a5a9c'); l.addColorStop(1, '#f29a6b'); c.fillStyle = l; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (i = 0; i < 40; i++) { c.globalAlpha = 0.25 + 0.6 * k * Math.abs(Math.sin(g.t + i)); c.fillRect((i * 71.3) % W, (i * 47.9) % (dasar * 0.6) + S.kam * 0.1, 2, 2); } c.globalAlpha = 1;
      for (var r = 0; r < 2; r++) for (i = 0; i < 12; i++) { var bw = W / 9, bh = (110 + (i * 67 + r * 31) % 130) * u * (r ? 0.62 : 1), bx = i * W / 10 - bw / 2, byy = dasar - bh + S.kam * u * (r ? 0.5 : 0.28); c.fillStyle = r ? '#2b2f66' : '#4a467f'; c.fillRect(bx, byy, bw * 0.92, H); c.fillStyle = r ? '#ffce3a99' : '#ffce3a55'; for (var q = 0; q < 8; q++) if ((q * 5 + i * 3) % 4) c.fillRect(bx + bw * (0.18 + (q % 2) * 0.36), byy + 12 * u + Math.floor(q / 2) * 21 * u, bw * 0.18, 9 * u); }
      var tanah = dasar - 26 * u + S.kam * u; c.fillStyle = '#3a2f4e'; c.fillRect(0, tanah, W, H); c.fillStyle = '#ffce3a'; for (i = 0; i < W / 40 + 1; i++) if (i % 2) c.fillRect(i * 40 - 20, tanah, 40, 6 * u);
      var geg = S.angin > 0 ? Math.sin(g.t * 16) * S.angin * 5 : 0;
      S.susun.forEach(function (b, j) { var y = tanah - (j + 1) * BH * u, x = X + (b.x + geg * j * 0.6) * u, w = b.w * u; if (y > dasar + 40) return; c.fillStyle = b.c; c.fillRect(x - w / 2, y, w, BH * u + 0.5); c.fillStyle = '#00000022'; c.fillRect(x - w / 2, y + BH * u - 6 * u, w, 6 * u); c.fillStyle = '#ffffff33'; c.fillRect(x - w / 2, y, w, 4 * u); if (b.t) { c.fillStyle = '#fff'; g.kotak(c, x - w * 0.41, y + 8 * u, w * 0.82, 28 * u, 4 * u); c.fill(); c.fillStyle = '#1b2350'; g.tulis(b.t, x, y + 22 * u, w * 0.76, 18 * u); } });
      S.puncakY = tanah - n * BH * u; var a = S.susun[n - 1]; if (S.fasa !== 'jatuh') { g.harimau(c, X + (a.x + geg * n * 0.6) * u + (main ? a.w * 0.5 * u - 20 * u : 0), S.puncakY - 21 * u, 50 * u, S.angin > 0 ? 'oops' : g.kombo > 1 ? 'gembira' : 'senang'); if (S.angin > 0) g.comot(c, X - 130 * u + Math.sin(g.t * 6) * 6, S.puncakY - 10 * u, 44 * u); }
      /* kren */
      var ky = S.kaitY = g.atas + 58 * u, bl = S.blok, kx = X + (bl ? bl.x : Math.sin(S.at * 0.8) * 60) * u, ty = g.atas + 12 * u; if (!main) ky = S.kaitY = ty + 50 * u; c.fillStyle = '#ffce3a'; c.fillRect(0, ty, W, 9 * u); c.strokeStyle = '#ffce3a'; c.lineWidth = 3 * u; c.beginPath(); for (i = 0; i < W / (24 * u) + 1; i++) { c.moveTo(i * 24 * u, ty); c.lineTo(i * 24 * u + 12 * u, ty - 13 * u); c.lineTo(i * 24 * u + 24 * u, ty); } c.moveTo(0, ty - 13 * u); c.lineTo(W, ty - 13 * u); c.stroke();
      c.fillStyle = '#1b2350'; c.fillRect(kx - 17 * u, ty - 3 * u, 34 * u, 16 * u); c.strokeStyle = '#fff'; c.lineWidth = 2.500 * u; c.beginPath(); c.moveTo(kx, ty + 13 * u); c.lineTo(kx, ky - 9 * u); c.stroke(); c.strokeStyle = '#ffce3a'; c.lineWidth = 4 * u; c.beginPath(); c.arc(kx, ky - 5 * u, 6 * u, -1.5, 2.6); c.stroke();
      if (bl && S.fasa !== 'tunggu') { var y = ky + bl.y * u || ky, w = bl.w * u, x = X + bl.x * u; if (S.fasa === 'ayun') { y = ky; c.strokeStyle = '#ffffff66'; c.setLineDash([4, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + BH * u); c.lineTo(x, S.puncakY); c.stroke(); c.setLineDash([]); } c.fillStyle = bl.c; c.fillRect(x - w / 2, y, w, BH * u); c.fillStyle = '#fff'; g.kotak(c, x - w * 0.41, y + 8 * u, w * 0.82, 28 * u, 4 * u); c.fill(); c.fillStyle = '#1b2350'; g.tulis(bl.t, x, y + 22 * u, w * 0.76, 18 * u); }
    },
    uji: function (g, ok) { if (S.fasa === 'soal') { var b = [].filter.call(g.bawah.children, function (x) { return (x.dataset.v === g.q.ans) === ok; })[0]; pilih(g, b, b.dataset.v); return true; } if (S.fasa === 'ayun') { S.at = Math.random() * 0.1; S.blok.x = Math.sin(S.at) * 20; jatuh(g); return true; } return false; }
  });
})();
