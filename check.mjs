// npm test menjalankan semua bahagian serentak (2 hingga 4 proses, ikut beban komputer). Satu bahagian sahaja: node check.mjs kembali
import { bukaTetamu } from "./uji-tetamu.mjs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import os from "node:os";
const base = process.env.URL || "http://localhost:4612";
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const parts = ["panduan", "game-0", "game-1", "game-2", "main", "kembali", "alur", "skrin-0", "skrin-1", "skrin-2", "skrin-3", "lebar-320", "lebar-390", "lebar-768", "lebar-1000", "lebar-1280", "luartalian", "data"];
const part = process.argv[2];
if (!part) {
  const t = Date.now(), queue = [...parts]; let bad = 0;
  await Promise.all(Array.from({ length: Math.max(2, Math.min(4, Math.round(os.cpus().length - os.loadavg()[0] / 2))) }, async () => {
    for (let x; (x = queue.shift()); )
      await new Promise((ok) => {
        let out = ""; const c = spawn(process.execPath, ["check.mjs", x], { env: process.env });
        c.stdout.on("data", (d) => (out += d)); c.stderr.on("data", (d) => (out += d));
        c.on("close", (code) => { if (code) bad++; console.log(code ? "GAGAL" : "LULUS", x, out.trim().slice(0, code ? 1500 : 200)); ok(); });
      });
  }));
  console.log(bad ? bad + " bahagian gagal" : "Semua lulus", Math.round((Date.now() - t) / 1000) + "s");
  process.exit(bad ? 1 : 0);
}
if (part === "data") {
  let sum = 0; assert.equal(book.length, 22);
  for (const [i, b] of book.entries()) {
    assert.equal(b.id, i + 1);
    for (const j of [0, 1]) assert.equal(new Set(b.pairs.map((a) => a[j])).size, b.pairs.length);
    for (const q of b.quiz) { assert(q.why && q.options[q.answer]); assert.equal(new Set(q.options).size, 3); }
    for (const f of [b.id, "skema-" + b.id]) assert(fs.readFileSync("dist/pdf/" + f + ".pdf").toString("ascii", 0, 4) === "%PDF");
    const helai = fs.readFileSync("dist/pdf/" + b.id + ".pdf", "latin1").match(/\/Type \/Page\b/g).length;
    assert(helai >= 5 && helai <= 10 && helai === JSON.parse(fs.readFileSync("src/lembaran.json"))[b.id], "halaman lembaran bab " + b.id);
    sum += b.sections.length;
  }
  console.log(sum, "topik"); process.exit(0);
}
const browser = await chromium.launch({ channel: "chrome" });
const width = part.startsWith("lebar") ? +part.split("-")[1] : 390;
const ctx = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce", serviceWorkers: part === "luartalian" ? "allow" : "block" });
await bukaTetamu(ctx);
// Ujian tetamu: Supabase tiruan yang kosong. Log masuk Google diuji dalam check-akaun.mjs
if (part !== "luartalian") {
  await ctx.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'window.JAWIZ_CONFIG={supabaseUrl:"https://contoh.supabase.co",supabaseKey:"kunci-ujian"}' }));
  await ctx.route("https://contoh.supabase.co/**", (r) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: r.request().url().includes("/settings") ? '{"external":{"google":false}}' : "[]" }));
}
const p = await ctx.newPage(), errors = [];
p.setDefaultTimeout(8000);
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => { if (r.status() >= 400) errors.push(r.url()); });
const click = (s) => p.locator(s).first().click();
const at = (path) => p.waitForFunction((x) => (x.endsWith("*") ? location.pathname.startsWith(x.slice(0, -1)) : location.pathname === x), path);
const seed = (extra = {}) => p.addInitScript((x) => { if (location.protocol === "about:") return; localStorage["jawiz.guest"] ||= JSON.stringify({ profile: { name: "Aina" }, ...x }); }, extra);
// tukar halaman tanpa muat semula, seperti pautan dalam aplikasi
const goto = async (path) => { await p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate")); }, path); await p.waitForTimeout(30); };
const check = async () => {
  await p.waitForSelector("main h1, .hero h1"); await p.waitForFunction(() => !document.querySelector(".muat"));
  const e = await p.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    noname: [...document.querySelectorAll("button,a")].filter((b) => b.checkVisibility() && !(b.innerText.trim() || b.getAttribute("aria-label"))).map((b) => b.outerHTML.slice(0, 90)),
    lost: document.body.innerText.includes("Alamat ini tiada") || document.body.innerText.includes("tersangkut"),
  }));
  if (e.over > 0 || e.broken.length || e.noname.length || e.lost) throw Error("susun atur " + p.url() + " " + JSON.stringify(e));
};
const B3 = "/bab/3-sambung-huruf-jawi", B1 = "/bab/1-huruf-jawi-tunggal";
const backLabel = async () => (await p.locator(".kembali span").innerText()).replace(/\s+/g, " ").trim();
if (part === "alur") {
  // pautan terus dikekalkan selepas pendaftaran murid
  await p.goto(base + "/bab/7"); await click(".tetamu");
  await p.locator(".tuju").waitFor();
  await p.goBack(); await click(".tetamu");
  await click(".avatars button"); await p.fill("input", "Muhammad Afiq"); await click(".welcome .lime");
  await at("/bab/7-penggunaan-huruf-k-dan-hukum-ka-ga"); await check();
  await goto("/"); await check();
  assert((await p.locator(".hero").evaluate((e) => getComputedStyle(e).backgroundImage)).includes("lelaki"));
  // carian kekal selepas kembali
  await click(".c0"); await p.fill(".search input", "kata majmuk"); await click(".stack .row");
  assert.equal(await backLabel(), "Kembali ke Nota Interaktif");
  await click(".kembali"); await p.waitForSelector(".search"); assert.equal(await p.inputValue(".search input"), "kata majmuk");
  await p.fill(".search input", "zzz"); await p.getByText("Tunjuk semua bab").click(); assert.equal(await p.locator(".stack .row").count(), 22);
  await p.locator(".filters button").nth(4).click(); assert.equal(await p.locator(".stack .row").count(), 4);
  // profil
  await click(".kid"); await p.fill(".input", "Aina"); await click(".primary"); await p.waitForSelector(".hero"); await p.reload(); await p.waitForSelector(".hero");
  assert.equal(await p.innerText(".kid"), "Aina");
  await p.getByLabel("Matikan bunyi").click(); assert.equal(await p.evaluate(() => localStorage.mute), "1"); await p.getByLabel("Hidupkan bunyi").click();
  // baca semua topik Bab 1
  await click(".hero .lime"); await at(B1); await click(".story .lime");
  for (let i = 0; i < 5; i++) {
    await at(B1 + "/nota/" + (i + 1));
    if (i === 0) {
      await click(".examples button"); await p.waitForSelector(".zoom[open]"); await p.getByLabel("Kad contoh seterusnya").click();
      assert.equal(await p.textContent(".zoomcard h2"), "Ba"); await p.getByLabel("Tutup kad").click(); await p.waitForSelector(".zoom", { state: "detached" });
      await click(".exhead .soft"); assert.equal(await p.locator(".examples button span").first().textContent(), "?");
      await click(".examples button"); assert.equal(await p.locator(".examples button span").first().textContent(), "Alif");
    }
    if (i === 1) { await click(".try"); await click(".workfoot button:last-child"); assert.equal(await p.locator(".recall").count(), 1); }
    await click(".dock .lime");
  }
  await at(B1 + "/main"); await click(".kembali"); await at(B1); assert.equal(await p.locator(".topic.done").count(), 5);
  await goto("/"); assert.equal(await p.locator(".missions .done").count(), 1);
  // padam kemajuan meminta pengesahan
  await goto("/profil"); p.once("dialog", (d) => d.dismiss()); await click(".danger"); assert(await p.evaluate(() => JSON.parse(localStorage["jawiz.guest"]).profile));
  p.once("dialog", (d) => d.accept()); await click(".danger"); await p.locator(".tetamu").waitFor();
}
if (part === "kembali") {
  await seed(); await p.goto(base + "/bab/3");
  await at(B3); // alamat pendek → penuh
  // butang kembali daripada pautan terus pergi ke induk
  for (const [from, label, to] of [["/kuiz", "Kembali ke Bab 3", B3], ["/main/cari-planet", "Kembali ke Permainan", B3 + "/main"], ["/nota/2", "Kembali ke Bab 3", B3], ["/video", "Kembali ke Bab 3", B3]]) {
    await p.goto("about:blank"); await p.goto(base + B3 + from); await p.waitForSelector(".kembali"); assert.equal(await backLabel(), label); await click(".kembali"); await at(to);
  }
  // alamat lama
  for (const [old, now] of [["/#nota/3/1", B3 + "/nota/2"], ["/#bab/3", B3], ["/#edu", "/bab"], ["/#cari/3", B3 + "/main/cari-planet"], ["/#pdf", "/lembaran"]]) { await p.goto("about:blank"); await p.goto(base + old); await at(now); await check(); }
  // halaman tiada
  for (const bad of ["/bab/99", "/xyz", "/bab/3/nota/77", "/panduan/x", "/%E0%A4%A"]) {
    if (bad.includes("%E0")) continue;
    await p.goto(base + bad); await p.getByText("Alamat ini tiada").waitFor();
  }
  // keluar semasa kuiz: butang kembali, menu telefon, dan butang back pelayar
  await p.goto(base + "/bab"); await p.locator(".stack .row").nth(2).click(); await at(B3); await p.locator(".stage", { hasText: "Kuiz Jawi" }).click(); await at(B3 + "/kuiz");
  await click(".kembali"); await at(B3); await p.locator(".stage", { hasText: "Kuiz Jawi" }).click(); // belum mula: tiada amaran
  const answer = async () => { const t = await p.textContent(".panel h2"), q = book[2].quiz.find((a) => a.q === t); await p.locator(".option span").getByText(q.options[q.answer], { exact: true }).click(); await click(".feedback .primary"); };
  await answer(); await click(".kembali"); await p.waitForSelector(".sheet"); await p.getByText("Teruskan bermain").click(); await p.getByText("Soalan 2 / 6").waitFor(); assert.equal(new URL(p.url()).pathname, B3 + "/kuiz");
  await p.goBack(); await p.waitForSelector(".sheet"); await p.getByText("Teruskan bermain").click(); await p.getByText("Soalan 2 / 6").waitFor(); await at(B3 + "/kuiz");
  await p.goBack(); await p.waitForSelector(".sheet"); await p.getByText("Ya, keluar").click(); await at(B3); await p.waitForSelector(".story"); assert.equal(await p.locator(".sheet").count(), 0);
  await p.goForward(); await at(B3 + "/kuiz"); await p.goBack(); await at(B3);
  await click(".kembali"); await at("/bab"); await click(".kembali"); await at("/"); await p.waitForSelector(".hero");
  // mod ibu bapa, guru dan kod kelas sudah tiada: pautan lama dibuka di tempat paling hampir
  for (const [old, now] of [["/guru", "/panduan"], ["/guru/murid/4", "/panduan"], ["/ibu-bapa", "/hasil"], ["/masuk", "/profil"], ["/panduan/murid", "/panduan/belajar"], ["/panduan/guru", "/panduan"], ["/#guru", "/panduan"], ["/#ibu", "/hasil"]]) { await p.goto("about:blank"); await p.goto(base + old); await at(now); await check(); }
  for (const r of ["/", "/profil", "/hasil", "/panduan", "/panduan/belajar", "/panduan/akaun", "/panduan/soalan"]) { await goto(r); await check(); assert.doesNotMatch(await p.locator("body").innerText(), /ibu bapa|guru|cikgu|kod kelas|\banak\b/i); }
  // jejak halaman dan kedudukan skrol
  await p.goto(base + "/bab"); await p.waitForSelector(".stack .row"); const row = p.locator(".stack .row").nth(17); await row.scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await row.click(); await at("/bab/18*"); assert.equal(await p.evaluate(() => scrollY), 0); await p.goBack(); await p.waitForFunction((y) => Math.abs(scrollY - y) < 4, y);
  await p.goto(base + B3 + "/main"); await p.locator(".jejak button", { hasText: "Nota Interaktif" }).click(); await at("/bab");
  assert.equal(await p.title(), "Nota Interaktif • JawiZ");
}
if (part.startsWith("skrin")) {
  await seed(); await p.goto(base); await p.waitForSelector(".hero"); let n = 0;
  for (const b of book.filter((b) => b.id % 4 === +part.slice(-1))) {
    for (let i = 0; i < b.sections.length; i++) {
      await goto("/bab/" + b.id + "/nota/" + (i + 1)); await p.waitForSelector(".copy"); assert.equal(await p.locator(".lesson > h2").textContent(), b.sections[i].title);
      await p.evaluate(() => document.querySelector(".examples + .soft")?.click()); await check(); n++;
    }
    for (const x of ["", "/main", "/main/padan-bintang", "/main/cari-planet", "/main/susun-huruf", "/main/tekap-jawi", "/kuiz", "/video"]) { await goto("/bab/" + b.id + x); await check(); assert((await p.title()).includes("Bab " + b.id)); n++; }
  }
  console.log(n, "skrin");
}
if (part === "main") {
  await seed(); await p.goto(base + B1 + "/kuiz"); await p.waitForSelector(".option");
  const quiz = async (b, wrongAt = -1, twice = false) => {
    for (let i = 0; i < b.quiz.length; i++) {
      const t = await p.textContent(".panel h2"), q = b.quiz.find((a) => a.q === t), opt = (x) => p.locator(".option span").getByText(x, { exact: true });
      if (i === wrongAt) { const w = q.options.filter((_, k) => k !== q.answer); await opt(w[0]).click(); await p.getByText("cuba sekali lagi").waitFor(); assert.equal(await p.locator(".feedback").count(), 0); await opt(twice ? w[1] : q.options[q.answer]).click(); await p.getByText(twice ? "Mari semak" : "Betul pada cubaan kedua").waitFor(); }
      else await opt(q.options[q.answer]).click();
      await click(".feedback .primary");
    }
    await p.waitForSelector(".win");
  };
  await quiz(book[0]); await p.getByText("Pelekat baharu!").waitFor(); await p.getByText("Lihat bab").click(); await at(B1);
  await goto("/bab/3/kuiz"); await p.waitForSelector(".option"); await quiz(book[2], 1); await p.getByText("Semak semula 1 soalan").waitFor(); assert.equal(await p.locator(".bigstars .on").count(), 2);
  await p.getByText("Cuba kuiz sekali lagi").click(); await p.getByText("Soalan 1 / 6").waitFor(); await quiz(book[2], 0, true);
  const tahap = (x) => click('[data-tahap="' + x + '"]');
  // padan bermula dengan kad Jawi
  await goto("/bab/2/main/padan-bintang"); await tahap("pertengahan"); await p.waitForSelector(".matches");
  for (let i = 0; i < 5; i++) { const left = p.locator(".matches button:nth-child(odd)").nth(i), v = await left.textContent(), jawi = book[1].pairs.find((a) => a[0] === v)[1], right = p.locator(".matches").getByText(jawi, { exact: true }); if (i % 2) { await right.click(); await left.click(); } else { await left.click(); await right.click(); } }
  await p.waitForSelector(".win");
  // susun: satu silap, kemudian betul
  await goto("/bab/5/main/susun-huruf"); await tahap("pertengahan"); await p.waitForSelector(".tiles");
  const spell = async (w) => { for (const x of w) await p.locator(".tiles").getByText(x, { exact: true }).and(p.locator(":enabled")).first().click(); await click(".panel .primary"); };
  for (let i = 0; i < 5; i++) {
    const h = await p.textContent(".panel h2"), w = book[4].pairs.find((a) => h.includes("“" + a[0] + "”"))[1];
    if (i === 0) { await spell([...w].reverse()); if (await p.locator(".cuba").count()) { assert.equal(await p.locator(".feedback").count(), 0); await spell(w); await p.getByText("Betul pada cubaan kedua").waitFor(); } } else await spell(w);
    await click(".feedback .primary");
  }
  await p.waitForSelector(".win");
  await goto("/bab/6/main/cari-planet"); await tahap("pertengahan"); await p.waitForSelector(".sky"); assert.equal(await p.locator(".sky button").count(), 4);
  for (let i = 0; i < 5; i++) { const h = await p.textContent(".hunt h2"), w = book[5].pairs.find((a) => h.includes("“" + a[0] + "”"))[1]; await p.locator(".sky").getByText(w, { exact: true }).click(); await click(".feedback .primary"); }
  await p.waitForSelector(".win");
  // tekap: kosong, separuh, penuh
  await goto("/bab/9/main/tekap-jawi"); await tahap("pertengahan"); await p.waitForSelector(".paper"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await click(".panel .primary"); await p.getByText("Tulis dahulu").waitFor();
  let box = await p.locator(".paper").boundingBox();
  await p.mouse.move(box.x + 30, box.y + 30); await p.mouse.down(); await p.mouse.move(box.x + 60, box.y + 34); await p.mouse.up(); await click(".panel .primary"); await p.getByText("belum ditekap").waitFor(); await click(".panel .soft");
  const runs = await p.evaluate(() => { const d = document.querySelector(".paper canvas").getContext("2d").getImageData(0, 0, 900, 400).data, out = []; for (let y = 8; y < 400; y += 12) { let s = -1; for (let x = 0; x < 900; x++) { const on = d[(y * 900 + x) * 4 + 3] > 90; if (on && s < 0) s = x; if (!on && s >= 0) out.push([s, x, y]), (s = -1); } } return out; });
  box = await p.locator(".paper").boundingBox(); const k = box.width / 900;
  for (const [a, b, y] of runs) { await p.mouse.move(box.x + a * k, box.y + y * k); await p.mouse.down(); await p.mouse.move(box.x + b * k, box.y + y * k); await p.mouse.up(); }
  await click(".panel .primary"); await p.locator(".praise").waitFor(); await goto("/bab/9"); await p.locator(".stage.done", { hasText: "Main" }).waitFor();
  await goto("/hasil"); assert.equal(await p.locator(".album .earned").count(), 1);
}
if (part.startsWith("lebar")) {
  await seed({ kuiz2: { id: 2, mode: "kuiz", hits: 2, total: 6, stars: 1, tries: 1, date: Date.now() } }); await p.goto(base); await p.waitForSelector(".hero"); await check();
  for (const r of ["/", "/bab", "/permainan", "/lembaran", "/video", "/profil", "/hasil", "/panduan", "/panduan/belajar", "/panduan/akaun", "/panduan/pasang", "/panduan/soalan", "/bab/5/main", "/bab/7", "/bab/11/nota/2", "/bab/22/main/padan-bintang", "/bab/20/kuiz", "/bab/6/main/cari-planet", "/bab/13/main/susun-huruf"]) {
    await goto(r); await check();
    // sasaran sentuh utama sekurang-kurangnya 40 px dan tidak bertindih
    const small = await p.evaluate(() => [...document.querySelectorAll(".bar button, nav button, header button, main .lime, main .primary, main .soft, main .row")].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed").map((e) => [e.getBoundingClientRect(), e]).filter(([r]) => r.width && r.height < 39.5).map(([r, e]) => e.className + "|" + e.innerText.slice(0, 20) + "|" + Math.round(r.height)));
    if (small.length) throw Error("sasaran kecil " + r + " " + small);
    const clash = await p.evaluate(() => { const v = [...document.querySelectorAll("header .controls > *, header .wrap > button, nav, .kembali, .tools")].map((e) => [e.className || e.tagName, e.getBoundingClientRect()]).filter(([, r]) => r.width); const out = []; v.forEach(([a, x], i) => v.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(a + " × " + b); })); return out; });
    if (clash.length) throw Error("bertindih " + r + " " + clash);
  }
}
if (part.startsWith("game-")) {
  // Fun Games: 22 bab, 22 game berbeza; hanya mesej daripada bingkai game itu disimpan
  await seed(); await p.goto(base + "/permainan"); await p.locator(".arkedkad").first().waitFor(); assert.equal(await p.locator(".arkedkad").count(), 22); assert(!(await p.locator("main").innerText()).includes("Arked"));
  assert.equal(await p.locator(".arkedkad h3").allInnerTexts().then((a) => a.join("|")), book.map((b) => b.title).join("|"));
  const semua = new Set(), k = +part.split("-")[1];
  for (let i = k * 8; i < Math.min(22, k * 8 + 8); i++) {
    const id = i + 1; await p.locator(".arkedkad").nth(i).click(); await check(); assert.equal(await p.locator(".tahap button").allInnerTexts().then((a) => a.map((x) => x.trim().split("\n")[0]).join()), "Senang,Pertengahan,Susah"); const aras = ["senang", "pertengahan", "susah"][i % 3]; await click('[data-tahap="' + aras + '"]'); const src = await p.locator(".arkedmain iframe").getAttribute("src"), slug = src.split("/")[2]; assert(src.endsWith("?bab=" + id + "&aras=" + aras)); assert(!semua.has(slug)); semua.add(slug);
    const f = await (await p.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForFunction((n) => window.JAWI?.bab === n && document.readyState === "complete", id, { timeout: 20000 });
    await p.evaluate(() => postMessage({ sumber: "arked-jawi", jenis: "tamat", bintang: 3, betul: 9, jumlah: 9 }, "*"));
    await f.evaluate(() => parent.postMessage({ sumber: "arked-jawi", jenis: "tamat", bintang: 2, betul: 4, jumlah: 5 }, location.origin));
    await p.waitForFunction((x) => JSON.parse(localStorage["jawiz.guest"])[x], slug + id);
    const r = await p.evaluate((x) => JSON.parse(localStorage["jawiz.guest"])[x], slug + id); assert.equal(r.hits, 4); assert.equal(r.stars, 2);
    await click(".arkedbar button"); await at("/permainan"); await p.waitForSelector(".arkedkad"); assert.equal(await p.locator(".arkedkad").nth(i).locator(".on").count(), 2);
    await goto("/bab/" + id + "/main"); await p.waitForSelector(".arkedkad.utama"); await check(); assert.equal(await p.locator(".arkedkad").count(), 1); assert((await p.locator(".arkedkad img").getAttribute("src")).includes(slug)); await goto("/permainan"); await p.waitForSelector(".arked");
  }
  await p.fill(".search input", "hamzah"); assert((await p.locator(".arkedkad").count()) < 6); await p.fill(".search input", "zzz"); await p.getByText("Tunjuk semua bab").click(); assert.equal(await p.locator(".arkedkad").count(), 22);
}
if (part === "luartalian") {
  await seed(); await p.goto(base); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 40000 }); await p.goto(base + "/bab/5"); await p.waitForSelector(".story");
  await p.evaluate(async () => { await Promise.all([...Array(22)].map(async (_, i) => { const r = await fetch("/pdf/" + (i + 1) + ".pdf"); if (!r.ok || !(await r.text()).startsWith("%PDF")) throw Error("pdf " + (i + 1)); })); });
  await ctx.setOffline(true);
  for (const r of ["/", "/bab/5/nota/2", "/bab/12/main/cari-planet", "/panduan/belajar", "/profil", "/hasil"]) { await p.goto(base + r); await check(); }
  assert(await p.evaluate(async () => (await (await fetch("/pdf/1.pdf")).text()).startsWith("%PDF")));
}
if (part === "panduan") {
  await p.goto(base); await p.getByText("Lihat cara guna dahulu").click(); await at("/panduan"); await p.getByText("Simpan kemajuan dan sambung di peranti lain").click(); await at("/panduan/akaun"); await click(".kembali"); await at("/panduan"); await click(".kembali"); await click(".tetamu"); await p.fill("input", "Hana"); await click(".welcome .lime"); await p.waitForSelector(".tur"); await p.getByText("Langkau").click(); await check();
  // setiap butang dalam panduan membuka skrin yang dijanjikan
  for (const g of ["belajar", "akaun"]) {
    await goto("/panduan/" + g); await p.waitForSelector(".tutorial"); const n = await p.locator(".tutorial .soft").count(); assert(n >= 4);
    for (let i = 0; i < n; i++) { await p.locator(".tutorial .soft").nth(i).click(); await p.waitForSelector(".tutorial", { state: "detached" }); await check(); await goto("/panduan/" + g); await p.waitForSelector(".tutorial"); }
  }
  await goto("/panduan/soalan"); for (const d of await p.locator("details summary").all()) await d.click(); assert.equal(await p.locator("details[open]").count(), 1);
  await goto("/panduan"); await p.getByText("Tunjuk saya di skrin").click(); for (let i = 0; i < 4; i++) { await p.getByText(i + 1 + " / 4").waitFor(); await click(".turkad .lime"); } await p.waitForSelector(".tur", { state: "detached" });
  // butang ? pada setiap skrin
  for (const r of ["/bab", "/permainan", "/lembaran", "/video", "/bab/3", "/bab/3/nota/1", "/bab/3/main", "/bab/3/main/cari-planet", "/bab/3/main/padan-bintang", "/bab/5/main/susun-huruf", "/bab/3/main/tekap-jawi", "/bab/3/kuiz", "/bab/3/video", "/hasil", "/profil"]) { await goto(r); await click(".tanya"); await p.waitForSelector(".tips[open]"); await p.getByText("Faham", { exact: true }).click(); await p.waitForSelector(".tips", { state: "detached" }); }
  await click(".tanya"); await p.getByText("Buka panduan penuh").click(); await at("/panduan/akaun");
}
assert.deepEqual(errors, []);
console.log("OK");
await browser.close();
