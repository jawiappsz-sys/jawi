/* Bab 5: Teknik Hari Hujan. Pecahkan perkataan kepada suku kata terbuka, tadah titisan ikut urutan. */
(function () {
  'use strict';
  var VOK = { a: 'ا', i: 'ي', e: 'ي', u: 'و', o: 'و' }, S = {}, giliran = [];
  /* lada + لادا -> [[la, لا], [da, دا]]. Mengembalikan null jika ejaan tidak dapat dipecahkan dengan tepat. */
  function pecah(r, j) {
    var s = r.match(/(ng|ny|sy|kh|gh|[^aeiou])?[aeiou]/g); if (!s || s.join('') !== r || s.length < 2) return null; var i = 0, h = [];
    for (var k = 0; k < s.length; k++) { var v = s[k].slice(-1), a = ''; if (s[k].length > 1) a = j[i++] || ''; if (j[i] === VOK[v]) a += j[i++]; if (!a) return null; h.push([s[k], a]); } return i === j.length ? h : null;
  }
  var kata = JAWI.semua.filter(function (k) { return k.bab === 5; }).map(function (k) { return { rumi: k.rumi, jawi: k.jawi, suku: pecah(k.rumi, k.jawi) }; }).filter(function (k) { return k.suku; }), SEMUA = {}, L = JAWI.laju;
  kata.forEach(function (k) { k.suku.forEach(function (s) { SEMUA[s[1]] = s; }); }); SEMUA = Object.keys(SEMUA); if (JAWI.aras === 'senang') kata = kata.filter(function (k) { return k.suku.length === 2; });
  function tanya(g) { g.tanya(g.q.suku.map(function (s, i) { return '<i class="' + (i < S.ke ? 'siap' : i === S.ke ? 'kini' : '') + '">' + s[0] + '</i>'; }).join('') + '<small>Tadah suku kata ' + (S.ke ? JAWI.html(g.q.suku.slice(0, S.ke).map(function (s) { return s[1]; }).join('')) : '') + '</small>'); }
  function titis(g) {
    var perlu = g.q.suku[S.ke][1], ada = S.titis.some(function (t) { return t.j === perlu && t.y < g.H * 0.55; }), lain = SEMUA.filter(function (x) { return x !== perlu && !S.titis.some(function (t) { return t.j === x; }); });
    var j = !ada && Math.random() < JAWI.nilai(0.92, 0.8, 0.72) ? perlu : lain[Math.floor(Math.random() * lain.length)], lorong = JAWI.acak([0, 1, 2, 3]).filter(function (l) { return l !== S.akhir; })[0]; S.akhir = lorong;
    S.titis.push({ j: j, l: lorong, y: g.atas - 10, g: Math.random() * 6, v: g.rawak(88, 112) * L * g.u * (1 + g.ke * 0.035) });
  }
  function lx(g, l) { var a = Math.min(g.W, 620); return g.W / 2 - a / 2 + a * (l + 0.5) / 4; }
  function kena(g, t) {
    var x = lx(g, t.l), y = S.by - 20 * g.u;
    if (t.j === g.q.suku[S.ke][1]) { S.ke++; S.gembira = 0.8; g.nada(440 + S.ke * 130, 0.16); g.percik(x, y, 12, ['#9fd8ff', '#fff'], { laju: 120 });
      if (S.ke === g.q.suku.length) { g.kunci = true; S.titis = []; tanya(g); if (g.hasil.length < g.ke) g.betul(x, y, g.q.rumi + '!'); else { g.bunyi.betul(); g.apung(g.q.rumi, x, y); } g.info('<b>' + g.q.rumi + '</b> = ' + JAWI.html(g.q.jawi), 1700); g.nanti(1.7, g.lanjut); } else tanya(g);
    } else { S.oops = 0.8; S.titis = S.titis.filter(function (z) { return z.y < g.H * 0.4; }); g.salah(x, y); }
  }
  PENTAS({
    tajuk: 'Hujan Suku Kata', sub: 'Tadah suku kata yang betul dalam baldi.', cara: 'Gerakkan jari ke kiri atau ke kanan. Ikut urutan suku kata.', jumlah: 8, nyawa: 5, tanyaSendiri: true, warnaPercik: ['#ffd45e', '#9fd8ff', '#fff'],
    soal: function () { if (!giliran.length) giliran = JAWI.acak(kata); var k = giliran.shift(); return { rumi: k.rumi, jawi: k.jawi, suku: k.suku, how: k.rumi + ' = ' + k.jawi }; },
    menu: function () { S = { titis: [], x: null, ke: 0 }; }, mula: function (g) { giliran = []; S = { x: g.W / 2, tuju: g.W / 2 }; },
    soalan: function (g) { S.titis = []; S.ke = 0; S.beri = 0.25; tanya(g); },
    tekan: function (g, x) { S.tuju = x; }, gerak: function (g, x) { S.tuju = x; },
    langkah: function (g, dt) {
      if (S.gembira > 0) S.gembira -= dt; if (S.oops > 0) S.oops -= dt; if (g.keadaan !== 'main') return;
      var a = Math.min(g.W, 620), d = (g.tekanKunci.ArrowRight ? 1 : 0) - (g.tekanKunci.ArrowLeft ? 1 : 0); if (d) S.tuju = S.x + d * 420 * dt * 2.6; S.tuju = g.had(S.tuju, g.W / 2 - a / 2 + 30, g.W / 2 + a / 2 - 30); S.x += (S.tuju - S.x) * Math.min(1, dt * 14); S.by = g.H - 118 * g.u;
      if (g.kunci) return; S.beri -= dt; if (S.beri <= 0) { titis(g); S.beri = Math.max(0.85, 1.25 - g.ke * 0.04) / L; }
      S.titis.slice().forEach(function (t) { t.y += t.v * dt; t.g += dt * 3; if (g.kunci || S.titis.indexOf(t) < 0) return; if (t.y > S.by - 34 * g.u && t.y < S.by + 14 * g.u && Math.abs(lx(g, t.l) - S.x) < 58 * g.u) { S.titis.splice(S.titis.indexOf(t), 1); kena(g, t); } }); S.titis = S.titis.filter(function (t) { return t.y < g.H - 20; });
    },
    lukis: function (g, c) {
      var W = g.W, H = g.H, u = g.u, i, l = c.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#16224a'); l.addColorStop(0.6, '#35508c'); l.addColorStop(1, '#5c7bb0'); c.fillStyle = l; c.fillRect(0, 0, W, H);
      for (i = 0; i < 9; i++) { var bx = i * W / 8, bh = (90 + i * 53 % 90) * u; c.fillStyle = i % 2 ? '#22355f' : '#1d2d55'; c.fillRect(bx - W / 15, H - 62 * u - bh, W / 7.4, bh); c.fillStyle = '#ffd97a'; for (var k = 0; k < 6; k++) if ((i * 7 + k * 5) % 3) c.fillRect(bx - W / 26 + (k % 2) * W / 18, H - 62 * u - bh + 14 + Math.floor(k / 2) * 24 * u, 8 * u, 11 * u); }
      for (i = 0; i < 5; i++) { var ax = i * W / 4 + Math.sin(g.t * 0.3 + i) * 14, ay = g.atas - 4 * u; c.fillStyle = i % 2 ? '#6f86b8' : '#8297c4'; c.beginPath(); c.arc(ax, ay - 14 * u, 40 * u, 0, 7); c.arc(ax + 36 * u, ay - 8 * u, 29 * u, 0, 7); c.arc(ax - 36 * u, ay - 8 * u, 27 * u, 0, 7); c.fill(); }
      c.strokeStyle = '#cfe4ff55'; c.lineWidth = 1.6; c.beginPath(); for (i = 0; i < 70; i++) { var rx = (i * 0.61803) % 1 * W, ry = ((i * 0.7548) % 1 * (H + 30) + g.t * (470 + i % 5 * 28)) % (H + 30) - 20; if (ry > g.atas) { c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 15); } } c.stroke();
      c.fillStyle = '#2f6d57'; c.fillRect(0, H - 62 * u, W, 70 * u); c.fillStyle = '#3f8567'; c.fillRect(0, H - 62 * u, W, 9 * u); c.fillStyle = '#7fa8d055'; for (i = 0; i < 4; i++) { c.beginPath(); c.ellipse(W * (i + 0.5) / 4, H - 24 * u, 40 * u, 7 * u, 0, 0, 7); c.fill(); }
      (S.titis || []).forEach(function (t) { var x = lx(g, t.l) + Math.sin(t.g) * 3, r = 32 * u; c.fillStyle = '#bfe6ff'; c.beginPath(); c.moveTo(x, t.y - r * 1.75); c.bezierCurveTo(x + r * 0.5, t.y - r * 0.9, x + r * 1.06, t.y - r * 0.5, x + r * 1.06, t.y + r * 0.08); c.arc(x, t.y + r * 0.08, r * 1.06, 0, Math.PI); c.bezierCurveTo(x - r * 1.06, t.y - r * 0.5, x - r * 0.5, t.y - r * 0.9, x, t.y - r * 1.75); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, t.y + r * 0.06, r * 0.86, 2.5, 3.5); c.stroke(); c.fillStyle = '#15244c'; g.tulis(t.j, x, t.y + 1, r * 1.7, 26 * u); });
      var hx = S.x == null ? W / 2 : S.x, by = g.keadaan === 'main' ? S.by || H - 118 * u : (W < 760 ? H * 0.36 : H * 0.7), m = S.oops > 0 ? 'oops' : S.gembira > 0 || g.kunci ? 'gembira' : 'senang'; if (g.keadaan === 'menu' && W >= 760) hx = W * 0.7;
      g.harimau(c, hx, by + 46 * u, 104 * u, m);
      c.strokeStyle = '#8d3f2a'; c.lineWidth = 4 * u; c.beginPath(); c.arc(hx, by - 24 * u, 44 * u, Math.PI, 0); c.stroke(); c.fillStyle = '#e8643f'; c.beginPath(); c.moveTo(hx - 48 * u, by - 26 * u); c.lineTo(hx + 48 * u, by - 26 * u); c.lineTo(hx + 37 * u, by + 14 * u); c.lineTo(hx - 37 * u, by + 14 * u); c.fill(); c.fillStyle = '#ffb199'; c.fillRect(hx - 50 * u, by - 30 * u, 100 * u, 9 * u);
      if (g.keadaan === 'main' && S.ke) { c.fillStyle = '#fff'; g.tulis(g.q.suku.slice(0, S.ke).map(function (s) { return s[1]; }).join(''), hx, by - 2 * u, 72 * u, 19 * u); }
    },
    uji: function (g, ok) { var p = g.q.suku[S.ke][1]; kena(g, { j: ok ? p : SEMUA.filter(function (x) { return x !== p; })[0], l: 1, y: 0 }); if (ok) while (!g.kunci && g.keadaan === 'main') kena(g, { j: g.q.suku[S.ke][1], l: 1, y: 0 }); return true; }
  });
})();
