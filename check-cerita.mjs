// Uji bahagian Cerita Jawi dalam pelayar.  URL=http://127.0.0.1:8799 node check-cerita.mjs
// Video dialihkan ke URL yang diuji supaya boleh disemak sebelum terbit.
import { bukaTetamu } from "./uji-tetamu.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
const U = process.env.URL || "http://127.0.0.1:8799", cerita = JSON.parse(fs.readFileSync("src/cerita.json", "utf8"));
const b = await chromium.launch({ channel: "chrome" });
fs.mkdirSync("qa", { recursive: true });
for (const [nama, w, h] of [["kecil", 320, 640], ["telefon", 390, 844], ["pc", 1280, 800]]) {
  const x = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" }), p = await x.newPage(), ralat = [];
  await bukaTetamu(p);
  await p.addInitScript(() => { if (location.protocol !== "about:") localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } }); });
  p.on("pageerror", (e) => ralat.push(e.message));
  await p.route(/^https:\/\/jawi-7zt\.pages\.dev\/video\//, async (r) => { const d = r.request().headers().range, j = await fetch(r.request().url().replace("https://jawi-7zt.pages.dev", U), { headers: d ? { Range: d } : {} }); await r.fulfill({ status: j.status, headers: Object.fromEntries(j.headers), body: Buffer.from(await j.arrayBuffer()) }); });
  const muat = async (t) => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, nama + " melimpah: " + t);
  await p.goto(U + "/"); await p.locator(".menu .c4").scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await muat("utama"); await p.screenshot({ path: `qa/cerita-utama-${nama}.png` });
  await p.locator(".menu .c4").click(); await p.waitForURL("**/cerita");
  assert.equal(await p.locator(".rakcerita .arkedkad").count(), cerita.length); await muat("galeri");
  await p.waitForTimeout(600); await p.screenshot({ path: `qa/cerita-galeri-${nama}.png`, fullPage: true });
  for (const i of await p.locator(".rakcerita img").all()) { await i.scrollIntoViewIfNeeded(); assert(await i.evaluate(async (e) => { await e.decode(); return e.naturalWidth === 420; })); }
  await p.locator(".rakcerita .arkedkad").first().click(); await p.waitForURL("**/cerita/" + cerita[0].nama);
  for (const c of nama === "telefon" ? cerita : cerita.slice(0, 1)) {
    await p.goto(U + "/cerita/" + c.nama); // alamat terus
    const v = p.locator(".tontoncerita video"); await v.waitFor();
    assert((await p.title()).startsWith(c.tajuk)); assert.equal(await p.locator(".ayatcerita li").count(), 5); await muat(c.nama);
    if (c === cerita[0]) { await p.waitForTimeout(500); await p.screenshot({ path: `qa/cerita-tonton-${nama}.png`, fullPage: true }); }
    const r = await v.evaluate(async (e) => { e.muted = true; await e.play(); await new Promise((s) => setTimeout(s, 700)); const main = e.currentTime; e.currentTime = e.duration - 4; await new Promise((s, g) => { e.onseeked = s; setTimeout(() => g(Error("tidak boleh lompat")), 15000); }); const o = [main > 0.1, e.videoWidth, e.videoHeight, Math.round(e.duration)]; e.pause(); return o; });
    assert.deepEqual(r, [true, 720, 900, c.saat], c.nama);
  }
  await p.locator(".seterusnya").click(); await p.waitForFunction(() => scrollY === 0);
  await p.locator(".kembali").click(); await p.waitForURL("**/cerita");
  await p.goto(U + "/cerita/tiada"); await p.getByText("Halaman tidak ditemui").first().waitFor();
  assert.deepEqual(ralat, []); console.log(nama, "lulus"); await x.close();
}
await b.close(); console.log("Cerita Jawi: lulus,", cerita.length, "cerita");
