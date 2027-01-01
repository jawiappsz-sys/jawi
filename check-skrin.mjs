// Semua halaman pada telefon, tablet dan PC: tiada yang terkeluar, terpotong, terlalu kecil atau tertutup. node check-skrin.mjs [saiz]  (URL= untuk laman sebenar, GAMBAR=folder untuk tangkapan skrin)
import { bukaTetamu } from "./uji-tetamu.mjs";
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.env.URL || "http://localhost:4612", G = process.env.GAMBAR;
const SAIZ = { kecil: [320, 568], android: [360, 740], iphone: [390, 844], besar: [430, 932], baring: [844, 390], baringkecil: [667, 375], lipat: [673, 841], tablet: [768, 1024], tabletbaring: [1024, 768], ipad: [820, 1180], ipadbaring: [1180, 820], laptop: [1366, 768], pc: [1920, 1080] };
const HAL = ["/", "/bab", "/permainan", "/lembaran", "/video", "/cerita", "/cerita/gajah", "/hasil", "/profil", "/panduan", "/panduan/belajar", "/panduan/pasang", "/panduan/soalan", "/bab/1", "/bab/1/nota/1", "/bab/1/nota/2", "/bab/3/nota/2", "/bab/5/nota/1", "/bab/14/nota/1", "/bab/22/nota/1", "/bab/1/main", "/bab/14/main/cari-planet", "/bab/14/main/padan-bintang", "/bab/14/main/susun-huruf", "/bab/14/main/tekap-jawi", "/bab/1/main/tekap-jawi", "/bab/14/kuiz", "/bab/1/video", "/tiada"];
const pilih = process.argv[2] ? process.argv[2].split(",") : Object.keys(SAIZ), b = await chromium.launch({ channel: "chrome" }), isu = [];
const periksa = () => {
  const W = innerWidth, Hh = innerHeight, k = [], nama = (e) => (e.getAttribute("aria-label") || e.innerText || e.alt || e.className?.toString() || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40) + " <" + e.tagName.toLowerCase() + "." + (e.className?.baseVal ?? e.className ?? "").toString().split(" ")[0] + ">";
  const nampak = (e, r, s) => r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0.05 && !e.closest('[aria-hidden="true"]');
  if (document.documentElement.scrollWidth > W + 1) k.push("LEBAR halaman " + document.documentElement.scrollWidth + " > " + W);
  const gulung = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(s.overflowX)) return true; } return false; };
  for (const e of document.querySelectorAll("#root *")) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!nampak(e, r, s) || e.closest("svg") && e.tagName !== "svg") continue;
    if ((r.right > W + 2 || r.left < -2) && !gulung(e) && s.pointerEvents !== "none") k.push("KELUAR " + nama(e) + " " + Math.round(r.left) + ".." + Math.round(r.right));
    if (e.matches("button, a, input, select, summary, [role=button]") && !e.matches(".skip, p a, li a, small a") && (r.height < 40 || (r.width < 40 && !e.closest(".steps")))) k.push("KECIL " + nama(e) + " " + Math.round(r.width) + "x" + Math.round(r.height));
    const teks = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (teks && parseFloat(s.fontSize) < 12 && !e.matches(".sr")) k.push("HURUF " + s.fontSize + " " + nama(e));
    if (teks && !e.matches(".sr, .sr *, .kid span") && /hidden|clip/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3) && r.width > 2) k.push("POTONG " + nama(e));
  }
  let tetap = 0; for (const e of document.querySelectorAll("#root *")) { const s = getComputedStyle(e); if (!/fixed|sticky/.test(s.position)) continue; const r = e.getBoundingClientRect(); if (r.width > W * 0.5 && r.height < Hh * 0.9 && (r.top < 6 || r.bottom > Hh - 40) && s.pointerEvents !== "none" && !e.parentElement.closest("header,nav,.dock")) tetap += r.height; }
  if (tetap / Hh > 0.34) k.push("TUTUP bar tetap " + Math.round((tetap / Hh) * 100) + "% skrin");
  return [...new Set(k)];
};
async function uji(s) {
  const [w, h] = SAIZ[s], sentuh = w < 1200, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: sentuh, isMobile: sentuh, reducedMotion: "reduce", serviceWorkers: "block" }), p = await c.newPage();
  await bukaTetamu(p); p.setDefaultTimeout(12000); p.on("pageerror", (e) => isu.push([s, "", "RALAT " + e.message]));
  await p.goto(base + "/"); await p.waitForTimeout(500); const t = p.locator(".tetamu"); if (await t.count()) { for (const x of await p.evaluate(periksa)) isu.push([s, "masuk", x]); await t.click(); await p.fill(".input", "Muhammad Aisyah"); await p.locator(".welcome .lime").click(); await p.getByText("Langkau").click(); }
  await p.evaluate(() => { const g = JSON.parse(localStorage["jawiz.guest"]), d = Date.now(); localStorage["jawiz.guest"] = JSON.stringify({ ...g, "baca1-0": true, "baca1-1": true, kuiz1: { id: 1, mode: "kuiz", hits: 6, total: 6, stars: 3, dapat: 3, tries: 2, date: d }, kuiz14: { id: 14, mode: "kuiz", hits: 2, total: 6, stars: 1, dapat: 1, tries: 1, date: d } }); });
  for (const u of HAL) {
    await p.goto(base + u); await p.waitForTimeout(420);
    const mula = p.locator("[data-tahap='pertengahan']"); if (/cari|padan|susun/.test(u) && (await mula.count())) { await mula.click(); await p.waitForTimeout(300); }
    for (const x of await p.evaluate(periksa)) isu.push([s, u, x]);
    if (G) { fs.mkdirSync(G, { recursive: true }); await p.screenshot({ path: `${G}/${s}${u.replace(/\//g, "_")}.png` }); }
  }
  await c.close();
}
const giliran = [...pilih]; await Promise.all([0, 1, 2].map(async () => { for (let s; (s = giliran.shift()); ) await uji(s); })); await b.close();
const kumpul = {}; for (const [s, u, x] of isu) { const n = x.replace(/ -?\d+(\.\.|x)-?\d+$/, ""); (kumpul[n] ||= { s: new Set(), u: new Set(), c: x }); kumpul[n].s.add(s); kumpul[n].u.add(u); }
for (const [n, k] of Object.entries(kumpul)) console.log(k.c, "|", [...k.s].join(","), "|", [...k.u].slice(0, 4).join(" "), k.u.size > 4 ? "+" + (k.u.size - 4) : "");
console.log(isu.length ? Object.keys(kumpul).length + " jenis masalah" : "OK " + pilih.length + " saiz x " + HAL.length + " halaman"); process.exit(isu.length ? 1 : 0);
