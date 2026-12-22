/* Soalan Jawi: 3 pilihan, satu betul. Kandungan datang daripada bab JawiZ (/_kit/bank.js). */
const J = window.JAWI;
export const how = (h) => { const p = h.split(' = '); return J.html(p[0]) + ' = ' + J.html(p[1]); };
export function buatSoal(level) {
  const q = J.soal(level, 3);
  return { kad: q, teks: J.tanyaTeks(q), html: J.tanya(q), jwb: q.ans, pilihan: q.opts, benar: q.opts.indexOf(q.ans) };
}
