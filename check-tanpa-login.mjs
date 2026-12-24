// Salinan tanpa log masuk (jawiz.netlify.app). URL=... untuk laman sebenar
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.URL || "http://localhost:4613", browser = await chromium.launch({ channel: "chrome" }), ralat = [];
const buka = async (path, awal) => { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); if (awal) await c.addInitScript(awal); const p = await c.newPage(); p.setDefaultTimeout(15000); p.on("pageerror", (e) => ralat.push(e.message)); p.on("request", (r) => /supabase|google/.test(new URL(r.url()).host) && ralat.push("panggilan " + r.url())); await p.goto(base + path); return p; };
const p = await buka("/"); await p.locator(".tetamu").waitFor(); assert.equal(await p.locator(".google").count(), 0); assert.match(await p.innerText(".tetamu"), /Mula belajar/);
await p.locator(".tetamu").click(); await p.fill(".input", "Aina"); await p.locator(".welcome .lime").click(); await p.getByText("Langkau").click();
await p.goto(base + "/bab/1/nota/1"); await p.locator(".dock .lime").click(); await p.waitForFunction(() => JSON.parse(localStorage["jawiz.guest"])["baca1-0"]); await p.reload(); await p.waitForSelector(".dock");
for (const u of ["/", "/profil", "/panduan", "/panduan/soalan", "/privasi"]) { await p.goto(base + u); await p.waitForTimeout(700); const t = await p.locator("body").evaluate((b) => b.textContent.replace(/window\.\S+/g, "")); assert(!/google|log masuk|log keluar/i.test(t), u + ": " + (t.match(/.{30}(google|log masuk|log keluar).{20}/i) || [])[0]); }
await p.goto(base + "/panduan/akaun"); await p.getByText("Halaman tidak ditemui").first().waitFor();
console.log("1. Tiada butang atau petunjuk Google; kemajuan disimpan dalam peranti");
const id = "00000000-0000-4000-8000-000000000001", l = await buka("/", `if(!localStorage.sekali){localStorage.sekali=1;localStorage["jawiz.${id}"]=JSON.stringify({profile:{name:"Danish",watak:2},"baca1-0":true});localStorage["sb-contoh-auth-token"]="{}"}`);
await l.waitForSelector(".kid"); assert.equal(await l.innerText(".kid span"), "Danish"); assert.equal(await l.evaluate(() => localStorage["sb-contoh-auth-token"]), undefined);
console.log("2. Pengguna lama yang pernah masuk tidak kehilangan kemajuan pada peranti");
assert.deepEqual(ralat, []); console.log("OK tanpa login"); await browser.close(); process.exit(0);
