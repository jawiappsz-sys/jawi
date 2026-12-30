/* Teka Ejaan Jawi: eja perkataan Rumi dengan huruf Jawi. 5 perkataan sepusingan, 4 cubaan setiap satu. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const H = HARIMAU, J = JAWI, PUSING = 5, CUBA = 4;
  const PANJANG = { mudah: [2, 4], sederhana: [4, 5], sukar: [5, 7] }, ARAS = J.nilai('mudah', 'sederhana', 'sukar');
  const HURUF = [...'ابتجچدرسشکݢلمنوهيڤڠڽفقعح'];
  const S = { skrin: 'menu', tahap: 'mudah', ke: 0, q: null, baris: 0, cur: '', kunci: false, status: {}, rekod: [], petunjuk: 0 };
  const huruf = (k) => /^[\u0621-\u064A\u0679-\u06D3\u0750-\u077F]+$/.test(k.jawi);

  /* 't' tepat, 'a' ada tetapi salah tempat, 'x' tiada. Huruf berulang dikira betul. */
  function nilai(teka, jwb) {
    const h = Array(jwb.length).fill('x'), baki = {};
    for (let i = 0; i < jwb.length; i++) if (teka[i] === jwb[i]) h[i] = 't'; else baki[jwb[i]] = (baki[jwb[i]] || 0) + 1;
    for (let i = 0; i < jwb.length; i++) if (h[i] !== 't' && baki[teka[i]] > 0) { h[i] = 'a'; baki[teka[i]]--; }
    return h;
  }
  function saring() {
    const [a, b] = PANJANG[S.tahap], muat = (k, x, y) => huruf(k) && k.jawi.length >= x && k.jawi.length <= y, kolam = J.kolam(S.tahap);
    if (kolam.filter((k) => muat(k, a, b)).length >= PUSING) return (k) => muat(k, a, b);
    if (kolam.filter((k) => muat(k, 2, 7)).length >= PUSING) return (k) => muat(k, 2, 7);
    return (k) => muat(k, a, b) && (S.tahap !== 'mudah' || [3, 5, 6].includes(k.bab));
  }
  function tunjuk(n) { S.skrin = n; ['menu', 'main'].forEach((x) => { $('#' + x).hidden = x !== n; }); $('#btnBack').hidden = n === 'menu'; $('#btnHint').hidden = n !== 'main'; $('#sheetHasil').hidden = true; $('#barJudul').textContent = n === 'main' ? J.namaBab : ''; }
  const muka = (m) => { $('#mMain').innerHTML = H.svg(m); };
  const kata = (t) => { $('#bubble').textContent = t; };
  function bunyiIkon() { $('#btnSnd').innerHTML = H.ikon(BUNYI.senyap ? 'senyap' : 'bunyi'); }

  function mula(tahap) { S.tahap = tahap; S.ke = 0; S.rekod = []; J.mula(); tunjuk('main'); perkataan(); }
  function perkataan() {
    let q, n = 0; do { q = J.soal(S.tahap, 2, { arah: 'jawi', saring: saring() }); } while (n++ < 12 && S.rekod.some((r) => r.q.jawi === q.jawi));
    Object.assign(S, { q, baris: 0, cur: '', kunci: false, status: {}, petunjuk: 0 });
    $('#rumi').textContent = q.rumi; $('#gambar').hidden = !q.gambar; if (q.gambar) $('#gambar').src = q.gambar;
    $('#titik').innerHTML = Array.from({ length: PUSING }, (_, i) => '<i class="' + (S.rekod[i] ? (S.rekod[i].ok ? 'ok' : 'no') : i === S.ke ? 'kini' : '') + '"></i>').join('');
    const g = $('#grid'), n2 = q.jawi.length; g.className = 'grid'; g.style.setProperty('--n', n2);
    g.innerHTML = Array.from({ length: CUBA * n2 }, (_, i) => '<div class="sel jw" id="s' + Math.floor(i / n2) + '-' + (i % n2) + '" style="--i:' + (i % n2) + '"></div>').join('');
    const set = [...new Set(q.jawi)]; for (const h of J.acak(HURUF)) { if (set.length >= J.nilai(6, n2 > 5 ? 12 : 10, 12)) break; if (!set.includes(h)) set.push(h); }
    $('#kbd').innerHTML = J.acak(set).map((h) => '<button type="button" class="key jw" data-k="' + h + '">' + h + '</button>').join('');
    muka('senang'); kata('Eja dalam Jawi. ' + n2 + ' huruf, mula dari kanan.'); lukis();
  }
  function lukis() {
    const n = S.q.jawi.length; for (let c = 0; c < n; c++) { const e = $('#s' + S.baris + '-' + c); if (e) { e.textContent = S.cur[c] || ''; e.classList.toggle('isi', !!S.cur[c]); e.classList.add('kini'); } }
    $('#sambung').textContent = S.cur; $('#bSemak').disabled = S.cur.length < n || S.kunci; $('#bPadam').disabled = !S.cur || S.kunci;
  }
  function taip(h) { if (S.kunci || S.cur.length >= S.q.jawi.length) return; S.cur += h; BUNYI.ketik(); lukis(); }
  function padam() { if (S.kunci || !S.cur) return; S.cur = S.cur.slice(0, -1); BUNYI.padam(); lukis(); }
  function semak() {
    const j = S.q.jawi, n = j.length; if (S.kunci || S.cur.length < n) return;
    S.kunci = true; const t = S.cur, h = nilai(t, j), r = S.baris; lukis();
    [...t].forEach((x, c) => setTimeout(() => { const e = $('#s' + r + '-' + c); if (!e) return; e.classList.remove('isi', 'kini'); e.classList.add(h[c], 'balik'); BUNYI.petak(h[c], c); }, c * 170 + 60));
    setTimeout(() => {
      const PK = { x: 1, a: 2, t: 3 }; [...t].forEach((x, i) => { if (!(PK[S.status[x]] >= PK[h[i]])) S.status[x] = h[i]; });
      $$('.key').forEach((b) => { b.classList.remove('t', 'a', 'x'); if (S.status[b.dataset.k]) b.classList.add(S.status[b.dataset.k]); });
      if (t === j) return selesai(true); S.baris++; if (S.baris >= CUBA) return selesai(false);
      S.cur = ''; S.kunci = false; muka(h.includes('t') ? 'senang' : h.includes('a') ? 'fikir' : 'oops');
      kata(h.includes('a') ? 'Hampir! Tukar tempat huruf kuning.' : h.includes('t') ? 'Bagus, ada huruf yang tepat!' : 'Cuba huruf yang lain.'); lukis();
    }, n * 170 + 420);
  }
  function selesai(ok) {
    S.kunci = true; S.rekod.push({ q: S.q, ok }); J.jawab(S.q, ok); muka(ok ? 'gembira' : 'oops'); $('#sambung').textContent = S.q.jawi;
    kata(ok ? 'Betul! Syabas.' : 'Ejaannya ada di bawah. Ingat ya!'); if (ok) { $('#grid').classList.add('menang'); BUNYI.menang(); } else BUNYI.kalah();
    lukisSambung(ok); S.ke++; clearTimeout(S.t); S.t = setTimeout(() => { if (S.skrin !== 'main') return; if (S.ke >= PUSING) hasil(); else perkataan(); }, ok ? 1500 : 2600);
  }
  function lukisSambung(ok) { const e = $('#sambung'); e.classList.add(ok ? 'ok' : 'no'); setTimeout(() => e.classList.remove('ok', 'no'), ok ? 1500 : 2600); $('#bSemak').disabled = $('#bPadam').disabled = true; }
  function hasil() {
    const b = S.rekod.filter((r) => r.ok).length, p = b / PUSING, bin = p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1;
    $('#mHasil').innerHTML = H.svg(bin > 1 ? 'gembira' : 'senang'); $('#hTajuk').textContent = b + ' daripada ' + PUSING + ' perkataan betul';
    $('#hBintang').innerHTML = [1, 2, 3].map((k) => '<span class="' + (k <= bin ? 'on' : '') + '">' + H.ikon('bintang', 40) + '</span>').join('');
    $('#hSenarai').innerHTML = S.rekod.map((r) => '<div class="' + (r.ok ? 'ok' : 'no') + '">' + H.ikon(r.ok ? 'semak' : 'silang', 18) + '<span>' + J.html(r.q.rumi) + '</span>' + J.html(r.q.jawi) + '</div>').join('');
    $('#sheetHasil').hidden = false; J.tamat(bin); $('#hLagi').focus();
  }
  function petunjuk() {
    if (S.skrin !== 'main' || S.kunci) return; S.petunjuk = Math.min(S.petunjuk + 1, S.q.jawi.length - 1);
    S.cur = S.q.jawi.slice(0, S.petunjuk); BUNYI.klik(); muka('fikir'); kata(S.petunjuk === 1 ? 'Ini huruf pertama. Sambung!' : 'Ini ' + S.petunjuk + ' huruf pertama. Sambung!'); lukis();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) return taip(b.dataset.k);
    if (b.id === 'btnMula') { BUNYI.klik(); return mula(ARAS); }
    if (b.id === 'bPadam') padam(); else if (b.id === 'bSemak') semak(); else if (b.id === 'btnHint') petunjuk();
    else if (b.id === 'btnSnd') { BUNYI.tukar(); bunyiIkon(); }
    else if (b.id === 'btnBack' || b.id === 'hMenu') { clearTimeout(S.t); BUNYI.klik(); tunjuk('menu'); }
    else if (b.id === 'hLagi') { BUNYI.klik(); mula(S.tahap); }
  });
  document.addEventListener('keydown', (e) => { if (S.skrin !== 'main' || !$('#sheetHasil').hidden) return; if (e.key === 'Backspace') padam(); else if (e.key === 'Enter' && !e.target.closest('button')) semak(); else if (HURUF.includes(e.key)) taip(e.key); });
  $('#btnBack').innerHTML = H.ikon('kembali'); $('#btnHint').innerHTML = H.ikon('petunjuk'); $('#bPadam').innerHTML = H.ikon('padam', 20) + 'Padam'; $('#bSemak').innerHTML = H.ikon('semak', 20) + 'Semak';
  $('#ketAras').textContent = J.namaAras + ' · ' + J.nilai('2 hingga 4', '4 hingga 5', '5 hingga 7') + ' huruf';
  $('#mMenu').innerHTML = H.svg('gembira'); bunyiIkon(); tunjuk('menu');
  window.__game = { get keadaan() { return !$('#sheetHasil').hidden ? 'hasil' : S.skrin; }, get jawapan() { return S.q && S.q.jawi; }, get ke() { return S.ke; }, get sibuk() { return S.kunci; },
    jawabUji(ok) { if (S.kunci || S.skrin !== 'main') return false; S.cur = ok ? S.q.jawi : HURUF.find((h) => !S.q.jawi.includes(h)).repeat(S.q.jawi.length); lukis(); semak(); return true; } };
})();
