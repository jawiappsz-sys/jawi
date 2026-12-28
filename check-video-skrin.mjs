// Uji halaman video dalam pelayar.  URL=http://127.0.0.1:8799 node check-video-skrin.mjs [bab,bab]
// Alamat video dalam video.json (Cloudflare) dialihkan ke URL supaya boleh diuji sebelum terbit.
import { bukaTetamu } from "./uji-tetamu.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as pw from "playwright";
const URL_ = process.env.URL || "http://127.0.0.1:8799", bab = (process.argv[2] || "1,2,3").split(",").map(Number), jenis = process.env.PELAYAR || "chromium";
const b = await pw[jenis].launch(process.env.PELAYAR ? {} : { channel: "chrome" });
fs.mkdirSync("qa", { recursive: true });
for (const [nama, w, h] of [["telefon", 360, 740], ["pc", 1280, 800]]) {
  const x = await b.newContext({ viewport: { width: w, height: h } }), p = await x.newPage(), ralat = [];
  await bukaTetamu(p);
  await p.addInitScript(() => { if (location.protocol !== "about:") localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } }); });
  p.on("pageerror", (e) => ralat.push(e.message));
  await p.route(/^https:\/\/jawi-7zt\.pages\.dev\/video\//, async (r) => { if (URL_.includes("jawi-7zt")) return r.continue(); const j = await fetch(r.request().url().replace("https://jawi-7zt.pages.dev", URL_), { headers: r.request().headers().range ? { Range: r.request().headers().range } : {} }); await r.fulfill({ status: j.status, headers: Object.fromEntries(j.headers), body: Buffer.from(await j.arrayBuffer()) }); });
  for (const n of nama === "pc" ? bab.slice(0, 1) : bab) {
    await p.goto(`${URL_}/bab/${n}/video`);
    const v = p.locator("section.panel video").first();
    await v.waitFor({ timeout: 15000 });
    await v.scrollIntoViewIfNeeded();
    const k = await v.boundingBox();
    assert(k.x >= 0 && k.x + k.width <= w && k.height < h, `bab ${n} ${nama} muat pada skrin ` + JSON.stringify(k));
    assert(await v.evaluate(async (e) => { const i = new Image(); i.src = e.poster; await i.decode(); return i.naturalWidth > 300; }), "gambar depan");
    if (n === bab[0]) await p.waitForTimeout(500), await p.screenshot({ path: `qa/video-${nama}.png` });
    const r = await v.evaluate(async (e) => { e.muted = true; await e.play(); await new Promise((s) => setTimeout(s, 1200)); const a = e.currentTime; e.currentTime = e.duration - 5; await new Promise((s, g) => { e.onseeked = s; setTimeout(() => g(Error("tidak boleh lompat")), 15000); }); await new Promise((s) => setTimeout(s, 700)); const o = { main: a, lompat: e.currentTime, tempoh: e.duration, lebar: e.videoWidth, tinggi: e.videoHeight }; e.pause(); return o; });
    assert(r.main > 0.2 && r.lompat > r.tempoh - 5 && r.lebar === 720 && r.tinggi === 1280 && r.tempoh > 60, JSON.stringify(r));
    console.log(jenis, nama, "bab", n, "main", r.main.toFixed(1), "tempoh", r.tempoh.toFixed(1));
  }
  assert.deepEqual(ralat, []);
  await x.close();
}
await b.close();
console.log("Skrin video: lulus");
