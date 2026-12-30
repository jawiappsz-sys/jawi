/* Bab 21: kata ganda. Cari pasangan Rumi dan Jawi, tiga pusingan: 3, 4 dan 6 pasang. */
(function () {
  'use strict';
  var PUSING = JAWI.nilai([2, 3, 4], [3, 4, 6], [4, 6, 8]), JUMLAH = PUSING[0] + PUSING[1] + PUSING[2], S = {}, meja = null, kata = JAWI.semua.filter(function (k) { return k.bab === 21; });
  function susun(g) {
    if (!meja || !S.kad) return; var n = S.kad.length, W = Math.min(g.W, 940) - 28, H = g.H - meja.offsetTop - 26, baik = null;
    [2, 3, 4, 6].forEach(function (k) { if (n % k) return; var r = n / k, l = (W - (k - 1) * 10) / k, t = (H - (r - 1) * 10) / r; l = Math.min(l, 190); t = Math.min(t, l * 1.12); l = Math.min(l, t * 1.65); if (!baik || l * t > baik.s) baik = { k: k, l: l, t: t, s: l * t }; });
    meja.style.gridTemplateColumns = 'repeat(' + baik.k + ',' + baik.l + 'px)'; meja.style.setProperty('--l', baik.l + 'px'); meja.style.setProperty('--t', baik.t + 'px');
    S.kad.forEach(function (k) { var d = k.el.querySelector('.dp'), s = d.firstElementChild, z = k.jenis === 'jawi' ? 32 : 24; do { s.style.fontSize = z + 'px'; z--; } while (z > 11 && (s.offsetWidth > baik.l - 18 || s.offsetHeight > baik.t - 14)); });
  }
  function pusingan(g, n) {
    S.pusing = n; S.pilih = []; g.kunci = true; var p = S.kata.splice(0, PUSING[n]); S.kad = [];
    p.forEach(function (k) { S.kad.push({ k: k, jenis: 'rumi' }, { k: k, jenis: 'jawi' }); }); S.kad = JAWI.acak(S.kad); meja.innerHTML = '';
    S.kad.forEach(function (k, i) { var b = document.createElement('button'); b.className = 'kk buka'; b.innerHTML = '<i class="bk"></i><i class="dp">' + (k.jenis === 'jawi' ? JAWI.html(k.k.jawi) : '<span>' + k.k.rumi.replace('-', '-<wbr>') + '</span>') + '</i>'; b.onclick = function () { buka(g, k); }; k.el = b; k.no = i + 1; meja.appendChild(b); });
    g.tanya('Pusingan ' + (n + 1) + ': ingat kad ini!'); susun(g); label(); g.nanti((1.8 + PUSING[n] * 0.45) * JAWI.nilai(1.6, 1.15, 1), function () { S.kad.forEach(function (k) { k.el.classList.remove('buka'); }); g.kunci = false; g.tanya('Cari pasangan Rumi dan Jawi'); label(); g.desir(0.15, { f: 1500, kuat: 0.08 }); });
  }
  function label() { S.kad.forEach(function (k) { k.el.setAttribute('aria-label', 'Kad ' + k.no + (k.el.classList.contains('buka') ? ': ' + k.k[k.jenis] : ', tertutup')); }); }
  function buka(g, k) {
    if (g.kunci || g.keadaan !== 'main' || k.siap || S.pilih.indexOf(k) >= 0) return; k.el.classList.add('buka'); g.nada(k.jenis === 'jawi' ? 520 : 440, 0.09, { kuat: 0.07 }); S.pilih.push(k); label(); if (S.pilih.length < 2) return;
    var a = S.pilih[0], b = S.pilih[1]; S.pilih = []; g.kunci = true;
    if (a.k === b.k) { a.siap = b.siap = true; g.nanti(0.38, function () { [a, b].forEach(function (z) { z.el.classList.add('siap'); var r = z.el.getBoundingClientRect(); g.percik(r.left + r.width / 2, r.top + r.height / 2, 9, ['#f3d78c', '#fff', '#2f9e6b'], { bentuk: 'petak' }); });
        g.q = { rumi: a.k.rumi, jawi: a.k.jawi, how: a.k.rumi + ' = ' + a.k.jawi }; g.ke = g.hasil.length + 1; g.dicatat = false; g.betul(null); if (a.k.lupa) { g.hasil[g.hasil.length - 1] = false; } g.ke = Math.min(g.jumlah, g.ke + 1); g.papar(); g.kunci = false;
        if (S.kad.every(function (z) { return z.siap; })) { g.kunci = true; g.info(S.pusing < 2 ? 'Pusingan ' + (S.pusing + 1) + ' selesai!' : 'Semua kad ditemui!', 1200); g.nanti(1.3, function () { if (S.pusing < 2) pusingan(g, S.pusing + 1); else g.tamat(true); }); } });
    } else { S.cuba++; [a, b].forEach(function (z) { z.lihat = (z.lihat || 0) + 1; if (z.lihat > 2) z.k.lupa = true; z.el.classList.add('silap'); }); g.kombo = 0; g.nada(220, 0.2, { ke: 150, kuat: 0.09 }); g.nanti(1.15, function () { [a, b].forEach(function (z) { z.el.classList.remove('buka', 'silap'); }); g.kunci = false; label(); }); }
  }
  PENTAS({
    tajuk: 'Kad Kembar', sub: 'Buka dua kad. Padankan kata ganda Rumi dengan Jawi.', cara: 'Kad ditunjukkan sekejap pada permulaan. Ingat baik-baik!', jumlah: JUMLAH, tanyaSendiri: true,
    soal: function () { return { rumi: '', jawi: '', how: '' }; }, menu: function () { if (!meja) { meja = document.createElement('div'); meja.id = 'meja'; document.getElementById('app').appendChild(meja); } meja.innerHTML = ''; S = {}; },
    mula: function () { S = { kata: JAWI.acak(kata).slice(0, JUMLAH), cuba: 0 }; meja.innerHTML = ''; }, soalan: function (g) { pusingan(g, 0); }, saiz: susun,
    /* bintang ikut bilangan padanan silap, bukan markah penuh yang memang akan dicapai */
    bintang: function () { return S.cuba <= JUMLAH * 1.1 ? 3 : S.cuba <= JUMLAH * 2 ? 2 : 1; },
    lukis: function (g, c) {
      var W = g.W, H = g.H, z = 46; c.fillStyle = '#113d2b'; c.fillRect(0, 0, W, H); for (var y = 0; y < H / z + 1; y++) for (var x = 0; x < W / z + 1; x++) { var a = 0.13 + 0.12 * Math.max(0, Math.sin(g.t * 0.8 - (x + y) * 0.35)); c.strokeStyle = 'rgba(214,170,74,' + a + ')'; c.lineWidth = 1.500; var px = x * z + (y % 2) * z / 2, py = y * z; c.beginPath(); c.moveTo(px, py - 15); c.lineTo(px + 15, py); c.lineTo(px, py + 15); c.lineTo(px - 15, py); c.closePath(); c.moveTo(px, py - 6); c.lineTo(px + 6, py); c.lineTo(px, py + 6); c.lineTo(px - 6, py); c.closePath(); c.stroke(); }
      if (g.keadaan !== 'menu') return; var u = g.u, cx = W < 760 ? W / 2 : W * 0.7, cy = W < 760 ? H * 0.27 : H * 0.5, s = 1.15 * u; [[-62, -0.16, 'buku-buku'], [62, 0.16, 'بوکو٢']].forEach(function (k, i) { c.save(); c.translate(cx + k[0] * s, cy + Math.sin(g.t * 1.5 + i) * 6); c.rotate(k[1]); c.fillStyle = '#c8932b'; g.kotak(c, -52 * s, -66 * s, 104 * s, 132 * s, 11 * s); c.fill(); c.fillStyle = '#fffaf0'; g.kotak(c, -46 * s, -60 * s, 92 * s, 120 * s, 7 * s); c.fill(); c.fillStyle = '#123526'; g.tulis(k[2], 0, 0, 80 * s, i ? 27 * s : 19 * s, '"Source Serif 4"'); c.restore(); }); g.harimau(c, cx, cy + 74 * s, 92 * u, 'gembira');
    },
    kekunci: function () {}, uji: function (g, ok) { var t = S.kad.filter(function (k) { return !k.siap; }); if (!t.length) return false; var a = t[0], b = t.filter(function (k) { return k !== a && (k.k === a.k) === ok; })[0]; if (!b) return false; buka(g, a); buka(g, b); return true; }
  });
})();
