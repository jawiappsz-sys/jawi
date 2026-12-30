// Main sampai habis pada setiap tahap (11 game pentas) dan ukur kelajuan dua game yang laju. node check-tamat.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { arked } from "./src/arked.js";
const base = process.env.URL || "http://localhost:4612", ARAS = ["senang", "pertengahan", "susah"], S = process.env.S;
const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
let gagal = 0; const kerja = [];
for (const [i, [slug]] of arked.entries()) for (const a of ARAS) kerja.push([i + 1, slug, a]);
const buka = async (bab, slug, a) => {
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, serviceWorkers: "block" }), ralat = []; p.on("pageerror", (e) => ralat.push(e.message));
  await p.goto(`${base}/g/${slug}/?bab=${bab}&aras=${a}`); await p.waitForFunction(() => document.readyState === "complete"); return { p, ralat };
};
const hasil = {};
await Promise.all([0, 1, 2].map(async () => {
  for (let x; (x = kerja.shift()); ) {
    const [bab, slug, a] = x, { p, ralat } = await buka(bab, slug, a);
    try {
      if (await p.evaluate(() => !!window.__game?.g)) {
        await p.evaluate(() => __game.mula());
        const r = await p.evaluate(async () => { const g = __game; let soal = 0; for (let i = 0; i < 1500 && !(window.__arked || []).some((m) => m.jenis === "tamat"); i++) { if (g.jawabUji(true)) soal++; g.langkah(0.35); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); } return { tamat: (window.__arked || []).find((m) => m.jenis === "tamat"), g: g.info(), soal }; });
        assert(r.tamat, "tidak habis " + JSON.stringify(r)); assert(r.tamat.betul === r.tamat.jumlah && r.tamat.bintang === 3, JSON.stringify(r.tamat)); hasil[slug] = (hasil[slug] || "") + " " + a + "=" + r.tamat.jumlah;
      } else {
        // semua soalan yang boleh keluar: pilihan tiada yang berulang, jawapan ada dalam pilihan
        const r = await p.evaluate(() => { const o = []; for (const l of ["mudah", "sedang", "sulit"]) for (const n of [2, 3, 4, 6]) for (let i = 0; i < 25; i++) { const q = JAWI.soal(l, n); if (new Set(q.opts).size !== q.opts.length || !q.opts.includes(q.ans) || q.opts.length < Math.min(n, 3)) o.push(q.opts.join("|")); } return o; });
        assert.equal(r.length, 0, r.slice(0, 3).join(" ; "));
      }
      assert.equal(ralat.length, 0, ralat.join());
    } catch (e) { gagal++; console.log("GAGAL", slug, a, e.message.slice(0, 260)); }
    await p.close();
  }
}));
console.log(hasil);
// Kelajuan Rimau Kilat (m/s) pada saat ke-3 dan ke-15, dan masa titisan jatuh dalam Hujan Suku Kata
const laju = [], jatuh = [];
await Promise.all(ARAS.map(async (a, n) => {
  const { p } = await buka(2, "kilat-jawi", a); await p.evaluate(() => { __game.mulai(); __game.kebal(); }); await p.waitForTimeout(6000);
  const j = () => p.evaluate(() => [__game.info().jarak, performance.now()]), x = await j(); await p.waitForTimeout(4000); const y = await j(); laju[n] = +((y[0] - x[0]) / ((y[1] - x[1]) / 1000)).toFixed(1); if (S) await p.screenshot({ path: S + "/kilat-" + a + ".png" }); await p.close();
  const h = await buka(5, "hujan-jawi", a); jatuh[n] = await h.p.evaluate(() => 600 / (100 * JAWI.laju)); await h.p.close();
}));
console.log("Rimau Kilat m/s", laju, "| titisan hujan saat", jatuh.map((x) => +x.toFixed(1)));
if (!(laju[0] < laju[1] && laju[1] < laju[2])) { gagal++; console.log("GAGAL kelajuan tidak menaik"); }
await b.close(); console.log(gagal ? gagal + " gagal" : "Semua lulus"); process.exitCode = gagal ? 1 : 0;
