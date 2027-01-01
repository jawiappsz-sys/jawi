// Ujian profil anak dalam satu akaun: pelayar sebenar → tiruan API Supabase → Postgres setempat dengan supabase.sql.
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.URL || "http://localhost:4612";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, last_sign_in_at timestamptz);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated;`);
await db.exec(fs.readFileSync("supabase.sql", "utf8"));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const people = { yahoo: ["murid@yahoo.com", ""], aina: ["aina@example.com", "Nur Aina Binti Ali"], danish: ["danish@example.com", "Danish"] };
const uid = (who) => "00000000-0000-4000-8000-" + String(["aina", "danish", "yahoo"].indexOf(who) + 1).padStart(12, "0");
async function session(who) {
  const id = uid(who), [email, full_name] = people[who];
  await db.query("insert into auth.users values($1,$2) on conflict(id) do nothing", [id, email]);
  const exp = Math.floor(Date.now() / 1000) + 36000;
  const user = { id, aud: "authenticated", role: "authenticated", email, app_metadata: { provider: "google" }, user_metadata: { full_name }, created_at: new Date().toISOString() };
  return { access_token: [b64({ alg: "HS256" }), b64({ sub: id, exp, role: "authenticated" }), "x"].join("."), token_type: "bearer", expires_in: 36000, expires_at: exp, refresh_token: "r-" + who, user };
}
let lock = Promise.resolve();
const query = (claims, sql, args) =>
  (lock = lock.catch(() => {}).then(async () => {
    await db.query("select set_config('request.jwt.claims',$1,false)", [claims ? JSON.stringify(claims) : ""]);
    await db.exec("set role " + (claims ? "authenticated" : "anon"));
    try { return (await db.query(sql, args)).rows; } finally { await db.exec("reset role"); }
  }));
const errors = [];
// dev: { who: akaun yang dipilih di Google, google: dihidupkan atau tidak }
const api = (dev) => async (route) => {
  const req = route.request(), u = new URL(req.url()), end = u.pathname.split("/").at(-1);
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  const send = (status, body) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
  if (req.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors });
  if (dev.lama && u.searchParams.get("select") === "anak") return send(400, { code: "42703", message: "column jawiz_sejarah.anak does not exist" });
  if (end === "settings") return send(200, { external: { google: dev.google, email: !!dev.emel } });
  if (end === "authorize") {
    assert.equal(u.searchParams.get("provider"), "google");
    const back = u.searchParams.get("redirect_to") + (dev.who ? "?code=" + dev.who : "?error=access_denied");
    return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(back)})</script>` });
  }
  if (end === "otp") { assert.equal(req.postDataJSON().email, "murid@yahoo.com"); dev.minta = (dev.minta || 0) + 1; return dev.sibuk ? send(429, { code: "over_email_send_rate_limit", msg: "tunggu" }) : send(200, {}); }
  if (end === "verify") { const d = req.postDataJSON(); assert.equal(d.type, "email"); return d.token === "123456" ? send(200, await session("yahoo")) : send(403, { code: "otp_expired", msg: "salah" }); }
  if (end === "token") return send(200, await session(req.postDataJSON().auth_code || req.postDataJSON().refresh_token.slice(2)));
  if (end === "logout") return route.fulfill({ status: 204, headers: cors });
  const tok = (req.headers().authorization || "").split(" ")[1] || "";
  const claims = tok.split(".").length === 3 ? JSON.parse(Buffer.from(tok.split(".")[1], "base64url")) : null;
  try {
    if (u.pathname.includes("/rpc/")) { const [r] = await query(claims, `select ${end}() r`); return r?.r == null || r.r === "" ? route.fulfill({ status: 204, headers: cors }) : send(200, r.r); }
    if (req.method() === "POST") {
      for (const r of req.postDataJSON())
        await query(claims, "insert into jawiz_progress(owner,activity,value) values($1,$2,$3) on conflict(owner,activity) do update set value=excluded.value", [r.owner, r.activity, JSON.stringify(r.value)]);
      return send(201, null);
    }
    const owner = u.searchParams.get("owner");
    return send(200, await query(claims, `select * from ${end} ${owner ? "where owner=$1" : ""}`, owner ? [owner.slice(3)] : []));
  } catch (e) {
    errors.push("API " + e.message);
    return send(400, { code: e.code, message: e.message });
  }
};
const browser = await chromium.launch({ channel: "chrome" });
async function device(dev, path = "/") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'window.JAWIZ_CONFIG={supabaseUrl:"https://contoh.supabase.co",supabaseKey:"kunci-ujian"}' }));
  await ctx.route("https://contoh.supabase.co/**", api(dev));
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(base + path);
  return p;
}
const goto = (p, x) => p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate")); }, x);
const rows = async (sql, ...a) => { await lock.catch(() => {}); return (await db.query(sql, a)).rows; };
const until = async (what, f) => { for (let i = 0; i < 80; i++) { if (await f()) return; await new Promise((ok) => setTimeout(ok, 100)); } throw Error("tidak berlaku: " + what); };
const saved = async (p) => { try { await p.locator(".account").getByText("Kemajuan disimpan dalam akaun").waitFor(); } catch (e) { throw Error("belum disimpan: " + p.url() + " " + (await p.locator("body").innerText()).slice(0, 300)); } };


const Q = process.env.QA || "qa", gmbr = (p, n) => p.screenshot({ path: Q + "/anak-" + n + ".png", fullPage: true }).catch(() => {});
const bintang = (p) => p.innerText("header .pill").then((x) => x.trim()), nama = (p) => p.innerText(".kid span");
const kuiz = (hits, stars) => ({ id: 1, mode: "kuiz", hits, total: 6, stars, dapat: stars, tries: 1, date: Date.now() });
const dalam = async (k) => (await rows("select value from jawiz_progress where owner=$1 and activity=$2", uid("aina"), k))[0]?.value;
const tambah = async (p, n, w) => { await goto(p, "/profil"); await p.getByRole("button", { name: "Tambah profil" }).click(); await p.locator("dialog .avatars button").nth(w).click(); await p.fill("dialog .input", n); await p.locator("dialog .lime").click(); await p.waitForFunction((n) => document.querySelector(".kid span")?.innerText === n, n); };
// Pembeli lama: sudah ada kemajuan sebelum ciri ini wujud
const s0 = await session("aina");
for (const [k, v] of [["profile", { name: "Kakak", watak: 1 }], ["baca1-0", true], ["baca1-1", true], ["kuiz1", kuiz(6, 3)], ["kuiz2", { ...kuiz(2, 1), id: 2 }]]) await rows("insert into jawiz_progress(owner,activity,value) values($1,$2,$3)", s0.user.id, k, JSON.stringify(v));
const asal = JSON.stringify(await rows("select activity,value,dikemas from jawiz_progress order by 1"));
const utuh = async () => assert.equal(JSON.stringify(await rows("select activity,value,dikemas from jawiz_progress where activity !~ '^k[0-9]' and activity not in ('last','hari','profile') order by 1")), JSON.stringify(JSON.parse(asal).filter((x) => x.activity !== "profile")));
const dev = { google: true, who: "aina" }, a = await device(dev);
await a.locator(".google").click(); await a.locator(".kid").waitFor(); assert.equal(await a.locator(".siapa").count(), 0);
assert.deepEqual([await nama(a), await bintang(a)], ["Kakak", "4"]); await goto(a, "/hasil"); await a.getByText("Cuba sekali lagi").waitFor(); await utuh();
console.log("1. Pembeli lama terus masuk seperti biasa, kemajuan penuh, tiada skrin tambahan");

// Pangkalan data belum dikemas kini: aplikasi seperti dahulu, kemudian ciri muncul sendiri
const z = await device({ google: true, who: "aina", lama: true }); await z.locator(".google").click(); await z.locator(".kid").waitFor(); await goto(z, "/profil"); await saved(z); await z.waitForTimeout(300); assert.equal(await z.locator(".anak").count(), 0);
await z.goto(base + "/panduan/soalan"); await z.getByText("Bolehkah dua orang").first().waitFor(); assert.equal(await z.getByText("adik-beradik").count(), 0); await z.context().close();
await goto(a, "/profil"); await a.locator(".anak").waitFor(); await gmbr(a, "profil-satu"); await a.getByRole("button", { name: "Tambah profil" }).click(); await gmbr(a, "tambah"); await a.getByLabel("Tutup", { exact: true }).click();
await tambah(a, "Adik", 3); assert.equal(await bintang(a), "0"); assert((await a.getAttribute(".kid img", "src")).endsWith("a3.webp"));
await goto(a, "/hasil"); assert.equal(await a.getByText("Cuba sekali lagi").count(), 0);
await goto(a, "/bab/1"); await a.waitForSelector(".topic"); assert.equal(await a.locator(".topic.done").count(), 0);
await goto(a, "/bab/1/nota/1"); await a.locator(".dock .lime").click(); await until("bacaan adik", async () => (await dalam("k2.baca1-0")) === true); await until("hari dan kedudukan adik", async () => (await dalam("k2.hari")) && (await dalam("k2.last")));
await goto(a, "/bab/5/main"); await a.locator(".arkedkad").click(); await a.locator('[data-tahap="senang"]').click();
const f = await (await a.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForFunction(() => window.JAWI?.bab === 5); await f.evaluate(() => parent.postMessage({ sumber: "arked-jawi", jenis: "tamat", bintang: 2, betul: 4, jumlah: 5 }, location.origin));
await until("permainan adik", async () => (await rows("select * from jawiz_sejarah where anak=2 and jenis='main' and bintang=2")).length === 1); await utuh();
assert.equal((await rows("select nama from jawiz_peserta where id=$1", uid("aina")))[0].nama, "Kakak");
console.log("2. Adik bermula kosong; bacaan, permainan dan misi harian masuk ke rekod adik sahaja");

await goto(a, "/profil"); await a.locator(".anak li").nth(1).getByText("2 bintang").waitFor(); await gmbr(a, "profil-dua"); assert.doesNotMatch(await a.locator("body").innerText(), /cikgu|guru|ibu bapa|\banak\b/i);
await a.locator(".anak .pilihanak").first().click(); await a.waitForFunction(() => document.querySelector(".kid span").innerText === "Kakak"); assert.equal(await bintang(a), "4"); await goto(a, "/bab/1"); await a.waitForSelector(".topic.done"); assert.equal(await a.locator(".topic.done").count(), 2);
await a.reload(); await a.waitForSelector(".topic.done"); assert.equal(await nama(a), "Kakak");
await goto(a, "/profil"); await a.locator("section:not(.anak) .input").fill("Kak Long"); await a.getByText("Simpan profil").click(); await until("nama", async () => (await dalam("profile")).name === "Kak Long"); assert.equal(await bintang(a), "4"); assert.equal((await dalam("k2.profile")).name, "Adik"); await utuh();
console.log("3. Bertukar profil dan menukar nama tidak menghilangkan atau mencampurkan kemajuan");

const b = await device({ google: true, who: "aina" }, "/bab/1"); await b.locator(".google").click(); await b.locator(".siapa").waitFor(); assert.deepEqual(await b.locator(".anakgrid b").allInnerTexts(), ["Kak Long", "Adik"]); await gmbr(b, "pilih");
await b.locator(".anakgrid button").nth(1).click(); await b.waitForSelector(".topic.done"); assert.equal(await b.locator(".topic.done").count(), 1); assert.equal(await b.evaluate(() => location.pathname.split("-")[0]), "/bab/1");
console.log("4. Peranti kedua: pilih siapa belajar, kemudian terus ke halaman yang dibuka");

// Luar talian sebagai adik
const H = "https://contoh.supabase.co/**"; await b.context().unroute(H); await b.context().route(H, (r) => r.abort()); await b.context().setOffline(true);
await goto(b, "/bab/1/nota/2"); await b.locator(".dock .lime").click(); await b.waitForTimeout(200); await goto(b, "/profil"); await b.getByText("Menunggu Internet").waitFor();
await b.getByRole("button", { name: "Tambah profil" }).click(); await b.fill("dialog .input", "Lain"); await b.locator("dialog .lime").click(); await b.getByText("Perlu Internet").waitFor(); await b.getByLabel("Tutup", { exact: true }).click();
await b.context().unroute(H); await b.context().route(H, api(dev)); await b.context().setOffline(false); await saved(b); await until("luar talian", async () => (await dalam("k2.baca1-1")) === true); await utuh();
console.log("5. Belajar luar talian masuk ke profil yang betul");

// Peranti b menambah anak ketiga; peranti a memadam adik; b tidak boleh menghidupkannya semula
await tambah(b, "Bongsu", 2); await until("k3", async () => !!(await dalam("k3.profile")));
await goto(a, "/profil"); await a.getByLabel("Padam profil Adik").click(); await until("padam", async () => !!(await dalam("k2.profile"))?.hapus);
assert.equal((await rows("select * from jawiz_progress where activity like 'k2.%'")).length, 1); assert.equal((await rows("select * from jawiz_sejarah where anak=2")).length, 0);
await goto(b, "/profil"); await b.locator(".anak .pilihanak", { hasText: "Adik" }).click(); await b.waitForTimeout(200); await goto(b, "/bab/1/nota/3"); await b.locator(".dock .lime").click(); await b.waitForTimeout(500);
await b.reload(); await b.locator(".siapa").waitFor(); await until("senarai b", async () => (await b.locator(".anakgrid b").allInnerTexts()).join() === "Kak Long,Bongsu");
assert.equal((await rows("select * from jawiz_progress where activity like 'k2.%'")).length, 1); await utuh();
await b.locator(".anakgrid button").first().click(); await tambah(b, "Baharu", 0); assert(await until("k4", async () => !!(await dalam("k4.profile"))) === undefined); assert.equal(await bintang(b), "0");
console.log("6. Profil dipadam tidak hidup semula daripada peranti lain, dan nombornya tidak diguna semula");

// Aplikasi lama yang masih tersimpan dalam telefon menulis rekod profil pertama sahaja
await rows("insert into jawiz_progress(owner,activity,value) values($1,'baca3-0','true')", uid("aina")); await a.reload(); await a.locator(".kid").waitFor(); await goto(a, "/bab/3"); await a.waitForSelector(".topic.done"); assert.equal(await nama(a), "Kak Long");
await tambah(a, "Nama Panjang 15", 1); await tambah(a, "WWWWWWWWWWWWWWW", 1); await goto(a, "/profil"); await a.getByText("Had 5 profil").waitFor(); assert.equal(await a.getByRole("button", { name: "Tambah profil" }).count(), 0);
for (const w of [320, 390, 1280]) { await a.setViewportSize({ width: w, height: 760 }); await a.waitForTimeout(100); assert(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "profil melimpah " + w + " " + (await a.evaluate(() => document.documentElement.scrollWidth + ": " + [...document.querySelectorAll("body *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth).map((e) => e.tagName + "." + e.className + " " + e.scrollWidth + ">" + e.clientWidth).join(", ")))); await gmbr(a, "profil-" + w); }
await a.evaluate(() => delete sessionStorage["jawiz.anak"]); for (const w of [320, 1280]) { await a.setViewportSize({ width: w, height: 760 }); await a.reload(); await a.locator(".siapa").waitFor(); assert(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "pilih melimpah " + w); await gmbr(a, "pilih-" + w); }
assert.doesNotMatch(await a.locator("body").innerText(), /cikgu|guru|ibu bapa|\banak\b/i);
console.log("7. Had lima profil dan susunan pada 320, 390 dan 1280 px");

await a.locator(".anakgrid button").nth(1).click(); await goto(a, "/profil"); await a.getByText("Log keluar").click(); await a.locator(".google").waitFor(); assert.equal(await a.evaluate(() => sessionStorage["jawiz.anak"]), undefined);
await b.reload(); await goto(b, "/profil"); await saved(b); await b.getByText("Padam akaun & semua rekod").click(); await b.locator(".google").waitFor(); assert.equal((await rows("select * from jawiz_progress")).length + (await rows("select * from jawiz_sejarah")).length, 0);
console.log("8. Log keluar dan padam akaun");
assert.deepEqual(errors, []); console.log("OK profil anak"); await browser.close(); process.exit(0);
