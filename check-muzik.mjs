// Muzik 22 game bab, kuiz, permainan belajar dan nota: node check-muzik.mjs (perlukan npm run serve; URL= untuk situs sebenar)
// Main sebenar dalam Chrome: lagu betul, berbunyi, berbeza, sambungan gelung halus, suis, ingatan, keluar masuk, bisu, luar talian.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { arked } from "./src/arked.js";
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const BELAJAR = ["kuiz-1", "kuiz-2", "kuiz-3", "cari-planet", "padan-bintang", "susun-huruf", "tekap-jawi", "nota-jawi"];
const base = process.env.URL || "http://localhost:4612", panjang = JSON.parse(fs.readFileSync("src/muzik.json"));
assert.deepEqual(Object.keys(panjang).sort(), [...arked.map((a) => a[0]), ...BELAJAR].sort(), "setiap game dan skrin belajar ada lagu");
const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio", "--autoplay-policy=document-user-activation-required"] }); // peraturan sebenar pelayar: tiada bunyi sebelum sentuhan
const buka = async (w = 390, h = 844, luar = "block") => {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", serviceWorkers: luar }), ralat = [];
  await c.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: "window.JAWIZ_CONFIG={}" }));
  await c.addInitScript(() => {
    if (location.protocol === "about:") return;
    localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" } });
    // catat setiap bunyi yang dimulakan, untuk memastikan muzik sintesis lama tidak bertindih
    const A = AudioContext.prototype, asal = A.createOscillator; window.__osc = 0; A.createOscillator = function () { window.__osc++; return asal.call(this); };
    // sadap isyarat muzik sebelum pembesar suara
    if (self === top) { const s = AudioNode.prototype.connect; AudioNode.prototype.connect = function (t, ...x) { if (t instanceof AudioDestinationNode && !window.__ukur) { const u = (window.__ukur = this.context.createAnalyser()); u.fftSize = 32768; s.call(this, u); } return s.call(this, t, ...x); }; }
  });
  const p = await c.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", (e) => ralat.push(e.message)); p.on("response", (r) => r.status() >= 400 && ralat.push(r.url()));
  return { c, p, ralat };
};
const k = (p) => p.evaluate(() => JAWIZ_MUZIK.keadaan());
const aras = (p) => p.evaluate(() => { const a = new Float32Array(32768); __ukur.getFloatTimeDomainData(a); return Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length); });
const bunyi = (p, slug) => p.waitForFunction((s) => { const x = JAWIZ_MUZIK.keadaan(); return x.slug === s && x.bunyi && x.kuat > (s.includes("nota") ? 0.15 : 0.2); }, slug, { timeout: 15000 });
// Playwright dikira sebagai sentuhan sebaik sahaja ia membaca halaman, jadi halaman mencatat keadaannya sendiri dahulu
const sebelumSentuh = async (c, p, alamat) => {
  await c.addInitScript(() => { if (self !== top) return; window.__catat = []; const t = setInterval(() => { if (navigator.userActivation.hasBeenActive) return clearInterval(t); if (window.JAWIZ_MUZIK) __catat.push(JAWIZ_MUZIK.keadaan()); }, 50); });
  await p.goto(base + alamat); await new Promise((r) => setTimeout(r, 2500)); const x = await p.evaluate(() => __catat); assert(x.length > 10, "catatan " + x.length); assert(x.at(-1).slug, "lagu sedia menunggu"); return x.some((y) => y.bunyi);
};
const senang = (p) => p.locator('[data-tahap="senang"]').click();
const pilih = process.argv[2]; let ok = 0; const lulus = (s) => { ok++; console.log("LULUS", s); };
const SEMUA = {
  async game() {
    const senarai = [...arked.entries()], rupa = {};
    await Promise.all([0, 1, 2].map(async () => {
      const { c, p, ralat } = await buka(); await p.goto(base + "/permainan"); await p.waitForSelector(".arkedkad");
      for (let x; (x = senarai.shift()); ) {
        const [i, [slug]] = x; await p.locator(".arkedkad").nth(i).click(); await bunyi(p, slug); await p.waitForTimeout(900);
        const v = await aras(p); assert(v > 0.01 && v < 0.2, slug + " aras " + v);
        const r = await p.evaluate(async ([s, L]) => { // sambungan gelung dalam dekoder pelayar sendiri
          const c = new OfflineAudioContext(1, 1, 44100), b = await c.decodeAudioData(await (await fetch("/g/_muzik/" + s + ".m4a")).arrayBuffer()), d = b.getChannelData(0), n = 3000, a = Math.round(0.15 * 44100), z = Math.round((0.15 + L) * 44100); const cor = (g) => { let xy = 0, xx = 0, yy = 0; for (let j = -n; j < n; j++) { const u = d[a + j], w = d[z + j + g]; xy += u * w; xx += u * u; yy += w * w; } return xy / Math.sqrt(xx * yy); }; let anjak = 0, mirip = 0; for (let g = -60; g <= 60; g++) if (cor(g) > mirip) [mirip, anjak] = [cor(g), g];
          const h = []; for (let q = 0; q < 24; q++) { let e = 0; for (let j = 0; j < 8000; j++) { const u = d[a + q * 20000 + j]; e += u * u; } h.push(Math.round(Math.sqrt(e / 8000) * 1000)); }
          return { mirip, anjak, lompat: Math.abs(d[z - 1] - d[a]), h: h.join() }; }, [slug, panjang[slug]]);
        assert(r.mirip > 0.9 && r.anjak === 0 && r.lompat < 0.1, slug + " sambungan " + JSON.stringify(r)); rupa[slug] = r.h;
        assert.equal(ralat.length, 0, slug + ralat); await p.locator(".arkedbar button").first().click(); await p.waitForSelector(".arkedkad"); assert.equal((await k(p)).bunyi, false, slug + " berhenti apabila keluar");
      } await c.close();
    })); assert.equal(new Set(Object.values(rupa)).size, 22, "22 lagu berbeza"); lulus("22 game: lagu sendiri, berbunyi, gelung halus, berhenti apabila keluar");
  },
  // Setiap kuiz, permainan belajar dan nota dalam setiap bab: lagu betul, benar-benar berbunyi, ada suis, senyap apabila keluar
  async belajar() {
    const senarai = [...book], kira = {};
    await Promise.all([0, 1, 2].map(async () => {
      const { c, p, ralat } = await buka(); await p.goto(base + "/bab"); await p.waitForSelector("main h1"); await p.locator("h1").click(); // sentuhan pertama
      const pergi = (path) => p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate")); }, path);
      for (let b; (b = senarai.shift()); ) {
        const eja = b.pairs.filter((x) => /^\p{Script=Arabic}{2,}$/u.test(x[1])).length;
        for (const [alamat, lagu] of [["kuiz", "kuiz-" + (((b.id - 1) % 3) + 1)], ["main/cari-planet", "cari-planet"], ["main/padan-bintang", "padan-bintang"], ["main/susun-huruf", eja ? "susun-huruf" : "padan-bintang"], ["main/tekap-jawi", "tekap-jawi"], ["nota/1", "nota-jawi"]]) {
          await pergi("/bab/" + b.id + "/" + alamat); await p.waitForSelector(".tools .muzik");
          if (alamat === "main/susun-huruf" && !eja) assert.match(await p.innerText("h1"), /Padan/);
          else if (alamat === "main/susun-huruf" && /Padan/.test(await p.innerText("h1"))) { await bunyi(p, "padan-bintang"); continue; }
          await bunyi(p, lagu); await p.waitForFunction(() => { const a = new Float32Array(8192); __ukur.getFloatTimeDomainData(a); return a.some((v) => Math.abs(v) > 0.004); });
          assert.equal(await p.locator(".tools .muzik").getAttribute("aria-label"), "Matikan muzik"); kira[lagu] = (kira[lagu] || 0) + 1;
        }
        await pergi("/bab/" + b.id); await p.waitForFunction(() => !JAWIZ_MUZIK.keadaan().bunyi); assert.equal(await p.locator(".muzik").count(), 0);
      }
      assert.equal(ralat.length, 0, ralat.join()); await c.close();
    })); assert.deepEqual(Object.keys(kira).sort(), [...BELAJAR].sort()); lulus("22 bab: kuiz, 4 permainan belajar dan nota berbunyi " + JSON.stringify(kira));
  },
  async lagubelajar() { // fail lagu baharu: gelung halus, aras, berbeza
    const { c, p } = await buka(); await p.goto(base + "/bab"); const rupa = new Set();
    for (const s of BELAJAR) { const r = await p.evaluate(async ([s, L]) => { const c = new OfflineAudioContext(1, 1, 44100), d = (await c.decodeAudioData(await (await fetch("/g/_muzik/" + s + ".m4a")).arrayBuffer())).getChannelData(0), n = 3000, a = Math.round(0.15 * 44100), z = Math.round((0.15 + L) * 44100); let xy = 0, xx = 0, yy = 0; for (let j = -n; j < n; j++) { const u = d[a + j], w = d[z + j]; xy += u * w; xx += u * u; yy += w * w; } let e = 0, m = 0; for (const v of d) { e += v * v; m = Math.max(m, Math.abs(v)); } return { mirip: xy / Math.sqrt(xx * yy), lompat: Math.abs(d[z - 1] - d[a]), rms: Math.sqrt(e / d.length), m, h: d.slice(200000, 200400).join() }; }, [s, panjang[s]]); assert(r.mirip > 0.9 && r.lompat < 0.1 && r.rms > 0.05 && r.rms < 0.2 && r.m <= 1, s + JSON.stringify({ ...r, h: 0 })); rupa.add(r.h); }
    assert.equal(rupa.size, 8); await c.close(); lulus("8 lagu belajar: gelung halus, aras sama, berbeza");
  },
  async suisbelajar() {
    const { c, p, ralat } = await buka(); const turun = []; p.on("request", (r) => r.url().includes("_muzik") && turun.push(r.url().split("/").pop()));
    // pautan terus: tiada bunyi sebelum sentuhan
    assert.equal(await sebelumSentuh(c, p, "/bab/3/kuiz"), false); await p.waitForSelector(".option");
    await p.locator(".panel h2").click(); await bunyi(p, "kuiz-3"); const s = p.locator(".tools .muzik");
    // jawab semua: muzik perlahan di keputusan, naik semula apabila cuba lagi, dan lagu tidak bermula semula
    const kuiz = book[2].quiz; for (let i = 0; i < kuiz.length; i++) { const t = await p.textContent(".panel h2"), q = kuiz.find((a) => a.q === t); await p.locator(".option span").getByText(q.options[q.answer], { exact: true }).click(); await p.locator(".feedback .primary").click(); }
    await p.waitForSelector(".win"); await p.waitForFunction(() => { const x = JAWIZ_MUZIK.keadaan(); return x.bunyi && x.kuat < 0.13; });
    await p.locator(".twins .soft").first().click(); await p.waitForSelector(".option"); await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat > 0.25); assert.equal(turun.length, 1, "lagu tidak dimuat semula " + turun);
    // suis: mati, kekal mati di skrin lain dan selepas muat semula, tiada muat turun
    await s.click(); await p.waitForFunction(() => !JAWIZ_MUZIK.keadaan().bunyi); assert.equal(await s.getAttribute("aria-pressed"), "false"); assert.match(await p.innerText(".pesan"), /Muzik dimatikan/);
    const n = turun.length; await p.goto(base + "/bab/4/main/cari-planet"); await p.waitForSelector(".tools .muzik.mati"); await p.locator(".panel h2").click(); await p.waitForTimeout(400); assert.equal(turun.length, n);
    await p.goto(base + "/bab/5/main/hujan-jawi"); await p.waitForSelector(".arkedbar .muzik.mati"); // pilihan dikongsi dengan game bab
    await p.locator(".arkedbar .muzik").click(); await bunyi(p, "hujan-jawi"); await p.goto(base + "/bab/5/nota/1"); await p.waitForSelector(".tools .muzik:not(.mati)"); await p.locator(".panel h2").first().click(); await bunyi(p, "nota-jawi");
    // topik seterusnya: lagu nota bersambung
    const n2 = turun.length; await p.locator(".steps button").nth(1).click(); await p.waitForFunction(() => location.pathname.endsWith("/nota/2")); await p.waitForTimeout(300); assert.equal((await k(p)).bunyi, true); assert.equal(turun.length, n2, "lagu nota tidak diulang");
    // butang pembesar suara: semua senyap, kemudian kembali
    const bisu = p.locator(".soundtool button"); await bisu.click(); await p.waitForFunction(() => !JAWIZ_MUZIK.keadaan().bunyi); await p.waitForSelector(".tools .muzik.mati"); await bisu.click(); await bunyi(p, "nota-jawi");
    await bisu.click(); await p.goto(base + "/bab/6/main/tekap-jawi"); await p.waitForSelector(".tools .muzik.mati"); await s.click(); await bunyi(p, "tekap-jawi"); assert.equal(await p.evaluate(() => localStorage.mute), "0"); assert.equal(await bisu.getAttribute("aria-label"), "Matikan bunyi");
    // tekan suis berkali-kali: tiada lagu bertindih
    const n3 = turun.length; for (let i = 0; i < 6; i++) await s.click(); await bunyi(p, "tekap-jawi"); assert.equal(turun.length, n3);
    assert.equal(ralat.length, 0, ralat.join()); await c.close(); lulus("suis di kuiz, permainan belajar dan nota; pilihan dikongsi dengan game");
  },
  async sebutan() { // butang Dengar: muzik mengalah kepada suara
    const { c, p } = await buka(); await c.addInitScript(() => { const v = { lang: "ms-MY", name: "Ujian" }; Object.defineProperty(speechSynthesis, "getVoices", { value: () => [v] }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; Object.defineProperty(speechSynthesis, "speak", { value: (u) => { window.__u = u; } }); });
    // huruf tunggal (Bab 1): rakaman nama huruf dalam aplikasi, bukan suara peranti
    await p.goto(base + "/bab/1/main/cari-planet"); await senang(p); await p.locator(".panel h2").click(); await bunyi(p, "cari-planet"); await p.getByRole("button", { name: "Dengar" }).click(); await p.waitForFunction(() => window.JAWIZ_SEBUT === 1 && JAWIZ_MUZIK.keadaan().kuat < 0.2); assert.equal(await p.evaluate(() => typeof __u), "undefined"); await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat > 0.25);
    // suku kata dan perkataan: rakaman JawiZ juga, bukan suara peranti
    await p.goto(base + "/bab/7/main/cari-planet"); await senang(p); await p.locator(".panel h2").click(); await bunyi(p, "cari-planet"); await p.getByRole("button", { name: "Dengar" }).click(); await p.waitForFunction(() => window.JAWIZ_SEBUT === 1 && JAWIZ_MUZIK.keadaan().kuat < 0.2); assert.equal(await p.evaluate(() => typeof __u), "undefined"); await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat > 0.25); await c.close(); lulus("muzik perlahan semasa perkataan disebut");
  },
  async lebarbelajar() {
    await Promise.all([[320, 568], [360, 740], [375, 667], [390, 844], [430, 932], [768, 1024], [1280, 800], [844, 390]].map(async ([w, h]) => { const { c, p } = await buka(w, h);
      for (const path of ["/bab/16/kuiz", "/bab/16/main/susun-huruf", "/bab/16/nota/1"]) { await p.goto(base + path); await p.waitForSelector(".tools .muzik"); const r = await p.evaluate(() => { const q = [...document.querySelectorAll(".bar .kembali, .bar .tools button")].map((e) => e.getBoundingClientRect()).filter((e) => e.width).sort((a, b) => a.left - b.left), m = document.querySelector(".tools .muzik").getBoundingClientRect(); return { tindih: q.some((x, i) => i && q[i - 1].right > x.left + 0.5), kanan: innerWidth - q.at(-1).right, w: m.width, h: m.height, over: document.documentElement.scrollWidth - innerWidth, potong: (() => { const k = document.querySelector(".bar .kembali"), g = document.createRange(); g.selectNodeContents(k.querySelector("span")); return g.getBoundingClientRect().right - k.getBoundingClientRect().right; })(), tinggi: document.querySelector(".bar .kembali").offsetHeight }; });
        assert(!r.tindih && r.kanan >= 0 && r.over <= 0 && r.w >= 40 && r.h >= 40 && r.potong < 0 && r.tinggi < 62, w + path + JSON.stringify(r)); if (process.env.S && path.endsWith("kuiz")) await p.screenshot({ path: process.env.S + "/mb-" + w + ".png" }); } await c.close(); })); lulus("bar atas kuiz dan nota pada lapan saiz skrin");
  },
  async suis() {
    const { c, p, ralat } = await buka(); await p.goto(base + "/permainan"); await p.locator(".arkedkad").nth(4).click(); await bunyi(p, "hujan-jawi");
    const s = p.locator(".arkedbar .muzik"); assert.equal(await s.getAttribute("aria-label"), "Matikan muzik"); await s.click(); await p.waitForFunction(() => !JAWIZ_MUZIK.keadaan().bunyi); assert.equal(await s.getAttribute("aria-pressed"), "false");
    // kekal mati untuk game lain dan selepas muat semula, dan lagu tidak dimuat turun
    const turun = []; p.on("request", (r) => r.url().includes("_muzik") && turun.push(r.url()));
    await p.locator(".arkedbar button").first().click(); await p.locator(".arkedkad").nth(8).click(); await p.waitForTimeout(700); assert.equal((await k(p)).bunyi, false); await p.reload(); await p.waitForSelector(".arkedbar .muzik.mati"); await p.waitForTimeout(500); assert.equal(turun.length, 0);
    await s.click(); await bunyi(p, "pancing-jawi"); assert.equal(turun.length, 1); assert.equal(await s.getAttribute("aria-label"), "Matikan muzik");
    // bunyi JawiZ dimatikan: muzik turut senyap, suis muzik menghidupkan semula
    await p.locator(".arkedbar button").first().click(); await p.waitForSelector(".arkedkad"); await p.getByRole("button", { name: "Matikan bunyi" }).first().click(); await p.locator(".arkedkad").nth(0).click(); await p.waitForSelector(".arkedbar .muzik.mati"); assert.equal((await k(p)).bunyi, false); await s.click(); await bunyi(p, "gelembung-jawi");
    await p.locator(".arkedbar button").first().click(); await p.waitForSelector(".arkedkad"); assert.equal(await p.getByRole("button", { name: "Matikan bunyi" }).count() > 0, true);
    // tekan pantas masuk keluar: tiada lagu tertinggal
    for (let i = 0; i < 4; i++) { await p.locator(".arkedkad").nth(i).click(); await p.waitForSelector(".arkedbar"); await p.locator(".arkedbar button").first().click(); await p.waitForSelector(".arkedkad"); } await p.waitForTimeout(900); assert.equal((await k(p)).bunyi, false); assert.equal((await k(p)).jalan, false);
    assert.equal(ralat.length, 0, ralat.join()); await c.close(); lulus("suis hidup/mati, ingatan, bisu, keluar masuk pantas");
  },
  async sentuhan() { // pautan terus: tiada sentuhan lagi, mula apabila game disentuh
    const { c, p } = await buka(); const awal = await sebelumSentuh(c, p, "/bab/5/main/hujan-jawi"); assert.equal(awal, false); await senang(p); const f = await (await p.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForSelector("#bMula"); await f.locator("#bMula").click(); await bunyi(p, "hujan-jawi");
    const penuh = (await k(p)).kuat; await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat > 0.4); await f.evaluate(async () => { const g = __game; for (let i = 0; i < 400 && !(window.__arked || []).some((m) => m.jenis === "tamat"); i++) { g.jawabUji(true); g.langkah(0.4); await new Promise((r) => setTimeout(r, 5)); } });
    await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat < 0.2); await f.locator("#bLagi").click(); await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().kuat > 0.38); await c.close(); lulus("sentuhan pertama dalam game membuka muzik (sebelum itu " + awal + "), perlahan di skrin keputusan, naik semula");
  },
  async lama() { // muzik sintesis asal tidak bertindih; masih ada jika game dibuka sendirian
    const { c, p } = await buka(); const MULA = { "lastik-jawi": "document.querySelector('#menu button:not([disabled])')", "pengembaraan-jawi": "document.querySelector('[data-d]')", "bola-jawi": "document.querySelector('[data-d]')", "labirin-jawi": "document.querySelector('[data-lv]')" };
    for (const s of ["kilat-jawi", "turbo-jawi", "pinball-jawi"]) { const i = arked.findIndex((a) => a[0] === s); await p.goto(base + "/bab/" + (i + 1) + "/main/" + s); await senang(p); const f = await (await p.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForFunction(() => window.__game && document.readyState === "complete"); await f.locator("body").click({ position: { x: 5, y: 5 } }); await p.waitForTimeout(1200); const n = await f.evaluate(() => __osc); await p.waitForTimeout(1500); assert((await f.evaluate(() => __osc)) - n < 6, s + " masih memainkan muzik lama"); }
    for (const s of Object.keys(MULA)) { const i = arked.findIndex((a) => a[0] === s); await p.goto(base + "/bab/" + (i + 1) + "/main/" + s); await senang(p); const f = await (await p.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForLoadState(); assert.equal(await f.evaluate(() => JAWI.muzikLuar), true); }
    await p.goto(base + "/g/hujan-jawi/?bab=5"); assert.equal(await p.evaluate(() => JAWI.muzikLuar), false); await c.close(); lulus("muzik sintesis lama tidak bertindih");
  },
  async irama() {
    const { c, p } = await buka(); await p.goto(base + "/permainan"); await p.locator(".arkedkad").nth(12).click(); await bunyi(p, "irama-jawi"); const a = await p.evaluate(async () => { const x = JAWIZ_MUZIK.saat(); await new Promise((r) => setTimeout(r, 1000)); return JAWIZ_MUZIK.saat() - x; }); assert(Math.abs(a - 1) < 0.12, "jam lagu " + a);
    assert(Math.abs(panjang["irama-jawi"] / 0.42 - 96) < 1e-3); await c.close(); lulus("Irama Dewan ikut jam lagu, 96 ketukan 0.42 saat");
  },
  async lebar() {
    for (const [w, h] of [[320, 568], [360, 740], [390, 844], [768, 1024], [1280, 800], [1920, 1080], [844, 390]]) { const { c, p } = await buka(w, h); await p.goto(base + "/bab/14/main/turbo-jawi"); await p.waitForSelector(".arkedbar .muzik");
      const r = await p.evaluate(() => { const q = [...document.querySelectorAll(".arkedbar > button, .arkedbar > b, .arkedkanan > *")].map((e) => [e.className || e.tagName, e.getBoundingClientRect()]).filter((e) => e[1].width); let t = []; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (q[i][1].right > q[j][1].left + 0.5 && q[j][1].right > q[i][1].left + 0.5) t.push(q[i][0] + "/" + q[j][0]); const m = document.querySelector(".muzik").getBoundingClientRect(); return { t, w: m.width, h: m.height, kanan: innerWidth - m.right, tinggi: document.querySelector(".arkedbar").offsetHeight, over: document.documentElement.scrollWidth - innerWidth }; });
      assert(!r.t.length && r.w >= 44 && r.h >= 44 && r.kanan >= 0 && r.over <= 0, w + JSON.stringify(r)); if (process.env.S) { await p.waitForTimeout(1500); await p.screenshot({ path: process.env.S + "/mz-" + w + ".png" }); if (w === 390) { await p.locator(".muzik").click(); await p.screenshot({ path: process.env.S + "/mz-390-mati.png", clip: { x: 0, y: 0, width: 390, height: 60 } }); } } await c.close(); }
    lulus("bar atas pada tujuh saiz skrin");
  },
  async luartalian() { // game yang pernah dimainkan tetap bermuzik tanpa Internet
    const { c, p } = await buka(390, 844, "allow"); await p.goto(base + "/permainan"); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller); await p.locator(".arkedkad").nth(4).click(); await bunyi(p, "hujan-jawi"); await p.waitForTimeout(500); await p.locator(".arkedbar button").first().click(); await c.setOffline(true); await p.locator(".arkedkad").nth(4).click(); await bunyi(p, "hujan-jawi"); await p.locator(".arkedbar button").first().click();
    await p.locator(".arkedkad").nth(5).click(); await p.waitForFunction(() => JAWIZ_MUZIK.keadaan().gagal); await p.waitForSelector(".arkedbar .muzik"); await c.close(); lulus("luar talian");
  },
};
try { const r = await Promise.allSettled((pilih ? [pilih] : Object.keys(SEMUA)).map((n) => SEMUA[n]().catch((e) => { console.log("GAGAL", n, e.message.slice(0, 500)); throw e; }))); process.exitCode = r.some((x) => x.status === "rejected") ? 1 : 0; console.log(ok + "/" + r.length + " bahagian lulus"); } finally { await b.close(); }
