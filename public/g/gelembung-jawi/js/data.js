/* Tahap permainan. kolam = senarai perkataan (nombor dalam GT_KATA) untuk tahap itu. */
(function (root) {
  'use strict';
  const J = root.JAWI, KATA = J.semua;
  const pendek = (k) => k.jawi.length <= 5 && !/ /.test(k.jawi);
  const nombor = (f) => KATA.map((k, i) => (f(k) && pendek(k) ? i : -1)).filter((i) => i >= 0);
  const bab = (...b) => nombor((k) => b.includes(k.bab));
  /* satu bunyi tidak boleh ada dua gelembung betul */
  const bertembung = (a, b) => { const x = KATA[a], y = KATA[b], r = (k) => k.rumi.toLowerCase(); return x.jawi === y.jawi || r(x) === r(y) || KATA.some((k) => (r(k) === r(x) && k.jawi === y.jawi) || (r(k) === r(y) && k.jawi === x.jawi)); };
  const pilihKolam = (senarai, n) => { const out = []; for (const i of J.acak(senarai)) { if (out.length >= n) break; if (!out.some((o) => bertembung(o, i))) out.push(i); } return out; };
  const asas = [
    { nama: 'Huruf Jawi', dari: bab(1) }, { nama: 'Bunyi huruf', dari: bab(2) }, { nama: 'Suku kata terbuka', dari: bab(3, 5) }, { nama: 'Suku kata tertutup', dari: bab(6) },
    { nama: 'Perkataan pendek', dari: bab(4, 7, 8, 9, 10) }, { nama: 'Campuran', dari: bab(1, 3, 5, 6, 7) }, { nama: 'Cabaran', dari: bab(8, 9, 10, 12, 13, 15, 16, 17, 18) }
  ];
  const LAJU = [[5, 48, 4], [6, 44, 4], [6, 42, 5], [7, 40, 5], [7, 38, 5], [8, 34, 5], [9, 30, 6]];
  let senarai = asas;
  if (J.bab) { let k = bab(J.bab); if (k.length < 6) k = nombor((x) => x.bab === J.bab || (x.jawi.length <= 4 && x.bab >= 5 && x.bab <= 7)); senarai = ['Pemanasan', 'Sederhana', 'Laju', 'Cabaran'].map((nama) => ({ nama, dari: k })); }
  root.GT_KATA = KATA;
  root.GT_LEVELS = senarai.map((a, i) => { const l = LAJU[J.bab ? i * 2 : i]; return { op: 'abc'[i % 3], nama: a.nama, dari: a.dari, banyak: 6 + Math.min(3, i), target: l[0], rowEvery: l[1], rows: l[2], speed: 900 + i * 20 }; });
  root.GT_SEDIA = (lv) => { lv.kolam = pilihKolam(lv.dari, lv.banyak); };
})(window);
