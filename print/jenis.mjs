// Jenis halaman. Setiap fungsi menerima (h, kunci, r): isi halaman, papar jawapan, nombor rawak tetap.
import fs from "fs";
import { drawings } from "../src/illustrations.js";
import { J, urai, ayat, pecah, HURUF, ABJAD, hindi, kocok } from "./kata.mjs";

const ARAB = /[\u0600-\u06ff\u0750-\u077f]/;
export const j = (s, c = "") => `<bdi class="j ${c}">${s}</bdi>`;
export const kaya = (s) => s.replace(/\{([^}]*)\}/g, (_, x) => j(x));
const teks = (s) => (ARAB.test(s) ? j(s) : s);
const isi = (kunci, s) => (kunci ? `<span class="jwb">${teks(s)}</span>` : "");
// tanda = rapat di tepi kanan supaya ruang menulis jawapan luas
const sama = (s) => `<div class="hasil"><em>=</em><div>${s}</div></div>`;
const cache = {};
export const gambar = (n) => (cache[n] ||= "data:image/jpeg;base64," + fs.readFileSync(new URL(`pic/obj${n}.jpg`, import.meta.url)).toString("base64"));
const cariGambar = (r, n) => { n = n || drawings[r.toLowerCase()]; if (!n) throw Error("Tiada gambar: " + r); return gambar(n); };
const kata = (w) => w.split(" ").map(urai);
const grid = (kol, x, c = "") => `<div class="grid ${c}" style="--kol:${kol}">${x.join("")}</div>`;
const kad = (atas, bawah) => `<div class="kad"><div class="atas">${teks(atas)}</div><div class="bawah">${bawah}</div></div>`;
const jadual = (lebar, kepala, baris, c = "") => `<div class="jadual ${c}" style="--lebar:${lebar};--baris:${baris.length}">${kepala ? `<div class="kepala">${kepala.map((x) => `<div>${kaya(x)}</div>`).join("")}</div>` : ""}${baris.map((b) => `<div class="baris">${b.map((x) => `<div>${x}</div>`).join("")}</div>`).join("")}</div>`;

export const jenis = {
  kotak: (h, k) => grid(h.kol, kata(h.w).map((x) => kad(x.r, isi(k, x.j))), h.putus ? "putus" : ""),
  baca: (h, k) => grid(h.kol, kata(h.w).map((x) => kad(x.j, isi(k, x.r))), "baca"),
  bank: (h, k, r) => {
    const w = kata(h.w);
    return `<div class="bank">${kocok(w, r).map((x) => `<div>${j(x.j)}</div>`).join("")}</div>` + grid(5, w.map((x) => kad(x.r, isi(k, x.j))), "rapat");
  },
  tekap: (h) => {
    const w = h.huruf ? HURUF.slice(...h.huruf).map(([a, b]) => ({ r: a, j: b })) : kata(h.w);
    return jadual("1.05fr 1fr 1fr 1fr 1fr 1fr", null, w.map((x) => [`<b>${x.r}</b>`, j(x.j, "tk0"), j(x.j, "tk"), j(x.j, "tk"), "", ""]), "tekap");
  },
  namahuruf: (h, k) => grid(4, h.n.map((i) => HURUF[i]).map(([a, b]) => (h.dari === "j" ? kad(b, isi(k, a)) : kad(a, isi(k, b)))), h.dari === "j" ? "baca" : ""),
  samahuruf: (h, k, r) => {
    const semua = h.w.split(" ");
    return jadual(".9fr repeat(8,1fr)", null, semua.map((x) => {
      const n = 3, lain = kocok(HURUF.map((y) => y[1]).filter((y) => y !== x && y !== "ى"), r).slice(0, 8 - n);
      return [j(x), ...kocok([...Array(n).fill(x), ...lain], r).map((y) => `<span class="${k && y === x ? "bulat" : ""}">${j(y)}</span>`)];
    }), "sama");
  },
  isih: (h, k, r) => {
    const kump = h.k.map(([nama, w]) => [nama, kata(w)]), semua = kocok(kump.flatMap((x) => x[1]), r), n = Math.max(...kump.map((x) => x[1].length));
    return `<div class="bank ${h.bank === "r" ? "rumi" : ""}" style="--kol:${h.kolbank || (kump.length === 2 && h.bank === "r" ? 5 : 6)}">${semua.map((x) => `<div>${h.bank === "j" ? j(x.j) : x.r}</div>`).join("")}</div>` +
      `<div class="isih" style="--kol:${kump.length}">${kump.map(([nama, w]) => `<div class="lajur"><div class="atas">${kaya(nama)}</div>${Array.from({ length: n }, (_, i) => `<div class="grs">${w[i] ? isi(k, h.tulis === "j" ? w[i].j : w[i].r) : ""}</div>`).join("")}</div>`).join("")}</div>`;
  },
  padan: (h, k, r) => padan(kata(h.w).map((x) => [h.kiri ? j(h.kiri[x.r]) : x.r, j(x.j)]), k, r),
  padanhuruf: (h, k, r) => padan(h.n.map((i) => [HURUF[i][0], j(HURUF[i][1])]), k, r),
  pasang: (h, k, r) => padan(h.b, k, r, "maksud"),
  turutan: (h, k) => grid(5, HURUF.map(([a, b], i) => `<div class="kad kecil"><div class="bawah">${h.kosong.includes(i) ? isi(k, b) : j(b)}</div><div class="atas">${a}</div></div>`), "turut"),
  bulat: (h, k, r) => {
    const b = h.q.map((s, i) => {
      let [q, betul, ...lain] = s.split("|"), g = "";
      if (h.gambar) g = `<img src="${cariGambar(q)}">`;
      if (betul === "") betul = J(q);
      return [`<i>${i + 1}</i>${g}<span class="soal">${kaya(q)}</span>`, ...kocok([betul, ...lain], r).map((x) => `<span class="${k && x === betul ? "bulat" : ""}">${teks(x)}</span>`)];
    });
    const n = b[0].length - 1;
    return jadual((h.satu ? "2.6fr" : "1.5fr") + ` repeat(${n},1fr)`, null, b, "pilih" + (h.gambar ? " bergambar" : "") + (h.satu ? " panjang" : ""));
  },
  kosong: (h, k) => jadual("1fr 2.6fr 1.4fr", ["Rumi", "Huruf", "Tulis perkataan"], kata(h.w).map((x) => {
    const p = pecah(x.j);
    if (!p[x.lebih]) throw Error("kosong " + x.r);
    return [`<b>${x.r}</b>`, `<div class="ptk${p.length > 6 ? " rapat" : ""}">${p.map((c, i) => `<span>${i === x.lebih ? isi(k, c) : j(c)}</span>`).join("")}</div>`, isi(k, x.j)];
  }), "tigak"),
  huruf: (h, k) => jadual("2.2fr 1.3fr 1.1fr", ["Huruf", "Jawi", "Rumi"], kata(h.w).map((x, i) => [`<div class="ptk tmb">${pecah(x.j).map((c) => `<span>${j(c)}</span>`).join("<em>+</em>")}</div>`, i ? isi(k, x.j) : j(x.j), i ? isi(k, x.r) : `<b>${x.r}</b>`]), "tigak"),
  cerai: (h, k) => jadual("1fr 1.2fr 2.4fr", ["Rumi", "Jawi", "Huruf"], kata(h.w).map((x) => [`<b>${x.r}</b>`, j(x.j), `<div class="ptk">${pecah(x.j).map((c) => `<span>${isi(k, c)}</span>`).join("")}</div>`]), "tigak"),
  cantum: (h, k) => jadual(h.ruang ? "1.15fr 1.2fr 1.9fr 1.25fr" : (h.w.includes("+") && Math.max(...h.w.split(" ").map((s) => s.split("+").length)) > 3 ? "1.9fr 1.6fr 1fr" : "1.45fr 1.75fr 1.05fr"), null, h.w.split(" ").map((s, i) => {
    const [r0, p0] = s.split("="), p = p0.split("+"), r = r0.replace(/_/g, " "), v = J(r);
    if (p.join(h.ruang ? " " : "") !== v) throw Error(`Cantuman ${r}: ${p.join("|")} bukan ${v}`);
    const jw = i ? isi(k, v) : j(v), ru = i ? isi(k, r) : `<b>${r}</b>`;
    return h.ruang ? [j(p[0]), `<em>+</em>${j(p[1])}`, sama(jw), ru] : [`<div class="ptk tmb${p.length > 3 ? " rapat" : ""}">${p.map((c) => `<span class="lebar">${j(c)}</span>`).join("<em>+</em>")}</div>`, sama(jw), ru];
  }), "tigak rtl"),
  bentuk: (h, k) => jadual("1fr 1fr 1fr 1fr 1fr", ["Akhir", "Tengah", "Awal", "Tunggal", "Nama"], h.w.split(" ").map((c, i) => {
    const s = (x) => (i ? isi(k, x) : j(x));
    return [s("ـ" + c), s("ـ" + c + "ـ"), s(c + "ـ"), j(c), `<b>${HURUF.find((x) => x[1] === c)[0]}</b>`];
  }), "tigak"),
  kv: (h, k) => jadual("repeat(4,1fr)", ["+ {و} &nbsp;(u)", "+ {ي} &nbsp;(i)", "+ {ا} &nbsp;(a)", "Huruf"], h.w.split(" ").map((c, i) => ["و", "ي", "ا"].map((v) => (i ? isi(k, c + v) : j(c + v))).concat(j(c))), "tigak"),
  jadual: (h, k) => jadual(h.lebar, h.kepala, h.baris.map((b) => b.map((c) => {
    const kosong = c[0] === "?"; if (kosong) c = c.slice(1);
    if (c[0] === "@") c = J(c.slice(1).replace(/_/g, " "));
    return kosong ? isi(k, c) : ARAB.test(c) ? j(c) : `<b>${c}</b>`;
  })), "tigak"),
  gambar: (h, k) => grid(3, kata(h.w).map((x) => `<div class="kad gbr"><img src="${cariGambar(x.r, x.lebih)}"><div class="atas">${x.r}</div><div class="bawah">${isi(k, x.j)}</div></div>`), "gambar"),
  carikata: (h, k, r) => {
    const w = kata(h.w).map((x) => ({ ...x, p: pecah(x.j) })).sort((a, b) => b.p.length - a.p.length), N = 9, B = 9;
    let papan, tanda;
    cuba: for (let c = 0; ; c++) {
      if (c > 4000) throw Error("carikata " + h.w);
      papan = Array.from({ length: B }, () => Array(N).fill("")); tanda = [];
      for (const x of w) {
        let ok = false;
        for (let t = 0; t < 120 && !ok; t++) {
          const tegak = r() < 0.45, L = x.p.length, a = Math.floor(r() * (tegak ? B - L + 1 : B)), b = Math.floor(r() * (tegak ? N : N - L + 1));
          const petak = x.p.map((_, i) => (tegak ? [a + i, b] : [a, b + i]));
          if (petak.every(([y, z], i) => !papan[y][z] || papan[y][z] === x.p[i])) { petak.forEach(([y, z], i) => (papan[y][z] = x.p[i])); tanda.push(petak); ok = true; }
        }
        if (!ok) continue cuba;
      }
      break;
    }
    const ada = new Set(tanda.flat().map(String)), isian = "بتجدرسکلمنهويڤݢ";
    return `<div class="papan">${papan.flatMap((b, y) => b.map((c, z) => `<div class="${k && ada.has(y + "," + z) ? "kena" : ""}">${j(c || isian[Math.floor(r() * isian.length)])}</div>`)).join("")}</div>` +
      `<div class="bank rumi" style="--kol:5">${kata(h.w).map((x) => `<div>${x.r}</div>`).join("")}</div>`;
  },
  isi: (h, k) => `<div class="ayat isian">${h.w.map((s, i) => {
    const w = s.split(" "), n = w.findIndex((x) => x.includes("*")), bersih = s.replace(/\*/g, ""), jw = ayat(bersih).split(" "), sendi = w.slice(0, n).filter((x) => /^(di|ke)$/i.test(x)).length;
    const sasar = jw[n - sendi], m = /^(.*?)([.،؟!]*)$/.exec(sasar);
    if (m[1] !== J(w[n].replace(/[*.,?!]/g, ""))) throw Error("isi " + s);
    jw[n - sendi] = `<span class="lubang">${k ? `<span class="jwb">${m[1]}</span>` : ""}</span>${m[2]}`;
    return `<div class="br"><div class="r"><i>${i + 1}</i><span>${s.replace(/\*([^*]+)\*/, "<u>$1</u>")}</span></div><div class="jw" dir="rtl">${jw.join(" ")}</div></div>`;
  }).join("")}</div>`,
  ayat: (h, k) => `<div class="ayat">${h.w.map((s, i) => (h.dari === "j" ? `<div class="br"><div class="atas kanan">${j(ayat(s))}</div><div class="bawah">${isi(k, s)}</div></div>` : `<div class="br"><div class="atas">${s}</div><div class="bawah">${isi(k, ayat(s))}</div></div>`)).join("")}</div>`,
  petikan: (h, k) => `<div class="petikan">${h.w.map((x, i) => `<section><div class="cerita"><i>${i + 1}</i><p>${x.b.join("<br>")}</p><img src="${gambar(x.g)}"></div>${x.b.map((b) => `<div class="titik">${isi(k, ayat(b))}</div>`).join("")}</section>`).join("")}</div>`,
  namaabjad: (h, k) => grid(5, Object.entries(ABJAD).map(([a, b], i) => kad(a, i < 1 ? j(b) : isi(k, b)))),
  singkat: (h, k) => jadual("1fr 2.6fr 1.6fr", ["Rumi", "Nama huruf", "Jawi"], h.w.split(" ").map((s, i) => {
    const p = [...s].map((c) => ABJAD[c]), v = p.join(".") + ".";
    if (v !== J(s)) throw Error("singkat " + s);
    return [`<b>${s}</b>`, `<div class="ptk tmb${p.length > 3 ? " rapat" : ""}">${p.map((c) => `<span class="lebar">${j(c)}</span>`).join("<em>+</em>")}</div>`, i ? isi(k, v) : j(v)];
  }), "tigak"),
  angka: (h, k) => grid(4, h.w.split(" ").map((n) => (h.dari === "j" ? kad(hindi(n), isi(k, n)) : kad(n, isi(k, hindi(n))))), h.dari === "j" ? "baca" : ""),
  kira: (h, k) => { const N = "sifar satu dua tiga empat lima enam tujuh lapan".split(" ");
    return grid(2, h.w.split(" ").map((s) => { const [g, n] = s.split(":"); return `<div class="kad kira"><div class="ramai">${`<img src="${gambar(g)}">`.repeat(+n)}</div><div class="dua"><div><small>Angka</small>${isi(k, hindi(n))}</div><div><small>Perkataan</small>${isi(k, J(N[+n]))}</div></div></div>`; }), "gambar"); },
  kirahindi: (h, k) => grid(2, h.w.split(" ").map((s) => { const [, a, o, b] = /(\d+)([+-])(\d+)/.exec(s), v = o === "+" ? +a + +b : a - b; return `<div class="kad sebaris"><span>${j(hindi(a))}</span><em>${o === "+" ? "+" : "−"}</em><span>${j(hindi(b))}</span><em>=</em><div class="lubang">${isi(k, hindi(v))}</div></div>`; }), "kira2"),
};
function padan(b, k, r, c = "") {
  let t; do t = kocok(b.map((_, i) => i), r); while (t.some((x, i) => x === i));
  const n = b.length;
  return `<div class="padan ${c}" style="--n:${n}"><div class="kiri">${b.map((x) => `<div><span>${x[0]}</span><b></b></div>`).join("")}</div>` +
    `<svg viewBox="0 0 100 ${n * 10}" preserveAspectRatio="none">${k ? b.map((_, i) => `<line x1="0" y1="${i * 10 + 5}" x2="100" y2="${t.indexOf(i) * 10 + 5}"/>`).join("") : ""}</svg>` +
    `<div class="kanan">${t.map((i) => `<div><b></b><span>${b[i][1]}</span></div>`).join("")}</div></div>`;
}
