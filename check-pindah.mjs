// Alamat lama jawiz.teacherila.com -> jawiz7495.teacherila.com.  Selepas npm run build:cloudflare: node check-pindah.mjs   (LIVE=1 untuk laman sebenar)
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const lama = "https://jawiz.teacherila.com", baru = "https://jawiz7495.teacherila.com", live = !!process.env.LIVE;
const b = await chromium.launch({ channel: "chrome" });
async function buka(jalan, simpanan = {}) {
  const c = await b.newContext({ serviceWorkers: live ? "allow" : "block" }), p = await c.newPage();
  if (!live) await c.route(/teacherila\.com/, (r) => { const f = "dist" + new URL(r.request().url()).pathname; return r.fulfill(fs.existsSync(f) && fs.statSync(f).isFile() ? { path: f } : { path: "dist/index.html" }); });
  await p.addInitScript((s) => { if (location.hostname === "jawiz.teacherila.com") for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, simpanan);
  await p.goto(lama + jalan, { waitUntil: "commit" }).catch(() => {});
  await p.waitForTimeout(live ? 4000 : 1500);
  await p.locator("#root *").first().waitFor({ state: "attached" });
  const u = p.url(); await c.close(); return u;
}
try {
  const hasil = await Promise.all([
    buka("/"), buka("/bab/3-sambung-huruf-jawi?a=1"), buka("/", { "jawiz.guest": { profile: { nama: "Aina" } }, "jawiz.antri.x": {} }),
    buka("/", { "jawiz.guest": { "baca1-0": 1 } }), buka("/", { "jawiz.antri.x": { "baca1-0": 1 } }), buka("/?error=ujian"),
  ]);
  console.log(hasil);
  assert(hasil[0].startsWith(baru + "/")); assert(hasil[1].startsWith(baru + "/bab/3")); assert(hasil[2].startsWith(baru + "/"));
  for (const u of hasil.slice(3)) assert(u.startsWith(lama + "/"), u);
  console.log("OK");
} finally { await b.close(); }
