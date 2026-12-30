// Cari, Padan, Susun dan Tekap pada tiga tahap dalam 22 bab, serta rakaman sebutan setiap perkataan. node check-belajar.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
const base = process.env.URL || "http://localhost:4612", S = process.env.S;
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] }), TAHAP = ["senang", "pertengahan", "susah"];
const buka = async (w = 390, h = 844) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", serviceWorkers: "block" }); await c.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: "window.JAWIZ_CONFIG={}" }));
  await c.addInitScript(() => { localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } }); window.__peranti = 0; Object.defineProperty(speechSynthesis, "getVoices", { value: () => [{ lang: "ms-MY", name: "Ujian" }] }); Object.defineProperty(speechSynthesis, "speak", { value: () => window.__peranti++ }); });
  const p = await c.newPage(), ralat = []; p.setDefaultTimeout(process.env.URL ? 20000 : 5000); p.setDefaultNavigationTimeout(45000); p.on("pageerror", (e) => ralat.push(e.message)); p.on("response", (r) => r.status() >= 400 && ralat.push(r.url())); await p.goto(base + "/bab"); await p.waitForSelector("main h1"); return { c, p, ralat };
};
const pergi = async (p, x) => { await p.evaluate((x) => { history.pushState({}, "", "/bab"); dispatchEvent(new PopStateEvent("popstate")); }, x); await p.waitForTimeout(20); await p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate")); }, x); };
let bunyi = 0, main = 0, gagal = 0; const senarai = [...book];
await Promise.all([0, 1, 2, 3].map(async () => {
  const { c, p, ralat } = await buka();
  for (let bab; gagal < 4 && (bab = senarai.shift()); ) for (const [n, t] of TAHAP.entries()) {
    const cari = (h) => bab.pairs.find((a) => h.includes("“" + a[0] + "”"));
    try {
      await pergi(p, `/bab/${bab.id}/main/cari-planet`); await p.click(`[data-tahap="${t}"]`); await p.waitForSelector(".sky");
      const unik = new Set(bab.pairs.map((x) => x[1])).size; assert.equal(await p.locator(".sky button").count(), Math.min([3, 4, 6][n], unik), "planet");
      for (let i = 0; i < Math.min(5, bab.pairs.length); i++) {
        const w = cari(await p.textContent(".hunt h2")), dulu = await p.evaluate(() => window.JAWIZ_SEBUT || 0);
        await p.getByRole("button", { name: "Dengar" }).click(); await p.waitForFunction((d) => (window.JAWIZ_SEBUT || 0) > d, dulu); bunyi++;
        await p.locator(".sky button").getByText(w[1], { exact: true }).first().click(); await p.click(".feedback .primary");
      }
      await p.waitForSelector(".win"); main++;
      await pergi(p, `/bab/${bab.id}/main/padan-bintang`); await p.click(`[data-tahap="${t}"]`); await p.waitForSelector(".matches");
      const kad = await p.locator(".matches button:nth-child(odd)").allTextContents(); assert.equal(kad.length, Math.min([3, 5, 7][n], bab.pairs.length), "pasangan");
      for (const [i, k] of kad.entries()) { await p.locator(".matches button:nth-child(odd)").nth(i).click(); await p.locator(".matches button:nth-child(even):enabled").getByText(bab.pairs.find((a) => a[0] === k)[1], { exact: true }).first().click(); }
      await p.waitForSelector(".win"); main++;
      if (bab.pairs.filter((x) => /^\p{Script=Arabic}{2,}$/u.test(x[1])).length) {
        await pergi(p, `/bab/${bab.id}/main/susun-huruf`); await p.waitForSelector(".tahap"); if (!/Padan/.test(await p.innerText("h1"))) {
          await p.click(`[data-tahap="${t}"]`); await p.waitForSelector(".tiles");
          for (let i = 0; !(await p.locator(".win").count()) && i < 6; i++) {
            const w = [...cari(await p.textContent(".panel h2"))[1]], ada = await p.locator(".tiles button").count(); assert(ada >= w.length && ada <= w.length + (n === 2 ? 2 : 0), "jubin " + ada);
            for (const x of w.slice(n === 0 ? 1 : 0)) await p.locator(".tiles button:enabled").getByText(x, { exact: true }).first().click();
            await p.click(".panel .primary"); await p.waitForSelector(".feedback.good"); await p.click(".feedback .primary");
          }
          await p.waitForSelector(".win"); main++;
        }
      }
      await pergi(p, `/bab/${bab.id}/main/tekap-jawi`); await p.click(`[data-tahap="${t}"]`); assert.equal(await p.getAttribute(`[data-tahap="${t}"]`, "aria-pressed"), "true"); main++;
      assert.equal(ralat.length, 0, ralat.join()); assert.equal(await p.evaluate(() => __peranti), 0, "suara peranti digunakan");
    } catch (e) { gagal++; console.log("GAGAL bab", bab.id, t, e.message.slice(0, 260)); ralat.length = 0; }
  }
  await c.close();
}));
console.log(main + " permainan dihabiskan, " + bunyi + " sebutan dimainkan daripada rakaman");
// skrin pilih tahap pada pelbagai saiz
await Promise.all([[320, 568], [390, 844], [768, 1024], [844, 390], [1280, 800]].map(async ([w, h]) => {
  const { c, p } = await buka(w, h);
  for (const [n, x] of [["app", "/bab/4/main/susun-huruf"], ["game", "/bab/2/main/kilat-jawi"]]) {
    await pergi(p, x); await p.waitForSelector(".tahap"); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const q = [...document.querySelectorAll(".tahap button")].map((e) => e.getBoundingClientRect()); return { over: document.documentElement.scrollWidth - innerWidth, urut: q.every((e, i) => !i || e.top >= q[i - 1].bottom || e.left >= q[i - 1].right), atas: q[0].top - document.querySelector(".tahap h2").getBoundingClientRect().bottom, tinggi: Math.min(...q.map((e) => e.height)), bawah: innerHeight - Math.max(...q.map((e) => e.bottom)), potong: [...document.querySelectorAll(".tahap button *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").length }; });
    if (!r.urut || r.atas < 0 || r.over > 0 || r.tinggi < 44 || r.potong || (n === "game" && r.bawah < 0)) { gagal++; console.log("GAGAL saiz", w, n, JSON.stringify(r)); }
    if (S) await p.screenshot({ path: `${S}/pilih-${w}-${n}.png` });
  }
  await c.close();
}));
await b.close(); console.log(gagal ? gagal + " gagal" : "Semua lulus"); process.exitCode = gagal ? 1 : 0;
