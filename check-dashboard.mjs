// Dashboard hujung ke hujung: pelayar sebenar → tiruan API Supabase → Postgres setempat. URL=... untuk laman lain.
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.URL || "http://localhost:4615", supa = fs.readFileSync("dashboard/config.js", "utf8").match(/https:[^"]+/)[0];
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, user_agent text);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.sub',true),'')::uuid $$;
grant usage on schema auth, public to anon, authenticated;`);
for (const f of ["supabase.sql", "supabase-dashboard.sql"]) await db.exec(fs.readFileSync(f, "utf8"));
const id = (n) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`, jahat = `"><img src=x onerror=window.bocor=1>@example.com`;
await db.exec("insert into jawiz_dalaman.cikgu(emel,utama) values('utama@example.com',true)");
for (const [n, e, nama] of [[1, "utama@example.com", "Cikgu Ila"], [2, "aina@example.com", "Aina"], [3, jahat, "<img src=x>"], [4, "danish@example.com", "=1+1"]]) {
  await db.query("insert into auth.users(id,email) values($1,$2)", [id(n), e]);
  await db.query("insert into auth.sessions(user_id,user_agent) values($1,'Mozilla/5.0 (iPhone) Safari/604')", [id(n)]);
  await db.query("insert into jawiz_progress(owner,activity,value) values($1,'profile',$2),($1,'baca1-0','true'),($1,'kuiz1',$3)", [id(n), JSON.stringify({ name: nama, watak: n % 4 }), JSON.stringify({ mode: "kuiz", hits: n, total: 6, stars: 1, tries: 1, date: Date.now() })]);
}
// 70 aktiviti tambahan untuk menguji "Tunjuk lagi"
await db.query("insert into jawiz_sejarah(owner,jenis,bab,aktiviti,betul,jumlah,bintang,masa) select $1,'main',2,'kilat-jawi',3,5,2,now()-g*interval '1 hour' from generate_series(1,70) g", [id(2)]);
let lock = Promise.resolve();
const rpc = (sub, f, a) => (lock = lock.catch(() => {}).then(async () => {
  await db.query("select set_config('request.sub',$1,false)", [sub || ""]); await db.exec("set role " + (sub ? "authenticated" : "anon"));
  try { const k = Object.keys(a); return (await db.query(`select ${f}(${k.map((x, i) => x + "=>$" + (i + 1))}) r`, k.map((x) => a[x]))).rows[0].r; } finally { await db.exec("reset role"); }
}));
const browser = await chromium.launch({ channel: "chrome" }), ralat = [];
async function buka(path = "/", o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 1280, height: 850 }, reducedMotion: "reduce", acceptDownloads: true }), cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  let putus = false;
  await ctx.route(supa + "/**", async (r) => {
    const q = r.request(), u = new URL(q.url()), hantar = (status, b) => r.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(b ?? null) });
    if (putus) return r.abort();
    if (q.method() === "OPTIONS") return r.fulfill({ status: 200, headers: cors });
    if (u.pathname.endsWith("/authorize")) return r.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(u.searchParams.get("redirect_to") + "?code=" + o.akaun)})</script>` });
    if (u.pathname.endsWith("/token")) { const n = +q.postDataJSON().auth_code, b = (x) => Buffer.from(JSON.stringify(x)).toString("base64url"), exp = Math.floor(Date.now() / 1000) + 36000; return hantar(200, { access_token: [b({ alg: "HS256" }), b({ sub: id(n), exp }), "x"].join("."), token_type: "bearer", expires_in: 36000, expires_at: exp, refresh_token: "r", user: { id: id(n), email: { 1: "utama@example.com", 4: "danish@example.com" }[n], user_metadata: {} } }); }
    if (u.pathname.endsWith("/logout")) return r.fulfill({ status: 204, headers: cors });
    if (u.pathname.endsWith("/auth/v1/settings")) return hantar(200, { external: { google: true, email: !!o.emel } });
    if (u.pathname.includes("/auth/")) ralat.push("panggilan log masuk tidak dijangka: " + u.pathname);
    const t = (q.headers().authorization || "").split(".")[1];
    try { return hantar(200, await rpc(t ? JSON.parse(Buffer.from(t, "base64url")).sub : "", u.pathname.split("/").at(-1), q.postDataJSON() || {})); } catch (e) { return hantar(e.code === "42501" ? 403 : 400, { code: e.code, message: e.message }); }
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on("pageerror", (e) => ralat.push(e.message)); p.on("console", (m) => /Content Security/.test(m.text()) && ralat.push(m.text()));
  await p.goto(base + path); p.putus = (x) => (putus = x); return p;
}
const ada = (p, t) => p.getByText(t).first().waitFor();

const a = await buka("/murid"); await ada(a, "Dashboard ditutup"); assert(!(await a.content()).includes("danish@example.com"));
await db.exec("update jawiz_dalaman.tetapan set terbuka=true"); await a.locator("main [data-segar]").click(); await a.waitForSelector(".orang-semua");
assert.equal(await a.getByText("Masuk dengan Google").count(), 0); assert.equal(await a.locator("[data-keluar]").count(), 0);
console.log("1. Suis mati: data tertutup. Suis hidup: terus terbuka tanpa log masuk");

const p = await buka(); await ada(p, "Selamat datang, Cikgu!");
assert.equal(await p.locator(".kad b").first().innerText(), "3"); assert.equal(await p.locator(".lajur").count(), 14);
await p.locator("[data-hari='7']").click(); await p.waitForFunction(() => document.querySelectorAll(".lajur").length === 7);
await p.locator(".lajur").last().scrollIntoViewIfNeeded(); await p.waitForTimeout(150); await p.locator(".lajur").last().hover(); await p.locator("#petua").getByText("murid aktif").waitFor();
await p.locator("nav a", { hasText: "Murid" }).click(); await p.waitForSelector(".orang-semua"); assert.equal(await p.locator(".orang-semua .orang").count(), 3);
assert.equal(await p.locator(".siapa b", { hasText: "<img src=x>" }).count(), 1); assert.equal(await p.locator("img[src='x']").count(), 0); assert.equal(await p.evaluate(() => window.bocor), undefined);
await p.setViewportSize({ width: 1440, height: 900 }); await p.locator("[data-susun='topik']").click(); assert.equal(await p.locator("select").inputValue(), "topik"); await p.locator("[data-susun='nama']").click(); assert.equal(await p.locator(".siapa b").last().innerText(), "Aina"); assert.equal(await p.locator(".orang-semua .pc:visible").count(), 6);
const [d] = await Promise.all([p.waitForEvent("download"), p.locator("[data-eksport]").click()]); const csv = fs.readFileSync(await d.path(), "utf8"); assert(csv.includes(`"'=1+1"`)); assert.equal(csv.trim().split("\r\n").length, 4);
await p.fill(".cari input", "AINA@"); assert.equal(await p.locator(".orang-semua .orang").count(), 1); await p.locator(".orang-semua .orang").click();
await p.locator(".profil h1", { hasText: "Aina" }).waitFor(); assert.equal(await p.locator(".bab-grid li").count(), 22); await ada(p, "iPhone · Safari");
await p.goBack(); await p.waitForSelector(".cari"); assert.equal(await p.inputValue(".cari input"), "AINA@");
// Anak kedua dalam akaun Aina: baris sendiri, tab sendiri, rekod tidak bercampur
await db.query("insert into jawiz_progress(owner,activity,value) values($1,'k2.profile','{\"name\":\"Adik Aina\",\"watak\":3}'),($1,'k2.baca1-1','true'),($1,'k2.kuiz1','{\"mode\":\"kuiz\",\"hits\":6,\"total\":6,\"stars\":3,\"tries\":1}')", [id(2)]);
const adik = await buka("/murid"); await adik.waitForSelector(".orang-semua"); assert.equal(await adik.locator(".orang-semua .orang").count(), 4); await adik.locator(".orang-semua .orang", { hasText: "Adik Aina" }).click();
await adik.locator(".profil h1", { hasText: "Adik Aina" }).waitFor(); assert.equal(await adik.locator(".kad b").nth(1).innerText(), "3"); await ada(adik, "1/5 topik · kuiz 6/6").catch(() => ada(adik, "kuiz 6/6")); await adik.screenshot({ path: (process.env.QA || "qa") + "/dash-adik.png" }).catch(() => {});
await adik.locator(".adik a").first().click(); await adik.locator(".profil h1").getByText("Aina", { exact: true }).waitFor(); assert.equal(await adik.locator(".kad b").nth(1).innerText(), "1"); await adik.context().close(); await db.query("delete from jawiz_progress where activity like 'k2.%'"); await db.query("delete from jawiz_sejarah where anak=2");
console.log("2. Ringkasan, carta, senarai, carian, muat turun dan rekod murid; nama berniat jahat tidak dijalankan");

await p.locator("nav a", { hasText: "Aktiviti" }).click(); await p.locator("[data-lagi]").click(); await p.waitForFunction(() => document.querySelectorAll(".baris").length === 76);
await p.locator("[data-jenis='kuiz']").click(); await p.waitForFunction(() => document.querySelectorAll(".baris").length === 3);
await p.locator("[data-siapa='cikgu']").click(); await p.waitForFunction(() => document.querySelectorAll(".baris").length === 1);
await p.locator("nav a", { hasText: "Masuk" }).click(); await p.waitForFunction(() => document.querySelectorAll(".baris").length === 4); await p.locator("[data-siapa='cikgu']").click(); assert.equal(await p.locator(".baris").count(), 1);
await p.locator("nav a", { hasText: "Bab" }).click(); await p.waitForFunction(() => document.querySelectorAll(".bab-senarai li").length === 22);
console.log("3. Aktiviti murid dan cikgu, log masuk dan laporan bab");

await p.goto(base + "/murid/" + id(4)); await p.waitForSelector(".profil"); assert.equal(await p.locator("[data-padam],form,[data-sekat]").count(), 0); await p.locator("a.tindakan", { hasText: "Sekat akses" }).waitFor();
await p.goto(base + "/cikgu"); await ada(p, "Selamat datang, Cikgu!");
p.putus(true); await p.locator("nav a", { hasText: "Bab" }).click(); await ada(p, "Data tidak dapat dibuka"); p.putus(false); await p.locator("main [data-segar]").click(); await p.waitForSelector(".bab-senarai");
console.log("4. Tiada butang padam atau tambah cikgu, dan Internet terputus");

// Sekat akses: perlu log masuk cikgu
const tapak = (o) => buka("/akses", o), sekatan = async () => { await lock.catch(() => {}); return (await db.query("select emel from jawiz_dalaman.sekatan order by emel")).rows.map((x) => x.emel); };
const m4 = await tapak({ akaun: 4 }); await m4.locator("[data-google]").click(); await ada(m4, "Akaun ini belum diberi kebenaran"); assert.equal(await m4.locator("form,[data-sekat]").count(), 0); await m4.context().close();
const k = await tapak({ akaun: 1 }); await ada(k, "Sekat e-mel yang belum membeli"); assert.equal(await k.locator("form,[data-sekat]").count(), 0);
await k.locator("[data-google]").click(); await k.waitForSelector(".akses"); assert.equal(await k.evaluate(() => location.pathname + location.search), "/akses"); assert.equal(await k.locator(".akses .baris").count(), 3); assert.equal(await k.locator("img[src='x']").count(), 0);
await k.locator("[data-sekat='aina@example.com']").click(); await k.locator("dialog .lembut").click(); assert.deepEqual(await sekatan(), []);
await k.locator("[data-sekat='aina@example.com']").click(); await k.getByText("Ya, sekat").click(); await k.locator("[data-buka='aina@example.com']").waitFor(); assert.deepEqual(await sekatan(), ["aina@example.com"]);
await k.fill("textarea", "Ali <ALI@example.com>, siti@example.com\nutama@example.com"); await k.locator("[data-borang=sekat] button").click(); await ada(k, "Sekat 3 e-mel?"); await k.getByText("Ya, sekat").click(); await k.locator("[data-buka='siti@example.com']").waitFor(); assert.deepEqual(await sekatan(), ["aina@example.com", "ali@example.com", "siti@example.com"]);
await k.fill("textarea", "salah@emel"); await k.locator("[data-borang=sekat] button").click(); await ada(k, "Semak semula: salah@emel"); assert.equal(await k.inputValue("textarea"), "salah@emel");
await k.locator("[data-tapis=sekat]").click(); assert.equal(await k.locator(".akses .baris").count(), 3); await k.locator("[data-buka='ali@example.com']").click(); await k.locator("[data-buka='ali@example.com']").waitFor({ state: "detached" });
await k.fill("[data-borang=cikgu] input", "baharu@example.com"); await k.locator("[data-borang=cikgu] button").click(); await k.locator("[data-buang='baharu@example.com']").click(); await k.getByText("Ya, buang").click(); await k.locator("[data-buang]").waitFor({ state: "detached" });
await k.locator("nav a", { hasText: "Murid" }).click(); await k.locator(".orang .merah").waitFor(); assert.equal(await k.locator(".orang .merah").count(), 1); await k.locator(".orang", { hasText: "aina@" }).click(); await k.locator("[data-buka]").click(); await k.locator("[data-sekat]").waitFor(); assert.deepEqual(await sekatan(), ["siti@example.com"]);
await k.goto(base + "/akses"); await k.locator("[data-keluar]").click(); await ada(k, "Sekat e-mel yang belum membeli"); assert.equal(await k.evaluate(() => Object.keys(localStorage).filter((x) => x.endsWith("auth-token")).length), 0);
for (const [emel, ayat, lain] of [[true, "menerima kod melalui e-mel", "belum dihidupkan"], [false, "belum dihidupkan", "menerima kod melalui e-mel"]]) { const m = await buka("/akses", { akaun: 1, emel }); await m.locator("[data-google]").click(); await ada(m, "sama semasa pembelian"); await ada(m, ayat); assert.equal(await m.getByText(lain).count(), 0); if (emel) await m.screenshot({ path: (process.env.QA || "qa") + "/dash-akses.png", fullPage: true }).catch(() => {}); await m.context().close(); }
console.log("5. Sekat akses: log masuk cikgu, satu dan banyak e-mel, buka semula, tambah cikgu, log keluar");

await Promise.all([320, 390, 768, 1000, 1100, 1300, 1440, 1920, 2560].map(async (w) => {
  const m = await buka("/contoh", { w }); await ada(m, "Data contoh");
  for (const u of ["/", "/murid", "/murid/" + id(1), "/aktiviti", "/aktiviti?siapa=cikgu", "/log-masuk", "/bab", "/akses"]) {
    await m.goto(base + u); await m.waitForSelector(".halaman");
    const r = await m.evaluate(() => ({ lebih: document.documentElement.scrollWidth - innerWidth, kecil: [...document.querySelectorAll("nav a,.halaman button:not(.lajur),header button")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.width < 40 || b.height < 40); }).length, menu: [...document.querySelectorAll("nav a span")].filter((e) => e.scrollWidth > e.parentElement.clientWidth).length, rosak: [...document.images].filter((i) => i.complete && !i.naturalWidth).length }));
    assert.deepEqual(r, { lebih: 0, kecil: 0, menu: 0, rosak: 0 }, w + " " + u);
  }
  await m.context().close();
}));
console.log("6. Mod contoh pada sembilan lebar, 320 hingga 2560 piksel");
assert.deepEqual(ralat, []); console.log("OK dashboard"); await browser.close(); process.exit(0);
