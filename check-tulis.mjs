// Papan menulis Bab 1: setiap huruf ditulis dengan menarik pensel, di telefon (sentuhan) dan iPad (sentuhan), serta komputer (tetikus).
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { huruf, semua, topikHuruf } from "./src/huruf.js";
import { bukaTetamu } from "./uji-tetamu.mjs";
const base = process.env.URL || "http://localhost:4612", foto = process.env.FOTO;
assert.equal(semua.length, 37);
assert.equal(topikHuruf[1].length + topikHuruf[2].length, 38); // 37 huruf dan lam alif
for (const t of topikHuruf.slice(3)) assert.equal(t.filter((x) => huruf[x]).length, t.length);
assert.equal(new Set(topikHuruf[3]).size, 37);
const pelayar = await chromium.launch({ channel: "chrome" });
async function jalan(nama, pilihan, cara, senarai) {
  const ctx = await pelayar.newContext({ serviceWorkers: "block", ...pilihan });
  await bukaTetamu(ctx);
  await ctx.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'window.JAWIZ_CONFIG={supabaseUrl:"https://contoh.supabase.co",supabaseKey:"kunci-ujian"}' }));
  await ctx.route("https://contoh.supabase.co/**", (r) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: r.request().url().includes("/settings") ? '{"external":{"google":false}}' : "[]" }));
  await ctx.addInitScript(() => { if (location.protocol !== "about:") localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } }); });
  const p = await ctx.newPage(), ralat = [];
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => ralat.push(e.message));
  p.on("response", (r) => r.status() >= 400 && ralat.push(r.url()));
  const cdp = await ctx.newCDPSession(p);
  await p.goto(base + "/bab/1");
  await p.waitForSelector(".tulis .papan svg");
  assert.equal(await p.locator(".jalurhuruf button").count(), 37);
  const svg = p.locator(".papan svg[data-huruf]");
  await svg.scrollIntoViewIfNeeded();
  const ctm = () => svg.evaluate((e) => { const m = e.getScreenCTM(); return [m.a, m.e, m.d, m.f]; });
  const sentuh = async (jenis, x, y) => {
    if (cara === "tetikus") {
      await p.mouse.move(x, y);
      if (jenis === "touchStart") await p.mouse.down();
      if (jenis === "touchEnd") await p.mouse.up();
    } else await cdp.send("Input.dispatchTouchEvent", { type: jenis, touchPoints: jenis === "touchEnd" ? [] : [{ x, y }] });
  };
  const tarik = async (titik, geser = [0, 0]) => {
    const [a, e, d, f] = await ctm(), s = titik.map(([x, y]) => [(x + geser[0]) * a + e, (y + geser[1]) * d + f]);
    await sentuh("touchStart", ...s[0]);
    for (const q of s.slice(1)) await sentuh("touchMove", ...q);
    await sentuh("touchEnd", ...s.at(-1));
  };
  const jarang = (g, n) => g.filter((_, i) => i % n === 0 || i === g.length - 1);
  const mod = (m) => p.waitForFunction((m) => document.querySelector(".papan svg[data-huruf]").dataset.mod === m, m);
  if (cara === "sentuh" && pilihan.reducedMotion !== "reduce") {
    // tunjuk cara bermain sendiri, kemudian pensel menunggu murid
    await mod("tunjuk"); await mod("cuba");
    // menatal di luar huruf masih menggerakkan halaman; menarik pensel tidak
    const y0 = await p.evaluate(() => scrollY), [a, e, d, f] = await ctm();
    await tarik([[420, 210], [420, 170], [420, 120], [420, 60], [420, 0]]); await p.waitForTimeout(350);
    assert.notEqual(await p.evaluate(() => scrollY), y0, "halaman mesti boleh ditatal di luar pensel");
    await svg.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
  }
  let n = 0;
  for (const x of senarai) {
    const h = huruf[x];
    await p.locator(".jalurhuruf button", { hasText: x }).filter({ has: p.locator(`xpath=self::*[@aria-label="${h.nama}"]`) }).first().evaluate((b) => b.click());
    await p.waitForFunction((x) => document.querySelector(".papan svg[data-huruf]")?.dataset.huruf === x, x);
    await p.locator(".caratulis button").nth(1).click(); await mod("cuba");
    await svg.evaluate((e) => e.scrollIntoView({ block: "center" }));
    const skrol = await p.evaluate(() => scrollY);
    if (foto && nama.startsWith("telefon-3")) await p.locator(".papan").screenshot({ path: `${foto}/${String(semua.indexOf(x)).padStart(2, "0")}.png` });
    // jauh daripada huruf: tiada dakwat
    await tarik([[150, 226], [170, 226]]); assert.equal(await p.locator(".papan .dakwat").count(), 0);
    for (const [i, g] of h.goresan.entries()) {
      if (i) await p.getByText("mula di nombor " + (i + 1)).waitFor();
      if (n % 3 === 1) await tarik(jarang(g, 6), g[0][1] < 62 ? [22, -30] : [55, -74]); // memegang batang pensel (bahagian yang kelihatan)
      else if (n % 3 === 2) { const t = Math.floor(g.length / 2); await tarik(jarang(g.slice(0, t), 4)); await tarik(jarang(g.slice(Math.max(0, t - 3)), 4)); } // berhenti di tengah, sambung semula
      else await tarik(jarang(g, 5), [6, 5]); // tangan tidak tepat
    }
    for (const t of h.titik) await tarik([t, t]);
    await mod("siap").catch(() => { throw Error(nama + ": huruf " + h.nama + " tidak dapat disiapkan"); });
    assert.equal(await p.evaluate(() => scrollY), skrol, "halaman bergerak semasa menulis " + h.nama);
    await p.getByText("Kamu sudah menulis " + h.nama.toLowerCase()).waitFor();
    n++;
  }
  assert.equal(await p.locator(".jalurhuruf .tanda").count(), senarai.length);
  // rakaman nama huruf benar-benar dimainkan
  const dulu = await p.evaluate(() => window.JAWIZ_SEBUT || 0); assert(dulu > 0, "tiada bunyi huruf");
  await p.locator(".namahuruf .round").click(); await p.waitForFunction((d) => window.JAWIZ_SEBUT > d, dulu);
  await p.locator(".bukahuruf").click(); assert.equal(await p.locator(".jalurhuruf.semua").count(), 1);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "melimpah " + nama);
  // topik 2 dan 3: papan garisan menunjukkan semua huruf dan memilih huruf untuk ditulis
  for (const [t, bil] of [[2, 19], [3, 19]]) {
    await p.goto(base + "/bab/1/nota/" + t); await p.waitForSelector(".papangaris"); assert.equal(await p.locator(".barisgaris button").count(), bil);
    assert.doesNotMatch(await p.locator("main").innerText(), /kumpulan/i);
    await p.locator(".barisgaris button").nth(4).click(); await p.waitForFunction((x) => document.querySelector(".papan svg[data-huruf]").dataset.huruf === x, topikHuruf[t - 1][4]);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "melimpah topik " + t);
    if (foto) await p.screenshot({ path: `${foto}/${nama}-topik${t}.png`, fullPage: true });
  }
  // uji ingatan
  await p.locator(".try").click(); const nm = await p.locator(".recall strong").innerText();
  const betul = topikHuruf[2].find((x) => huruf[x].nama.toLowerCase() === nm), salah = await p.locator(".recall [dir=rtl]").allInnerTexts().then((a) => a.find((x) => x !== betul));
  await p.locator(".recall [dir=rtl]").getByText(salah, { exact: true }).click(); await p.getByText("Cuba sekali lagi").waitFor();
  await p.locator(".recall [dir=rtl]").getByText(betul, { exact: true }).click(); await p.getByText("Betul! Syabas!").waitFor(); await p.locator(".recall .lime").click();
  // senyap: tiada bunyi
  await p.evaluate(() => (localStorage.mute = "1")); await p.locator(".try").click(); const k = await p.evaluate(() => window.JAWIZ_SEBUT || 0); await p.locator(".namahuruf .round").click(); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => window.JAWIZ_SEBUT || 0), k);
  if (foto) { await p.goto(base + "/bab/1"); await p.waitForSelector(".tulis"); await p.waitForTimeout(700); await p.screenshot({ path: `${foto}/${nama}-bab.png`, fullPage: true }); }
  assert.deepEqual(ralat, []);
  console.log(nama, n, "huruf ditulis");
  await ctx.close();
}
const cepat = { reducedMotion: "reduce" };
const hasil = await Promise.allSettled([
  jalan("telefon-390a", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...cepat }, "sentuh", semua.slice(0, 19)),
  jalan("telefon-390b", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...cepat }, "sentuh", semua.slice(19)),
  jalan("ipad", { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }, "sentuh", semua.filter((_, i) => i % 3 === 0)),
  jalan("telefon-kecil", { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, ...cepat }, "sentuh", semua.filter((_, i) => i % 3 === 1)),
  jalan("komputer", { viewport: { width: 1280, height: 800 } }, "tetikus", semua.filter((_, i) => i % 3 === 2)),
]);
await pelayar.close();
const gagal = hasil.filter((x) => x.status === "rejected");
for (const g of gagal) console.error(g.reason);
if (gagal.length) process.exit(1);
console.log("OK");
