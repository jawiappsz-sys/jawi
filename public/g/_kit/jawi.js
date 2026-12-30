/* Kit game JawiZ: soalan, ejaan, bunyi dan markah. Dipakai oleh semua game dalam folder /g/.
   JAWI.soal(tahap, n)  -> { text, ans, opts, arah, rumi, jawi, gambar }
   JAWI.jawab(q, betul) -> catat satu jawapan
   JAWI.tamat(bintang)  -> hantar keputusan kepada JawiZ
   JAWI.aras            -> 'senang' | 'pertengahan' | 'susah' (dipilih sebelum game dibuka, ?aras=)
   JAWI.nilai(a, b, c)  -> a untuk senang, b pertengahan, c susah */
(function () {
  'use strict';
  var B = window.JAWI_BANK, P = new URLSearchParams(location.search);
  var bab = +P.get('bab') || 0; if (!B.bab[bab - 1]) bab = 0;
  var ARAS = ['senang', 'pertengahan', 'susah'], aras = ARAS.indexOf(P.get('aras')); if (aras < 0) aras = 1;
  function nilai(a, b, c) { return [a, b, c][aras]; }
  /* Laju gerakan game berbanding tahap Susah */
  var LAJU = nilai(0.55, 0.78, 1);
  /* senang: separuh perkataan yang lebih pendek; susah: separuh yang lebih panjang; pertengahan: semua */
  function ikutAras(a, min) {
    if (aras === 1) return a; min = min || 6; if (a.length <= min) return a;
    var s = a.map(function (k) { return k.jawi.length; }).sort(function (x, y) { return x - y; }), had = s[Math.floor(s.length / 2)];
    if (aras === 0) had = Math.max(had, s[min - 1]); else had = Math.min(had, s[s.length - min]);
    return a.filter(function (k) { return aras === 0 ? k.jawi.length <= had : k.jawi.length >= had; });
  }
  /* menu asal game ada beberapa butang tahap: tinggalkan satu sahaja, ikut tahap yang sudah dipilih */
  function satuButang(pemilih, atribut, nilaiAtribut) {
    document.querySelectorAll(pemilih).forEach(function (b) {
      if (b.getAttribute(atribut) !== nilaiAtribut) { b.style.display = 'none'; return; }
      b.querySelector('b').textContent = 'Main'; var s = b.querySelector('small'); if (s) s.textContent = 'Tahap ' + JAWI.namaAras; b.parentNode.style.gridTemplateColumns = '1fr';
    });
  }
  var DARI = { mudah: [1, 2, 3, 5], sederhana: [3, 4, 5, 6, 7, 8, 9, 10], sukar: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21] };
  DARI.sedang = DARI.sederhana; DARI.sulit = DARI.sukar;
  var kunci = function (s) { return s.toLowerCase(); };
  var semua = B.kata.map(function (k) { return { bab: k[0], rumi: k[1], jawi: k[2], gambar: k[3] ? '/montaj/obj' + k[3] + '.webp' : '' }; });
  /* padanan sah: satu Rumi boleh ada beberapa Jawi dan sebaliknya, jadi pengalih tidak boleh turut betul */
  var sah = {}; semua.forEach(function (k) { sah[kunci(k.rumi) + '|' + k.jawi] = 1; });
  function acak(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function kolam(tahap) {
    var b = bab ? [bab] : DARI[P.get('aras') ? nilai('mudah', 'sederhana', 'sukar') : tahap] || DARI.mudah;
    return semua.filter(function (k) { return b.indexOf(k.bab) >= 0; });
  }
  /* huruf yang rupanya hampir sama dijadikan pengalih dahulu */
  var RUPA = ['بتثنڽڤي', 'جچحخ', 'دذ', 'رز', 'سش', 'صض', 'طظ', 'عغڠ', 'فقڤ', 'کݢ', 'وۏ'];
  function dekat(a, b) {
    var s = 0;
    if (a.length === 1 && b.length === 1) RUPA.forEach(function (r) { if (r.indexOf(a) >= 0 && r.indexOf(b) >= 0) s += 4; });
    s += 2 - Math.min(2, Math.abs(a.length - b.length));
    if (a[0] === b[0]) s += 1; if (a[a.length - 1] === b[b.length - 1]) s += 1;
    return s + Math.random() * nilai(1.2, 2.2, 0.8);
  }
  function bercanggah(a, b) { return a.jawi === b.jawi || kunci(a.rumi) === kunci(b.rumi) || sah[kunci(a.rumi) + '|' + b.jawi] || sah[kunci(b.rumi) + '|' + a.jawi]; }
  function pengalih(k, n, dari) {
    var guna = [k], calon = dari.filter(function (x) { return !bercanggah(x, k); }).map(function (x) { return [dekat(k.jawi, x.jawi), x]; }).sort(function (a, b) { return nilai(a[0] - b[0], b[0] - a[0], b[0] - a[0]); }); /* senang: pilihan yang jelas berbeza */
    if (calon.length < n) calon = calon.concat(semua.filter(function (x) { return dari.indexOf(x) < 0 && !bercanggah(x, k); }).map(function (x) { return [0, x]; }));
    for (var i = 0; i < calon.length && guna.length < n + 1; i++) if (!guna.some(function (g) { return bercanggah(g, calon[i][1]); })) guna.push(calon[i][1]);
    return guna.slice(1);
  }
  var baru = [];
  function pilih(dari) {
    var had = Math.min(10, Math.floor(dari.length / 2)); while (baru.length > had) baru.shift();
    var c = dari.filter(function (k) { return baru.indexOf(k.jawi) < 0; }), k = (c.length ? c : dari)[Math.floor(Math.random() * (c.length || dari.length))];
    baru.push(k.jawi); return k;
  }
  /* arah 'jawi': baca Rumi, cari Jawi. arah 'rumi': baca Jawi, cari Rumi. */
  function soal(tahap, n, o) {
    o = o || {};
    var dari = kolam(tahap); if (o.saring) { var d = dari.filter(o.saring); if (d.length < 4) d = semua.filter(o.saring); dari = d; }
    var k = pilih(ikutAras(dari)), arah = o.arah || (Math.random() < 0.7 ? 'jawi' : 'rumi'), f = arah === 'jawi' ? 'jawi' : 'rumi';
    var senarai = [k].concat(pengalih(k, (n || 3) - 1, dari));
    return { text: arah === 'jawi' ? k.rumi : k.jawi, ans: k[f], opts: acak(senarai).map(function (x) { return x[f]; }), arah: arah, rumi: k.rumi, jawi: k.jawi, gambar: k.gambar, how: k.rumi + ' = ' + k.jawi };
  }
  var ARAB = /[\u0600-\u06FF\u0750-\u077F]/;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function html(s) { s = String(s); return ARAB.test(s) ? '<bdi class="jw" lang="ms-Arab" dir="rtl">' + esc(s) + '</bdi>' : esc(s); }
  function tanya(q) { return q.arah === 'jawi' ? 'Cari <b>' + esc(q.rumi) + '</b>' : 'Baca ' + html(q.jawi); }
  function tanyaTeks(q) { return q.arah === 'jawi' ? 'Cari: ' + q.rumi : 'Baca: ' + q.jawi; }
  /* saiz teks kanvas: Jawi perlu lebih besar daripada Rumi untuk jelas dibaca, dan mesti muat dalam lebar w */
  function tulis(c, s, x, y, w, px, asas) {
    s = String(s); var j = ARAB.test(s), f = asas || 'Geist, sans-serif', saiz = px * (j ? 1.3 : 1);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = j ? 'rtl' : 'ltr';
    var set = function () { c.font = '700 ' + saiz + 'px ' + (j ? 'Jawi, serif' : f); };
    set(); var l = c.measureText(s).width; if (l > w) { saiz *= w / l; set(); }
    c.fillText(s, x, y - (j ? saiz * 0.08 : 0)); c.restore();
  }
  /* rakaman sebutan (public/suku), sama dengan src/bunyi.js. gagal() dipanggil jika tiada rakaman */
  var suara = null;
  function sebut(rumi, gagal) {
    var n = rumi.normalize('NFC').toLowerCase().replace(/é/g, 'e1').replace(/\(.*?\)/g, '').replace(/([a-z])-(?=[a-z])/g, '$1').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (suara) suara.pause(); if (senyap() || !n) return; var a = suara = new Audio('/suku/' + n + '.m4a'), p = a.play(); if (p) p.catch(function (e) { if (e && e.name !== 'AbortError' && a === suara && gagal) gagal(); });
  }
  /* bunyi ikut butang bunyi JawiZ */
  var AC = window.AudioContext || window.webkitAudioContext, semuaAC = [];
  function senyap() { try { return localStorage.mute === '1'; } catch (e) { return false; } }
  if (AC) {
    var Kit = function () { var a = new AC(), r = a.resume.bind(a); a.resume = function () { return senyap() || document.hidden ? Promise.resolve() : r(); }; semuaAC.push(a); if (senyap()) a.suspend(); return a; };
    Kit.prototype = AC.prototype; window.AudioContext = window.webkitAudioContext = Kit;
    var segar = function () { semuaAC.forEach(function (a) { if (senyap() || document.hidden) a.suspend(); else a.resume(); }); };
    window.addEventListener('storage', function (e) { if (e.key === 'mute') segar(); });
    document.addEventListener('visibilitychange', segar);
  }
  /* markah */
  var R = { betul: 0, jumlah: 0, silap: [] };
  function hantar(m) { m.sumber = 'arked-jawi'; if (parent !== window) parent.postMessage(m, location.origin); (window.__arked = window.__arked || []).push(m); }
  function mula() { R = { betul: 0, jumlah: 0, silap: [] }; hantar({ jenis: 'mula' }); }
  function jawab(q, ok) { R.jumlah++; if (ok) R.betul++; else if (q && q.rumi && !R.silap.some(function (s) { return s[1] === q.jawi; })) R.silap.push([q.rumi, q.jawi]); }
  function tamat(bintang) {
    var p = R.jumlah ? R.betul / R.jumlah : 0;
    if (bintang == null) bintang = R.jumlah < 3 ? 1 : p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1;
    if (!R.jumlah) return;
    hantar({ jenis: 'tamat', bintang: Math.max(1, Math.min(3, Math.round(bintang))), betul: R.betul, jumlah: R.jumlah, silap: R.silap.slice(0, 8) });
  }
  /* belang, telinga dan ekor harimau di atas badan kotak (kanvas 2D) */
  function rimau(c, x, y, w, h, tinta) {
    c.save(); c.strokeStyle = tinta || '#2e2620'; c.lineJoin = 'round'; c.lineCap = 'round';
    var r = h * 0.24;
    [x + w * 0.17, x + w * 0.83].forEach(function (ex) {
      c.beginPath(); c.arc(ex, y + 0.5, r, Math.PI, 0); c.closePath(); c.fillStyle = '#ef8f2e'; c.fill(); c.lineWidth = h * 0.065; c.stroke();
      c.beginPath(); c.arc(ex, y, r * 0.45, Math.PI, 0); c.fillStyle = '#ffd9b8'; c.fill();
    });
    c.fillStyle = tinta || '#2e2620';
    [[0.5, 0.3], [0.38, 0.2], [0.62, 0.2]].forEach(function (s) { var sx = x + w * s[0], b = w * 0.032; c.beginPath(); c.moveTo(sx - b, y + 0.6); c.lineTo(sx + b, y + 0.6); c.lineTo(sx, y + h * s[1]); c.closePath(); c.fill(); });
    [0.48, 0.7].forEach(function (t) { var sy = y + h * t, b = h * 0.055; [[x + 0.6, 1], [x + w - 0.6, -1]].forEach(function (s) { c.beginPath(); c.moveTo(s[0], sy - b); c.lineTo(s[0], sy + b); c.lineTo(s[0] + s[1] * w * 0.13, sy); c.closePath(); c.fill(); }); });
    c.restore();
  }
  var fon = document.fonts ? Promise.all(['700 30px Jawi'].map(function (f) { return document.fonts.load(f, 'اچڠڤݢڽۏ'); }).concat(['700 20px Geist', '700 20px "Source Serif 4"', '700 20px Caveat', '700 20px "IBM Plex Mono"'].map(function (f) { return document.fonts.load(f, 'Aa'); }))).catch(function () {}) : Promise.resolve();
  document.documentElement.classList.add('aras-' + ARAS[aras]);
  window.JAWI = { aras: ARAS[aras], namaAras: ['Senang', 'Pertengahan', 'Susah'][aras], nilai: nilai, laju: LAJU, satuButang: satuButang, ikutAras: ikutAras, sebut: sebut, diam: function () { if (suara) suara.pause(); },
    bab: bab, namaBab: bab ? 'Bab ' + bab + ' · ' + B.bab[bab - 1] : 'Campuran', semua: semua, kolam: kolam, soal: soal, acak: acak, html: html, tanya: tanya, tanyaTeks: tanyaTeks, tulis: tulis, arab: function (s) { return ARAB.test(s); }, mula: mula, jawab: jawab, tamat: tamat, rekod: function () { return R; },
    /* muzik latar dimainkan oleh JawiZ (src/muzik.js); muzik sintesis dalam game hanya jika game dibuka sendirian */
    muzikLuar: parent !== window, rimau: rimau, fon: fon };
})();
