/* Pentas: rangka kecil untuk game kanvas JawiZ. Setiap game memberi lukisan, gerak dan CSS sendiri.
   PENTAS({ tajuk, sub, cara, jumlah, nyawa, soal(g), mula(g), soalan(g), langkah(g,dt), lukis(g,c), tekan/gerak/lepas(g,x,y), kekunci(g,k), uji(g,betul) }) */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, ik = HARIMAU.ikon;
  /* ---------- bunyi ---------- */
  var ac = null, senyap = false;
  try { senyap = localStorage.pentasSenyap === '1'; } catch (e) { /* storan disekat */ }
  function hidup() { if (!ac && window.AudioContext) ac = new AudioContext(); if (ac) ac.resume(); }
  function nada(f, d, o) {
    if (!ac || senyap) return; o = o || {};
    var t = ac.currentTime + (o.lewat || 0), s = ac.createOscillator(), g = ac.createGain();
    s.type = o.jenis || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.ke) s.frequency.exponentialRampToValueAtTime(o.ke, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.kuat || 0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + 0.03);
  }
  function desir(d, o) {
    if (!ac || senyap) return; o = o || {};
    var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (o.lewat || 0); f.type = o.tapis || 'lowpass'; f.frequency.value = o.f || 900; g.gain.value = o.kuat || 0.12;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t);
  }
  var BUNYI = {
    ketik: function () { nada(520, 0.07, { ke: 700, kuat: 0.07 }); },
    betul: function () { [523, 659, 784].forEach(function (f, i) { nada(f, 0.22, { lewat: i * 0.075 }); }); },
    salah: function () { nada(220, 0.28, { ke: 130, kuat: 0.13 }); },
    tamat: function () { [523, 659, 784, 1047].forEach(function (f, i) { nada(f, 0.34, { lewat: i * 0.12 }); }); }
  };
  /* ---------- watak pada kanvas ---------- */
  var IMG = {};
  ['senang', 'gembira', 'oops', 'fikir'].forEach(function (m) { var i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(HARIMAU.svg(m).replace('<svg ', '<svg width="480" height="408" ')); IMG[m] = i; });
  function harimau(c, x, y, l, m) { var i = IMG[m || 'senang']; if (i.complete && i.naturalWidth) c.drawImage(i, x - l / 2, y - l * 0.425, l, l * 0.85); }
  function comot(c, x, y, l, m) {
    c.save(); c.translate(x, y); var r = l / 2; c.fillStyle = '#29242f'; c.beginPath();
    for (var i = 0; i <= 28; i++) { var a = i / 28 * Math.PI * 2, k = r * (1 + (i % 2 ? 0.075 : -0.03)); c.lineTo(Math.cos(a) * k, Math.sin(a) * k * 0.93); } c.closePath(); c.fill();
    [-0.33, 0.33].forEach(function (s) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * r, -0.12 * r, 0.25 * r, 0.31 * r, 0, 0, 7); c.fill(); c.fillStyle = '#29242f'; c.beginPath(); c.arc(s * r + (m === 'takut' ? 0 : -s * 0.12 * r), (m === 'takut' ? -0.2 : -0.06) * r, 0.115 * r, 0, 7); c.fill(); });
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * 0.075); c.lineCap = 'round'; c.beginPath(); if (m === 'takut') c.arc(0, 0.56 * r, 0.17 * r, Math.PI, 0); else c.arc(0, 0.27 * r, 0.24 * r, 0.25, Math.PI - 0.25); c.stroke(); c.restore();
  }
  function kotak(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
  var had = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  window.PENTAS = function (K) {
    if (K.nyawa) K.nyawa += JAWI.nilai(1, 0, 0); // tahap Senang: satu nyawa tambahan
    document.title = K.tajuk;
    var app = document.createElement('div'); app.id = 'app';
    app.innerHTML = '<canvas id="cv" aria-label="' + K.tajuk + '"></canvas>' +
      '<header id="hud" hidden><div class="hbaris"><button class="hb" id="bMenu" aria-label="Berhenti dan ke menu">' + ik('kembali') + '</button><div id="titik" role="img"></div><div id="nyawa" role="img"></div><button class="hb" id="bBunyi"></button></div><div id="tanya" aria-live="polite"></div></header>' +
      '<div id="info" role="status" hidden></div><div id="bawah"></div>' +
      '<section id="menu"><div class="kad"><small>' + JAWI.namaBab + ' · ' + JAWI.namaAras + '</small><h1>' + K.tajuk + '</h1><p>' + K.sub + '</p><button class="utama" id="bMula">' + ik('main') + 'Main</button><p class="cara">' + K.cara + '</p></div></section>' +
      '<section id="tamat" hidden><div class="kad"><div id="tRimau"></div><h2 id="tTajuk"></h2><div id="tBintang"></div><p id="tKata"></p><div id="tUlang"></div><div class="butang"><button class="utama" id="bLagi">' + ik('ulang') + 'Main lagi</button><button id="bMenu2">Menu</button></div></div></section>';
    document.body.appendChild(app);
    var cv = $('#cv'), c = cv.getContext('2d');
    var g = { W: 0, H: 0, u: 1, t: 0, keadaan: 'menu', ke: 0, jumlah: K.jumlah || 8, nyawa: 0, skor: 0, kombo: 0, q: null, zarah: [], teksTerapung: [], goncang: 0, atas: 90, kunci: false, tekanKunci: {} };
    g.nada = nada; g.desir = desir; g.bunyi = BUNYI; g.harimau = harimau; g.comot = comot; g.kotak = kotak; g.had = had; g.$ = $; g.bawah = $('#bawah');
    g.rawak = function (a, b) { return a + Math.random() * (b - a); };
    g.tulis = function (s, x, y, w, px, f) { JAWI.tulis(c, s, x, y, w, px, f); };
    function ukur() {
      var r = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; g.W = W; g.H = H; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
      g.u = had(Math.min(W / 390, H / 720), 0.72, 1.5); atas(); if (K.saiz) K.saiz(g);
    }
    function atas() { var h = $('#hud'); g.atas = h.hidden ? 20 : h.getBoundingClientRect().bottom; g.dasar = g.H - g.bawah.offsetHeight; }
    g.ukurAtas = atas;
    function papar() {
      $('#titik').innerHTML = Array.from({ length: g.jumlah }, function (_, i) { return '<i class="' + (i < g.hasil.length ? (g.hasil[i] ? 'ya' : 'tidak') : i === g.ke - 1 ? 'kini' : '') + '"></i>'; }).join('');
      $('#titik').setAttribute('aria-label', 'Soalan ' + g.ke + ' daripada ' + g.jumlah);
      $('#nyawa').innerHTML = K.nyawa ? Array.from({ length: K.nyawa }, function (_, i) { return '<svg viewBox="0 0 24 24" class="' + (i < g.nyawa ? 'ada' : '') + '"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6.200-8.500 11.200-8.500 11.200z"/></svg>'; }).join('') : '';
      $('#nyawa').setAttribute('aria-label', K.nyawa ? g.nyawa + ' nyawa' : '');
    }
    g.papar = papar;
    g.tanya = function (h) { $('#tanya').innerHTML = h; atas(); };
    var infoT = 0; g.info = function (h, ms) { var e = $('#info'); e.innerHTML = h; e.hidden = false; infoT = (ms || 2200) / 1000; };
    g.percik = function (x, y, n, w, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = Math.random() * 7, v = (o.laju || 160) * (0.3 + Math.random()); g.zarah.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.naik || 60), h: 0.5 + Math.random() * 0.6, t: 0, w: Array.isArray(w) ? w[i % w.length] : w, s: (o.saiz || 5) * (0.5 + Math.random()), b: o.bentuk }); } };
    g.apung = function (s, x, y, w) { g.teksTerapung.push({ s: s, x: x, y: y, w: w || '#fff', t: 0 }); };
    /* satu soalan dikira sekali sahaja: cubaan pertama yang menentukan */
    g.catat = function (ok) { if (g.dicatat) return; g.dicatat = true; JAWI.jawab(g.q, ok); g.hasil.push(ok); papar(); };
    g.betul = function (x, y, teks) { g.catat(true); g.kombo++; g.skor += 10 + Math.min(10, g.kombo * 2); BUNYI.betul(); if (x != null) { g.percik(x, y, 16, K.warnaPercik || ['#ffd34d', '#ff8f5a', '#fff']); g.apung(teks || 'Betul!', x, y - 30 * g.u); } };
    g.salah = function (x, y, tolak) {
      g.catat(false); g.kombo = 0; BUNYI.salah(); g.goncang = 0.3; if (x != null) g.percik(x, y, 8, '#8f8a96', { laju: 90 });
      if (g.q && K.pesan !== false) g.info('<b>' + g.q.rumi + '</b> = ' + JAWI.html(g.q.jawi) + (g.q.terang ? '<small>' + g.q.terang + '</small>' : ''));
      if (K.nyawa && tolak !== false) { g.nyawa--; papar(); if (g.nyawa <= 0) { g.kunci = true; g.nanti(1.1, function () { tamat(false); }); return true; } }
    };
    var tunda = []; g.nanti = function (s, f) { tunda.push([s, f]); };
    g.lanjut = function () {
      if (g.keadaan !== 'main' || (K.nyawa && g.nyawa <= 0)) return;
      if (g.ke >= g.jumlah) return tamat(true);
      g.ke++; g.dicatat = false; g.kunci = false; g.q = K.soal ? K.soal(g) : JAWI.soal('mudah', K.pilihan || 3, { arah: 'jawi' });
      papar(); if (!K.tanyaSendiri) g.tanya(JAWI.tanya(g.q)); if (K.soalan) K.soalan(g);
    };
    function mula() {
      hidup(); BUNYI.ketik(); $('#menu').hidden = $('#tamat').hidden = true; $('#hud').hidden = false; $('#info').hidden = true; tunda = [];
      Object.assign(g, { keadaan: 'main', ke: 0, skor: 0, kombo: 0, nyawa: K.nyawa || 0, hasil: [], zarah: [], teksTerapung: [], t: 0, kunci: false }); app.className = 'main';
      JAWI.mula(); if (K.mula) K.mula(g); ukur(); g.lanjut();
    }
    function tamat(siap) {
      if (g.keadaan !== 'main') return; g.keadaan = 'tamat'; tunda = []; app.className = 'tamat';
      var r = JAWI.rekod(), p = r.jumlah ? r.betul / r.jumlah : 0, b = !siap ? 1 : p >= 0.88 ? 3 : p >= 0.6 ? 2 : 1; if (K.bintang) b = K.bintang(g, b, siap);
      JAWI.tamat(b); BUNYI.tamat();
      $('#tRimau').innerHTML = HARIMAU.svg(b > 1 ? 'gembira' : 'senang'); $('#tTajuk').textContent = siap ? (b === 3 ? 'Hebat sekali!' : 'Syabas!') : 'Hampir berjaya!';
      $('#tBintang').innerHTML = [1, 2, 3].map(function (i) { return '<svg viewBox="0 0 24 24" class="' + (i <= b ? 'ada' : '') + '"><path d="M12 2.700l2.900 5.900 6.500.9-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.9z"/></svg>'; }).join('');
      $('#tBintang').setAttribute('aria-label', b + ' bintang'); $('#tKata').textContent = r.betul + ' daripada ' + r.jumlah + ' betul';
      $('#tUlang').innerHTML = r.silap.length ? '<small>Baca semula</small>' + r.silap.slice(0, 4).map(function (s) { return '<span>' + s[0] + ' ' + JAWI.html(s[1]) + '</span>'; }).join('') : '';
      $('#tamat').hidden = false; $('#hud').hidden = true; g.bawah.innerHTML = '';
    }
    g.tamat = tamat;
    function menu() { g.keadaan = 'menu'; tunda = []; app.className = ''; $('#menu').hidden = false; $('#tamat').hidden = $('#hud').hidden = $('#info').hidden = true; g.bawah.innerHTML = ''; g.zarah = []; if (K.menu) K.menu(g); }
    $('#bMula').onclick = $('#bLagi').onclick = mula; $('#bMenu').onclick = $('#bMenu2').onclick = menu;
    function bb() { $('#bBunyi').innerHTML = ik(senyap ? 'senyap' : 'bunyi'); $('#bBunyi').setAttribute('aria-label', senyap ? 'Hidupkan bunyi' : 'Matikan bunyi'); }
    $('#bBunyi').onclick = function () { senyap = !senyap; try { localStorage.pentasSenyap = senyap ? '1' : '0'; } catch (e) { /* abaikan */ } bb(); }; bb();
    /* ---------- sentuhan dan papan kekunci ---------- */
    var jari = null, aktif = function () { return g.keadaan === 'main' && !g.kunci; };
    cv.addEventListener('pointerdown', function (e) { if (jari !== null) return; jari = e.pointerId; try { cv.setPointerCapture(jari); } catch (x) { /* pelayar lama */ } hidup(); if (aktif() && K.tekan) K.tekan(g, e.clientX, e.clientY); });
    cv.addEventListener('pointermove', function (e) { if (aktif() && K.gerak && (jari === e.pointerId || e.pointerType === 'mouse')) K.gerak(g, e.clientX, e.clientY, jari === e.pointerId); });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (e) { if (jari !== e.pointerId) return; jari = null; if (K.lepas && g.keadaan === 'main') K.lepas(g, e.clientX, e.clientY); }); });
    addEventListener('keydown', function (e) {
      if (g.keadaan !== 'main') { if ((e.key === 'Enter' || e.key === ' ') && (!document.activeElement || document.activeElement === document.body)) { e.preventDefault(); mula(); } return; }
      if (/^(Arrow|\s$| $)/.test(e.key)) e.preventDefault(); if (!e.repeat && aktif() && K.kekunci) K.kekunci(g, e.key); g.tekanKunci[e.key] = true;
    });
    addEventListener('keyup', function (e) { g.tekanKunci[e.key] = false; if (K.lepasKunci) K.lepasKunci(g, e.key); });
    /* ---------- gelung ---------- */
    function langkah(dt) {
      g.t += dt; if (g.goncang > 0) g.goncang -= dt; if (infoT > 0 && (infoT -= dt) <= 0) $('#info').hidden = true;
      for (var i = tunda.length - 1; i >= 0; i--) if ((tunda[i][0] -= dt) <= 0) { var f = tunda.splice(i, 1)[0][1]; f(); }
      g.zarah.forEach(function (z) { z.t += dt; z.vy += 420 * dt; z.x += z.vx * dt; z.y += z.vy * dt; }); g.zarah = g.zarah.filter(function (z) { return z.t < z.h; });
      g.teksTerapung.forEach(function (z) { z.t += dt; }); g.teksTerapung = g.teksTerapung.filter(function (z) { return z.t < 1; });
      if (K.langkah) K.langkah(g, dt);
    }
    function lukis() {
      c.save(); c.clearRect(0, 0, g.W, g.H); if (g.goncang > 0) c.translate(Math.sin(g.t * 70) * g.goncang * 16, 0); K.lukis(g, c);
      g.zarah.forEach(function (z) { c.globalAlpha = 1 - z.t / z.h; c.fillStyle = z.w; if (z.b === 'petak') { c.save(); c.translate(z.x, z.y); c.rotate(z.t * 9 + z.s); c.fillRect(-z.s, -z.s * 0.6, z.s * 2, z.s * 1.2); c.restore(); } else { c.beginPath(); c.arc(z.x, z.y, z.s, 0, 7); c.fill(); } });
      g.teksTerapung.forEach(function (z) { c.globalAlpha = Math.min(1, 2.4 - z.t * 2.4); c.fillStyle = z.w; c.strokeStyle = '#1f1830cc'; c.lineWidth = 5; c.lineJoin = 'round'; c.font = '700 ' + 24 * g.u + 'px Fredoka'; c.textAlign = 'center'; var y = z.y - z.t * 46; c.strokeText(z.s, z.x, y); c.fillText(z.s, z.x, y); }); c.restore(); c.globalAlpha = 1;
    }
    var dahulu = 0; function gelung(n) { var dt = Math.min(0.05, (n - dahulu) / 1000 || 0); dahulu = n; langkah(dt); lukis(); requestAnimationFrame(gelung); }
    addEventListener('resize', ukur); ukur(); if (K.menu) K.menu(g); JAWI.fon.then(function () { ukur(); requestAnimationFrame(gelung); });
    window.__game = { mula: mula, g: g, jawabUji: function (ok) { return g.keadaan === 'main' && !g.kunci && K.uji ? K.uji(g, ok) : false; }, langkah: function (s) { for (var i = 0; i < s * 60; i++) langkah(1 / 60); }, info: function () { return { keadaan: g.keadaan, ke: g.ke, nyawa: g.nyawa, skor: g.skor, hasil: g.hasil, q: g.q && g.q.how }; } };
  };
})();
