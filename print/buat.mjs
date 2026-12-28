// Menjana PDF lembaran kerja: node buat.mjs [nombor bab ...] [--ujian folder]
import fs from "fs";
import { chromium } from "playwright";
import { jenis, j, kaya } from "./jenis.mjs";
import { ayat, rawak, J } from "./kata.mjs";
import { kurus } from "./kurus.mjs";
import { kulit, pen, tanda } from "./hias.mjs";

const arg = process.argv.slice(2), ujian = arg.includes("--ujian") ? arg[arg.indexOf("--ujian") + 1] : "", pilih = arg.filter((x) => /^\d+$/.test(x)).map(Number);
const buku = [...JSON.parse(fs.readFileSync("../src/awal.json")), ...JSON.parse(fs.readFileSync("../src/akhir.json"))];
const isi = [];
for (const f of "abcd") isi.push(...(await import(`./isi/${f}.mjs`)).default);

const fon = (nama, f, w, set = "latin") => `@font-face{font-family:${nama};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${f}/files/${f}-${set}-${w}-normal.woff2`).toString("base64")})}`;
const css = [fon("Rumi", "nunito", 700), fon("Rumi", "nunito", 800), ...[600, 700].map((w) => `@font-face{font-family:Jawi;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`fon/naskh-ha-${w}.woff2`).toString("base64")})}`), fon("Besar", "anton", 400), fon("Serif", "source-serif-4", 600)].join("") + fs.readFileSync("gaya.css", "utf8");

const halaman = isi.map((b) => {
  const { title, jawi } = buku.find((x) => x.id === b.id), jum = b.h.length + 1;
  const satu = (kunci) => b.h.map((h, i) => {
    const r = rawak(b.id * 100 + i + 1), papar = jenis[h.j](h, kunci, r);
    return `<article class="hal" data-n="${b.id}.${i + 2}"><div class="bingkai"></div>${tanda}${kunci ? `<div class="cop">SKEMA JAWAPAN</div>` : ""}
<div class="tajuk">${pen}${j(h.tj || ayat(h.t))}<small>${i + 1}</small></div>
<div class="arah">${j(ayat(h.a))}<span>${h.a}</span></div>
<div class="isi">${h.contoh ? `<div class="contoh">${h.contoh.map(([a, w, n]) => `<div><div class="kad"><div class="atas"><span>${a}</span></div><div class="bawah">${j(J(w))}</div></div><p>${kaya(n)}</p></div>`).join("")}</div>` : ""}${h.nota ? `<div class="nota">${kaya(h.nota)}</div>` : ""}${papar}</div>
<div class="kaki"><span class="nama">Nama <s></s> Tarikh <s class="t"></s></span><span>JawiZ &nbsp;•&nbsp; Bab ${b.id} &nbsp;•&nbsp; ${i + 2} / ${jum}</span></div></article>`;
  });
  const depan = `<article class="hal kulit" data-n="${b.id}.1">${kulit(b.id)}<div class="tengah"><h1>BAB ${b.id}</h1><h2>${title}</h2><div class="pita">${j(b.jawi || jawi)}</div></div><div class="murid"><div>Nama <s></s></div><div>Kelas <s></s></div></div><div class="cap">JawiZ &nbsp;•&nbsp; Lembaran kerja &nbsp;•&nbsp; ${jum} halaman</div></article>`;
  return { id: b.id, title, latihan: [depan, ...satu(false)], skema: satu(true) };
});
const berdua = (h) => { const o = []; for (let i = 0; i < h.length; i += 2) o.push(`<div class="dua-hal">${h.slice(i, i + 2).join("")}</div>`); return o; };

const pelayar = await chromium.launch({ channel: "chrome" });
let salah = 0;
async function cetak(nama, badan, tajuk, datar) {
  const p = await pelayar.newPage({ viewport: { width: 1123, height: 1123 } });
  await p.setContent(`<!doctype html><html lang="ms"><meta charset="utf-8"><title>JawiZ • ${tajuk}</title><style>${css}${datar ? "@page{size:297mm 210mm}" : ""}</style><body>${badan.join("")}`);
  await p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode()))));
  // tiada kandungan boleh terkeluar daripada kotaknya
  const lebih = await p.evaluate(() => {
    const o = [];
    for (const h of document.querySelectorAll(".hal")) {
      const isi = h.querySelector(".isi, .tengah"), R = isi.getBoundingClientRect();
      if (isi.scrollHeight > isi.clientHeight + 6 && isi.className === "isi") o.push(h.dataset.n + " isi +" + (isi.scrollHeight - isi.clientHeight));
      if (h.querySelector(".tajuk .j")?.getBoundingClientRect().width > h.getBoundingClientRect().width * 0.72) o.push(h.dataset.n + " tajuk");
      const ar = h.querySelector(".arah"); if (ar && ar.scrollWidth > ar.clientWidth + 1) o.push(h.dataset.n + " arahan");
      for (const e of h.querySelectorAll(".isi .j, .isi b, .isi .jwb, .isi .atas, .isi .soal")) {
        const k = e.closest(".atas, .bawah, .grs, .titik, .jw, .baris > div, .kepala > div, .padan span, .papan > div, .bank > div, .dua > div, .sebaris, .nota, .contoh p"); if (!k || k === e) { if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) o.push(h.dataset.n + " " + e.textContent); continue; }
        const a = e.getBoundingClientRect(), b = k.getBoundingClientRect(), t = 1.5;
        if (a.left < b.left - t || a.right > b.right + t || a.top < b.top - 5 || a.bottom > b.bottom + 5) o.push(h.dataset.n + " " + e.textContent.slice(0, 20) + " " + [b.left - a.left, a.right - b.right, b.top - a.top, a.bottom - b.bottom].map((x) => x.toFixed(0)).join("/"));
      }
    }
    for (const e of document.querySelectorAll(".ptk > *, .bank > div")) {
      const a = e.getBoundingClientRect(), b = e.parentElement.closest(".baris > div, .bank").getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) o.push(e.closest(".hal").dataset.n + " petak " + e.textContent);
    }
    return [...new Set(o)];
  });
  if (lebih.length) { salah += lebih.length; console.log(nama, lebih.slice(0, 12).join(" ; ")); }
  fs.writeFileSync((ujian || "../public/pdf") + "/" + nama + ".pdf", kurus(await p.pdf({ preferCSSPageSize: true, printBackground: true })));
  await p.close();
}
const kerja = [];
for (const b of halaman) if (!pilih.length || pilih.includes(b.id)) {
  if (b.latihan.length < 5 || b.latihan.length > 10) throw Error("Bab " + b.id + " ada " + b.latihan.length + " halaman");
  kerja.push([b.id, b.latihan, "Bab " + b.id], ["skema-" + b.id, berdua(b.skema), "Skema Bab " + b.id, 1]);
}
if (!pilih.length) kerja.push(["latihan", halaman.flatMap((b) => b.latihan), "Lembaran kerja 22 bab"], ["skema", halaman.flatMap((b) => berdua(b.skema)), "Skema jawapan 22 bab", 1]);
await Promise.all(Array.from({ length: 4 }, async () => { while (kerja.length) await cetak(...kerja.shift()); }));
await pelayar.close();
console.log(halaman.reduce((a, b) => a + b.latihan.length, 0), "halaman latihan;", salah, "masalah susun atur");
if (!ujian && !pilih.length) fs.writeFileSync("../src/lembaran.json", JSON.stringify(Object.fromEntries(halaman.map((b) => [b.id, b.latihan.length]))) + "\n");
if (salah) process.exitCode = 1;
