/* Bab 8: KT 12 tanpa alif di hujung, KT 5 (Darlung) dengan alif. Pilih ejaan yang betul untuk menarik tali. */
(function () {
  'use strict';
  var KT12 = 'بڤتڽسيمنکچجݢ', KT5 = 'درلوڠ', S = {}, giliran = [];
  var kata = JAWI.semua.filter(function (k) { return (k.bab === 8 || k.bab === 5) && /a[^aeiou]+a$/.test(k.rumi); }).map(function (k) {
    var alif = k.jawi.slice(-1) === 'ا', h = k.jawi.slice(alif ? -2 : -1)[0], sah = alif ? KT5.indexOf(h) >= 0 : KT12.indexOf(h) >= 0;
    return sah ? { rumi: k.rumi, jawi: k.jawi, alif: alif, silap: alif ? k.jawi.slice(0, -1) : k.jawi + 'ا', terang: 'Huruf ' + h + (alif ? ' ialah KT 5: tulis alif' : ' ialah KT 12: tanpa alif') } : null;
  }).filter(function (k, i, a) { return k && a.findIndex(function (x) { return x && x.rumi === k.rumi; }) === i; });
  function pilih(g, alif) {
    if (g.kunci || g.keadaan !== 'main') return; g.kunci = true; var ok = alif === g.q.alif;
    [].forEach.call(g.bawah.children, function (b, i) { b.className = (i === 1) === g.q.alif ? 'ya' : 'tidak'; });
    if (ok) { S.tuju -= 0.27; g.betul(g.W * 0.3, S.y - 90 * g.u, 'Tarik!'); g.info(JAWI.html(g.q.jawi) + '<small>' + g.q.terang + '</small>', 1500); } else { S.tuju += JAWI.nilai(0.12, 0.17, 0.22); g.salah(g.W * 0.7, S.y - 80 * g.u); }
    S.sentak = 0.7; g.desir(0.25, { f: 500, kuat: 0.16 }); g.nanti(ok ? 1.5 : 2.6, function () { if (S.tuju >= 0.95) g.tamat(false); else if (S.tuju <= -0.95) g.tamat(true); else g.lanjut(); });
  }
  PENTAS({
    tajuk: 'Tarik Tali Jawi', sub: 'Pilih ejaan yang betul. Pasukan Rimau akan menarik!', cara: 'Awas, Si Comot juga menarik tali perlahan-lahan.', jumlah: 10, tanyaSendiri: true, pesan: true, warnaPercik: ['#ffe27a', '#fff', '#1d5fa8'],
    soal: function () { if (!giliran.length) giliran = JAWI.acak(JAWI.ikutAras(kata, 10)); var k = giliran.shift(); return Object.assign({ how: k.rumi + ' = ' + k.jawi }, k); },
    menu: function () { S = { p: 0, tuju: 0 }; }, mula: function () { giliran = []; S = { p: 0, tuju: 0, sentak: 0 }; },
    soalan: function (g) {
      g.tanya('Eja <b>' + g.q.rumi + '</b>'); g.bawah.innerHTML = ''; [false, true].forEach(function (a) { var b = document.createElement('button'); b.innerHTML = JAWI.html(a === g.q.alif ? g.q.jawi : g.q.silap) + (a ? 'Ada alif di hujung' : 'Tanpa alif di hujung'); b.onclick = function () { pilih(g, a); }; g.bawah.appendChild(b); }); g.ukurAtas();
    },
    langkah: function (g, dt) { S.p += (S.tuju - S.p) * Math.min(1, dt * 3.2); if (S.sentak > 0) S.sentak -= dt; if (g.keadaan === 'main' && !g.kunci) { S.tuju += dt * JAWI.nilai(0.006, 0.011, 0.018); if (S.tuju >= 1) { g.kunci = true; g.tamat(false); } } },
    lukis: function (g, c) {
      var W = g.W, H = g.H, main = g.keadaan === 'main', dasar = main ? g.dasar : W < 760 ? H * 0.54 : H * 0.92, u = Math.min(W >= 760 ? 1.5 : g.u, W / 390 * 0.94, (dasar - g.atas) / 262), X = !main && W >= 760 ? W * 0.7 : W / 2, y = S.y = g.atas + (dasar - g.atas) * 0.72, i;
      c.fillStyle = '#a9dff0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c9ecf6'; for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(W / 2, y - 60 * u); c.arc(W / 2, y - 60 * u, W + H, i * 0.5236 + g.t * 0.03, i * 0.5236 + 0.2618 + g.t * 0.03); c.fill(); }
      /* penonton */
      var ty = y - 150 * u; c.fillStyle = '#e9d6a8'; c.fillRect(0, ty, W, 105 * u); for (var r = 0; r < 3; r++) for (i = 0; i < W / (30 * u) + 1; i++) { var px = i * 30 * u + (r % 2) * 15 * u, lonjak = Math.abs(Math.sin(g.t * (S.sentak > 0 ? 9 : 2.4) + i * 1.7 + r)) * 6 * u; c.fillStyle = ['#e9573f', '#1d5fa8', '#f2a63b', '#4aa56b', '#9a62b8'][(i * 3 + r) % 5]; g.kotak(c, px - 10 * u, ty + 26 * u + r * 27 * u - lonjak, 20 * u, 26 * u, 8 * u); c.fill(); c.fillStyle = ['#8a5a3a', '#d9a066', '#5c3b28', '#c68a5b'][(i + r * 2) % 4]; c.beginPath(); c.arc(px, ty + 18 * u + r * 27 * u - lonjak, 10 * u, 0, 7); c.fill(); }
      c.strokeStyle = '#17324d'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, ty - 26 * u); c.quadraticCurveTo(W / 2, ty + 6 * u, W, ty - 26 * u); c.stroke(); for (i = 0; i < 11; i++) { var f = (i + 0.5) / 11, bx = W * f, byy = ty - 26 * u + 32 * u * 2 * f * (1 - f); c.fillStyle = i % 2 ? '#e9573f' : '#ffe27a'; c.beginPath(); c.moveTo(bx - 11 * u, byy); c.lineTo(bx + 11 * u, byy); c.lineTo(bx, byy + 21 * u); c.fill(); }
      c.fillStyle = '#7cc86a'; c.fillRect(0, y - 46 * u, W, H); c.fillStyle = '#8fd57c'; for (i = 0; i < 6; i++) c.fillRect(i * W / 5 - W / 20, y - 46 * u, W / 10, H); c.fillStyle = '#fff'; c.fillRect(X - 3 * u, y - 46 * u, 6 * u, 90 * u); c.fillStyle = '#ffffffaa'; c.fillRect(X - 50 * u, y - 46 * u, 4 * u, 90 * u); c.fillRect(X + 46 * u, y - 46 * u, 4 * u, 90 * u);
      /* tali dan dua pasukan */
      var x = X + S.p * 46 * u, get = S.sentak > 0 ? Math.sin(g.t * 55) * 2 * u : Math.sin(g.t * 9) * 0.8 * u, ry = y - 36 * u + get, cL = -0.2 - (S.sentak > 0 ? 0.1 : 0);
      c.save(); c.translate(x - 160 * u, y - 34 * u - get); c.rotate(cL * 0.8); g.harimau(c, 0, 0, 84 * u, S.p > 0.55 ? 'oops' : 'senang'); c.restore();
      c.strokeStyle = '#8a5a2e'; c.lineWidth = 8 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 200 * u, ry + 4 * u); c.lineTo(x + 200 * u, ry + 4 * u); c.stroke(); c.strokeStyle = '#d9a55f'; c.lineWidth = 4 * u; c.setLineDash([9 * u, 6 * u]); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(x - 96 * u, y - 44 * u); c.rotate(cL * 0.7); g.harimau(c, 0, 0, 112 * u, g.kunci && S.sentak > 0 && S.tuju < S.p ? 'gembira' : S.p > 0.55 ? 'oops' : 'senang'); c.restore();
      g.comot(c, x + 92 * u, y - 42 * u + get, 78 * u, S.p < -0.4 ? 'takut' : ''); g.comot(c, x + 158 * u, y - 30 * u - get, 56 * u, S.p < -0.4 ? 'takut' : '');
      c.fillStyle = '#c72e2e'; c.beginPath(); c.moveTo(x - 9 * u, ry + 2 * u); c.lineTo(x + 9 * u, ry + 2 * u); c.lineTo(x + 5 * u, ry + 34 * u); c.lineTo(x, ry + 27 * u); c.lineTo(x - 5 * u, ry + 34 * u); c.fill(); c.fillStyle = '#5f9f52'; for (i = 0; i < 7; i++) { c.beginPath(); c.ellipse(x - 170 * u + i * 57 * u, y + 8 * u, 18 * u, 4 * u, 0, 0, 7); c.fill(); }
    },
    kekunci: function (g, k) { if (k === 'ArrowLeft' || k === '1') pilih(g, false); if (k === 'ArrowRight' || k === '2') pilih(g, true); },
    uji: function (g, ok) { pilih(g, ok ? g.q.alif : !g.q.alif); return true; }
  });
})();
