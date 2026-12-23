// Mengecilkan PDF daripada Chrome tanpa mengubah rupa: koordinat dibundarkan (0.1 unit = 0.008 mm),
// sempang garis putus-putus ditulis sebagai segi empat, kemudian dimampat semula.
import zlib from "zlib";
const N = "(-?[\\d.]+)", garis = new RegExp(`${N} ${N} m\n${N} ${N} l\n${N} ${N} l\n${N} ${N} l\n(?:h\n)?(?=${N} ${N} m\n|f\n)`, "g"), b1 = (x) => String(+x.toFixed(1));
const segi = (t) => t.replace(garis, (semua, ...a) => {
  const [x1, y1, x2, y2, x3, y3, x4, y4] = a.slice(0, 8).map(Number);
  const lurus = (x1 === x2 && y2 === y3 && x3 === x4 && y4 === y1) || (y1 === y2 && x2 === x3 && y3 === y4 && x4 === x1);
  return lurus ? `${b1(x1)} ${b1(y1)} ${b1(x3 - x1)} ${b1(y3 - y1)} re\n` : semua;
});
// Chrome memecahkan sudut bulat kepada banyak lengkung kecil; cantumkan semula setiap suku bulatan yang tepat.
const K = 0.55228, sama = (a, b, had) => Math.abs(a - b) < had;
function lengkung(t) {
  const baris = t.split("\n"), o = []; let x = 0, y = 0;
  for (let i = 0; i < baris.length; i++) {
    const b = baris[i], j = b.at(-1);
    if (j !== "c") { if (j === "m" || j === "l") { const p = b.split(" "); x = +p[0]; y = +p[1]; } o.push(b); continue; }
    const c = []; for (let k = i; k < baris.length && k < i + 9 && baris[k].endsWith(" c"); k++) c.push(baris[k].split(" ").slice(0, 6).map(Number));
    let n = 1;
    for (let k = c.length; k > 1; k--) {
      const e = c[k - 1], X = e[4], Y = e[5], datar = sama(c[0][1], y, 0.06) && sama(e[2], X, 0.06), tegak = sama(c[0][0], x, 0.06) && sama(e[3], Y, 0.06);
      if (datar === tegak || sama(X, x, 1) || sama(Y, y, 1)) continue;
      const cx = datar ? x : X, cy = datar ? Y : y, rx = Math.abs(X - x), ry = Math.abs(Y - y); // pusat suku elips
      if (!c.slice(0, k - 1).every((q) => sama(Math.hypot((q[4] - cx) / rx, (q[5] - cy) / ry), 1, 0.3 / Math.max(rx, ry) + 0.002))) continue;
      const [sx, sy] = datar ? [X, y] : [x, Y]; // penjuru
      o.push([x + K * (sx - x), y + K * (sy - y), X + K * (sx - X), Y + K * (sy - Y), X, Y].map((v) => v.toFixed(2)).join(" ") + " c"); n = k; break;
    }
    if (n === 1) o.push(b);
    [x, y] = [c[n - 1][4], c[n - 1][5]]; i += n - 1;
  }
  return o.join("\n");
}
export function kurus(d) {
  const s = d.toString("latin1"), keluar = [], letak = {}, kepala = s.slice(0, s.search(/\d+ 0 obj/));
  let pos = kepala.length, i = pos;
  keluar.push(d.subarray(0, pos));
  const tulis = (b) => { b = Buffer.isBuffer(b) ? b : Buffer.from(b, "latin1"); keluar.push(b); pos += b.length; };
  const mula = /(\d+) 0 obj\n/y;
  for (;;) {
    mula.lastIndex = i; const m = mula.exec(s); if (!m) break;
    const a = i + m[0].length, st = s.indexOf("stream\n", a), eo = s.indexOf("endobj", a);
    letak[m[1]] = pos;
    if (st > 0 && st < eo) {
      let kamus = s.slice(a, st); const n = +/\/Length (\d+)/.exec(kamus)[1], b = st + 7; let isi = d.subarray(b, b + n);
      if (/FlateDecode/.test(kamus) && !/\/Subtype \/Image|\/Length1|\/FontFile|CIDFont|\/N \d/.test(kamus)) {
        const asal = zlib.inflateSync(isi).toString("latin1");
        const baru = zlib.deflateSync(Buffer.from(asal.includes("begincmap") ? asal : segi(lengkung(asal)).replace(/-?\d{2,}\.\d{2,}(?![\d>])/g, (x) => b1(+x)), "latin1"), { level: 9 });
        if (baru.length < isi.length) { isi = baru; kamus = kamus.replace(/\/Length \d+/, "/Length " + isi.length); }
      }
      tulis(m[0] + kamus + "stream\n"); tulis(isi); const e = s.indexOf("endobj", b + n) + 7; tulis("\nendstream\nendobj\n"); i = e;
    } else { tulis(s.slice(i, eo + 7)); i = eo + 7; }
  }
  if (!s.startsWith("xref", i)) throw Error("PDF tidak dikenali pada " + i);
  const x = pos, jum = +/xref\n0 (\d+)/.exec(s.slice(i))[1], ekor = s.slice(s.indexOf("trailer", i)).replace(/startxref\n\d+/, "startxref\n" + x);
  tulis(`xref\n0 ${jum}\n0000000000 65535 f \n` + Array.from({ length: jum - 1 }, (_, k) => { if (letak[k + 1] === undefined) throw Error("objek " + (k + 1)); return String(letak[k + 1]).padStart(10, "0") + " 00000 n \n"; }).join("") + ekor);
  return Buffer.concat(keluar);
}
