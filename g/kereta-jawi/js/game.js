/* Bab 3: gerabak huruf disambung dari kanan ke kiri. Selepas ا د ذ ر ز و ۏ gerabak tidak bercantum. */
(function () {
  'use strict';
  var PUTUS = 'اأإدذرزوۏءة', WARNA = ['#e9573f', '#f2a63b', '#4aa56b', '#3d8fc4', '#9a62b8', '#d9608f'];
  var kata = JAWI.kolam('mudah').filter(function (k) { return /^[\u0621-\u06FF]{2,6}$/.test(k.jawi); }), giliran = [], S = {};
  if (kata.length < 6) kata = JAWI.semua.filter(function (k) { return (k.bab === 3 || k.bab === 5) && /^[\u0621-\u06FF]{2,6}$/.test(k.jawi); });
  function soal() { if (!giliran.length) { var a = JAWI.acak(kata), pendek = a.filter(function (k) { return k.jawi.length < 3; }), panjang = a.filter(function (k) { return k.jawi.length > 2; }).concat(JAWI.acak(JAWI.semua.filter(function (k) { return k.bab === 5 && /^[\u0621-\u06FF]{3,5}$/.test(k.jawi); }))); giliran = JAWI.aras === 'susah' ? JAWI.ikutAras(panjang, 8).slice(0, 8).sort(function (x, y) { return x.jawi.length - y.jawi.length; }) : pendek.slice(0, 3).concat(JAWI.ikutAras(panjang, 5).slice(0, 5).sort(function (x, y) { return x.jawi.length - y.jawi.length; })); } var k = giliran.shift(); return { rumi: k.rumi, jawi: k.jawi, ans: k.jawi, gambar: k.gambar, how: k.rumi + ' = ' + k.jawi, arah: 'jawi' }; }
  function butang(g) {
    var h = g.q.jawi.split(''), semua = 'ابتجدرسمنيوکل'.split('').filter(function (x) { return h.indexOf(x) < 0; });
    g.bawah.innerHTML = ''; JAWI.acak(h.concat(JAWI.acak(semua).slice(0, JAWI.nilai(0, h.length > 4 ? 1 : 2, 4)))).forEach(function (x) {
      var b = document.createElement('button'); b.textContent = x; b.dataset.h = x; b.setAttribute('aria-label', 'Huruf ' + x); b.onclick = function () { pilih(g, b); }; g.bawah.appendChild(b);
    }); g.ukurAtas();
  }
  function pilih(g, b) {
    if (g.kunci || g.keadaan !== 'main') return; var perlu = g.q.jawi[S.ada.length];
    if (b.dataset.h !== perlu) { b.classList.add('salah'); setTimeout(function () { b.classList.remove('salah'); }, 400); g.catat(false); g.kombo = 0; g.bunyi.salah(); g.goncang = 0.25; g.info('Huruf ke-' + (S.ada.length + 1) + ' ialah ' + JAWI.html(perlu), 1800); return; }
    b.classList.add('guna'); S.ada.push({ h: perlu, x: -g.W * 0.6, w: WARNA[S.ada.length % 6] }); g.nada(330 + S.ada.length * 60, 0.12, { jenis: 'square', kuat: 0.05 }); g.desir(0.12, { f: 1600, kuat: 0.12, lewat: 0.28 });
    if (S.ada.length === g.q.jawi.length) { g.kunci = true; g.nanti(0.75, function () { if (g.hasil.length < g.ke) g.betul(g.W / 2, S.rel - 90 * g.u, 'Siap!'); else { g.bunyi.betul(); g.apung(g.q.rumi, g.W / 2, S.rel - 110 * g.u); } g.nada(660, 0.5, { jenis: 'sawtooth', kuat: 0.05, lewat: 0.35 }); g.nada(830, 0.5, { jenis: 'sawtooth', kuat: 0.05, lewat: 0.35 }); }); g.nanti(1.8, function () { S.pergi = true; }); g.nanti(3.1, function () { g.lanjut(); }); }
  }
  function bukit(c, W, y, t, w, a, l) { c.fillStyle = w; c.beginPath(); c.moveTo(0, y + 400); for (var x = 0; x <= W + 20; x += 14) c.lineTo(x, y + Math.sin((x + t) / l) * a + Math.sin((x + t) / l * 2.3) * a * 0.35); c.lineTo(W + 20, y + 400); c.fill(); }
  function roda(c, x, y, r, p) { c.fillStyle = '#3b2a1c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#f7e3b7'; c.beginPath(); c.arc(x, y, r * 0.55, 0, 7); c.fill(); c.strokeStyle = '#3b2a1c'; c.lineWidth = r * 0.2; c.beginPath(); for (var i = 0; i < 3; i++) { var a = p + i * 1.047; c.moveTo(x - Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); } c.stroke(); }
  PENTAS({
    tajuk: 'Kereta Api Huruf', sub: 'Sambung gerabak huruf menjadi perkataan.', cara: 'Ketik huruf satu demi satu, dari kanan ke kiri.', jumlah: 8, soal: soal, tanyaSendiri: true,
    menu: function () { S = { ada: [{ h: 'ب', x: 0, w: WARNA[0] }, { h: 'ا', x: 0, w: WARNA[1] }], x: 0, jalan: 0 }; },
    mula: function () { giliran = []; S = { ada: [], x: 0, jalan: 0 }; },
    soalan: function (g) { S = { ada: [], x: -g.W, jalan: S.jalan || 0, asap: [], gambar: null }; if (g.q.gambar) { S.gambar = new Image(); S.gambar.src = g.q.gambar; } g.tanya('Eja <b>' + g.q.rumi + '</b>'); butang(g); },
    langkah: function (g, dt) {
      var laju = g.keadaan !== 'main' ? 60 : S.pergi ? 420 : S.x < -2 ? 300 : 0;
      if (g.keadaan === 'main') { if (S.pergi) S.x += (420 + (S.lagi = (S.lagi || 0) + dt * 700)) * dt; else S.x += (0 - S.x) * Math.min(1, dt * 4.2); }
      S.jalan += laju * dt; S.ada.forEach(function (a) { a.x += (0 - a.x) * Math.min(1, dt * 7); });
      S.asap = S.asap || []; S.beri = (S.beri || 0) - dt; if (S.beri <= 0) { S.beri = laju ? 0.13 : 0.5; S.asap.push({ x: 0, y: 0, t: 0 }); } S.asap.forEach(function (a) { a.t += dt; a.x -= (laju * 0.5 + 12) * dt; a.y -= 38 * dt; }); S.asap = S.asap.filter(function (a) { return a.t < 1.8; });
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, main = g.keadaan === 'main', bawah = main ? g.dasar : W < 760 ? H * 0.52 : H * 0.8, rel = S.rel = Math.min(bawah - 26, g.atas + (bawah - g.atas) * 0.82), n = main ? Math.max(2, g.q.jawi.length) : 2;
      var l = c.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#8fd3e8'); l.addColorStop(0.6, '#e9f6df'); c.fillStyle = l; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffdf7e'; c.beginPath(); c.arc(W * 0.82, g.atas + 46 * g.u, 30 * g.u, 0, 7); c.fill();
      for (var i = 0; i < 4; i++) { var ax = ((i * W * 0.37 - S.jalan * 0.06) % (W + 200) + W + 200) % (W + 200) - 100, ay = g.atas + 30 + (i * 37 % 80); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ax, ay, 40, 13, 0, 0, 7); c.ellipse(ax - 10, ay - 10, 18, 14, 0, 0, 7); c.ellipse(ax + 14, ay - 8, 15, 11, 0, 0, 7); c.fill(); }
      bukit(c, W, rel - 92 * g.u, S.jalan * 0.15, '#b5dcae', 22, 120); bukit(c, W, rel - 48 * g.u, S.jalan * 0.35, '#83c37f', 14, 80);
      for (i = 0; i < 7; i++) { var px = ((i * 143 - S.jalan * 0.35) % (W + 160) + W + 160) % (W + 160) - 80, py = rel - 34 * g.u, r = (15 + i * 5 % 9) * g.u; c.fillStyle = '#8b5a33'; c.fillRect(px - 3, py - 12, 6, 24); c.fillStyle = i % 2 ? '#2f8a57' : '#4aa56b'; c.beginPath(); c.arc(px, py - 12 - r * 0.8, r, 0, 7); c.fill(); }
      c.fillStyle = '#6fb06a'; c.fillRect(0, rel + 2, W, H); c.fillStyle = '#d9c08d'; c.fillRect(0, rel, W, 17 * g.u);
      c.fillStyle = '#8b5a33'; for (i = -1; i < W / 26 + 1; i++) c.fillRect(i * 26 - S.jalan % 26, rel + 3, 13, 9 * g.u); c.fillStyle = '#5b5f6b'; c.fillRect(0, rel - 1, W, 5 * g.u);
      if (S.gambar && S.gambar.complete && S.gambar.naturalWidth && main) { var gs = Math.min(110 * g.u, rel - g.atas - 150 * g.u); if (gs > 40) c.drawImage(S.gambar, W / 2 - gs / 2, g.atas + 8, gs, gs * S.gambar.naturalHeight / S.gambar.naturalWidth); }
      /* kereta: lokomotif di kanan, gerabak huruf di kirinya */
      var lebar = Math.min(96 * g.u, (Math.min(W, 760) - 24) / (n + 1.45)), jarak = lebar * 0.13, tinggi = lebar * 0.88, jum = (n + 1.25) * (lebar + jarak), x0 = W / 2 + jum / 2 - lebar * 1.25 + S.x, y = rel - lebar * 0.2, putar = -S.jalan / 14, goyang = Math.sin(S.jalan / 9) * 0.8;
      if (!main) { x0 = (W < 760 ? W * 0.62 : W * 0.78); }
      S.asap.forEach(function (a) { c.globalAlpha = 0.75 * (1 - a.t / 1.8); c.fillStyle = '#fff'; c.beginPath(); c.arc(x0 + lebar * 0.98 + a.x, y - tinggi * 1.28 + a.y, lebar * (0.12 + a.t * 0.13), 0, 7); c.fill(); }); c.globalAlpha = 1;
      var L = lebar * 1.25; c.save(); c.translate(x0, y + goyang); c.fillStyle = '#3b2a1c'; c.fillRect(-2, -lebar * 0.16, L + 4, lebar * 0.13);
      c.fillStyle = '#d8432f'; g.kotak(c, L * 0.42, -tinggi * 0.72, L * 0.56, tinggi * 0.58, 12); c.fill(); g.kotak(c, 0, -tinggi * 1.12, L * 0.5, tinggi * 0.98, 7); c.fill(); c.fillStyle = '#ffe9b8'; g.kotak(c, L * 0.07, -tinggi * 0.98, L * 0.36, tinggi * 0.5, 5); c.fill(); g.harimau(c, L * 0.25, -tinggi * 0.68, L * 0.4, S.pergi || g.kunci ? 'gembira' : 'senang');
      c.fillStyle = '#3b2a1c'; g.kotak(c, -L * 0.04, -tinggi * 1.2, L * 0.58, tinggi * 0.12, 4); c.fill(); c.fillRect(L * 0.72, -tinggi * 1.06, L * 0.13, tinggi * 0.36); g.kotak(c, L * 0.68, -tinggi * 1.15, L * 0.21, tinggi * 0.13, 3); c.fill();
      c.fillStyle = '#f2b63b'; c.beginPath(); c.arc(L * 0.97, -tinggi * 0.44, lebar * 0.09, 0, 7); c.fill(); c.fillStyle = '#a32c1c'; c.beginPath(); c.moveTo(L, -lebar * 0.14); c.lineTo(L + lebar * 0.2, lebar * 0.1); c.lineTo(L * 0.86, lebar * 0.1); c.fill(); c.restore();
      roda(c, x0 + L * 0.22, y + lebar * 0.02, lebar * 0.19, putar); roda(c, x0 + L * 0.58, y + lebar * 0.05, lebar * 0.15, putar); roda(c, x0 + L * 0.84, y + lebar * 0.05, lebar * 0.15, putar);
      for (i = 0; i < n; i++) {
        var gx = x0 - (i + 1) * (lebar + jarak), a = S.ada[i];
        if (!a) { if (main && !S.pergi) { c.setLineDash([7, 6]); c.strokeStyle = i === S.ada.length ? '#3b2a1c' : '#3b2a1c66'; c.lineWidth = 2.5; g.kotak(c, gx, y - tinggi, lebar, tinggi * 0.86, 9); c.stroke(); c.setLineDash([]); } continue; }
        gx += a.x; var sebelum = i ? S.ada[i - 1].h : null, putus = sebelum && PUTUS.indexOf(sebelum) >= 0;
        c.strokeStyle = '#3b2a1c'; c.lineWidth = lebar * 0.07; c.lineCap = 'round'; c.beginPath(); if (putus) { c.moveTo(gx + lebar, y - lebar * 0.12); c.lineTo(gx + lebar + jarak * 0.3, y - lebar * 0.12); } else { c.moveTo(gx + lebar, y - lebar * 0.12); c.lineTo(gx + lebar + jarak, y - lebar * 0.12); } c.stroke();
        c.fillStyle = '#3b2a1c'; c.fillRect(gx, y - lebar * 0.16, lebar, lebar * 0.12); c.fillStyle = a.w; g.kotak(c, gx, y - tinggi + goyang * (i % 2 ? 1 : -1), lebar, tinggi * 0.86, 9); c.fill(); c.fillStyle = '#fff8e8'; g.kotak(c, gx + lebar * 0.12, y - tinggi * 0.92 + goyang * (i % 2 ? 1 : -1), lebar * 0.76, tinggi * 0.68, 6); c.fill(); c.fillStyle = '#3b2a1c'; g.tulis(a.h, gx + lebar / 2, y - tinggi * 0.58, lebar * 0.7, lebar * 0.42);
        roda(c, gx + lebar * 0.26, y + lebar * 0.05, lebar * 0.14, putar); roda(c, gx + lebar * 0.74, y + lebar * 0.05, lebar * 0.14, putar);
      }
      if (main && S.ada.length) { var js = S.ada.map(function (a) { return a.h; }).join(''), ty = rel + 17 * g.u + (bawah - rel - 17 * g.u) / 2, ruang = bawah - rel - 17 * g.u; if (ruang < 46) ty = y - tinggi * 1.5; c.fillStyle = '#fff8e8'; g.kotak(c, W / 2 - 74 * g.u, ty - 25 * g.u, 148 * g.u, 50 * g.u, 25 * g.u); c.fill(); c.fillStyle = '#d8432f'; g.tulis(js, W / 2, ty, 130 * g.u, 27 * g.u); }
    },
    kekunci: function (g, k) { var b = g.bawah.querySelectorAll('button:not(.guna)')[+k - 1]; if (b) pilih(g, b); },
    uji: function (g, ok) { var perlu = g.q.jawi[S.ada.length], b = [].filter.call(g.bawah.querySelectorAll('button:not(.guna)'), function (x) { return (x.dataset.h === perlu) === ok; })[0]; if (!b) return false; pilih(g, b); if (ok) while (!g.kunci) window.__game.jawabUji(true); return true; }
  });
})();
