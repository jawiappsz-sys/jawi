/* 05 — Soalan Jawi untuk gerbang. n = bilangan pintu jawapan. */
HB.buatSoal = function (tahap, n) {
  var q = JAWI.soal(tahap === 'mencabar' ? 'sukar' : tahap, n);
  return { ans: q.ans, opts: q.opts, q: JAWI.tanya(q), how: q.how, kad: q };
};
