// Kedudukan 37 huruf pada garisan (Tekap Jawi dan kad contoh) serta rakaman yang dimainkan. node check-garisan.mjs  (URL= untuk laman sebenar)
import { bukaTetamu } from "./uji-tetamu.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.URL || "http://localhost:4612", Q = process.env.QA || "qa";
const H = [...fs.readFileSync("src/huruf.js", "utf8").matchAll(/^  (\S+): \["([^"]+)".*"(atas|bawah)", ".*", "([a-z-]+)"\],$/gm)].map((m) => ({ a: m[1], nama: m[2], letak: m[3], fail: m[4] }));
assert.equal(H.length, 38); // 37 huruf dan lam alif
// Pembahagian daripada jadual Cikgu Ila (rujukan.md), ditulis semula di sini supaya ujian tidak bergantung pada data aplikasi
const ATAS = [..."ابتةثدذطظفڤکݢلهءيى", "لا"], dari = Object.fromEntries(H.map((h) => [h.a, h]));
for (const h of H) assert.equal(h.letak, ATAS.includes(h.a) ? "atas" : "bawah", h.nama);
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const b = await chromium.launch({ channel: "chrome" }), ralat = [];
const buka = async () => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce" }), p = await c.newPage(), fail = [];
  await bukaTetamu(p); p.setDefaultTimeout(9000);
  await p.addInitScript(() => { localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina", watak: 1 } }); });
  p.on("pageerror", (e) => ralat.push(e.message));
  p.on("response", (r) => { const u = new URL(r.url()).pathname; if (/^\/(huruf|suku)\//.test(u)) { fail.push(u); if (!r.ok() || !/audio|mp4/.test(r.headers()["content-type"] || "")) ralat.push(u + " " + r.status()); } });
  await p.goto(base + "/"); await p.waitForTimeout(600);
  const t = p.locator(".tetamu"); if (await t.count()) { await t.click(); await p.fill(".input", "Aina"); await p.locator(".welcome .lime").click(); await p.getByText("Langkau").click(); }
  return { p, fail };
};
const sebut = (p) => p.evaluate(() => window.JAWIZ_SEBUT || 0);
const tunggu = async (apa, f) => { for (let i = 0; i < 70; i++) { if (await f()) return; await new Promise((r) => setTimeout(r, 60)); } throw Error("tidak berlaku: " + apa); };
// Dakwat setiap baris: badan huruf ialah jalur tertinggi; titik di bawah (ba, ya) terpisah
function semak(h, { baris, garis, tinggi }, di) {
  const jalur = []; baris.forEach((n, y) => { if (n) { const z = jalur.at(-1); if (z && z[1] === y - 1) z[1] = y; else jalur.push([y, y]); } });
  const badan = jalur.sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[0], turun = (badan[1] - garis) / tinggi, naik = (garis - badan[0]) / tinggi;
  assert(naik > 0.1, `${di} ${h.nama}: badan tiada di atas garisan (${naik.toFixed(3)})`);
  if (h.letak === "atas") assert(Math.abs(turun) < 0.05, `${di} ${h.nama}: sepatutnya duduk di atas garisan, beza ${turun.toFixed(3)}`);
  else assert(turun > 0.15, `${di} ${h.nama}: ekor sepatutnya turun ke bawah garisan, beza ${turun.toFixed(3)}`);
}
async function tekap() {
  const { p, fail } = await buka(); await p.goto(base + "/bab/1/main/tekap-jawi"); await p.waitForSelector(".paper canvas");
  const ex = book[0].sections[0].examples; assert.equal(ex.length, 37); let n = 0;
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  for (const [r, j] of ex) {
    await p.locator("h2", { hasText: r }).first().waitFor(); await p.waitForTimeout(120);
    const d = await p.evaluate(() => {
      const c = document.querySelector(".paper canvas"), px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, baris = [];
      for (let y = 0; y < c.height; y++) { let k = 0; for (let x = 0; x < c.width; x++) k += px[(y * c.width + x) * 4 + 3] > 90; baris.push(k); }
      const g = getComputedStyle(c.parentElement).backgroundImage.match(/([\d.]+)%/g).map(parseFloat);
      return { baris, garis: (g[0] / 100) * c.height, tinggi: 270, tepi: baris[0] + baris.at(-1) };
    });
    assert.equal(d.tepi, 0, r + " terpotong"); semak(dari[j], d, "Tekap");
    await p.locator(".panel .soft", { hasText: "Dengar" }).click(); // sebutan huruf yang sama boleh diulang
    await tunggu("sebutan " + r, async () => (await sebut(p)) > n); n = await sebut(p);
    assert(fail.includes("/huruf/" + dari[j].fail + ".m4a"), "rakaman " + r);
    if (["ل", "ر", "ي"].includes(j)) await p.screenshot({ path: `${Q}/garis-tekap-${dari[j].fail}.png` });
    const s = p.getByRole("button", { name: "Seterusnya" }); if (await s.isEnabled()) await s.click();
  }
  assert(!fail.some((x) => x.startsWith("/suku/")), "nama huruf memakai rakaman nama, bukan suku kata");
  // Perkataan: badan kekal pada garis asas dan tidak terpotong, dalam setiap bab
  for (const c of book.slice(1)) { await p.goto(base + `/bab/${c.id}/main/tekap-jawi`); await p.waitForSelector(".paper canvas"); await p.waitForTimeout(350); const t = await p.evaluate(() => { const c = document.querySelector(".paper canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let tepi = 0, ada = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = d[(y * c.width + x) * 4 + 3] > 90; ada += a; if (a && (!x || !y || x === c.width - 1 || y === c.height - 1)) tepi++; } return [ada, tepi]; }); assert(t[0] > 500 && !t[1], "bab " + c.id + " " + t); }
  await p.context().close(); return "Tekap: 37 huruf tepat pada garisan dan berbunyi; perkataan 21 bab tidak terpotong";
}
async function kad(bab, topik) {
  const { p, fail } = await buka(), ex = book[bab - 1].sections[topik].examples; await p.goto(base + `/bab/${bab}/nota/${topik + 1}`); await p.waitForSelector(".examples button");
  const lagi = p.getByText(/^Lihat semua \d+ contoh/); if (await lagi.count()) await lagi.click();
  assert.equal(await p.locator(".examples button").count(), ex.length);
  const ukur = (akar) => p.evaluate(async (akar) => {
    const keluar = []; await document.fonts.ready;
    for (const s of document.querySelectorAll(akar + " svg.aksara")) { const t = s.querySelector("text"), c = Object.assign(document.createElement("canvas"), { width: 720, height: 536 }), g = c.getContext("2d"); g.scale(4, 4); g.translate(0, 14); g.font = getComputedStyle(t).fontWeight + " 100px 'Noto Naskh Arabic'"; g.textAlign = "center"; g.direction = "rtl"; g.fillText(t.textContent, +t.getAttribute("x"), +t.getAttribute("y")); const d = g.getImageData(0, 0, 720, 536).data, baris = []; for (let y = 0; y < 536; y++) { let k = 0; for (let x = 0; x < 720; x++) k += d[(y * 720 + x) * 4 + 3] > 90; baris.push(k); } keluar.push([t.textContent, { baris, garis: +s.querySelector("path").getAttribute("d").match(/8 (\d+)/)[1] * 4 + 56, tinggi: 400 }]); }
    return keluar;
  }, akar);
  for (const [a, d] of await ukur(".examples")) { assert(!d.baris[0] && !d.baris.at(-1), a + " terpotong"); semak(dari[a], d, "Kad"); }
  const tunggal = await p.locator(".examples svg.aksara").count(); if (bab === 1) assert.equal(tunggal, 37);
  await p.screenshot({ path: `${Q}/garis-kad-${bab}-${topik}.png`, fullPage: true });
  let n = await sebut(p); await p.locator(".examples button").first().click(); await p.waitForSelector(".zoomcard");
  for (const [i, [r, j]] of ex.entries()) {
    await p.locator(".zoomcard h2", { hasText: r }).waitFor(); await tunggu(`bab ${bab} ${r} terus berbunyi`, async () => (await sebut(p)) > n); n = await sebut(p);
    const x = dari[j.replace(/ـ/g, "").split(/\s+/)[0]]; if (x?.nama === r) assert(fail.includes("/huruf/" + x.fail + ".m4a"), `bab ${bab} ${r}: bukan rakaman nama huruf`);
    if (i === 4) await p.screenshot({ path: `${Q}/garis-zoom-${bab}-${topik}.png` });
    if (i < ex.length - 1) await p.getByLabel("Kad contoh seterusnya").click();
  }
  await p.context().close(); return `Bab ${bab} topik ${topik + 1}: ${ex.length} kad berbunyi, ${tunggal} huruf pada garisan`;
}
const kerja = [tekap, () => kad(1, 0), ...book[2].sections.map((_, i) => () => kad(3, i))], hasil = [];
await Promise.all([0, 1, 2].map(async () => { for (let f; (f = kerja.shift()); ) { const x = await f(); hasil.push(x); console.log(x); } }));
assert.deepEqual(ralat, []); await b.close(); console.log("OK garisan dan sebutan");
