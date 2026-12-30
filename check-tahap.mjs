// Setiap game bab pada setiap tahap: dibuka melalui JawiZ, dimulakan, dan diperiksa. node check-tahap.mjs [bahagian 0-3]
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { arked } from "./src/arked.js";
const base = process.env.URL || "http://localhost:4612", bahagian = process.argv[2], S = process.env.S;
const b = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
const NAMA = { senang: "Senang", pertengahan: "Pertengahan", susah: "Susah" };
const MULA = [".cerita-aksi #bLewati", ".kartu:not([disabled])", "[data-uji^=\"tahap-\"]", "[data-uji^=\"lv\"]", "#bMula", '[data-uji="mula"]', '[data-uji="main"]', '[data-uji="mulai"]', ".lv", '[data-uji="mudah"]', "#lvlGrid button", ".levels button", "#menu button"];
let gagal = 0;
await Promise.all([...arked.entries()].filter(([i]) => bahagian === undefined || i % 4 === +bahagian).map(([i, [slug]]) => [i, slug]).reduce((a, x, n) => (a[n % 2].push(x), a), [[], []]).map(async (senarai) => {
  for (const [i, slug] of senarai) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" });
    await c.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: "window.JAWIZ_CONFIG={}" }));
    await c.addInitScript(() => { localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } }); });
    const p = await c.newPage(), ralat = []; p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => ralat.push(e.message)); p.on("response", (r) => r.status() >= 400 && ralat.push(r.url()));
    try {
      await p.goto(base + "/bab/" + (i + 1) + "/main/" + slug);
      for (const t of ["senang", "pertengahan", "susah"]) {
        await p.locator('.tahap [data-tahap="' + t + '"]').click();
        assert.match(await p.innerText(".tukartahap"), new RegExp(NAMA[t]));
        const f = await (await p.waitForSelector(".arkedmain iframe")).contentFrame();
        await f.waitForFunction(() => window.JAWI?.bab && document.readyState === "complete");
        assert.equal(await f.evaluate(() => JAWI.namaAras), NAMA[t]);
        await p.waitForTimeout(700);
        // tiada pilihan tahap kedua dalam game
        const teks = await f.evaluate(() => document.body.innerText); assert(!/\b(Mudah|Sederhana|Sukar|Mencabar|Sulit)\b/i.test(teks), "nama tahap lama: " + teks.match(/.{0,30}\b(Mudah|Sederhana|Sukar|Mencabar|Sulit)\b.{0,20}/i));
        if (S) await p.screenshot({ path: `${S}/${String(i + 1).padStart(2, "0")}-${slug}-${t}-a.png` });
        for (let k = 0; k < 4 && !(await f.evaluate(() => (window.__arked || []).some((m) => m.jenis === "mula"))); k++) {
          for (const m of MULA) { const e = f.locator(m).filter({ visible: true }).first(); if (await e.count()) { await e.click({ timeout: 3000 }); break; } }
          await p.waitForTimeout(600);
        }
        assert(await f.evaluate(() => (window.__arked || []).some((m) => m.jenis === "mula")), "tidak bermula");
        for (const m of ["#cGo", '[data-uji="seterusnya"]']) { const e = f.locator(m).filter({ visible: true }).first(); if (await e.count()) await e.click(); }
        await p.waitForTimeout(1800);
        const over = await f.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(over <= 1, "terkeluar skrin " + over);
        if (S) await p.screenshot({ path: `${S}/${String(i + 1).padStart(2, "0")}-${slug}-${t}-b.png` });
        assert.equal(ralat.length, 0, ralat.join());
        await p.locator(".tukartahap").click(); // sedang bermain: minta pengesahan dahulu
        const keluar = p.locator("dialog button").filter({ hasText: /keluar|berhenti/i }).first(); await keluar.waitFor(); await keluar.click(); await p.waitForSelector(".tahap");
        assert.equal(await p.locator(".tahap .kinitahap").getAttribute("data-tahap"), t);
      }
      console.log("LULUS", i + 1, slug);
    } catch (e) { gagal++; console.log("GAGAL", i + 1, slug, e.message.slice(0, 300)); if (S) await p.screenshot({ path: `${S}/gagal-${slug}.png` }).catch(() => {}); }
    await c.close();
  }
}));
await b.close(); console.log(gagal ? gagal + " gagal" : "Semua lulus"); process.exitCode = gagal ? 1 : 0;
