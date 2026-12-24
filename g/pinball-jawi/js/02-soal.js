/* Soalan Jawi: 4 pilihan, satu betul. Kandungan datang daripada bab JawiZ (/_kit/bank.js). */
const J = window.JAWI;
export const how = (h) => { const p = h.split(' = '); return J.html(p[0]) + ' = ' + J.html(p[1]); };
export function buatSoal(level, n = 4) {
  const q = J.soal(level, n, { arah: 'jawi', saring: (k) => k.rumi.length <= 9 && k.jawi.length <= 8 });
  return { kad: q, teks: q.rumi.toUpperCase(), jwb: q.ans, pilihan: q.opts, benar: q.opts.indexOf(q.ans) };
}
